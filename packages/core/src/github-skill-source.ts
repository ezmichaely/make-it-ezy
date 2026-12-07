import { sanitizeText } from "./brief.js";
import { parseSkillFrontmatter } from "./parse-skill-frontmatter.js";
import { scoreSkillText, tokenizeQuery } from "./score-skill.js";
import type { SkillHit } from "./search-types.js";
import {
  type SkillSource,
  type SourceDiscoverOptions,
  type SourceResult,
  sourceStateFromHttp,
} from "./skill-source.js";

const API_BASE = "https://api.github.com";
const RAW_BASE = "https://raw.githubusercontent.com";
const DEFAULT_LIMIT = 10;
const DEFAULT_TIMEOUT_MS = 8000;

/** Strict allowlist for GitHub URL path components — nothing else may reach a URL. */
const SEGMENT_RE = /^[A-Za-z0-9_.-]+$/;
const REPO_IN_QUERY_RE =
  /^(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:[/?#].*)?$/;
const BARE_REPO_RE = /^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/;

type GitHubSkillSourceOptions = {
  /**
   * GitHub token used for code search. Defaults to GITHUB_TOKEN / GH_TOKEN from
   * the environment. Without a token, free-text code search reports
   * authentication_required; direct owner/repo SKILL.md discovery still works
   * without credentials.
   */
  token?: string;
};

type RepoRef = { owner: string; repo: string };

type FetchOutcome =
  | { kind: "ok"; body: string }
  | { kind: "http"; status: number; error: string; rateLimitExhausted?: boolean }
  | { kind: "network"; error: string };

function errText(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

function parseJsonObject(body: string): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(body);
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

function repoRef(owner: string | undefined, repo: string | undefined): RepoRef | null {
  if (!owner || !repo) return null;
  const name = repo.endsWith(".git") ? repo.slice(0, -4) : repo;
  if (!name || owner === "." || owner === ".." || name === "." || name === "..") return null;
  if (!SEGMENT_RE.test(owner) || !SEGMENT_RE.test(name)) return null;
  return { owner, repo: name };
}

/** Extract an owner/repo reference from a query (GitHub URL or bare owner/repo). */
function parseRepoQuery(query: string): RepoRef | null {
  const trimmed = query.trim();
  const urlMatch = REPO_IN_QUERY_RE.exec(trimmed);
  if (urlMatch) return repoRef(urlMatch[1], urlMatch[2]);
  const bareMatch = BARE_REPO_RE.exec(trimmed);
  if (bareMatch) return repoRef(bareMatch[1], bareMatch[2]);
  return null;
}

function parseRepoString(value: string): RepoRef | null {
  const parts = value.split("/");
  if (parts.length !== 2) return null;
  return repoRef(parts[0], parts[1]);
}

/** True only for path-validated `SKILL.md` files in skill-shaped locations. */
function isSkillMdPath(path: string): boolean {
  if (path !== "SKILL.md" && !path.endsWith("/SKILL.md")) return false;
  for (const segment of path.split("/")) {
    if (!SEGMENT_RE.test(segment)) return false;
    if (segment === "." || segment === ".." || segment === "node_modules" || segment === ".git") {
      return false;
    }
  }
  return true;
}

function failureResult(source: string, outcome: Exclude<FetchOutcome, { kind: "ok" }>): SourceResult {
  const state =
    outcome.kind === "http"
      ? sourceStateFromHttp(outcome.status, { rateLimitExhausted: outcome.rateLimitExhausted === true })
      : "unavailable";
  return { source, state, hits: [], error: outcome.error };
}

function invalidJsonResult(source: string, what: string): SourceResult {
  return { source, state: "error", hits: [], error: `GitHub ${what} response was not valid JSON` };
}

function sortHits(hits: SkillHit[]): SkillHit[] {
  return hits.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}

async function requestRaw(
  url: string,
  fetchImpl: typeof fetch,
  token: string | null,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<FetchOutcome> {
  if (typeof fetchImpl !== "function") {
    return { kind: "network", error: "fetch is unavailable in this runtime" };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, timeoutMs);
  try {
    let res: Response;
    try {
      res = await fetchImpl(url, {
        signal: controller.signal,
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "make-it-ezy",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
    } catch (err) {
      return { kind: "network", error: errText(err) };
    }
    if (!res.ok) {
      const exhausted = res.headers.get("x-ratelimit-remaining") === "0";
      return {
        kind: "http",
        status: res.status,
        error: exhausted ? `GitHub rate limit reached (HTTP ${res.status})` : `GitHub HTTP ${res.status}`,
        ...(exhausted ? { rateLimitExhausted: true } : {}),
      };
    }
    try {
      return { kind: "ok", body: await res.text() };
    } catch (err) {
      return { kind: "network", error: errText(err) };
    }
  } finally {
    clearTimeout(timer);
  }
}

/**
 * GitHub as the baseline remote source.
 *
 * Two discovery paths:
 *
 * 1. Direct repository SKILL.md discovery — when the query names a repository
 *    (bare `owner/repo` or a github.com URL), the repository tree is read and
 *    each `SKILL.md` is fetched and validated as an Agent Skill via its
 *    frontmatter. Works without any credentials for public repositories.
 * 2. Code search (`filename:SKILL.md`) — requires a GitHub token
 *    (GITHUB_TOKEN / GH_TOKEN); without one the source reports
 *    authentication_required without issuing a request.
 *
 * All hits carry provenance: repository (`source`), path (`path`) and the
 * default branch inside `url`. Remote content is sanitized and frontmatter-
 * verified; discovery never installs or executes anything.
 */
export class GitHubSkillSource implements SkillSource {
  readonly name = "github";
  private readonly tokenOverride: string | undefined;

  constructor(options?: GitHubSkillSourceOptions) {
    this.tokenOverride = options?.token;
  }

  private resolveToken(): string | null {
    const raw = this.tokenOverride ?? process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN ?? "";
    const token = raw.trim();
    return token ? token : null;
  }

  async discover(query: string, options?: SourceDiscoverOptions): Promise<SourceResult> {
    const limit = options?.limit ?? DEFAULT_LIMIT;
    const fetchImpl = options?.fetchImpl ?? globalThis.fetch;
    const token = this.resolveToken();

    const repo = parseRepoQuery(query);
    if (repo) {
      const direct = await this.discoverRepo(repo, query, limit, fetchImpl, token);
      // null = the query does not name an existing repository.
      if (direct) return direct;
      // Do not silently rewrite an explicit repository reference into a
      // free-text code search; report that the repository was not found.
      return {
        source: this.name,
        state: "error",
        hits: [],
        error: `GitHub repository not found: ${repo.owner}/${repo.repo}`,
      };
    }
    return this.discoverCodeSearch(query, limit, fetchImpl, token);
  }

  private async discoverRepo(
    repo: RepoRef,
    query: string,
    limit: number,
    fetchImpl: typeof fetch,
    token: string | null,
  ): Promise<SourceResult | null> {
    const meta = await requestRaw(`${API_BASE}/repos/${repo.owner}/${repo.repo}`, fetchImpl, token);
    if (meta.kind === "http" && meta.status === 404) return null;
    if (meta.kind !== "ok") return failureResult(this.name, meta);
    const metaBody = parseJsonObject(meta.body);
    if (!metaBody) return invalidJsonResult(this.name, "repository");

    const branch = typeof metaBody.default_branch === "string" ? metaBody.default_branch : "";
    const defaultBranch = branch && SEGMENT_RE.test(branch) ? branch : "HEAD";

    const trees = await requestRaw(
      `${API_BASE}/repos/${repo.owner}/${repo.repo}/git/trees/${defaultBranch}?recursive=1`,
      fetchImpl,
      token,
    );
    if (trees.kind !== "ok") return failureResult(this.name, trees);
    const treesBody = parseJsonObject(trees.body);
    if (!treesBody) return invalidJsonResult(this.name, "tree");

    const entries: unknown[] = Array.isArray(treesBody.tree) ? treesBody.tree : [];
    const paths: string[] = [];
    for (const entry of entries) {
      if (typeof entry !== "object" || entry === null || Array.isArray(entry)) continue;
      const rec = entry as { path?: unknown; type?: unknown };
      if (rec.type !== "blob" || typeof rec.path !== "string") continue;
      if (isSkillMdPath(rec.path)) paths.push(rec.path);
    }
    paths.sort();

    const hits: SkillHit[] = [];
    for (const path of paths.slice(0, limit)) {
      const hit = await this.fetchSkillHit(repo, path, defaultBranch, query, fetchImpl, token);
      if (hit) hits.push(hit);
    }
    return { source: this.name, state: "available", hits: sortHits(hits), error: null };
  }

  private async discoverCodeSearch(
    query: string,
    limit: number,
    fetchImpl: typeof fetch,
    token: string | null,
  ): Promise<SourceResult> {
    if (!token) {
      return {
        source: this.name,
        state: "authentication_required",
        hits: [],
        error:
          "GitHub code search requires a token (GITHUB_TOKEN); query an owner/repo directly for credential-less discovery",
      };
    }

    const url = `${API_BASE}/search/code?q=${encodeURIComponent(query)}+filename:SKILL.md&per_page=${limit}`;
    const res = await requestRaw(url, fetchImpl, token);
    if (res.kind !== "ok") return failureResult(this.name, res);
    const body = parseJsonObject(res.body);
    if (!body) return invalidJsonResult(this.name, "code search");

    const entries: unknown[] = Array.isArray(body.items) ? body.items : [];
    const hits: SkillHit[] = [];
    for (const entry of entries) {
      if (hits.length >= limit) break;
      if (typeof entry !== "object" || entry === null || Array.isArray(entry)) continue;
      const item = entry as { path?: unknown; repository?: unknown };
      if (typeof item.path !== "string" || !isSkillMdPath(item.path)) continue;
      const info =
        typeof item.repository === "object" && item.repository !== null
          ? (item.repository as { full_name?: unknown; default_branch?: unknown })
          : null;
      if (!info || typeof info.full_name !== "string") continue;
      const repo = parseRepoString(info.full_name);
      if (!repo) continue;
      const ref =
        typeof info.default_branch === "string" && SEGMENT_RE.test(info.default_branch)
          ? info.default_branch
          : "HEAD";
      const hit = await this.fetchSkillHit(repo, item.path, ref, query, fetchImpl, token);
      if (hit) hits.push(hit);
    }
    return { source: this.name, state: "available", hits: sortHits(hits), error: null };
  }

  /** Fetch a SKILL.md, verify it parses as an Agent Skill, and normalize it. */
  private async fetchSkillHit(
    repo: RepoRef,
    path: string,
    ref: string,
    query: string,
    fetchImpl: typeof fetch,
    token: string | null,
  ): Promise<SkillHit | null> {
    // Defense in depth: every component that reaches a URL must be allowlisted.
    if (!isSkillMdPath(path)) return null;
    if (!SEGMENT_RE.test(repo.owner) || !SEGMENT_RE.test(repo.repo) || !SEGMENT_RE.test(ref)) return null;
    const content = await requestRaw(`${RAW_BASE}/${repo.owner}/${repo.repo}/${ref}/${path}`, fetchImpl, token);
    if (content.kind !== "ok") return null;
    const fm = parseSkillFrontmatter(content.body);
    if (!fm.name) return null; // files without Agent Skill frontmatter are not skills
    const name = sanitizeText(fm.name);
    const description = sanitizeText(fm.description ?? "");
    return {
      id: `github:${repo.owner}/${repo.repo}/${path}`,
      name,
      description,
      source: `${repo.owner}/${repo.repo}`,
      sourceKind: "github",
      path,
      installs: null,
      score: scoreSkillText(tokenizeQuery(query), name, description),
      installedLocally: false,
      url: `https://github.com/${repo.owner}/${repo.repo}/blob/${ref}/${path}`,
    };
  }
}
