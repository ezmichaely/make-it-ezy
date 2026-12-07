import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { sourceStateFromHttp, type SkillSource, type SourceResult } from "./skill-source.js";
import { SkillsShSource } from "./skills-sh-source.js";
import { GitHubSkillSource } from "./github-skill-source.js";
import { searchSkills } from "./search.js";

function jsonResponse(body: unknown, init: { status?: number } = {}): Response {
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { "Content-Type": "application/json" },
  });
}

describe("sourceStateFromHttp", () => {
  it("maps auth, rate-limit, server and other statuses", () => {
    expect(sourceStateFromHttp(401)).toBe("authentication_required");
    expect(sourceStateFromHttp(403)).toBe("authentication_required");
    expect(sourceStateFromHttp(403, { rateLimitExhausted: true })).toBe("rate_limited");
    expect(sourceStateFromHttp(429)).toBe("rate_limited");
    expect(sourceStateFromHttp(500)).toBe("unavailable");
    expect(sourceStateFromHttp(503)).toBe("unavailable");
    expect(sourceStateFromHttp(404)).toBe("error");
    expect(sourceStateFromHttp(418)).toBe("error");
  });
});

describe("SkillsShSource", () => {
  it("returns available with hits on a healthy response", async () => {
    const source = new SkillsShSource();
    const fetchImpl = vi.fn(async () =>
      jsonResponse({ query: "frontend", skills: [{ id: "1", slug: "frontend-design", source: "acme", installs: 100 }] }),
    ) as unknown as typeof fetch;

    const result = await source.discover("frontend", { fetchImpl });
    expect(result.state).toBe("available");
    expect(result.hits).toHaveLength(1);
    expect(result.hits[0]?.name).toBe("frontend-design");
    expect(result.error).toBeNull();
  });

  it("reports authentication_required on 401", async () => {
    const source = new SkillsShSource();
    const fetchImpl = (async () => jsonResponse({ error: "unauthorized" }, { status: 401 })) as unknown as typeof fetch;

    const result = await source.discover("frontend", { fetchImpl });
    expect(result.state).toBe("authentication_required");
    expect(result.hits).toEqual([]);
    expect(result.error).toContain("401");
  });

  it("reports authentication_required on 403", async () => {
    const source = new SkillsShSource();
    const fetchImpl = (async () => jsonResponse({ error: "forbidden" }, { status: 403 })) as unknown as typeof fetch;

    const result = await source.discover("frontend", { fetchImpl });
    expect(result.state).toBe("authentication_required");
  });

  it("reports rate_limited on 429", async () => {
    const source = new SkillsShSource();
    const fetchImpl = (async () => jsonResponse({ error: "slow down" }, { status: 429 })) as unknown as typeof fetch;

    const result = await source.discover("frontend", { fetchImpl });
    expect(result.state).toBe("rate_limited");
  });

  it("reports unavailable on 5xx", async () => {
    const source = new SkillsShSource();
    const fetchImpl = (async () => jsonResponse({ error: "oops" }, { status: 503 })) as unknown as typeof fetch;

    const result = await source.discover("frontend", { fetchImpl });
    expect(result.state).toBe("unavailable");
  });

  it("reports unavailable on network failure", async () => {
    const source = new SkillsShSource();
    const fetchImpl = (async () => {
      throw new Error("network down");
    }) as typeof fetch;

    const result = await source.discover("frontend", { fetchImpl });
    expect(result.state).toBe("unavailable");
    expect(result.error).toContain("network down");
  });

  it("reports error on unparseable body", async () => {
    const source = new SkillsShSource();
    const fetchImpl = (async () =>
      new Response("not json", { status: 200, headers: { "Content-Type": "application/json" } })) as unknown as typeof fetch;

    const result = await source.discover("frontend", { fetchImpl });
    expect(result.state).toBe("error");
    expect(result.hits).toEqual([]);
  });

  it("sends the bearer token from the environment when present", async () => {
    vi.stubEnv("VERCEL_OIDC_TOKEN", "test-oidc-token");
    const source = new SkillsShSource();
    let authHeader: string | null = null;
    const fetchImpl = (async (_url: string | URL | Request, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      authHeader = headers.get("Authorization");
      return jsonResponse({ skills: [] });
    }) as typeof fetch;

    try {
      const result = await source.discover("frontend", { fetchImpl });
      expect(result.state).toBe("available");
      expect(authHeader).toBe("Bearer test-oidc-token");
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("sends no authorization header when no token is configured", async () => {
    vi.stubEnv("VERCEL_OIDC_TOKEN", "");
    const source = new SkillsShSource();
    let authHeader: string | null = "sentinel";
    const fetchImpl = (async (_url: string | URL | Request, init?: RequestInit) => {
      authHeader = new Headers(init?.headers).get("Authorization");
      return jsonResponse({ skills: [] });
    }) as typeof fetch;

    try {
      const result = await source.discover("frontend", { fetchImpl });
      expect(result.state).toBe("available");
      expect(authHeader).toBeNull();
    } finally {
      vi.unstubAllEnvs();
    }
  });
});

describe("GitHubSkillSource code search auth", () => {
  it("reports authentication_required without a token and never calls the network", async () => {
    const original = { GITHUB_TOKEN: process.env.GITHUB_TOKEN, GH_TOKEN: process.env.GH_TOKEN };
    delete process.env.GITHUB_TOKEN;
    delete process.env.GH_TOKEN;
    const fetchImpl = vi.fn() as unknown as typeof fetch;

    try {
      const source = new GitHubSkillSource();
      const result = await source.discover("frontend design", { fetchImpl });
      expect(result.state).toBe("authentication_required");
      expect(result.hits).toEqual([]);
      expect(fetchImpl).not.toHaveBeenCalled();
    } finally {
      if (original.GITHUB_TOKEN !== undefined) process.env.GITHUB_TOKEN = original.GITHUB_TOKEN;
      if (original.GH_TOKEN !== undefined) process.env.GH_TOKEN = original.GH_TOKEN;
    }
  });

  it("uses a constructor token when provided", async () => {
    const source = new GitHubSkillSource({ token: "explicit-token" });
    const fetchImpl = vi.fn(async () => jsonResponse({ total_count: 0, items: [] })) as unknown as typeof fetch;

    const result = await source.discover("frontend design", { fetchImpl });
    expect(result.state).toBe("available");
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const init = (fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls[0]?.[1] as RequestInit;
    expect(new Headers(init.headers).get("Authorization")).toBe("Bearer explicit-token");
    expect(String((fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls[0]?.[0])).toContain(
      "search/code?q=frontend%20design",
    );
  });

  it("maps 401/403/429/5xx from GitHub code search", async () => {
    const cases: [number, string][] = [
      [401, "authentication_required"],
      [403, "authentication_required"],
      [429, "rate_limited"],
      [502, "unavailable"],
    ];
    for (const [status, state] of cases) {
      const source = new GitHubSkillSource({ token: "t" });
      const fetchImpl = (async () => jsonResponse({ message: "err" }, { status })) as unknown as typeof fetch;
      const result = await source.discover("frontend", { fetchImpl });
      expect(result.state).toBe(state);
      expect(result.hits).toEqual([]);
    }
  });

  it("reports unavailable on network failure", async () => {
    const source = new GitHubSkillSource({ token: "t" });
    const fetchImpl = (async () => {
      throw new Error("ECONNRESET");
    }) as typeof fetch;

    const result = await source.discover("frontend", { fetchImpl });
    expect(result.state).toBe("unavailable");
    expect(result.error).toContain("ECONNRESET");
  });

  it("reports error on an unparseable code-search body", async () => {
    const source = new GitHubSkillSource({ token: "t" });
    const fetchImpl = (async () =>
      new Response("<html>oops</html>", { status: 200, headers: { "Content-Type": "text/html" } })) as unknown as typeof fetch;

    const result = await source.discover("frontend", { fetchImpl });
    expect(result.state).toBe("error");
  });

  it("degrades a source that throws instead of rejecting discovery", async () => {
    // A broken provider must yield a structured error result, not a rejected promise.
    const broken: SkillSource = {
      name: "broken",
      discover: async (): Promise<SourceResult> => {
        throw new Error("provider exploded");
      },
    };
    const healthy: SkillSource = {
      name: "healthy",
      discover: async (): Promise<SourceResult> => ({
        source: "healthy",
        state: "available",
        hits: [],
        error: null,
      }),
    };
    const report = await searchSkills("anything", { cwd: mkdtempSync(join(tmpdir(), "ezy-src-")), sources: [broken, healthy] });
    expect(report.sourceStates.broken).toBe("error");
    expect(report.sourceStates.healthy).toBe("available");
    expect(report.remoteError).toBeNull(); // at least one source succeeded
  });
});
