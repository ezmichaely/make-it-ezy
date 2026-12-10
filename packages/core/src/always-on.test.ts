import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readAlwaysOn, skillAvailability } from "./always-on.js";
import { composeHandoffFromItems } from "./handoff.js";

function project(alwaysOn?: unknown): string {
  const root = mkdtempSync(join(tmpdir(), "ezy-always-on-"));
  writeFileSync(join(root, "package.json"), JSON.stringify({ name: "x" }));
  if (alwaysOn !== undefined) {
    mkdirSync(join(root, ".ezy"), { recursive: true });
    writeFileSync(join(root, ".ezy", "always-on.json"), typeof alwaysOn === "string" ? alwaysOn : JSON.stringify(alwaysOn));
  }
  return root;
}

function localSkill(root: string, dir: ".agents" | ".claude", name: string): void {
  mkdirSync(join(root, dir, "skills", name), { recursive: true });
  writeFileSync(join(root, dir, "skills", name, "SKILL.md"), `---\nname: ${name}\n---\n`);
}

const noHost = { homeDir: mkdtempSync(join(tmpdir(), "ezy-home-")), hostSkills: [] as string[] };

describe("readAlwaysOn", () => {
  it("no file → no skills and no error", () => {
    expect(readAlwaysOn(project())).toEqual({ skills: [] });
  });

  it("reads the owner's list", () => {
    expect(readAlwaysOn(project({ version: 1, skills: ["using-superpowers", "ponytail"] })).skills).toEqual(["using-superpowers", "ponytail"]);
  });

  it("rejects a bad file with a reason instead of guessing", () => {
    expect(readAlwaysOn(project("{not json")).error).toContain(".ezy/always-on.json");
    expect(readAlwaysOn(project({ version: 2, skills: [] })).error).toContain("version");
    expect(readAlwaysOn(project({ version: 1, skills: ["Bad Name!"] })).error).toContain("skills[0]");
    expect(readAlwaysOn(project({ version: 1, skills: Array.from({ length: 11 }, (_, i) => `s${String(i)}`) })).error).toContain("at most 10");
  });

  it("drops duplicates", () => {
    expect(readAlwaysOn(project({ version: 1, skills: ["ponytail", "ponytail"] })).skills).toEqual(["ponytail"]);
  });
});

describe("skillAvailability", () => {
  it("local in .agents/skills or .claude/skills, host when declared, else missing", () => {
    const root = project();
    localSkill(root, ".agents", "ponytail");
    localSkill(root, ".claude", "karpathy-guidelines");
    expect(skillAvailability("ponytail", root, noHost)).toBe("local");
    expect(skillAvailability("karpathy-guidelines", root, noHost)).toBe("local");
    expect(skillAvailability("using-superpowers", root, { ...noHost, hostSkills: ["using-superpowers"] })).toBe("host");
    expect(skillAvailability("other", root, noHost)).toBe("missing");
  });
});

describe("always-on skills in the handoff", () => {
  it("lists them under SKILLS after the workflow owner, marks missing ones, and adds a checklist line", () => {
    const root = project({ version: 1, skills: ["ponytail", "karpathy-guidelines"] });
    localSkill(root, ".agents", "ponytail");
    const report = composeHandoffFromItems("x", { recommended: [], optional: [] }, { cwd: root, ...noHost });
    const skills = report.prompt.slice(report.prompt.indexOf("SKILLS"));
    expect(skills).toContain("- ponytail (always on, set by the owner; use in every stage)");
    expect(skills).toContain("- karpathy-guidelines (always on, set by the owner; use in every stage) — not installed; tell the person");
    expect(report.checklist).toContain("Always-on skill not installed: karpathy-guidelines");
  });

  it("an unreadable always-on file is shown, never dropped silently", () => {
    const root = project("{not json");
    const report = composeHandoffFromItems("x", { recommended: [], optional: [] }, { cwd: root, ...noHost });
    expect(report.prompt).toContain(".ezy/always-on.json could not be read");
  });

  it("no file → the handoff is unchanged", () => {
    const report = composeHandoffFromItems("x", { recommended: [], optional: [] }, { cwd: project(), ...noHost });
    expect(report.prompt).not.toContain("always on");
  });
});
