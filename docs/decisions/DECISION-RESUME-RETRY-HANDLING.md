# Decision: Resume and retry handling (R14)

**Date:** 2026-12-03  
**Status:** Accepted for minimal implementation (R14; explicit user approval to implement in PR #116)

## Decision

Define minimal, safe resume/retry semantics for Ezy-managed local run records. Do not claim Ezy can resume host agent sessions or provider-limited conversations it does not control. Limit R14 implementation (if approved) to **verification run record retry metadata and explicit rerun linkage**.

## Context / problem

Issue #78 asks to improve recovery for interrupted sessions and provider limits, with clear retry accounting. Ezy is a decision/handoff layer; the host agent executes. Most “resume session” behavior belongs to the host runtime (OpenCode/Codex/T3). Ezy currently writes local verify run records (`.ezy/verification/<runId>.json`) but has no retry linkage or interrupted-run semantics.

## Options considered

1. **Metadata-only design (minimal).** Add optional retry/resume fields to verify run records: `attempt`, `previousRunId`, `retryReason`, `interrupted`. No automatic resume. Safe.
2. **Verify rerun linkage command/flags.** `ezy verify ... --retry-of <runId>` records linkage; no hidden state. Small code.
3. **Host session resume orchestration.** Ezy tries to resume agent/provider sessions. Rejected: outside Ezy boundary, fragile, provider-specific.

## Chosen direction (proposed)

- **Boundary:** Ezy records retry/resume *metadata*; it does not orchestrate host/provider session resume.
- **Minimal record fields (if implemented):** `attempt` (int>=1), `previousRunId` (string|null), `retryReason` (string|null), `interrupted` (boolean|null). Additive/backward readable.
- **No automatic resume.** User/host explicitly reruns verify with linkage.
- **No hidden corruption.** Records are append-only new files; never mutate prior records.

## Trade-offs

- Does not fully satisfy “interrupted run can resume” at host-session level; honest boundary.
- Provides auditable retry accounting for Ezy verify runs.
- Avoids provider/runtime coupling.

## Consequences

- If approved for implementation: add fields to verify record schema, optional CLI flags, tests.
- #78 may need scope clarification: host-session resume vs Ezy run-record retry accounting.

## Explicit non-goals

- No host/provider session resume orchestration.
- No automatic retry loops.
- No hidden state mutation.

## Approval gate

**Explicit approval required before implementation.** If approved, implement only the minimal verify-run retry metadata slice. MD
