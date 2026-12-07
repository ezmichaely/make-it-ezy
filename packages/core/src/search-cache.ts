import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { sanitizeText } from "./brief.js";
import type { SkillHit } from "./search-types.js";

/**
 * Small per-project fallback cache of remote discovery results.
 *
 * Purpose (local-first): when a remote source is unavailable, previously
 * discovered skills stay usable. The cache is only read when a source fails
 * and only written when a source succeeds; `--local-only` never touches it.
 */
const MAX_QUERIES = 50;
/** Cached remote hits older than this are ignored (a stale or planted cache must not live forever). */
export const SEARCH_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export type CachedSourceHits = {
  at: string;
  hits: SkillHit[];
};

export type SearchCacheQuery = {
  updatedAt: string;
  sources: Record<string, CachedSourceHits>;
};

export type SearchCache = {
  version: 1;
  queries: Record<string, SearchCacheQuery>;
};

export function searchCachePath(projectRoot: string): string {
  return join(projectRoot, ".ezy", "search-cache.json");
}

function normalizeQuery(query: string): string {
  return query.trim().toLowerCase();
}

function isValidHit(value: unknown): value is SkillHit {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const hit = value as Partial<SkillHit>;
  return (
    typeof hit.id === "string" &&
    typeof hit.name === "string" &&
    typeof hit.source === "string" &&
    typeof hit.score === "number"
  );
}

function sanitizeCachedHits(value: unknown): CachedSourceHits | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const entry = value as Partial<CachedSourceHits>;
  if (typeof entry.at !== "string" || !Array.isArray(entry.hits)) return null;
  // Cached text is untrusted file content: clean it like any other external text.
  const hits = entry.hits.filter(isValidHit).map((hit) => ({
    ...hit,
    name: sanitizeText(hit.name),
    source: sanitizeText(hit.source),
    ...(typeof hit.description === "string" ? { description: sanitizeText(hit.description) } : {}),
  }));
  return { at: entry.at, hits };
}

/** Load the cache defensively — a missing or corrupt file is never fatal. */
export function loadSearchCache(projectRoot: string): SearchCache {
  const empty: SearchCache = { version: 1, queries: {} };
  const path = searchCachePath(projectRoot);
  if (!existsSync(path)) return empty;
  try {
    const parsed: unknown = JSON.parse(readFileSync(path, "utf8"));
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return empty;
    const record = parsed as { version?: unknown; queries?: unknown };
    if (record.version !== 1 || typeof record.queries !== "object" || record.queries === null || Array.isArray(record.queries)) {
      return empty;
    }
    const queries: Record<string, SearchCacheQuery> = {};
    for (const [query, entry] of Object.entries(record.queries as Record<string, unknown>)) {
      if (typeof entry !== "object" || entry === null || Array.isArray(entry)) continue;
      const candidate = entry as { updatedAt?: unknown; sources?: unknown };
      if (
        typeof candidate.updatedAt !== "string" ||
        typeof candidate.sources !== "object" ||
        candidate.sources === null ||
        Array.isArray(candidate.sources)
      ) {
        continue;
      }
      const sources: Record<string, CachedSourceHits> = {};
      for (const [source, hits] of Object.entries(candidate.sources as Record<string, unknown>)) {
        const clean = sanitizeCachedHits(hits);
        if (clean) sources[source] = clean;
      }
      queries[query] = { updatedAt: candidate.updatedAt, sources };
    }
    return { version: 1, queries };
  } catch {
    return empty;
  }
}

function prune(cache: SearchCache): void {
  const keys = Object.keys(cache.queries);
  if (keys.length <= MAX_QUERIES) return;
  const keep = new Set(
    keys
      .map((key) => ({ key, at: cache.queries[key]?.updatedAt ?? "" }))
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, MAX_QUERIES)
      .map((entry) => entry.key),
  );
  const pruned: Record<string, SearchCacheQuery> = {};
  for (const [key, value] of Object.entries(cache.queries)) {
    if (keep.has(key)) pruned[key] = value;
  }
  cache.queries = pruned;
}

/** Record a successful source result for this query. */
export function rememberHits(cache: SearchCache, query: string, source: string, hits: SkillHit[]): void {
  const key = normalizeQuery(query);
  const at = new Date().toISOString();
  const existing = cache.queries[key];
  cache.queries[key] = {
    updatedAt: at,
    sources: { ...(existing?.sources ?? {}), [source]: { at, hits } },
  };
  prune(cache);
}

/** Cached hits for a query+source, if any and not older than SEARCH_CACHE_TTL_MS. */
export function cachedHits(
  cache: SearchCache,
  query: string,
  source: string,
  now: number = Date.now(),
): CachedSourceHits | null {
  const entry = cache.queries[normalizeQuery(query)];
  const cached = entry?.sources[source];
  if (!cached || !Array.isArray(cached.hits)) return null;
  const at = Date.parse(cached.at);
  // Unparseable, expired, or future-dated (more than a day ahead) entries are ignored.
  if (Number.isNaN(at) || now - at > SEARCH_CACHE_TTL_MS || at - now > 24 * 60 * 60 * 1000) return null;
  return cached;
}

/** Persist the cache best-effort — cache IO must never break search. */
export function saveSearchCache(projectRoot: string, cache: SearchCache): void {
  try {
    const dir = join(projectRoot, ".ezy");
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    writeFileSync(searchCachePath(projectRoot), JSON.stringify(cache), "utf8");
  } catch {
    // best effort
  }
}
