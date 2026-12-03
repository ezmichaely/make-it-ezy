# Decision: Improvement proposals and golden validation (R11)

**Date:** 2026-12-03  
**Status:** Proposed (R11; **decision-gated; no autonomous self-improvement**)

## Decision

Defer autonomous self-improvement and golden-validation-driven automatic changes. Keep improvement proposals **manual, review-gated, and reversible**; treat `proposeImprovement`/aggregation helpers as draft-generation tools only until explicitly approved for a narrower scope.

## Context / problem

`packages/core/src/lifecycle.ts` exports `aggregateEvidence`, `proposeImprovement`, and related contracts. `docs/architecture/SHARED-EVIDENCE-LEARNING.md` describes an observe → aggregate → evaluate → propose → validate → approve → deploy loop. No CLI command currently uses these to mutate behavior. R10 confirmed the planner pipeline does not invoke lifecycle outcome evaluation. We need a clear decision about whether to pursue golden validation or autonomous proposal workflows now.

## Options considered

1. **No autonomous self-improvement now (chosen).** Proposals remain human-reviewed artifacts; no automatic deployment of ranking/routing/verification changes from evidence.
2. **Golden validation harness with human approval.** Define a small, explicit golden set and validation checks before any proposal can be applied; still no autonomy. This is a later, explicitly scoped effort.
3. **Automated proposal application.** Allow approved proposals to auto-apply or auto-merge changes. Rejected for now: violates “no autonomous self-improvement,” increases risk, and out of scope.

## Chosen direction

- **No autonomous self-improvement.** Ezy must not automatically rewrite routing/ranking/verification logic from evidence.
- **Manual review gate.** Any future change derived from proposals must be reviewed by humans, tested, and documented.
- **Golden validation deferred.** No golden-validation harness is adopted now. If pursued later, it must be: small, explicitly versioned, reproducible, and scoped to a single decision (e.g. one ranking rule) with clear acceptance criteria.
- **Boundary remains.** `lifecycle.ts` helpers are internal/boundary contracts; they are not a controlling CLI pipeline. `ezy verify` remains bounded.

## Trade-offs

- Slower iteration on evidence-driven improvements, but lower risk.
- No automated confidence from aggregates without human interpretation and validation.
- Avoids premature “evaluation platform” complexity.

## Consequences

- PRs/issues proposing autonomous changes should be rejected unless explicitly re-scoped with approval.
- Future work can revisit option 2 only with an approved design and explicit non-goals.
- Documentation should continue to say “propose → validate → approve → deploy” is manual.

## Explicit non-goals

- No autonomous self-improvement.
- No auto-merge or auto-apply of improvement proposals.
- No hosted telemetry or shared learning service by this decision.
- No giant golden-validation framework.

## Approval gate

This is a **proposed decision**. Adoption requires explicit human approval. Until approved, default is **no autonomous self-improvement**.
