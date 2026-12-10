# Decision: Verify, brief and project memory

Covers requirement evidence for `ezy verify`, retry metadata, the clarification flow and build profile, and Git as shared memory. Merged on 2026-12-08 from four earlier decisions (R6/R7, R14, R12/R13, 3C shared memory); originals are recoverable via [`docs/archive/README.md`](../archive/README.md). Exact CLI behavior lives in [`MVP-SPECIFICATION.md`](../MVP-SPECIFICATION.md).

| Part | Status |
|---|---|
| A. Requirement evidence | Accepted, shipped (R7); strict evidence parsing since 2026-12-08 |
| A1. Check origin | **Proposed** (owner answers on #163, 2026-12-09); slice 1 code must not merge until this row says Accepted |
| B. Retry metadata | Accepted, shipped (R14) |
| C. Clarification and build profile | Profile shipped in briefs (R13); the clarification step (`--clarify`, #88) is approved next work, not shipped |
| D. Git as shared memory | Accepted direction |

## A. Requirement evidence for `ezy verify`

PASS needs evidence for each required criterion, not just any passing check.

```ts
type VerificationCheck = {
  id: string;
  passed: boolean;
  requirementIds?: string[]; // acceptance-criterion ids this check covers
  note?: string;
};
```

For required criteria (`required: true` in the brief):

| Condition | Result |
|---|---|
| A required criterion is listed in `unmetRequirements`, or a failing mapped check marks it unmet | FAIL |
| Tests or build fail, or execution failed | FAIL |
| Every required criterion has a passing check whose `requirementIds` includes it, nothing is unmet, execution completed | PASS |
| Any required criterion lacks mapped passing evidence | UNCERTAIN |
| No required criteria recorded | UNCERTAIN |

- `testsPassed`, `buildPassed` and `artifactProduced` are supporting evidence only; they never satisfy a required criterion. A passing check without `requirementIds` is unmapped and never satisfies one either.
- The verifier does not guess mappings. Old evidence with generic checks moves from PASS to UNCERTAIN; that is intended.
- The evidence file is parsed strictly: unknown fields, a non-boolean `passed`, non-`string[]` `requirementIds` or a bad `execution` value exit 2. A test or build script that cannot start or times out is recorded as not run (UNCERTAIN), not as a failure.
- Non-goals: no evidence graph or framework, no LLM judgment, no trust in bare `met: true`, no autonomous repair, no lifecycle takeover of the planner.

## A1. Check origin (amends A)

Agent-written evidence is a claim, not evidence (#158, #163). Every check carries an `origin`:

| `origin` | Who sets it | Can satisfy a required criterion |
|---|---|---|
| `agent-claimed` (default when missing) | the agent, in an evidence file | No |
| `model-graded` | a model grading the work | No |
| `person-checked` | a person, in an evidence file | Yes, as a labelled **manual PASS** |
| `ezy-executed` | Ezy only, never an evidence file | Yes |

Changes to A's table, for required criteria:

- A criterion is proven only by a passing mapped check that is `ezy-executed` or `person-checked`.
- A criterion whose mapped passing checks are all `agent-claimed` or `model-graded` is `UNCERTAIN`, and the reason names it ("Claim-only evidence for: ...").
- PASS where at least one required criterion rests on `person-checked` evidence is a **manual PASS**: `manual: true`, a "Manual PASS" reason, and `PASS (manual)` in `ezy compare`. It is never shown as the same result as an `ezy-executed` PASS.
- FAIL rules are unchanged: a failing check of any origin still gives FAIL.
- An evidence file that sets `ezy-executed`, or an unknown origin, exits 2.
- Migration: old evidence files have no `origin`, so their checks are `agent-claimed` and a former PASS becomes UNCERTAIN. That is intended; add `"origin": "person-checked"` where a person really checked.

Delivery: **slice 1** is the rules above. **Slice 2** (not shipped) adds an opt-in per-criterion `verify.command` that `ezy verify --run` executes itself to produce `ezy-executed` checks, plus a zero-test check (a check that ran no tests is FAIL). Until slice 2, no evidence path produces `ezy-executed`, so a PASS is always a manual PASS.

## B. Retry and resume

Ezy records retry metadata for its own verify runs; it does **not** resume host-agent or provider sessions it does not control.

- Verify records (`.ezy/verification/<runId>.json`) carry `attempt` (≥ 1), `previousRunId`, `retryReason` and `interrupted`, set with `--retry-of`, `--retry-reason` and `--interrupted`.
- Records are append-only new files; earlier records are never changed.
- No automatic resume and no retry loops; the user or host reruns `verify` explicitly.

## C. Clarification and build profile

For underspecified requests ("build me a website"), a compact clarification step runs before capability resolution, so Ezy does not pick an architecture blindly.

- **Prompt Master:** normalize the request into intent; keep known decisions and project context; never ask for what is already known.
- **Grill Me:** ask only when the answer would change the product, architecture, capability choice, plan or acceptance criteria. A few high-value questions, never a questionnaire. The user may delegate ("you choose").
- Inspect the repository before asking technical questions; existing architecture is a constraint unless the task is a migration.
- Output is a build/product profile consumed by planning; it executes nothing:

```ts
type DecisionState = "specified" | "detected" | "inferred" | "delegated" | "unresolved";
type BuildProductProfile = {
  intent: string;
  projectMode: "greenfield" | "existing" | "unknown";
  decisions: { id: string; value: string | null; state: DecisionState; rationale?: string; alternatives?: string[] }[];
  assumptions: string[];
  openQuestions: { id: string; question: string; blocking: boolean }[];
};
```

- Delegated decisions record rationale and alternatives. Inferred or detected values are shown as such, never as fact.
- Acceptance for the clarification step: a greenfield and an existing-repo scenario tested; delegated decisions recorded; a detected stack not re-asked; bounded question count.
- Non-goals: no requirements-management system, no mandatory questionnaire, no hard-coded framework list, no automatic migrations.

## D. Git as shared memory

The repository is the durable shared memory between conversations and coding agents (Claude, Cursor, Codex). Important knowledge from conversations is distilled into the repo instead of relying on transcripts.

Precedence: architecture (what Ezy is) → decisions (why) → roadmap and approved issues/PRs (what is next) → conversations and research (evidence only, lowest).

Non-goals: no raw-chat dependency for agents, no vector database for chat history, no automatic promotion of conversational ideas into decisions. Any future conversation-memory feature first needs a concrete need, a privacy boundary, a retention model and a retrieval contract.
