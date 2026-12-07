import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, parse, resolve } from "node:path";

const MARKERS = ["package.json", "pnpm-workspace.yaml", "turbo.json", "nx.json"] as const;

function hasWorkspaceSkillsRoot(dir: string): boolean {
  return existsSync(join(dir, ".agents", "skills")) || existsSync(join(dir, "pnpm-workspace.yaml"));
}

function hasProjectMarker(dir: string): boolean {
  return MARKERS.some((marker) => existsSync(join(dir, marker)));
}

export type FindProjectRootOptions = {
  /** Home folder boundary; defaults to os.homedir(). */
  homeDir?: string;
};

/**
 * Walk upward from startDir looking for common project markers.
 * Prefers the nearest ancestor with `.agents/skills` or `pnpm-workspace.yaml`
 * (monorepo root). Otherwise returns the nearest directory with a project marker.
 *
 * The walk stops at the git repository root (a directory containing `.git`) and
 * at the home folder. The home folder is never chosen for a start directory below
 * it, so a global `~/.agents/skills` cannot turn `~` into the project root.
 * Returns null when nothing is found.
 */
export function findProjectRoot(startDir: string, options: FindProjectRootOptions = {}): string | null {
  const start = resolve(startDir);
  const home = resolve(options.homeDir ?? homedir());
  const { root } = parse(start);
  let current = start;
  let markerRoot: string | null = null;

  for (;;) {
    const isHomeAboveStart = current === home && current !== start;
    if (!isHomeAboveStart) {
      if (hasWorkspaceSkillsRoot(current)) {
        return current;
      }
      if (markerRoot === null && hasProjectMarker(current)) {
        markerRoot = current;
      }
    }
    if (current === root || current === home || existsSync(join(current, ".git"))) {
      return markerRoot;
    }
    current = dirname(current);
  }
}
