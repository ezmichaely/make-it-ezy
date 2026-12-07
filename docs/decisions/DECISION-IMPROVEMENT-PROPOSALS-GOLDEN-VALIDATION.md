# Decision: Improvement proposals and golden validation (R11)

**Date:** 2026-12-03 (original) / 2026-12-06 (implementation approved)  
**Status:** Accepted — approved for implementation (local, opt-in, human-gated)

## Decision

Implement local improvement proposals and evidence aggregation for the Home Ezy Node. `packages/core/src/lifecycle.ts` exports `aggregateEvidence`, `proposeImprovement`, and related contracts. These are now approved for implementation as **local-only, opt-in, human-gated** self-improvement. No hosted telemetry, no shared learning service, no network data transfer. `ezy verify` remains bounded; lifecycle contracts remain boundary contracts, not a controlling CLI pipeline.

## Context / problem

`packages/core/src/lifecycle.ts` exports `aggregateEvidence`, `proposeImprovement`, and related contracts. `docs/architecture/SHARED-EVIDENCE-LEARNING.md` describes an observe → aggregate → evaluate → propose → validate → approve → deploy loop. No CLI command currently uses these to mutate behavior. We need a clear decision about whether to pursue local improvement proposals now.

## Options considered

1. **No self-improvement.** Proposals remain draft-generation tools only. Rejected: user approved local self-improvement for Home Ezy Node.
2. **Golden validation harness with human approval.** Define a small, explicit golden set and validation checks before any proposal can be applied; still no autonomy. Adopted as the validation model for local proposals.
3. **Automated proposal application.** Allow approved proposals to auto-apply or auto-merge changes. Rejected: violates human-gated principle; increases risk.

## Chosen direction

- **Local self-improvement approved.** Ezy may aggregate local evidence and propose improvements for the Home Ezy Node. All changes are opt-in, human-gated, and reversible.
- **No hosted telemetry or shared learning service.** No data leaves the device. No network transfer of evidence or proposals.
- **Manual review gate.** Any change derived from proposals must be reviewed by humans, tested, and documented before applying.
- **Golden validation.** Small, explicitly versioned, reproducible, scoped to a single decision (e.g. one ranking rule) with clear acceptance criteria.
- **Boundary remains.** `lifecycle.ts` helpers are internal/boundary contracts; they are not a controlling CLI pipeline. `ezy verify` remains bounded.

## Trade-offs

- Slower iteration on evidence-driven improvements, but lower risk.
- No automated confidence from aggregates without human interpretation and validation.
- Avoids premature "evaluation platform" complexity.
- Local-only means each device learns from its own history; no cross-device network effect.

## Consequences

- Add local evidence storage and aggregation to `packages/core` (e.g., `.ezy/local-evidence.json`).
- Add CLI surface to view and approve improvement proposals.
- PRs/issues proposing autonomous changes should be rejected unless explicitly re-scoped with approval.
- Future work can revisit shared learning only with an approved design, privacy model, and explicit non-goals.

## Explicit non-goals

- No autonomous self-improvement (no auto-apply without human review).
- No hosted telemetry or shared learning service.
- No network transfer of evidence or proposals.
- No giant golden-validation framework.

## Approval gate

Local self-improvement approved by explicit user decision (2026-12-06), opt-in, human-gated, no network. Proceed to code.