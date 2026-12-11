import { describe, expect, it } from "vitest";
import { GitHubSkillSource } from "./github-skill-source.js";

const API = "https://api.github.com";
const RAW = "https://raw.githubusercontent.com";

const SKILL_MD = `---
name: frontend-design
description: Create distinctive frontend interfaces
---

# Frontend Design
`;

function jsonResponse(body: unknown, init: { status?: number } = {}): Response {
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { "Content-Type": "application/json" },
  });
}

function textResponse(body: string): Response {
  return new Response(body, { status: 200, headers: { "Content-Type": "text/plain" } });
}

/** Route fetch by URL: map of exact/prefix URL → handler. */
function router(routes: [string, (url: string) => Response | Promise<Response>][]): typeof fetch {
  const sorted = [...routes].sort((a, b) => b[0].length - a[0].length);
  const requested: string[] = [];
  const impl = async (input: string | URL | Request): Promise<Response> => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    requested.push(url);
    for (const [prefix, handler] of sorted) {
      if (url.startsWith(prefix)) return handler(url);
    }
    return jsonResponse({ message: "Not Found" }, { status: 404 });
  };
  return Object.assign(impl, { requested });
}

describe("GitHubSkillSource direct repository discovery", () => {
  it("discovers and validates SKILL.md files from an owner/repo query", async () => {
    const fetchImpl = router([
      [`${API}/repos/acme/toolkit`, () => jsonResponse({ full_name: "acme/toolkit", default_branch: "main" })],
      [`${API}/repos/acme/toolkit/git/trees/main`, () =>
        jsonResponse({
          tree: [
            { path: "skills/frontend-design/SKILL.md", type: "blob" },
            { path: "README.md", type: "blob" },
            { path: "skills/ui/SKILL.md", type: "blob" },
            { path: "skills/frontend-design/NOTES.md", type: "blob" },
          ],
        })],
      [`${RAW}/acme/toolkit/main/skills/frontend-design/SKILL.md`, () => textResponse(SKILL_MD)],
      [`${RAW}/acme/toolkit/main/skills/ui/SKILL.md`, () => textResponse(SKILL_MD)],
    ]);

    const source = new GitHubSkillSource();
    const result = await source.discover("acme/toolkit", { fetchImpl });

    expect(result.state).toBe("available");
    expect(result.error).toBeNull();
    expect(result.hits).toHaveLength(2);
    const hit = result.hits[0];
    expect(hit?.name).toBe("frontend-design");
    expect(hit?.source).toBe("acme/toolkit");
    expect(hit?.sourceKind).toBe("github");
    expect(hit?.path).toBe("skills/frontend-design/SKILL.md");
    expect(hit?.url).toBe("https://github.com/acme/toolkit/blob/main/skills/frontend-design/SKILL.md");
    expect(hit?.installedLocally).toBe(false);
  });

  it("accepts a github.com URL as the query", async () => {
    const fetchImpl = router([
      [`${API}/repos/acme/toolkit`, () => jsonResponse({ default_branch: "main" })],
      [`${API}/repos/acme/toolkit/git/trees/main`, () =>
        jsonResponse({ tree: [{ path: "skills/frontend-design/SKILL.md", type: "blob" }] })],
      [`${RAW}/acme/toolkit/main/skills/frontend-design/SKILL.md`, () => textResponse(SKILL_MD)],
    ]);

    const source = new GitHubSkillSource();
    const result = await source.discover("https://github.com/acme/toolkit", { fetchImpl });
    expect(result.state).toBe("available");
    expect(result.hits[0]?.source).toBe("acme/toolkit");
  });

  it("skips SKILL.md files without valid Agent Skill frontmatter", async () => {
    const fetchImpl = router([
      [`${API}/repos/acme/toolkit`, () => jsonResponse({ default_branch: "main" })],
      [`${API}/repos/acme/toolkit/git/trees/main`, () =>
        jsonResponse({
          tree: [
            { path: "skills/valid/SKILL.md", type: "blob" },
            { path: "skills/not-a-skill/SKILL.md", type: "blob" },
          ],
        })],
      [`${RAW}/acme/toolkit/main/skills/valid/SKILL.md`, () => textResponse(SKILL_MD)],
      [`${RAW}/acme/toolkit/main/skills/not-a-skill/SKILL.md`, () => textResponse("# Just markdown\n")],
    ]);

    const source = new GitHubSkillSource();
    const result = await source.discover("acme/toolkit", { fetchImpl });
    expect(result.hits).toHaveLength(1);
    expect(result.hits[0]?.name).toBe("frontend-design");
  });

  it("rejects malformed repository references without treating them as repos", async () => {
    const fetchImpl = router([[`${API}/search/code`, () => jsonResponse({ total_count: 0, items: [] })]]);
    const source = new GitHubSkillSource({ token: "t" });
    const bad = ["..%2F..%2Fetc", "not-a-repo", "https://evil.example/acme/toolkit"];
    for (const query of bad) {
      // Not github.com repo-shaped → code-search path; still must not throw.
      const result = await source.discover(query, { fetchImpl });
      expect(result.state).toBe("available");
    }
    const requested = (fetchImpl as unknown as { requested: string[] }).requested;
    expect(requested.every((u) => u.startsWith(`${API}/search/code`))).toBe(true);
    expect(requested.some((u) => new URL(u).pathname.startsWith("/repos/"))).toBe(false);
  });

  it("reports not found (no code-search rewrite) when an explicit repository does not exist", async () => {
    const fetchImpl = router([[`${API}/search/code`, () => jsonResponse({ total_count: 0, items: [] })]]);
    const source = new GitHubSkillSource({ token: "t" });
    const result = await source.discover("acme/does-not-exist", { fetchImpl });
    expect(result.state).toBe("error");
    expect(result.error).toContain("repository not found");
    expect(result.hits).toEqual([]);
    // Must not have issued a code-search request for an explicit repo ref.
    expect((fetchImpl as unknown as { requested: string[] }).requested.some((u) => new URL(u).pathname.startsWith("/search/code"))).toBe(false);
  });

  it("reports HTTP failures from repository metadata", async () => {
    const fetchImpl = router([[`${API}/repos/acme/toolkit`, () => jsonResponse({ message: "rate" }, { status: 403 })]]);
    const source = new GitHubSkillSource({ token: "t" });
    const result = await source.discover("acme/toolkit", { fetchImpl });
    expect(result.state).toBe("authentication_required");
    expect(result.hits).toEqual([]);
  });
  it("reports an exhausted GitHub rate limit (403 + x-ratelimit-remaining: 0) as rate_limited", async () => {
    const limited = () =>
      new Response(JSON.stringify({ message: "API rate limit exceeded" }), {
        status: 403,
        headers: { "Content-Type": "application/json", "x-ratelimit-remaining": "0" },
      });
    const fetchImpl = router([[`${API}/repos/acme/toolkit`, limited]]);
    const result = await new GitHubSkillSource({ token: "t" }).discover("acme/toolkit", { fetchImpl });
    expect(result.state).toBe("rate_limited");
    expect(result.error).toContain("rate limit");
  });
});

describe("GitHubSkillSource code search", () => {
  it("finds SKILL.md hits across repositories when a token is present", async () => {
    const fetchImpl = router([
      [`${API}/search/code`, () =>
        jsonResponse({
          total_count: 2,
          items: [
            { path: "skills/frontend-design/SKILL.md", repository: { full_name: "acme/toolkit", default_branch: "main" } },
            { path: "docs/README.md", repository: { full_name: "acme/toolkit", default_branch: "main" } },
            { path: "skills/ui/SKILL.md", repository: { full_name: "other/repo", default_branch: "trunk" } },
          ],
        })],
      [`${RAW}/acme/toolkit/main/skills/frontend-design/SKILL.md`, () => textResponse(SKILL_MD)],
      [`${RAW}/other/repo/trunk/skills/ui/SKILL.md`, () => textResponse(SKILL_MD)],
    ]);

    const source = new GitHubSkillSource({ token: "tok" });
    const result = await source.discover("frontend design", { fetchImpl });

    expect(result.state).toBe("available");
    expect(result.hits).toHaveLength(2);
    expect(result.hits.map((h) => h.source).sort()).toEqual(["acme/toolkit", "other/repo"]);
    expect((fetchImpl as unknown as { requested: string[] }).requested[0]).toContain(
      "https://api.github.com/search/code?q=frontend%20design+filename:SKILL.md",
    );
  });

  it("does not fetch raw content for non-SKILL.md code-search hits", async () => {
    const fetchImpl = router([
      [`${API}/search/code`, () =>
        jsonResponse({
          total_count: 1,
          items: [{ path: "docs/README.md", repository: { full_name: "acme/toolkit", default_branch: "main" } }],
        })],
    ]);

    const source = new GitHubSkillSource({ token: "tok" });
    const result = await source.discover("frontend design", { fetchImpl });
    expect(result.state).toBe("available");
    expect(result.hits).toEqual([]);
    expect(
      (fetchImpl as unknown as { requested: string[] }).requested.some((u) => {
        try {
          return new URL(u).hostname === "raw.githubusercontent.com";
        } catch {
          return false;
        }
      }),
    ).toBe(false);
  });

  it("maps network failure to unavailable", async () => {
    const fetchImpl = (async () => {
      throw new Error("socket hang up");
    }) as unknown as typeof fetch;
    const source = new GitHubSkillSource({ token: "tok" });
    const result = await source.discover("frontend design", { fetchImpl });
    expect(result.state).toBe("unavailable");
    expect(result.error).toContain("socket hang up");
  });

  it("maps 429 to rate_limited", async () => {
    const fetchImpl = router([[`${API}/search/code`, () => jsonResponse({ message: "slow" }, { status: 429 })]]);
    const source = new GitHubSkillSource({ token: "tok" });
    const result = await source.discover("frontend design", { fetchImpl });
    expect(result.state).toBe("rate_limited");
  });

  it("maps 500 to unavailable", async () => {
    const fetchImpl = router([[`${API}/search/code`, () => jsonResponse({ message: "boom" }, { status: 500 })]]);
    const source = new GitHubSkillSource({ token: "tok" });
    const result = await source.discover("frontend design", { fetchImpl });
    expect(result.state).toBe("unavailable");
  });

  it("maps an unparseable code-search body to error", async () => {
    const fetchImpl = router([[`${API}/search/code`, () => textResponse("<html>nope</html>")]]);
    const source = new GitHubSkillSource({ token: "tok" });
    const result = await source.discover("frontend design", { fetchImpl });
    expect(result.state).toBe("error");
  });
});
