import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { sanitizeText } from "./brief.js";
import { parseSkillFrontmatter } from "./parse-skill-frontmatter.js";
import type { SkillHit } from "./search-types.js";
import { scoreSkillText, tokenizeQuery } from "./score-skill.js";

/** Resolve the repository-owned curated skill catalog directory. */
export function resolveCuratedCatalogDir(startDir?: string): string | null {
  const envDir = process.env.MAKE_IT_EZY_CATALOG_DIR?.trim();
  if (envDir && existsSync(envDir)) return envDir;

  // Walk up from the module location looking for a `catalog` directory.
  let current = startDir ?? dirname(fileURLToPath(import.meta.url));
  for (let i = 0; i < 8; i++) {
    const candidate = join(current, "catalog");
    if (existsSync(candidate)) return candidate;
    const parent = dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return null;
}

function skillDirsFromCatalog(dir: string): string[] {
  const out: string[] = [];
  const scan = (base: string): void => {
    let entries: { name: string; isDirectory: () => boolean }[];
    try {
      entries = readdirSync(base, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      if (!/^[A-Za-z0-9_.-]+$/.test(entry.name)) continue;
      const full = join(base, entry.name);
      if (existsSync(join(full, "SKILL.md"))) out.push(full);
    }
  };

  scan(dir);
  const skillsSubdir = join(dir, "skills");
  if (existsSync(skillsSubdir)) scan(skillsSubdir);
  return out;
}

export function loadCuratedSkills(query: string, catalogDir?: string | null): SkillHit[] {
  const dir = catalogDir === undefined ? resolveCuratedCatalogDir() : catalogDir;
  if (!dir || !existsSync(dir)) return [];

  const tokens = tokenizeQuery(query);
  const hits: SkillHit[] = [];

  for (const skillDir of skillDirsFromCatalog(dir)) {
    const skillMd = join(skillDir, "SKILL.md");
    let raw: string;
    try {
      raw = readFileSync(skillMd, "utf8");
    } catch {
      continue;
    }

    const fm = parseSkillFrontmatter(raw);
    const fallbackName = basename(skillDir) || "skill";
    const name = sanitizeText(fm.name ?? fallbackName);
    const description = sanitizeText(fm.description ?? "");
    const score = scoreSkillText(tokens, name, description);
    if (tokens.length > 0 && score <= 0) continue;

    hits.push({
      id: `curated:${name}`,
      name,
      description,
      source: "curated",
      sourceKind: "curated",
      path: skillMd,
      installs: null,
      score: score + 1.0,
      installedLocally: true,
      url: null,
    });
  }

  return hits.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}
