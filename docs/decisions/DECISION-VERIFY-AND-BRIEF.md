# Decision: Verify, brief and project memory

Covers requirement evidence for `ezy verify`, retry metadata, the clarification flow and build profile, and Git as shared memory. Merged on 2026-12-08 from four earlier decisions (R6/R7, R14, R12/R13, 3C shared memory); originals are recoverable via [`docs/archive/README.md`](../archive/README.md). Exact CLI behavior lives in [`MVP-SPECIFICATION.md`](../MVP-SPECIFICATION.md).

| Part | Status |
|---|---|
| A. Requirement evidence | Accepted, shipped (R7); strict evidence parsing since 2026-12-08 |
| A1. Check provenance (#163) | **Proposed, not accepted.** The owner answered the open questions on 2026-12-09; the code must not merge until this part is accepted |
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

## A1. Check provenance (#163), proposed

Amends A. Agent-written evidence is a claim, not proof (#158 consensus, row 3). Every check records who produced it:

```ts
type CheckOrigin = "agent-claimed" | "model-graded" | "person-checked" | "ezy-executed";
// VerificationCheck gains: origin?: CheckOrigin  (missing = "agent-claimed")
```

| Strongest passing origin mapped to every required criterion | Result |
|---|---|
| `ezy-executed` | PASS |
| `person-checked` for at least one criterion | PASS with `manual: true` and a "Manual PASS" reason (owner decision, 2026-12-09) |
| `agent-claimed` or `model-graded` for any criterion | UNCERTAIN, naming each claim-only criterion and its origin |

- Only Ezy sets `ezy-executed`, when it runs a check itself. An evidence file that claims it is rejected (exit 2). A file may set `agent-claimed`, `model-graded` or `person-checked`. Ezy cannot verify `person-checked`, which is why it gives a labelled manual PASS rather than a strict one.
- `model-graded` is its own class (owner decision, 2026-12-09): Pilot 1 grading was done by a model, not a person.
- FAIL rules do not change: a failing check of any origin still gives FAIL.
- Migration: old evidence files without `origin` still parse. Their mapped checks count as `agent-claimed`, so a former PASS becomes UNCERTAIN. That is intended, as in A.
- Slice 2 (not in this amendment's first PR): per-criterion `verify: { command, ... }` in the brief, run by `ezy verify --run` with approval, recorded as `ezy-executed`; a check that ran zero tests is FAIL. Until slice 2 ships, no CLI path produces `ezy-executed`, so CLI verdicts are at best a manual PASS.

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
