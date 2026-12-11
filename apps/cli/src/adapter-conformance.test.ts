import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const repoRoot = join(fileURLToPath(new URL(".", import.meta.url)), "../../..");

function extractHelpUsageCommands(help: string): Set<string> {
  const usage = help.split("Commands:")[0] ?? "";
  const cmds = new Set<string>();
  const re = /^\s+ezy\s+([a-z][a-z0-9-]*)/gm;
  let m: RegExpExecArray | null;
  while ((m = re.exec(usage)) !== null) {
    const name = m[1];
    if (name && name !== "help" && !name.startsWith("-")) cmds.add(name);
  }
  return cmds;
}

function extractSkillCommands(md: string): Set<string> {
  const cmds = new Set<string>();
  const re = /`ezy\s+([a-z][a-z0-9-]*)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(md)) !== null) {
    const name = m[1];
    if (name && !name.startsWith("-")) cmds.add(name);
  }
  return cmds;
}

describe("adapter conformance (Step 15)", () => {
  it("CLI help command list and skills/ezy/SKILL.md named commands match", () => {
    const indexContent = readFileSync(join(repoRoot, "apps/cli/src/index.ts"), "utf8");
    const helpMatch = /const HELP = `([\s\S]*?)`;/.exec(indexContent);
    expect(helpMatch).toBeTruthy();
    const helpText = helpMatch![1] ?? "";
    const skillContent = readFileSync(join(repoRoot, "skills/ezy/SKILL.md"), "utf8");

    const helpCmds = extractHelpUsageCommands(helpText);
    const skillCmds = extractSkillCommands(skillContent);

    const inSkillNotHelp = [...skillCmds].filter((c) => !helpCmds.has(c)).sort();
    const inHelpNotSkill = [...helpCmds].filter((c) => !skillCmds.has(c)).sort();

    expect({ inSkillNotHelp, inHelpNotSkill }).toEqual({ inSkillNotHelp: [], inHelpNotSkill: [] });
  });
});
