import { sanitizeText } from "./brief.js";
import type { SkillHit } from "./search-types.js";
import { scoreSkillText, tokenizeQuery } from "./score-skill.js";

type SkillsShHit = {
  id?: string;
  source?: string;
  slug?: string;
  skillId?: string;
  name?: string;
  description?: string;
  summary?: string;
  installs?: number;
};

/** Why a skills.sh call failed before producing hits. */
export type RemoteFailure = "network" | "parse";

export type RemoteSearchResult = {
  hits: SkillHit[];
  error: string | null;
  /** HTTP status when the server responded with an error. */
  status?: number;
  /** Set when the call failed without an HTTP status (network / unparseable body). */
  failure?: RemoteFailure;
};

/** Explicit exact-match condition for remote skill attribution. */
export function isExactRemoteSkillMatch(hitName: string, query: string): boolean {
  return hitName.trim().toLowerCase() === query.trim().toLowerCase();
}

function errText(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

/**
 * Query the public skills.sh search API.
 * Network is optional — failures become soft errors, never crashes.
 *
 * Authentication (optional): skills.sh may require a Vercel OIDC token.
 * When configured (options.token or the VERCEL_OIDC_TOKEN environment
 * variable), it is sent as a bearer token. Missing credentials never break
 * the call — the response simply maps to a structured failure.
 */
export async function searchSkillsSh(
  query: string,
  options: {
    limit?: number;
    fetchImpl?: typeof fetch;
    timeoutMs?: number;
    token?: string;
  } = {},
): Promise<RemoteSearchResult> {
  const limit = Math.min(Math.max(1, Math.trunc(options.limit ?? 10)), 50);
  const timeoutMs = options.timeoutMs ?? 8000;
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  if (typeof fetchImpl !== "function") {
    return { hits: [], error: "fetch is unavailable in this runtime", failure: "network" };
  }

  const token = (options.token ?? process.env.VERCEL_OIDC_TOKEN ?? "").trim();
  const url = new URL("https://skills.sh/api/v1/skills/search");
  url.searchParams.set("q", query);
  url.searchParams.set("limit", String(limit));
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
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
    } catch (err) {
      return { hits: [], error: errText(err), failure: "network" };
    }
    if (!res.ok) {
      return { hits: [], error: `skills.sh HTTP ${res.status}`, status: res.status };
    }
    let body: unknown;
    try {
      body = await res.json();
    } catch (err) {
      if (controller.signal.aborted) {
        return { hits: [], error: errText(err), failure: "network" };
      }
      return { hits: [], error: errText(err), failure: "parse" };
    }
    const record: Record<string, unknown> =
      typeof body === "object" && body !== null ? (body as Record<string, unknown>) : {};
    const rawData = record.data ?? record.skills;
    const items: unknown[] = Array.isArray(rawData) ? rawData : [];
    const tokens = tokenizeQuery(query);
    const hits: SkillHit[] = [];

    for (const entry of items) {
      if (typeof entry !== "object" || entry === null || Array.isArray(entry)) continue;
      const item = entry as SkillsShHit;
      const name = sanitizeText(item.slug ?? item.name ?? item.skillId ?? "unknown");
      const source = sanitizeText(item.source ?? "unknown");
      const installs = typeof item.installs === "number" ? item.installs : null;
      const rawDesc = sanitizeText(item.description ?? item.summary ?? "");
      const scoreText = rawDesc ? rawDesc : `${name} from ${source}`;
      const base = scoreSkillText(tokens, name, scoreText);
      const installBoost = installs ? Math.min(3, Math.log10(installs + 1)) : 0;
      hits.push({
        id: item.id ?? `skills.sh:${source}/${name}`,
        name,
        description: rawDesc ? rawDesc : `Catalog hit from ${source}`,
        source,
        sourceKind: "skills.sh",
        path: null,
        installs,
        score: base + installBoost,
        installedLocally: false,
        url: `https://skills.sh/${source}/${name}`,
      });
    }

    return {
      hits: hits.sort((a, b) => b.score - a.score || (b.installs ?? 0) - (a.installs ?? 0)).slice(0, limit),
      error: null,
    };
  } finally {
    clearTimeout(timer);
  }
}
