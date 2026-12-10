import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export type EzyUpdateMode = "global" | "local" | "workspace";

export type EzyUpdateCommand = {
  command: string;
  args: string[];
  cwd: string;
};

export type EzyUpdatePlan = {
  packageName: string;
  currentVersion: string;
  latestVersion: string | null;
  updateAvailable: boolean;
  mode: EzyUpdateMode;
  projectRoot: string | null;
  cliPath: string;
  command: EzyUpdateCommand | null;
  notes: string[];
};

const PACKAGE_NAME = "make-it-ezy";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readJson(path: string): Record<string, unknown> | null {
  try {
    return JSON.parse(readFileSync(path, "utf8")) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function readOwnPackageVersion(cliPath: string): string {
  let resolvedCliPath: string;
  try {
    resolvedCliPath = realpathSync(cliPath);
  } catch {
    resolvedCliPath = resolve(cliPath);
  }
  const here = dirname(resolvedCliPath);
  // Built CLI: dist/index.js -> package root. Source CLI: src/index.ts -> apps/cli.
  const candidates = [join(here, "..", "package.json"), join(here, "package.json")];
  for (const candidate of candidates) {
    const pkg = readJson(candidate);
    const version = pkg?.version;
    if (typeof version === "string" && version.length > 0) return version;
  }
  return "0.0.0";
}

function npmCommand(): string {
  return process.platform === "win32" ? "npm.cmd" : "npm";
}

function packageManagerCommand(pm: string | null): string {
  const base = pm ?? "npm";
  if (process.platform === "win32") return `${base}.cmd`;
  return base;
}

type ParsedVersion = {
  core: [number, number, number];
  prerelease: string[] | null;
};

function parseVersion(version: string): ParsedVersion {
  const trimmed = version.trim().replace(/^v/, "");
  const withoutBuild = trimmed.split("+", 1)[0] ?? "";
  const hyphen = withoutBuild.indexOf("-");
  const corePart = hyphen === -1 ? withoutBuild : withoutBuild.slice(0, hyphen);
  const prereleasePart = hyphen === -1 ? null : withoutBuild.slice(hyphen + 1);
  const nums = corePart.split(".");
  const core: [number, number, number] = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    const n = Number.parseInt(nums[i] ?? "0", 10);
    core[i] = Number.isFinite(n) ? n : 0;
  }
  return {
    core,
    prerelease: prereleasePart === null || prereleasePart.length === 0 ? null : prereleasePart.split("."),
  };
}

function compareIdentifiers(a: string, b: string): number {
  const aNum = /^\d+$/.test(a);
  const bNum = /^\d+$/.test(b);
  if (aNum && bNum) {
    const x = Number.parseInt(a, 10);
    const y = Number.parseInt(b, 10);
    if (x > y) return 1;
    if (x < y) return -1;
    return 0;
  }
  if (aNum) return -1;
  if (bNum) return 1;
  if (a > b) return 1;
  if (a < b) return -1;
  return 0;
}

export function compareVersions(a: string, b: string): number {
  const pa = parseVersion(a);
  const pb = parseVersion(b);
  for (let i = 0; i < 3; i++) {
    if ((pa.core[i] ?? 0) > (pb.core[i] ?? 0)) return 1;
    if ((pa.core[i] ?? 0) < (pb.core[i] ?? 0)) return -1;
  }

  if (pa.prerelease === null && pb.prerelease === null) return 0;
  if (pa.prerelease === null) return 1;
  if (pb.prerelease === null) return -1;

  const len = Math.max(pa.prerelease.length, pb.prerelease.length);
  for (let i = 0; i < len; i++) {
    const x = pa.prerelease[i];
    const y = pb.prerelease[i];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    const cmp = compareIdentifiers(x, y);
    if (cmp !== 0) return cmp;
  }
  return 0;
}

function readLatestVersion(): string | null {
  // Run outside the project so a project's .npmrc cannot redirect the registry.
  const result = spawnSync(npmCommand(), ["view", PACKAGE_NAME, "version"], {
    cwd: homedir(),
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
    shell: process.platform === "win32",
    timeout: 10_000,
  });
  if (result.error || result.status !== 0) return null;
  const version = result.stdout.trim();
  return version.length > 0 ? version : null;
}

function safeRealpath(path: string): string {
  try {
    return realpathSync(path);
  } catch {
    return resolve(path);
  }
}

export function detectEzyUpdateMode(cwd: string, cliPath: string, projectRoot: string | null): EzyUpdateMode {
  const resolvedCli = safeRealpath(cliPath);
  const root = projectRoot ? safeRealpath(projectRoot) : null;

  // 1) Workspace: running from make-it-ezy repo source (CLI inside workspace with apps/cli + packages/core).
  // Walk up from resolvedCli to find a workspace root.
  let dir = dirname(resolvedCli);
  for (let i = 0; i < 10; i++) {
    const pkg = readJson(join(dir, "package.json"));
    if (pkg?.name === PACKAGE_NAME && existsSync(join(dir, "apps", "cli")) && existsSync(join(dir, "packages", "core"))) {
      return "workspace";
    }
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }

  // 2) Local: CLI resolved from inside a node_modules directory of some project.
  const sep = process.platform === "win32" ? "\\" : "/";
  const nodeModulesMarker = `${sep}node_modules${sep}`;
  const nmIdx = resolvedCli.lastIndexOf(nodeModulesMarker);
  if (nmIdx >= 0) {
    // If it's under the workspace root's node_modules in the source repo, that's odd; but we already checked workspace above.
    // Check if the project root (parent of node_modules) has make-it-ezy as dep — but we can also say it's local install.
    return "local";
  }

  // 3) Supporting evidence from working directory: if cwd/projectRoot is a workspace, treat as workspace.
  if (root) {
    const pkg = readJson(join(root, "package.json"));
    if (pkg?.name === PACKAGE_NAME && existsSync(join(root, "apps", "cli")) && existsSync(join(root, "packages", "core"))) {
      return "workspace";
    }
  }

  // Default: global install
  return "global";
}

function localUpdateCommand(pm: string | null, cwd: string): EzyUpdateCommand {
  const command = packageManagerCommand(pm);
  if (pm === "pnpm") return { command, args: ["add", `${PACKAGE_NAME}@latest`], cwd };
  if (pm === "yarn") return { command, args: ["add", `${PACKAGE_NAME}@latest`], cwd };
  if (pm === "bun") return { command, args: ["add", `${PACKAGE_NAME}@latest`], cwd };
  return { command, args: ["install", `${PACKAGE_NAME}@latest`], cwd };
}

export function buildEzyUpdatePlan(options: {
  cwd?: string;
  cliPath?: string;
  latestVersion?: string | null;
  packageManager?: string | null;
  projectRoot?: string | null;
} = {}): EzyUpdatePlan {
  const cwd = options.cwd ?? process.cwd();
  const cliPath = options.cliPath ?? safeRealpath(fileURLToPath(import.meta.url));
  const projectRoot = options.projectRoot ?? null;
  const currentVersion = readOwnPackageVersion(cliPath);
  const latestVersion = options.latestVersion === undefined ? readLatestVersion() : options.latestVersion;
  const mode = detectEzyUpdateMode(cwd, cliPath, projectRoot);
  const updateAvailable = latestVersion !== null && compareVersions(latestVersion, currentVersion) > 0;
  const notes: string[] = [];

  let command: EzyUpdateCommand | null = null;
  if (updateAvailable) {
    if (mode === "global") {
      // Global install runs from the home folder, not the project, so a project .npmrc cannot apply.
      command = { command: npmCommand(), args: ["i", "-g", `${PACKAGE_NAME}@latest`], cwd: homedir() };
    } else if (mode === "local") {
      command = localUpdateCommand(options.packageManager ?? null, projectRoot ?? cwd);
    } else {
      notes.push("Source workspace detected; no automatic npm self-update. Update the checkout, then run pnpm install && pnpm build.");
    }
  }

  if (latestVersion === null) notes.push("Could not check latest version from npm; no changes made.");
  if (!updateAvailable && latestVersion !== null) notes.push("Already up to date.");
  notes.push("Updates make-it-ezy only; does not install, update, or execute third-party skills.");
  notes.push("Requires explicit approval (--yes or TTY confirm) before running update command.");

  return {
    packageName: PACKAGE_NAME,
    currentVersion,
    latestVersion,
    updateAvailable,
    mode,
    projectRoot,
    cliPath,
    command,
    notes,
  };
}

export function runEzyUpdateCommand(command: EzyUpdateCommand): boolean {
  const result = spawnSync(command.command, command.args, {
    cwd: command.cwd,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  return !result.error && result.status === 0;
}

export function formatVersion(packageName: string, version: string): string {
  return `${packageName}@${version}`;
}

export { PACKAGE_NAME };
