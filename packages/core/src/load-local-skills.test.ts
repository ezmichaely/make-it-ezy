import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadLocalSkills, loadSkillsLock } from "./load-local-skills.js";

function projectWithSkill(lock: string): string {
  const root = mkdtempSync(join(tmpdir(), "ezy-lock-"));
  const dir = join(root, ".agents", "skills", "demo");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "SKILL.md"), "---\nname: demo\ndescription: Demo skill\n---\n");
  writeFileSync(join(root, "skills-lock.json"), lock);
  return root;
}

describe("loadSkillsLock", () => {
  it("drops malformed entries instead of crashing", () => {
    const root = projectWithSkill(JSON.stringify({ skills: { demo: { source: 123 }, bad: "x", ok: { source: "o/r", computedHash: "abc", n: 1 } } }));
    expect(loadSkillsLock(root)).toEqual({ skills: { demo: {}, ok: { source: "o/r", computedHash: "abc" } } });
    const hits = loadLocalSkills(root, "demo");
    expect(hits).toHaveLength(1);
    expect(hits[0]?.source).toBe("local");
  });

  it("ignores a lock file with the wrong shape", () => {
    const root = projectWithSkill(JSON.stringify({ skills: [1, 2] }));
    expect(loadSkillsLock(root)).toEqual({});
    expect(() => loadLocalSkills(root, "demo")).not.toThrow();
  });
});
