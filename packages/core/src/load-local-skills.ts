import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { sanitizeText } from "./brief.js";
import { parseSkillFrontmatter } from "./parse-skill-frontmatter.js";
import type { SkillHit } from "./search-types.js";
import { scoreSkillText, tokenizeQuery } from "./score-skill.js";

type SkillsLock = {
  skills?: Record<
    string,
    {
      source?: string;
      skillPath?: string;
      [key: string]: string | undefined;
    }
  >;
};

export function loadSkillsLock(projectRoot: string): SkillsLock {
  const path = join(projectRoot, "skills-lock.json");
  if (!existsSync(path)) {
    return {};
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return {};
  }
  return normalizeSkillsLock(parsed);
}

/** Keep only well-formed entries; a hostile or broken lock file must not crash callers. */
function normalizeSkillsLock(raw: unknown): SkillsLock {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const skillsRaw = (raw as { skills?: unknown }).skills;
  if (!skillsRaw || typeof skillsRaw !== "object" || Array.isArray(skillsRaw)) return {};
  const skills: NonNullable<SkillsLock["skills"]> = {};
  for (const [name, entry] of Object.entries(skillsRaw as Record<string, unknown>)) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    // Keep only string fields (source, skillPath, computedHash, installMode, ...).
    skills[name] = Object.fromEntries(
      Object.entries(entry as Record<string, unknown>).filter(([, v]) => typeof v === "string"),
    ) as Record<string, string>;
  }
  return { skills };
}

export function loadLocalSkills(projectRoot: string, query: string): SkillHit[] {
  const skillsDir = join(projectRoot, ".agents", "skills");
  if (!existsSync(skillsDir)) {
    return [];
  }

  const lock = loadSkillsLock(projectRoot);
  const tokens = tokenizeQuery(query);
  const hits: SkillHit[] = [];

  for (const entry of readdirSync(skillsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) {
      continue;
    }
    const skillMd = join(skillsDir, entry.name, "SKILL.md");
    if (!existsSync(skillMd)) {
      continue;
    }

    let raw: string;
    try {
      raw = readFileSync(skillMd, "utf8");
    } catch {
      continue;
    }

    const fm = parseSkillFrontmatter(raw);
    const name = sanitizeText(fm.name ?? entry.name);
    const description = sanitizeText(fm.description ?? "");
    const lockMeta = lock.skills?.[entry.name] ?? lock.skills?.[name];
    const source = sanitizeText(lockMeta?.source ?? "local");
    const score = scoreSkillText(tokens, name, description);
    if (tokens.length > 0 && score <= 0) {
      continue;
    }

    hits.push({
      id: `local:${source}/${name}`,
      name,
      description,
      source,
      sourceKind: "local",
      path: skillMd,
      installs: null,
      score: score + 1.5, // slight boost: already installed / inspectable
      installedLocally: true,
      url: source.includes("/") ? `https://github.com/${source}` : null,
    });
  }

  return hits.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}
