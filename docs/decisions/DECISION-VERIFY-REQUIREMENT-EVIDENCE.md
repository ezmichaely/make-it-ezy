# Decision: Minimal requirement-evidence model for `ezy verify`

**Date:** 2026-12-03  
**Status:** Accepted (R6 design approved; R7 implements minimal slice)

## Decision

Adopt a **minimal requirement-to-evidence mapping** for `ezy verify` so PASS is based on requirement-specific verified evidence, not on the mere presence of any passing check.

## Context / problem

Current bounded `ezy verify` (PR #91, hardened by PR #96) reuses `evaluateOutcome` and requires requirement-specific evidence when required acceptance criteria exist. However, the current data model treats **any** passing check as requirement evidence (`hasRequirementEvidence = passedChecks.length > 0`) and does not map evidence to specific acceptance criteria. This allows a passing unrelated check to satisfy the “requirement-specific evidence exists” gate, which is weaker than the intended contract.

Current evidence shapes:

- `checks?: { id: string; passed: boolean }[]`
- `unmetRequirements?: string[]`
- `testsPassed` / `buildPassed` / `artifactProduced` as supporting signals

Current acceptance criteria come from brief requirements: `{ id, label, required }`.

## Options considered

1. **Explicit requirement IDs on checks** — extend check items with optional `requirementIds: string[]`. Minimal, backward-compatible shape extension, easy to author in JSON evidence.
2. **Separate requirementEvidence array** — add `requirementEvidence: { requirementId, status, evidenceId, note }[]`. Clearer but adds another top-level concept.
3. **Rich evidence graph / verifier framework** — evidence types, provenance, weights, artifact attachments. Too large; conflicts with “no big verification framework”.

## Chosen direction

**Option 1** for R7, with a small compatibility rule.

### Minimal data model (proposed)

Extend verification check evidence:

```ts
type VerificationCheck = {
  id: string;
  passed: boolean;
  requirementIds?: string[]; // acceptance criterion IDs this check covers
  note?: string; // optional human-readable evidence note
};
```

Optional future-compatible alias (defer unless needed): `covers` as alias for `requirementIds`. Do not implement both in R7 unless trivial.

No new persistence system. No `ImprovementProposal`. No autonomous repair.

### Evaluation rules (proposed)

For required acceptance criteria (`required === true`):

| Condition | Decision | Rationale |
|---|---|---|
| Any required criterion is explicitly unmet (`unmetRequirements` includes id, or mapped failing evidence marks it unmet) | **FAIL** | Explicit unmet requirement evidence. |
| Tests/build fail, or any verification check fails in a way that marks covered required criteria unmet | **FAIL** | Supporting/required checks indicate failure. |
| Execution failed | **FAIL** | Existing behavior. |
| Every required criterion has at least one **passing check mapped to it** (`requirementIds` includes criterion id and check.passed === true) and no required criterion is unmet | **PASS** (if execution completed and no failing supporting evidence) | Requirement-specific verified evidence exists. |
| Required criteria exist but one or more lack mapped passing evidence | **UNCERTAIN** | Missing requirement-specific evidence; tests/build remain supporting only. |
| No required acceptance criteria recorded | **UNCERTAIN** | Existing `evaluateVerification` rule; cannot prove requested outcome. |

Supporting evidence rules:

- `testsPassed === true` / `buildPassed === true` / `artifactProduced === true` are **supporting evidence only**; they may contribute to confidence but cannot satisfy an unmapped required criterion.
- A passing check with no `requirementIds` is supporting/unmapped evidence; it must **not** satisfy required criteria.

### Backward compatibility / migration

Current evidence files that used generic passing checks without `requirementIds` may move from PASS to UNCERTAIN for briefs with required criteria. This is intentional and aligns with the honesty contract. R7 must:

- document the change in MVP spec / CLI help as needed;
- add regression tests for old-shape evidence;
- keep `testsPassed`/`buildPassed` behavior unchanged as supporting evidence.

## Trade-offs

- **Stricter honesty vs. more UNCERTAIN results.** Some previously PASSing generic evidence will become UNCERTAIN until mapped. This is acceptable.
- **Authoring burden.** Evidence producers must include `requirementIds`. Keep shape simple.
- **No automatic mapping.** The verifier does not guess which check covers which requirement.

## Consequences

- R7 can implement the minimal schema extension in core + CLI evidence parsing + tests.
- R8 can extend run records with requirement-evidence attribution.
- R10 can wire `evaluateOutcome`/`evaluateVerification` more deliberately without making lifecycle controlling.

## Explicit non-goals

- No big verification framework or evidence graph.
- No autonomous repair or self-healing.
- No LLM-based evidence judgment.
- No trust in blind `met: true` assertions without evidence.
- No full lifecycle control of CLI planner pipeline.

## Verification plan (for R7)

- Unit tests: mapped passing check satisfies only mapped required criterion; unmapped passing check does not.
- Regression: generic tests/build-only evidence remains UNCERTAIN when required criteria exist.
- Regression: explicit unmet requirement produces FAIL.
- CLI test: `--evidence` file with `requirementIds` yields PASS/UNCERTAIN as specified.
- `pnpm check:ci` green.

## Approval gate

Approved and implemented in R7 (the "proposed" headings above describe the shipped model). Since 2026-12-08 the CLI also validates the evidence file strictly: unknown fields, a non-boolean `passed`, a non-`string[]` `requirementIds` or a bad `execution` value are rejected with exit 2, and a test/build script that cannot start or times out is recorded as not run (`UNCERTAIN`), not as a failure.
