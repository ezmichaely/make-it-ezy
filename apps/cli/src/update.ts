import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { findProjectRoot } from "@make-it-ezy/core";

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

export function compareVersions(a: string, b: string): number {
  const pa = a.split(".").map((n) => Number.parseInt(n, 10));
  const pb = b.split(".").map((n) => Number.parseInt(n, 10));
  for (let i = 0; i < 3; i++) {
    const x = Number.isFinite(pa[i] ?? 0) ? (pa[i] ?? 0) : 0;
    const y = Number.isFinite(pb[i] ?? 0) ? (pb[i] ?? 0) : 0;
    if (x > y) return 1;
    if (x < y) return -1;
  }
  return 0;
}

function readLatestVersion(): string | null {
  const result = spawnSync(npmCommand(), ["view", PACKAGE_NAME, "version"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
    shell: false,
    timeout: 10_000,
  });
  if (result.error || result.status !== 0) return null;
  const version = result.stdout.trim();
  return version.length > 0 ? version : null;
}

export function detectEzyUpdateMode(cwd: string, cliPath: string, projectRoot: string | null): EzyUpdateMode {
  let resolvedCli: string;
  try {
    resolvedCli = realpathSync(cliPath);
  } catch {
    resolvedCli = resolve(cliPath);
  }
  const root = projectRoot ? realpathSync(projectRoot) : null;

  if (root) {
    const pkg = readJson(join(root, "package.json"));
    const name = pkg?.name;
    const hasSourceLayout = existsSync(join(root, "apps", "cli")) && existsSync(join(root, "packages", "core"));
    if (name === PACKAGE_NAME && hasSourceLayout) return "workspace";
    const nodeModules = join(root, "node_modules");
    const sep = process.platform === "win32" ? "\\" : "/";
    if (resolvedCli.startsWith(nodeModules + sep)) {
      return "local";
    }
    const dependencies = pkg?.dependencies;
    const devDependencies = pkg?.devDependencies;
    const deps: Record<string, unknown> = {
      ...(isRecord(dependencies) ? dependencies : {}),
      ...(isRecord(devDependencies) ? devDependencies : {}),
    };
    if (Object.prototype.hasOwnProperty.call(deps, PACKAGE_NAME)) return "local";
  }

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
} = {}): EzyUpdatePlan {
  const cwd = options.cwd ?? process.cwd();
  const cliPath = options.cliPath ?? realpathSync(fileURLToPath(import.meta.url));
  const projectRoot = findProjectRoot(cwd);
  const currentVersion = readOwnPackageVersion(cliPath);
  const latestVersion = options.latestVersion === undefined ? readLatestVersion() : options.latestVersion;
  const mode = detectEzyUpdateMode(cwd, cliPath, projectRoot);
  const updateAvailable = latestVersion !== null && compareVersions(latestVersion, currentVersion) > 0;
  const notes: string[] = [];

  let command: EzyUpdateCommand | null = null;
  if (updateAvailable) {
    if (mode === "global") {
      command = { command: npmCommand(), args: ["i", "-g", `${PACKAGE_NAME}@latest`], cwd };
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
    shell: false,
  });
  return !result.error && result.status === 0;
}

export function formatVersion(packageName: string, version: string): string {
  return `${packageName}@${version}`;
}

export { PACKAGE_NAME };
