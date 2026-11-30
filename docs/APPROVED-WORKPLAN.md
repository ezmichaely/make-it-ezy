# Approved Workplan — Phase 9 Sequence

**Status:** Approved sequencing for current work; not shipped behavior.
**Date:** 2026-12-01
**Scope:** Concrete ordering for open GitHub issues and currently approved follow-ups.
**Phase source:** [`docs/ROADMAP.md`](./ROADMAP.md) owns phase order/status. This document does not create a new phase.
**Process source:** [`AGENTS.md`](../AGENTS.md) + [`docs/AGENT-WORKFLOW.md`](./AGENT-WORKFLOW.md).
**Shipped source:** [`docs/MVP-SPECIFICATION.md`](./MVP-SPECIFICATION.md).
**Current state:** [`docs/STATUS.md`](./STATUS.md).
**Issue source:** GitHub issues are the tracked units. Read the linked issue before starting. This document does not replace issue bodies, acceptance criteria, or comments.
**Supersedes:** nothing historical; archived plans/work-plans/audits are evidence only.

---

## 1. What this document is for

Any agent following this workplan should be able to answer:

```text
What phase are we in?
What is already shipped?
What task am I on?
What tasks are approved?
What must finish before this task?
What can run in parallel?
What files/docs are relevant?
What verification is required?
What is not approved?
```

This is **not** a claim that any listed issue is implemented.
This is **not** a claim that tests/build/lint/audit have passed.
This is **not** permission to implement unlisted issues.
This is **not** permission to merge.
This is **not** a replacement for one task = one branch.

---

## 2. Current state on `main`

Verified from current `main` before writing this workplan:

- Package `make-it-ezy` is currently `0.1.7` on `main`.
- Phase 8 launch/distribution is complete per explicit user decision and shipped evidence.
- **Phase 9 — Outcome Verification is current.**
- **Phase 10 — Web UI is later.**
- **Phase 11 — Capability Ecosystem is future.**
- Current planning path remains `analyze → requirements → search → select → plan → handoff`.
- Ezy decides/routes; host agent executes.
- Shipped CLI: `doctor`, `analyze`, `search`, `inspect`, `recommend`, `brief`, `brain`, `brain refresh`, `brain enrich`, `plan`, `next`, `install`, `install --plan`, `install --query`.
- `ezy update`, `ezy version`, `ezy verify` are **not shipped** on `main`.
- `ezy doctor` is already shipped; issue #83 is about improving it, not adding it from scratch.
- `packages/core/src/lifecycle.ts` exports `evaluateOutcome` / `OutcomeEvaluation`, but it is **not currently wired** into CLI/planner.
- `.ezy/workflow-completed.json` is repository-workflow process evidence; it is **not** Phase 9 outcome verification, not `ezy verify`, not `SharedEvidenceEvent`, not proof tests/build passed.
- `.ezy/brief.json` is optional validated intake; current `ezy brief` prints instructions for a host agent; it is not a built-in clarification conversation.
- Current contractor routing is Superpowers-only; no generalized contractor catalog; no contractor trust/compatibility model; no capability provisioning.
- `.ezy/workflow-completed.json`, `.ezy/brief.json`, `.ezy/brain.json`, `.ezy/search-cache.json` are local project state; `.ezy/workflow-completed.json` is the only `.ezy/*` artifact tracked for CI workflow completion.
- No hosted telemetry; no new runtime dependencies without explicit product decision.

Relevant sources:

- `AGENTS.md`
- `docs/AGENT-WORKFLOW.md`
- `docs/ROADMAP.md`
- `docs/STATUS.md`
- `docs/MVP-SPECIFICATION.md`
- `docs/HOW-IT-WORKS.md`
- `docs/PRODUCT-DIRECTION.md`
- `docs/architecture/ARCHITECTURE.md`
- `docs/architecture/FUTURE-ECOSYSTEM.md`
- `docs/decisions/`
- `apps/cli/src/index.ts`
- `apps/cli/src/cli.test.ts`
- `apps/cli/package.json`
- `packages/core/src/lifecycle.ts`
- `packages/core/src/lifecycle-types.ts`
- `packages/core/src/contractors.ts`
- `packages/core/src/doctor.ts`
- `packages/core/src/search-cache.ts`
- `.ezy/workflow-completed.json`

---

## 3. Approved decisions

1. **Phase 9 now.** Phase 8 launch/distribution is complete; Phase 9 outcome verification is current. Phase 10 Web UI is later. Phase 11 capability ecosystem is future. Tracked by **#89**.
2. **Docs reconciliation first.** Update `docs/ROADMAP.md` first, then current-facing docs. Do not rewrite archived/historical docs.
3. **#72 approved.** `ezy update` + `ezy version`. Ordered `ezy update` then `ezy version`, or independently. Safe update source still must be chosen; simplest candidate is `npm i -g make-it-ezy@latest`; local rebuild is another. No silent third-party install; no new runtime dependency; no telemetry; keep `ezy install` unchanged.
4. **#83 approved as improvement work, not blocking.** `ezy doctor` already exists; improve read-only project/source health, actionable issues, JSON output, and benchmark-setup readiness. Do not conflate with #76.
5. **#76 approved.** Bounded Phase 9 lifecycle slice. Reuse existing `evaluateOutcome`; produce `PASS|FAIL|UNCERTAIN` + reason; local run record; no second verification model; no autonomous repair; no `ImprovementProposal`; no `.ezy/workflow-completed.json` substitution.
6. **#74 approved.** Reduce Ezy context/handoff token overhead; must prove token delta vs baseline; outcome remains equivalent.
7. **#88 approved.** Prompt Master + Grill Me requirements/build-target clarification; compact Build/Product Profile; `specified|detected|inferred|delegated|unresolved`; inspect project first; ask only materially missing questions; token-efficient; **before #87 capability resolution**.
8. **#85 + #80 approved.** Contractor trust/safety metadata + contractor/repository compatibility checks; recommendation includes trust + compatibility reason; unsafe/incompatible not routed.
9. **#79 approved.** Multi-contractor routing beyond Superpowers; one contractor at a time; supported brief types; trust + compatibility; routing reason; no automatic contractor installation.
10. **#87 approved.** Capability discovery + project manifest + runtime provisioning; chunk it; no marketplace/package-manager rewrite; no silent third-party install; consume #88; reuse #79/#80/#85.
11. **#82 treated as prerequisite.** Post-run evidence capture feeds #76.
12. **#73 treated as evidence prerequisite for #74.** Controlled benchmark needed to prove token reduction; not a separate heavy platform.

---

## 4. Metric decision

**Do not build a big standalone metric system inside `make-it-ezy`.**

Separate concerns:

- **#76 outcome verification** needs evidence, not necessarily token metrics. `evaluateOutcome` uses execution, tests/build, checks, artifact, unmet requirements.
- **Run metrics** may already be captured by **Paseo / OpenCode / T3**. Reuse external telemetry where available.
- **Benchmarking (#73/#74)** needs controlled A/B and comparable runs; external orchestration still needs normalization into a small local result.

### What is allowed

- small **local JSON evidence record**;
- no hosted telemetry;
- no secrets;
- no full raw-log retention;
- evidence references/hashes instead of huge logs;
- optional adapter from external telemetry;
- host-agnostic `make-it-ezy`; no required Paseo dependency.

### What is not the first task

Do not start with a metrics backend, dashboard, database, hosted telemetry, or big analytics platform.

### Minimal evidence fields

Smallest useful shape; exact schema can be decided in #82/#76:

```json
{
  "version": 1,
  "runId": "...",
  "sessionId": "...",
  "taskId": "...",
  "issue": "#76",
  "branch": "task/76-ezy-verify",
  "commit": "...",
  "baseCommit": "...",
  "condition": "baseline | ezy | ezy-with-clarification | other",
  "taskPrompt": "... or promptHash/promptRef",
  "startedAt": "...",
  "endedAt": "...",
  "durationMs": 0,
  "executor": {
    "host": "...",
    "provider": "...",
    "model": "...",
    "contractor": "..."
  },
  "ezy": {
    "enabled": true,
    "handoffBytes": 0,
    "inputTokensAdded": null
  },
  "tokens": {
    "input": null,
    "output": null,
    "cacheRead": null,
    "cacheWrite": null,
    "total": null,
    "source": "external | measured | unknown"
  },
  "tools": {
    "calls": null,
    "errors": null,
    "byName": {}
  },
  "changedFiles": [],
  "testsPassed": null,
  "buildPassed": null,
  "checks": [],
  "artifactProduced": null,
  "execution": "completed | failed | unknown",
  "outcome": "PASS | FAIL | UNCERTAIN",
  "reasons": [],
  "unmetRequirements": [],
  "evidenceRefs": [],
  "retryCount": 0
}
```

Do not invent numbers. Unknown metrics stay `null` / `unknown`.

### Paseo

Paseo can orchestrate subagents, isolated worktrees, schedules, terminals, workspace scripts, and expose agent status/activity/logs. In this environment, exposed Paseo tools do **not** guarantee a full token/tool/duration metrics API. Use Paseo for execution/benchmark orchestration if useful; still extract metrics from OpenCode/T3/Paseo evidence into the minimal local record. **Paseo is not a required `make-it-ezy` runtime dependency.**

---

## 5. Current task

**Task 0 — approved workplan + Phase 9 reconciliation**

- **Issue:** #89.
- **Branch:** `task/89-phase9-approved-workplan`.
- **Scope:** docs-only; create `docs/APPROVED-WORKPLAN.md`; update `docs/ROADMAP.md`; synchronize current-facing Phase 8/Phase 9 wording; no code behavior change.
- **Status:** in progress on this branch.
- **Next after verification:** commit docs-only changes; `pnpm workflow:complete`; `pnpm check:ci`; PR to `main`; stop/wait for review/merge.
- **Then start next approved task only on a new branch.**

---

## 6. Approved sequence

### Track A — docs and distribution

| Order | Task | Issue | Depends on | Scope |
|---:|---|---|---|---|
| 0 | Approved workplan + Phase 9 docs reconciliation | #89 | explicit user decision | docs-only; `docs/ROADMAP.md` first; no archive rewriting; no shipped behavior change |
| 1 | `ezy update` + `ezy version` | #72 | safe update source decision for `ezy update`; version source `apps/cli/package.json` | separate branch; no `ezy install` changes; no silent third-party install; help + tests + docs |
| 2 | `ezy doctor` improvements | #83 | #72 serial merge if same CLI files | read-only; project state; source health; actionable fixes; JSON; benchmark readiness; no mutation |

### Track B — Phase 9 outcome verification + evidence

| Order | Task | Issue | Depends on | Scope |
|---:|---|---|---|---|
| 3 | Post-run evidence capture | #82 | Task 0 | local changed files, test result, session IDs, commit; auditable; separate from `.ezy/workflow-completed.json` |
| 4 | `ezy verify` / `OutcomeEvaluation` slice | #76 | Task 3; Task 0 phase decision; optional external telemetry | reuse `evaluateOutcome`; `PASS|FAIL|UNCERTAIN`; local run record; no autonomous repair; no second verification model |
| 5 | Benchmark pilot | #73 | Task 4; baseline + Ezy runs; metric extraction | controlled A/B; fixed task + commit; 3–5 runs; session/token/tool/duration; pass/fail; `opencode/beam-free`; Paseo optional |
| 6 | Reduce context/handoff token overhead | #74 | Task 5 or equivalent measured baseline | smaller/scoped handoff; token delta vs baseline; outcome equivalent; #88 must not add bloat |

### Track C — intake + capability ecosystem

| Order | Task | Issue | Depends on | Scope |
|---:|---|---|---|---|
| 7 | Prompt Master + Grill Me intake | #88 | Task 0 | compact Build/Product Profile; `specified|detected|inferred|delegated|unresolved`; inspect project; ask only material questions; token-efficient |
| 8 | Trust + compatibility | #85 + #80 | Task 7 recommended; can research in parallel | trust state; source provenance; compatibility reason; incompatible/unsafe excluded |
| 9 | Multi-contractor routing | #79 | Tasks 7 + 8 | one contractor at a time; supported briefs; trust + compatibility; reason; no auto-install |
| 10 | Capability discovery + manifest + provisioning | #87 | Task 7; Tasks 8 + 9; chunked | normalized capability model; project manifest; runtime profile; safe provisioning; no silent installs; no marketplace |

**Track C order is not strictly sequential relative to Track B.** It can run in parallel **only** if no shared files/docs are edited concurrently and #88 does not conflict with #76 intake work. **#88 must precede #87.** **#85/#80 must precede #79.** **#79 should precede #87.**

---

## 7. Not approved / do not start silently

Not part of approved sequence unless explicitly added later:

- #75 run attribution as separate big task *(minimal attribution is included in evidence schema; revisit after #82/#76)*
- #81 standalone token/time metrics *(use external telemetry + thin schema first; revisit after #73)*
- #86 standalone metrics export *(only if external export isn’t enough)*
- #84 standalone run comparison *(thin adapter after metrics; not a new telemetry platform)*
- #77 task decomposition
- #78 resume/retry handling
- Phase 10 Web UI
- autonomous repair / autonomous verification
- hosted telemetry
- new runtime dependencies
- capability marketplace / giant package manager
- silent third-party install/execution
- mandatory Superpowers / mandatory Paseo / mandatory Graphify
- implementing everything in `docs/architecture/FUTURE-ECOSYSTEM.md`

**Open issue ≠ approved task.** **Audit finding ≠ work order.** **Archived plan ≠ current authority.** **Unchecked TODO ≠ approved.**

---

## 8. Agent start checklist

Before editing:

1. Read `AGENTS.md` completely.
2. Read `docs/AGENT-WORKFLOW.md`.
3. Read `README.md`.
4. Read `docs/STATUS.md`, `docs/PRODUCT-DIRECTION.md`.
5. Read `docs/HOW-IT-WORKS.md`.
6. Read `docs/ROADMAP.md`.
7. Read `docs/MVP-SPECIFICATION.md`.
8. Read relevant accepted decisions in `docs/decisions/`.
9. Read relevant architecture.
10. Read relevant implementation, callers, tests.
11. Read this `docs/APPROVED-WORKPLAN.md`.
12. Re-read the linked GitHub issue + comments.
13. Verify task is still open, still desired, not already implemented, not superseded.
14. Verify current phase and dependency order.
15. Declare state:

```text
TASK:
CURRENT PHASE:
CURRENT BEHAVIOR:
DESIRED BEHAVIOR:
AUTHORITATIVE DECISION:
IMPLEMENTATION ENTRYPOINT:
RELEVANT TESTS:
DOCS TO SYNCHRONIZE:
KNOWN UNKNOWNS:
```

16. Use **one task = one isolated branch** from latest `main`.
17. Preserve unrelated user changes; don’t reset/clean/overwrite.
18. If task N+1 depends on unmerged N, document dependency; prefer waiting.
19. If conflict, stop and report conflicting statements + current implementation + smallest decision needed.

---

## 9. Parallel/subagent rules

Safe:

- separate worktrees;
- separate branches;
- separate tasks;
- research in parallel;
- independent implementation only when files/docs don’t overlap.

Not safe:

- #72 and #76 concurrently editing shared CLI/tests/docs;
- #88 and #87 before Build/Product Profile shape is decided;
- #85/#80 and #79 before trust/compatibility shape is decided;
- multiple agents editing `apps/cli/src/index.ts` concurrently;
- multiple agents editing `apps/cli/src/cli.test.ts` concurrently;
- multiple agents editing `packages/core/src/index.ts` concurrently;
- multiple agents editing `docs/ROADMAP.md`, `docs/STATUS.md`, `docs/MVP-SPECIFICATION.md`, `README.md`, `AGENTS.md` concurrently;
- multiple agents editing `.ezy/workflow-completed.json` concurrently;
- auto-merging subagent work.

**Serial merge.** Re-run `pnpm check:ci` after each merge and after combined merge.
**Fresh reviewer** per task when using subagent-driven development.
**No auto-merge.**

---

## 10. Required verification per task

1. Implement smallest complete slice.
2. Add focused regression tests for behavior changes.
3. Run relevant checks. Before push/PR run `pnpm check:ci`.
4. `pnpm check:ci` = `pnpm check` + `pnpm audit --prod --audit-level=high` + `pnpm workflow:check`; `pnpm check` = build + lint + typecheck + test.
5. Do not push red.
6. Sync authoritative docs when behavior/phase changes:
   - `docs/ROADMAP.md` if phase/status;
   - `docs/MVP-SPECIFICATION.md` if shipped behavior;
   - `docs/HOW-IT-WORKS.md`;
   - `docs/STATUS.md`;
   - `docs/architecture/ARCHITECTURE.md` if architecture;
   - `README.md` if user-facing;
   - `docs/CI.md` if CI/release/workflow;
   - `skills/ezy/SKILL.md` if adapter changes;
   - `docs/decisions/` if durable decision changes.
7. Inspect final diff; confirm no unrelated changes.
8. Commit coherent task work; Conventional Commits.
9. `pnpm workflow:complete --task "<task identity>"`.
10. Run `pnpm check:ci` as final verification.
11. Include generated `.ezy/workflow-completed.json` in final commit.
12. Push task branch.
13. Create PR targeting `main`.
14. PR must include Before/Now, why, files/areas, tests/verification, known limitations, task completion status, PR number/URL, branch, commit SHA(s), title.
15. **Stop/wait for review/merge. Do not merge unless explicitly authorized.**
16. No repository change → no empty commit/push/PR.
17. Blocked/incomplete → no fake completion PR.
18. Completion record:

```text
WHAT CHANGED:
WHY:
FILES:
TESTS RUN:
DOCS UPDATED:
KNOWN LIMITATIONS:
NEXT ACTION:
```

---

## 11. Issue map

| Issue | Current main status | Place in sequence |
|---|---|---|
| #89 | open; current docs partially stale; Phase 9 decision explicit | Task 0 |
| #72 | open; no `ezy update`; no `ezy version`; current version `0.1.7`; no safe update source accepted | Task 1 |
| #83 | `ezy doctor` shipped; remaining gaps open | Task 2 optional before benchmark |
| #82 | open; no post-run evidence capture | Task 3 |
| #76 | open; `evaluateOutcome` exists but unwired; no `ezy verify`; depends on evidence + Phase 9 decision | Task 4 |
| #73 | open; no benchmark results; metrics not recorded by Ezy | Task 5 |
| #74 | open; no proven token reduction | Task 6 |
| #88 | open; no built-in Prompt Master/Grill Me; no Build/Product Profile | Task 7 |
| #85 | open; no contractor trust state; partial skill trust only | Task 8 with #80 |
| #80 | open; no contractor compatibility checks | Task 8 with #85 |
| #79 | open; Superpowers-only | Task 9 |
| #87 | open; no capability manifest/provisioning; future ecosystem not shipped | Task 10 chunked |
| #75 | open; partial repo-process branch/task; no full run attribution | folded into minimal evidence; revisit |
| #81 | open; no token/time metrics | external telemetry + thin schema; revisit after #73 |
| #86 | open; no metrics export | revisit after metrics |
| #84 | open; no run comparison | revisit after metrics |
| #77 | open; no task checkpoints | not approved yet |
| #78 | open; no resume/retry handling | not approved yet |

---

## 12. What an agent should **not** assume

- `.ezy/workflow-completed.json` = Phase 9. **No.**
- `pnpm check:ci` = outcome verification. **No.**
- `evaluateOutcome` exists = CLI uses it. **No.**
- `ezy doctor` exists = #83 complete. **No.**
- `ezy brief` exists = Grill Me exists. **No.**
- Superpowers exists = multi-contractor routing exists. **No.**
- `ezy install` exists = `ezy update` exists. **No.**
- package version on `main` = target version in an open issue. **No.**
- open issue = approved implementation. **No.**
- Paseo = metric system for `make-it-ezy`. **No.**
- external telemetry = safe/trusted evidence. **No.**
- `docs/handoff/`, `docs/archive/`, `docs/research/`, `docs/audits/`, `docs/skill-scan/`, `docs/convo/` = current authority. **No.**

---

## 13. Roadmap synchronization

`docs/ROADMAP.md` remains the single phase authority.
This workplan adds **approved task order**, not shipped behavior.
If this sequence changes, update this document and linked issue states together.
Do not create `docs/EXECUTION-PLAN.md` or `docs/execution/`.
Do not create a second roadmap.
