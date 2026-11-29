# Decision: Optional, provider-agnostic skill sources

Date: 2026-11-29
Status: Accepted

## Decision

Skill discovery is provider-agnostic and optional. The core orchestrates pluggable `SkillSource` providers (local, skills.sh, GitHub) and never requires any single remote source to succeed. Missing credentials, rate limits, and outages degrade to structured source states instead of failing the command.

## Context

Issue #50: decouple discovery from skills.sh authentication. The prior implementation called `searchSkillsSh` directly and treated its failures as the whole-discovery failure. This coupled the product to a single registry and to its (optional) Vercel OIDC token.

## Chosen direction

- `SkillSource` interface in `packages/core/src/skill-source.ts` with `available | authentication_required | rate_limited | unavailable | error`.
- `SkillsShSource` wraps the skills.sh API; reads `VERCEL_OIDC_TOKEN` when present, omits auth otherwise.
- `GitHubSkillSource` supports direct `owner/repo` / github.com-URL SKILL.md discovery without credentials, plus token-gated code search (`GITHUB_TOKEN` / `GH_TOKEN`).
- Orchestrator (`searchSkills`) runs all providers via `Promise.all`, wraps each in try/catch, falls back to `.ezy/search-cache.json` only when a source fails, and skips cache entirely under `--local-only`.
- Repo-owned curated pool (`catalog/`) is treated as a local source alongside `.agents/skills`; it is not a remote registry and does not change the "no new registry" non-goal.
- No hardcoded credentials, no auth bypass, no scraping, no new dependencies.

## Non-goals

- No credential-less free-text remote discovery (no upstream endpoint exists).
- No automatic installation or execution of discovered skills.
- No new registry beyond skills.sh and GitHub.

## Consequences

- `--local-only` preserved and now truly offline (no cache reads/writes).
- Remote failures are soft; `remoteError` is set only when no source succeeds.
- `SearchReport.sourceStates` is required.

## GitHub Advanced Security

Alerts #2 (`js/file-access-to-http`) and #3 (`js/shell-command-constructed-from-input`) were reviewed and dismissed as false positives (test-only taint / display string only). See PR #59.
