import { findProjectRoot } from "./find-project-root.js";
import { loadLocalSkills } from "./load-local-skills.js";
import { loadCuratedSkills } from "./load-curated-skills.js";
import { cachedHits, loadSearchCache, rememberHits, saveSearchCache } from "./search-cache.js";
import type { SearchReport, SkillHit } from "./search-types.js";
import type { SkillSource, SourceResult, SourceState } from "./skill-source.js";
import { SkillsShSource } from "./skills-sh-source.js";
import { GitHubSkillSource } from "./github-skill-source.js";

export type SearchOptions = {
  cwd?: string;
  /** Skip remote skill discovery entirely (no network, no cache). */
  localOnly?: boolean;
  /** Skip local .agents/skills. */
  remoteOnly?: boolean;
  limit?: number;
  fetchImpl?: typeof fetch;
  /** Discovery sources. Defaults to skills.sh (optional) + GitHub. */
  sources?: SkillSource[];
};

function defaultSources(): SkillSource[] {
  return [new SkillsShSource(), new GitHubSkillSource()];
}

/** A source must never reject — a broken provider degrades, it does not crash search. */
async function runSource(
  source: SkillSource,
  query: string,
  limit: number,
  fetchImpl?: typeof fetch,
): Promise<SourceResult> {
  try {
    return await source.discover(query, fetchImpl ? { limit, fetchImpl } : { limit });
  } catch (err) {
    return {
      source: source.name,
      state: "error",
      hits: [],
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

function mergeHits(local: SkillHit[], remote: SkillHit[]): SkillHit[] {
  const byKey = new Map<string, SkillHit>();
  const keyFor = (hit: SkillHit): string => `${hit.source}/${hit.name}`.toLowerCase();
  const nameKey = (hit: SkillHit): string => hit.name.toLowerCase();

  for (const hit of local) {
    byKey.set(keyFor(hit), hit);
  }

  // Secondary index by name for stable merge when local provenance is generic/missing (e.g. lockless local skill).
  const byName = new Map<string, string>();
  for (const [k, hit] of byKey) {
    const nk = nameKey(hit);
    if (!byName.has(nk)) byName.set(nk, k);
  }

  for (const hit of remote) {
    const key = keyFor(hit);
    let existingKey = byKey.has(key) ? key : undefined;
    if (!existingKey) {
      const nk = nameKey(hit);
      const nameMatchKey = byName.get(nk);
      if (nameMatchKey) {
        const nameMatch = byKey.get(nameMatchKey);
        // Merge by name to avoid dups when local identity is generic (lockless) or same skill appears from another source.
        if (nameMatch && (nameMatch.source === "local" || nameMatch.sourceKind === "local" || nameMatch.sourceKind === "curated")) {
          existingKey = nameMatchKey;
        }
      }
    }

    if (existingKey) {
      const existing = byKey.get(existingKey);
      if (!existing) continue;
      const existingGeneric = existing.source === "local";
      byKey.set(existingKey, {
        ...existing,
        // Preserve better provenance when local lock metadata was missing.
        source: existingGeneric && hit.source && hit.source !== "local" ? hit.source : existing.source,
        installs: hit.installs ?? existing.installs,
        url: existing.url ?? hit.url,
        score: Math.max(existing.score, hit.score) + 1,
        description: existing.description || hit.description,
      });
    } else {
      byKey.set(key, hit);
      const nk = nameKey(hit);
      if (!byName.has(nk)) byName.set(nk, key);
    }
  }

  return [...byKey.values()].sort(
    (a, b) => b.score - a.score || (b.installs ?? 0) - (a.installs ?? 0) || a.name.localeCompare(b.name),
  );
}

export async function searchSkills(query: string, options: SearchOptions = {}): Promise<SearchReport> {
  const trimmed = query.trim();
  const notes: string[] = [
    "Discovery only — nothing was installed.",
    "Inspect a skill before use. Popularity is not safety.",
  ];

  if (!trimmed) {
    return {
      query: trimmed,
      hits: [],
      localCount: 0,
      curatedCount: 0,
      remoteCount: 0,
      remoteError: null,
      sourceStates: {},
      notes: [...notes, "Provide a search query, e.g. ezy search \"frontend design\"."],
    };
  }

  const cwd = options.cwd ?? process.cwd();
  const projectRoot = findProjectRoot(cwd) ?? cwd;
  const limit = options.limit ?? 12;

  const localSkills = options.remoteOnly ? [] : loadLocalSkills(projectRoot, trimmed);
  const curatedSkills = options.remoteOnly ? [] : loadCuratedSkills(trimmed);
  const local = [...localSkills, ...curatedSkills];
  let remote: SkillHit[] = [];
  const sourceStates: Record<string, SourceState> = {};
  let remoteError: string | null = null;

  if (!options.localOnly) {
    const sources = options.sources ?? defaultSources();
    const results = await Promise.all(sources.map((s) => runSource(s, trimmed, limit, options.fetchImpl)));

    const cache = loadSearchCache(projectRoot);
    let cacheChanged = false;
    for (const r of results) {
      sourceStates[r.source] = r.state;
      if (r.state === "available") {
        remote.push(...r.hits);
        if (r.hits.length > 0) {
          rememberHits(cache, trimmed, r.source, r.hits);
          cacheChanged = true;
        }
        continue;
      }
      // Source failed — fall back to its previously discovered hits, if any.
      const cached = cachedHits(cache, trimmed, r.source);
      if (cached && cached.hits.length > 0) {
        remote.push(...cached.hits);
        notes.push(`Using cached ${r.source} results from ${cached.at} (source is ${r.state}).`);
      }
      if (r.error) {
        notes.push(`${r.source} search: ${r.state} (${r.error})`);
      }
    }
    if (cacheChanged) saveSearchCache(projectRoot, cache);

    // remoteError reports whole-discovery degradation: set only when no source succeeded.
    if (!results.some((r) => r.state === "available")) {
      remoteError = results.find((r) => r.error)?.error ?? null;
    }
  } else {
    notes.push("Local-only mode: remote sources were not queried.");
  }

  // Mark remote hits that are also installed locally (match by name; lockless local skills may lack source provenance).
  const localKeys = new Set(local.map((h) => `${h.source}/${h.name}`.toLowerCase()));
  const localNameSet = new Set(local.map((h) => h.name.toLowerCase()));
  remote = remote.map((hit) => ({
    ...hit,
    installedLocally:
      localKeys.has(`${hit.source}/${hit.name}`.toLowerCase()) || localNameSet.has(hit.name.toLowerCase()),
  }));

  const merged = mergeHits(local, remote).slice(0, limit);

  return {
    query: trimmed,
    hits: merged,
    localCount: localSkills.length,
    curatedCount: curatedSkills.length,
    remoteCount: remote.length,
    remoteError,
    sourceStates,
    notes,
  };
}
