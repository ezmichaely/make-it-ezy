import { searchSkillsSh } from "./search-remote.js";
import {
  type SkillSource,
  type SourceDiscoverOptions,
  type SourceResult,
  type SourceState,
  sourceStateFromHttp,
} from "./skill-source.js";

/**
 * skills.sh as an optional discovery provider.
 *
 * Authentication (when available): a Vercel OIDC token from the
 * VERCEL_OIDC_TOKEN environment variable. Missing credentials, rate limits,
 * and outages all map to structured source states — never a hard failure.
 */
export class SkillsShSource implements SkillSource {
  readonly name = "skills.sh";

  async discover(query: string, options?: SourceDiscoverOptions): Promise<SourceResult> {
    const limit = options?.limit ?? 10;
    const result = await searchSkillsSh(
      query,
      options?.fetchImpl ? { limit, fetchImpl: options.fetchImpl } : { limit },
    );

    let state: SourceState;
    if (!result.error) {
      state = "available";
    } else if (result.failure === "network") {
      state = "unavailable";
    } else if (result.failure === "parse") {
      state = "error";
    } else if (result.status !== undefined) {
      state = sourceStateFromHttp(result.status);
    } else {
      state = "error";
    }

    return { source: this.name, state, hits: result.hits, error: result.error };
  }
}
