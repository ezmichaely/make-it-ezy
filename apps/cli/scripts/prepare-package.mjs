import { spawnSync } from "node:child_process";
import { chmodSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const packageRoot = resolve(here, "..");
const repoRoot = resolve(packageRoot, "../..");
const repoCoreDir = resolve(packageRoot, "../../packages/core");
const distDir = resolve(packageRoot, "dist");
const coreDist = resolve(repoCoreDir, "dist");
const bundledCore = resolve(distDir, "core");
const entry = resolve(distDir, "index.js");
const licenseSrc = resolve(repoRoot, "LICENSE");
const licenseDst = resolve(packageRoot, "LICENSE");

function run(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd,
    stdio: "inherit",
    encoding: "utf8",
    ...(process.platform === "win32" ? { shell: true } : {}),
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} exited with status ${String(result.status)}`);
  }
}

mkdirSync(distDir, { recursive: true });

// Build required source so packaging uses current generated core output.
run("pnpm", ["run", "build"], repoCoreDir);

if (!existsSync(coreDist)) {
  throw new Error(`Core dist not found after build: ${coreDist}`);
}

// Remove stale generated core artifact before copying current output.
rmSync(bundledCore, { recursive: true, force: true });
cpSync(coreDist, bundledCore, { recursive: true });

if (!existsSync(licenseSrc)) {
  throw new Error(`LICENSE not found: ${licenseSrc}`);
}
cpSync(licenseSrc, licenseDst);

const catalogSrc = resolve(repoRoot, "catalog");
const catalogDst = resolve(distDir, "catalog");
if (existsSync(catalogSrc)) {
  rmSync(catalogDst, { recursive: true, force: true });
  cpSync(catalogSrc, catalogDst, { recursive: true });
}

// The /ezy skill for `ezy adapter install`. Only the product adapter ships; builder skills never do.
const adapterSrc = resolve(repoRoot, "skills", "ezy");
const adapterDst = resolve(distDir, "adapter", "ezy");
if (!existsSync(resolve(adapterSrc, "SKILL.md"))) {
  throw new Error(`Adapter not found: ${adapterSrc}/SKILL.md`);
}
rmSync(adapterDst, { recursive: true, force: true });
cpSync(adapterSrc, adapterDst, { recursive: true });

const source = readFileSync(entry, "utf8");
const rewritten = source
  .replaceAll('"@make-it-ezy/core"', '"./core/index.js"')
  .replaceAll("'@make-it-ezy/core'", "'./core/index.js'");

if (!rewritten.includes("./core/index.js")) {
  throw new Error("Expected @make-it-ezy/core import rewrite in dist/index.js");
}

writeFileSync(entry, rewritten, "utf8");

const rulesSyncPath = resolve(distDir, "rules-sync.js");
let rulesSyncSource = null;
try {
  rulesSyncSource = readFileSync(rulesSyncPath, "utf8");
} catch (err) {
  if (err?.code !== "ENOENT") throw err;
}
if (rulesSyncSource !== null) {
  const rulesSyncRewritten = rulesSyncSource
    .replaceAll('"@make-it-ezy/core"', '"./core/index.js"')
    .replaceAll("'@make-it-ezy/core'", "'./core/index.js'");
  writeFileSync(rulesSyncPath, rulesSyncRewritten, "utf8");
}

chmodSync(entry, 0o755);

console.log("Prepared self-contained npm package:");
console.log("  dist/index.js");
console.log("  dist/core/*");
