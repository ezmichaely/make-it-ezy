import type { SkillHit } from "./search-types.js";

/** Source status for a skill discovery provider. */
export type SourceState =
  | "available"
  | "authentication_required"
  | "rate_limited"
  | "unavailable"
  | "error";

export type SourceResult = {
  source: string;
  state: SourceState;
  hits: SkillHit[];
  error: string | null;
};

export type SourceDiscoverOptions = {
  limit?: number;
  fetchImpl?: typeof fetch;
};

/**
 * A pluggable remote/local skill discovery provider.
 *
 * Implementations must never throw for remote failures — return a structured
 * SourceResult instead. The search orchestrator treats every provider as
 * optional: a failing provider must not break discovery.
 */
export type SkillSource = {
  readonly name: string;
  discover(query: string, options?: SourceDiscoverOptions): Promise<SourceResult>;
};

/** Map an HTTP status from any remote source onto the shared source states. */
export function sourceStateFromHttp(status: number, opts: { rateLimitExhausted?: boolean } = {}): SourceState {
  // GitHub answers an exhausted rate limit with 403 (x-ratelimit-remaining: 0), not 429.
  if (status === 403 && opts.rateLimitExhausted) return "rate_limited";
  if (status === 401 || status === 403) return "authentication_required";
  if (status === 429) return "rate_limited";
  if (status >= 500) return "unavailable";
  return "error";
}
