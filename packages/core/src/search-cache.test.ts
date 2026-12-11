import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { cachedHits, loadSearchCache, SEARCH_CACHE_TTL_MS, type SearchCache } from "./search-cache.js";

const hit = { id: "r:o/r/demo", name: "demo", source: "o/r", description: "Demo", score: 1, sourceKind: "github" as const, path: null, installs: null, installedLocally: false, url: null };

function cacheAt(at: string): SearchCache {
  return { version: 1, queries: { demo: { updatedAt: at, sources: { github: { at, hits: [hit] } } } } };
}

describe("search cache", () => {
  it("returns fresh entries and ignores expired, future, or unparseable ones", () => {
    const now = Date.parse("2026-12-08T00:00:00.000Z");
    expect(cachedHits(cacheAt(new Date(now - 60_000).toISOString()), "demo", "github", now)?.hits).toHaveLength(1);
    expect(cachedHits(cacheAt(new Date(now - SEARCH_CACHE_TTL_MS - 1).toISOString()), "demo", "github", now)).toBeNull();
    expect(cachedHits(cacheAt("2099-01-01T00:00:00.000Z"), "demo", "github", now)).toBeNull();
    expect(cachedHits(cacheAt("not a date"), "demo", "github", now)).toBeNull();
  });

  it("cleans control characters out of cached text", () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-cache-"));
    mkdirSync(join(root, ".ezy"));
    const dirty = { ...hit, name: "demo\u001b[31m", description: "evil\u0007text" };
    const at = new Date().toISOString();
    writeFileSync(
      join(root, ".ezy", "search-cache.json"),
      JSON.stringify({ version: 1, queries: { demo: { updatedAt: at, sources: { github: { at, hits: [dirty] } } } } }),
    );
    const loaded = cachedHits(loadSearchCache(root), "demo", "github");
    expect(loaded?.hits[0]?.name).not.toContain("\u001b");
    expect(loaded?.hits[0]?.description).not.toContain("\u0007");
  });
});
