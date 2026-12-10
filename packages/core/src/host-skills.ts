import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import type { Contractor } from "./contractors.js";
import { isSkillInstalledLocally } from "./install.js";

/** Where a contractor's skills can be found. Availability only; never trust. */
export type ContractorAvailability = "local" | "host" | "missing";

export type HostSkillOptions = {
  /** Home directory for the global skill folders. Default: os.homedir(). */
  homeDir?: string;
  /** Skill names the host agent says it provides. Default: EZY_HOST_SKILLS. */
  hostSkills?: string[];
};

/** Parse a comma-separated skill list such as EZY_HOST_SKILLS. */
export function parseHostSkills(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Documented global skill folders only; host plugin caches are not scanned. */
function isGlobalSkill(name: string, homeDir: string): boolean {
  return (
    existsSync(join(homeDir, ".claude", "skills", name, "SKILL.md")) ||
    existsSync(join(homeDir, ".agents", "skills", name, "SKILL.md"))
  );
}

/** The skill names that must all be present for the contractor to be usable. */
export function contractorRequiredSkills(contractor: Contractor): string[] {
  return contractor.memberSkills?.length ? contractor.memberSkills : [contractor.name];
}

/**
 * local: in the project's .agents/skills (the contractor itself or all its member skills).
 * host: all required skills declared by the host or present in ~/.claude/skills or ~/.agents/skills.
 * missing: otherwise. A partial member set counts as missing.
 */
export function contractorAvailability(
  contractor: Contractor,
  cwd: string,
  options: HostSkillOptions = {},
): ContractorAvailability {
  const required = contractorRequiredSkills(contractor);
  if (
    isSkillInstalledLocally(contractor.name, cwd) ||
    required.every((name) => isSkillInstalledLocally(name, cwd))
  ) {
    return "local";
  }
  const declared = new Set(
    (options.hostSkills ?? parseHostSkills(process.env.EZY_HOST_SKILLS)).map((s) => s.toLowerCase()),
  );
  const homeDir = options.homeDir ?? homedir();
  if (required.every((name) => declared.has(name.toLowerCase()) || isGlobalSkill(name, homeDir))) {
    return "host";
  }
  return "missing";
}
