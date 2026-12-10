import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const repoRoot = join(fileURLToPath(new URL(".", import.meta.url)), "..");

/** Skill names the router tells an agent to use: backticked names in its table rows. */
function routedSkills(md: string): string[] {
  const names = new Set<string>();
  for (const line of md.split("\n")) {
    if (!line.startsWith("|")) continue;
    for (const m of line.matchAll(/`([a-z][a-z0-9-]*)`/g)) if (m[1]) names.add(m[1]);
  }
  return [...names].sort();
}

describe("builder-skill-router", () => {
  it("routes only to skills that are pinned in skills-lock.json or owned by this repo", () => {
    const router = readFileSync(join(repoRoot, "skills/builder-skill-router/SKILL.md"), "utf8");
    const lock = JSON.parse(readFileSync(join(repoRoot, "skills-lock.json"), "utf8")) as { skills: Record<string, unknown> };
    const repoOwned = readdirSync(join(repoRoot, "skills"));
    const known = new Set([...Object.keys(lock.skills), ...repoOwned]);
    const unknown = routedSkills(router).filter((n) => !known.has(n));
    expect(unknown).toEqual([]);
  });
});
