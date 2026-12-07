import { existsSync, lstatSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

const isLink = (path) => {
  try {
    return lstatSync(path).isSymbolicLink();
  } catch {
    return false;
  }
};

// Remove links only. Real folders and real skill dirs inside them are kept.
for (const rel of [".agents/skills", ".cursor/skills", ".claude/skills"]) {
  const path = join(repoRoot, rel);
  if (isLink(path)) {
    rmSync(path);
    continue;
  }
  if (!existsSync(path)) continue;
  for (const name of readdirSync(path)) {
    if (isLink(join(path, name))) rmSync(join(path, name));
  }
  if (readdirSync(path).length === 0) {
    rmSync(path, { recursive: true, force: true });
  } else {
    console.warn(`kept ${rel}: contains real folders (not links)`);
  }
}

const agents = join(repoRoot, ".agents");
if (existsSync(agents) && lstatSync(agents).isDirectory()) {
  try {
    if (!existsSync(join(agents, "skills"))) {
      const entries = readdirSync(agents);
      if (entries.length === 0) rmSync(agents, { recursive: true, force: true });
    }
  } catch {
    /* ignore */
  }
}

console.log("Removed local builder skill links (global home unchanged).");