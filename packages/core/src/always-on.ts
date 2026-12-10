import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { parseHostSkills, type HostSkillOptions } from "./host-skills.js";

/**
 * Always-on skills (decision H): skills the project owner wants in every task,
 * such as a workflow and behavior guidelines. The owner writes `.ezy/always-on.json`;
 * Ezy lists these skills in every handoff, so the strict rules cover them.
 */
export const ALWAYS_ON_FILE = ".ezy/always-on.json";
const MAX_ALWAYS_ON = 10;
const SKILL_NAME = /^[a-z0-9][a-z0-9-]{0,63}$/;

export type AlwaysOn = { skills: string[]; error?: string };

export function readAlwaysOn(projectRoot: string): AlwaysOn {
  let raw: string;
  try {
    raw = readFileSync(join(projectRoot, ALWAYS_ON_FILE), "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return { skills: [] };
    return { skills: [], error: `${ALWAYS_ON_FILE}: ${error instanceof Error ? error.message : String(error)}` };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { skills: [], error: `${ALWAYS_ON_FILE}: not valid JSON` };
  }
  const obj = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
  if (obj?.version !== 1) return { skills: [], error: `${ALWAYS_ON_FILE}: version must be 1` };
  if (!Array.isArray(obj.skills)) return { skills: [], error: `${ALWAYS_ON_FILE}: skills must be a list of skill names` };
  if (obj.skills.length > MAX_ALWAYS_ON) {
    return { skills: [], error: `${ALWAYS_ON_FILE}: at most ${String(MAX_ALWAYS_ON)} skills` };
  }
  const skills: string[] = [];
  for (const [i, name] of obj.skills.entries()) {
    if (typeof name !== "string" || !SKILL_NAME.test(name)) {
      return {
        skills: [],
        error: `${ALWAYS_ON_FILE}: skills[${String(i)}] must be a skill folder name (lowercase letters, digits, hyphens)`,
      };
    }
    if (!skills.includes(name)) skills.push(name);
  }
  return { skills };
}

/** local: in the project's .agents/skills or .claude/skills; host: declared or in the global skill folders; missing: neither. */
export function skillAvailability(
  name: string,
  projectRoot: string,
  options: HostSkillOptions = {},
): "local" | "host" | "missing" {
  if (
    existsSync(join(projectRoot, ".agents", "skills", name, "SKILL.md")) ||
    existsSync(join(projectRoot, ".claude", "skills", name, "SKILL.md"))
  ) {
    return "local";
  }
  const declared = (options.hostSkills ?? parseHostSkills(process.env.EZY_HOST_SKILLS)).map((s) => s.toLowerCase());
  const home = options.homeDir ?? homedir();
  if (
    declared.includes(name.toLowerCase()) ||
    existsSync(join(home, ".claude", "skills", name, "SKILL.md")) ||
    existsSync(join(home, ".agents", "skills", name, "SKILL.md"))
  ) {
    return "host";
  }
  return "missing";
}
