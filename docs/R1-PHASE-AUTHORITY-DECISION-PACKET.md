# R1 — Phase/Authority Decision Packet

**Status:** Proposal / decision packet. **Not an accepted decision. No authority change made.**  
**Date:** 2026-12-03  
**Task:** R1 (execution workpath `docs/0.1.8-EXECUTION-WORKPATH.md`)  
**Scope:** Docs/coordination only. No GitHub issue/PR state changes. No roadmap authority change.

## Purpose

Reconcile the Phase 8/9 authority drift around issue #89 and PR #90 with current `main`, and give the maintainer a clear decision: accept, revise, split, or close PR #90.

## Verified baseline

| Source | Verified state (2026-12-03) |
|---|---|
| `origin/main` | `c723b22` (PR #103 merged) |
| `docs/ROADMAP.md` | **Authority.** States “Phase 8 — Launch and Distribution is current.” Phase 9 later (bounded `ezy verify` slice already shipped). |
| `docs/STATUS.md` | Matches ROADMAP; records coordination drift for #89/#90. |
| PR #90 | OPEN, not draft, base `main`, head `task/89-phase9-approved-workplan`, updated 2026-11-30, mergeStateStatus UNKNOWN, +474/-36, 12 files. |
| Issue #89 | OPEN, “Docs: mark Phase 8 complete and Phase 9 current”, updated 2026-11-30. |

## What PR #90 / Issue #89 propose

Issue #89 asks to mark Phase 8 complete and Phase 9 current, with documentation reconciliation and explicit distinction between process evidence and Phase 9 outcome verification.

PR #90 claims to:
- create `docs/APPROVED-WORKPLAN.md`;
- reconcile Phase 8 complete / Phase 9 current across current-facing docs;
- link workplan from AGENTS, workflow, README, roadmap, status, MVP spec, HOW-IT-WORKS, architecture, convo, handoff;
- document metric decision (no big standalone metric system).

PR #90 body also contains now-stale claims relative to current `main`:
- “`ezy verify` remains not shipped; `evaluateOutcome` remains not wired.” — **stale on current main**. Bounded `ezy verify` is shipped (PR #91 merged) and uses `evaluateOutcome` through `evaluateVerification`.
- “30 test files passed; 268 tests passed…” — stale snapshot.
- Phase 8 complete / Phase 9 current conflicts with current ROADMAP authority.

## Current main facts relevant to the decision

- Bounded `ezy verify` outcome-evidence slice is shipped (MVP spec, STATUS, PR #91).
- `evaluateOutcome` is used by verify via `evaluateVerification`; full lifecycle is not the controlling CLI pipeline.
- Repository workflow completion evidence (`.ezy/workflow-completed.json`) is separate from Phase 9 outcome verification.
- Open PRs currently: #90, #70. PR #70 has explicit constraint: do not merge until all GitHub issues resolved.
- Open issues include #72–#89, #93–#95; #72/#76 remain open despite merged PRs #92/#91 (tracker drift).
- `docs/APPROVED-WORKPLAN.md` does **not** exist on `main`.

## Conflict summary

| Topic | PR #90 / #89 | Current `main` | Conflict |
|---|---|---|---|
| Phase authority | Phase 8 complete, Phase 9 current | Phase 8 current, Phase 9 later (bounded verify slice shipped) | **Direct conflict** |
| `ezy verify` | “not shipped” in PR body | Shipped bounded slice | **Stale/incorrect in PR** |
| `evaluateOutcome` wiring | “not wired into CLI” in PR body | Used by `ezy verify` through bounded slice | **Stale/incorrect in PR** |
| Workplan file | Adds `docs/APPROVED-WORKPLAN.md` | No such file; current workpath is `docs/0.1.8-EXECUTION-WORKPATH.md` (R1–R26, PR #103) | **Competing planning artifact** |
| Test snapshot | 30 files / 268 tests | Current baseline 32 files / 286 tests (`pnpm check:ci` recent) | **Stale** |

## Options

### Option A — Close PR #90, keep issue #89 open for revision
- **When:** The phase transition is not accepted now, or PR #90 is too stale/conflicting to salvage.
- **Pros:** Removes stale PR; preserves issue as tracking unit; avoids accidental authority change.
- **Cons:** Requires fresh work if phase transition is later approved.
- **Required follow-up:** Comment on #90/#89 with factual reason; decide whether #89 remains open, is revised, or split.

### Option B — Revise PR #90 substantially (new/updated branch)
- **When:** Maintainer still wants Phase 8 complete / Phase 9 current, but wants accurate docs.
- **Pros:** Reuses intent of #89.
- **Cons:** Large doc reconciliation; must reflect current shipped verify state; must not claim verify unshipped; must reconcile with R1–R26 workpath and avoid competing workplan authorities.
- **Required follow-up:** Rebase/rewrite PR #90 against current main; update all stale claims; resolve workpath/APPROVED-WORKPLAN overlap.

### Option C — Split into two decisions
- **When:** There is value in a workplan artifact but phase transition is undecided.
- **Pros:** Separates authority decision from planning artifact.
- **Cons:** More coordination overhead.
- **Required follow-up:** One issue/PR for phase authority decision; another for workplan artifact aligned with current main and R1–R26.

### Option D — Supersede PR #90 with a new docs decision PR
- **When:** PR #90 is too stale to revise cleanly.
- **Pros:** Clean baseline on current main; explicit supersession.
- **Cons:** Needs careful cross-linking and closure rationale.
- **Required follow-up:** New PR references #89/#90, states supersession, and makes one clear authority decision.

## Recommendation (proposal)

**Recommend Option D or A, depending on maintainer intent.**

- If the maintainer wants to keep **Phase 8 current** for now: **Option A** (close PR #90 as stale/conflicting; revise or pause #89 with explicit rationale).
- If the maintainer wants to move to **Phase 8 complete / Phase 9 current** now: **Option D** (supersede with a fresh PR based on current main), because PR #90 contains stale claims (`ezy verify` unshipped, `evaluateOutcome` unwired, old test counts) and conflicts with current doc state.

Do **not** merge PR #90 as-is.

## Required human decision

Please choose one:

1. **Keep Phase 8 current** (close/supersede PR #90 accordingly)
2. **Move to Phase 8 complete / Phase 9 current** (create fresh superseding PR; do not merge PR #90 as-is)
3. **Split** phase authority from workplan artifact

## R1 exit criteria

- [x] Decision packet created with verified facts
- [x] No roadmap authority change made
- [x] No GitHub issue/PR state changed
- [ ] Maintainer decision recorded (pending)