import { execFileSync } from "node:child_process";
import { platform, release } from "node:os";
import { findProjectRoot } from "./find-project-root.js";
import type { DoctorCheck, DoctorReport } from "./types.js";
import type { SkillSource, SourceResult } from "./skill-source.js";
import { SkillsShSource } from "./skills-sh-source.js";
import { GitHubSkillSource } from "./github-skill-source.js";

function tryVersion(command: string, args: string[]): string | null {
  try {
    return execFileSync(command, args, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 5000,
      // Windows tools are often .cmd shims (pnpm.cmd), which need a shell to resolve.
      shell: process.platform === "win32",
    }).trim();
  } catch {
    return null;
  }
}

export type DoctorOptions = {
  cwd?: string;
  /** Skip remote source health checks (no network). */
  skipRemote?: boolean;
  fetchImpl?: typeof fetch;
  /** Override the remote sources to probe. */
  sources?: SkillSource[];
};

function defaultDoctorSources(): SkillSource[] {
  return [new SkillsShSource(), new GitHubSkillSource()];
}

function sourceStatusToDoctorStatus(state: SourceResult["state"]): "ok" | "warn" {
  return state === "available" ? "ok" : "warn";
}

export async function runDoctor(options: DoctorOptions = {}): Promise<DoctorReport> {
  const cwd = options.cwd ?? process.cwd();
  const checks: DoctorCheck[] = [];

  const major = Number(process.versions.node.split(".")[0] ?? 0);
  checks.push({
    id: "node",
    label: "Node.js",
    status: major >= 20 ? "ok" : "fail",
    detail: major >= 20 ? process.version : `${process.version} (Node 20+ required)`,
  });

  const pnpmVersion = tryVersion("pnpm", ["--version"]);
  checks.push({
    id: "pnpm",
    label: "pnpm",
    status: pnpmVersion ? "ok" : "warn",
    detail: pnpmVersion ?? "not found on PATH (recommended for this project)",
  });

  const gitVersion = tryVersion("git", ["--version"]);
  checks.push({
    id: "git",
    label: "Git",
    status: gitVersion ? "ok" : "warn",
    detail: gitVersion ?? "not found on PATH",
  });

  checks.push({
    id: "os",
    label: "Operating system",
    status: "ok",
    detail: `${platform()} ${release()}`,
  });

  const projectRoot = findProjectRoot(cwd);
  checks.push({
    id: "project-root",
    label: "Project root",
    status: projectRoot ? "ok" : "warn",
    detail: projectRoot ?? `no project markers found from ${cwd}`,
  });

  if (!options.skipRemote) {
    const sources = options.sources ?? defaultDoctorSources();
    const results = await Promise.all(
      sources.map(async (source) => {
        try {
          return await source.discover("skill", options.fetchImpl ? { fetchImpl: options.fetchImpl } : undefined);
        } catch (err) {
          return {
            source: source.name,
            state: "error" as const,
            hits: [],
            error: err instanceof Error ? err.message : String(err),
          };
        }
      }),
    );
    for (const r of results) {
      checks.push({
        id: `source-${r.source}`,
        label: `Skill source: ${r.source}`,
        status: sourceStatusToDoctorStatus(r.state),
        detail: r.state + (r.error ? ` (${r.error})` : ""),
      });
    }
  }

  const ok = checks.every((c) => c.status !== "fail");
  return { checks, ok };
}
