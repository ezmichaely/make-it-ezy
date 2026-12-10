import { existsSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** Where an agent host looks for project skills. */
export type AdapterTarget = "claude" | "agents";
export const ADAPTER_TARGETS: readonly AdapterTarget[] = ["claude", "agents"];

/**
 * The `/ezy` skill shipped with this CLI: `dist/adapter/ezy` in the npm package,
 * `skills/ezy` when run from the repository. Null if neither is found.
 */
export function resolveAdapterSource(startDir?: string): string | null {
  let current = startDir ?? dirname(fileURLToPath(import.meta.url));
  for (let i = 0; i < 8; i++) {
    for (const candidate of [join(current, "adapter", "ezy"), join(current, "skills", "ezy")]) {
      if (existsSync(join(candidate, "SKILL.md"))) return candidate;
    }
    const parent = dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return null;
}

export function adapterTargetDir(projectRoot: string, target: AdapterTarget): string {
  return join(projectRoot, target === "claude" ? ".claude" : ".agents", "skills", "ezy");
}

function readOrNull(path: string): string | null {
  try {
    return readFileSync(path, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

function isSymlink(path: string): boolean {
  try {
    return lstatSync(path).isSymbolicLink();
  } catch {
    return false;
  }
}

export type AdapterInstallResult = {
  file: string;
  action: "installed" | "updated" | "unchanged" | "skipped-symlink";
  backup?: string;
};

/** Copies the adapter's SKILL.md into the project. Backs up a different copy first; never writes through a symlink. */
export function installAdapter(projectRoot: string, target: AdapterTarget, sourceDir: string): AdapterInstallResult {
  const dir = adapterTargetDir(projectRoot, target);
  const file = join(dir, "SKILL.md");
  // A linked folder (for example this repository's own builder setup) belongs to someone else.
  if (isSymlink(dir)) return { file, action: "skipped-symlink" };

  const wanted = readFileSync(join(sourceDir, "SKILL.md"), "utf8");
  const existing = readOrNull(file);
  if (existing === wanted) return { file, action: "unchanged" };

  let backup: string | undefined;
  if (existing !== null) {
    const backupDir = join(projectRoot, ".ezy", "backups");
    mkdirSync(backupDir, { recursive: true });
    backup = join(backupDir, `SKILL.md.${target}.${new Date().toISOString().replace(/[:.]/g, "-")}`);
    writeFileSync(backup, existing, "utf8");
  }
  mkdirSync(dir, { recursive: true });
  writeFileSync(file, wanted, "utf8");
  return { file, action: existing === null ? "installed" : "updated", ...(backup ? { backup } : {}) };
}

export type AdapterState = "current" | "outdated" | "missing" | "linked";

export function adapterStatus(projectRoot: string, sourceDir: string): Record<AdapterTarget, AdapterState> {
  const wanted = readFileSync(join(sourceDir, "SKILL.md"), "utf8");
  const state = (target: AdapterTarget): AdapterState => {
    const dir = adapterTargetDir(projectRoot, target);
    if (isSymlink(dir)) return "linked";
    const existing = readOrNull(join(dir, "SKILL.md"));
    if (existing === null) return "missing";
    return existing === wanted ? "current" : "outdated";
  };
  return { claude: state("claude"), agents: state("agents") };
}
