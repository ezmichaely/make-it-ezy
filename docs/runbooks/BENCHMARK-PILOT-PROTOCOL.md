# Benchmark Pilot Protocol (R23)

**Status:** Draft protocol — **DO NOT RUN until this protocol is approved.**  
**Date:** 2026-12-05  
**Related:** `docs/0.1.8-EXECUTION-WORKPATH.md` (R23), R21 local verify metrics (PR #123 fields), `docs/MVP-SPECIFICATION.md` (`ezy verify` / `ezy compare`).

## Objective

Measure whether the Ezy-assisted flow improves or harms coding-task outcomes versus a baseline host-agent flow, using local evidence only. This document defines a fair pilot protocol before any benchmark run. It does **not** contain benchmark results and does **not** authorize fake runs.

## What is being compared

| Arm | Description |
|---|---|
| **Baseline** | Host agent performs the selected task with normal repo instructions, but without Ezy planning/handoff artifacts for that run (`no ezy brief/plan/next` used as task input). |
| **Ezy-assisted** | Same host agent/model performs the same task using Ezy's local flow (`brief`/`plan`/`next` as applicable) and the resulting handoff/brief artifacts. Ezy decides/routes; the host agent executes. |

Both arms must target the same task, acceptance criteria, and repository state.

## Metrics (from R21 verify records)

Record each run with `ezy verify` (local run record in `.ezy/verification/<runId>.json`). Primary metrics come from existing record fields:

- **Outcome:** `decision` (`PASS|FAIL|UNCERTAIN`), `reasons`, `unmetRequirements`.
- **Time:** `durationMs` (verify wall-clock window), optional `timeBudgetMs` (declared budget when known).
- **Tokens/cost (optional, self-reported/local):** `tokenUsage.inputTokens`, `outputTokens`, `totalTokens`, `costUsd` (only when honestly available from local evidence/flags; never guessed).
- **Evidence quality:** `source`, `checks` pass/total, `testsPassed`, `buildPassed`, requirement-specific evidence presence.
- **Attribution/context:** `condition` (`baseline` or `ezy-assisted`), `projectRoot`, `git.branch/commit/dirty/changedFiles`, `cliVersion`, `acceptanceCriteria`.

Use `ezy compare <runA.json> <runB.json>` for local A/B deltas (decision, duration, token totals when present, checks/tests/build/git).

## Task selection criteria

Select tasks that are:

- real, bounded coding/docs tasks with observable acceptance criteria;
- executable in the same repo/host environment by the same model/agent class;
- small enough to finish in one session (target <= 60 minutes agent time) but non-trivial (not a typo-only change);
- free of external secrets/paid services/production side effects;
- not dependent on unmerged private context.

Exclude tasks where acceptance is subjective only, where network/service flakiness dominates, or where required metrics cannot be captured honestly.

## Fairness controls

- **Same task:** identical prompt/problem statement and scope.
- **Same acceptance criteria:** identical required criteria/brief before both arms; verify against the same criteria.
- **Same baseline state:** start from the same commit/base branch (clean or equivalently dirty state recorded).
- **Same host/model where possible:** same agent/model/runtime/settings; if not identical, record differences and mark run non-comparable.
- **Same verification method:** same `ezy verify` command shape/evidence rules; no manual PASS claims.
- **No cherry-picking:** predeclare selected tasks/runs; report every completed run, including failures/uncertain runs.
- **No prompt leakage:** baseline arm must not read Ezy-generated handoff/brief for that task.
- **No mid-run rule changes:** protocol changes require restarting the pilot or marking affected runs invalid.

## Sample size minimum

- Pilot minimum: **5 task pairs** (10 runs total), each pair = 1 baseline + 1 Ezy-assisted on the same task.
- Preferred: 10 task pairs if time permits.
- A run pair is comparable only when fairness controls match; non-comparable pairs do not count toward the minimum.

## How to record

For every run:

1. Predeclare task, acceptance criteria, arm (`baseline` or `ezy-assisted`), model/host, and base commit.
2. Capture acceptance criteria in `.ezy/brief.json` or an evidence/brief file used by verify.
3. After execution, run local verification:
   - `ezy verify "<outcome>" --condition baseline|ezy-assisted [--brief <path>] [--run|--no-run|--evidence <path>] [--time-budget-ms <n>] [--token-input <n>] [--token-output <n>] [--total-tokens <n>] [--cost-usd <n>]`
4. Keep the resulting `.ezy/verification/<runId>.json` record (local). Do not edit records by hand except to redact accidental secrets before storage; redaction must be noted.
5. Compare pair: `ezy compare <baseline-run.json> <ezy-assisted-run.json> --json`.
6. Store a small local results table/report only after runs are approved and executed.

## Pass/fail interpretation

This pilot is **diagnostic**, not a marketing claim.

- **Task-level pass:** verify decision is `PASS` with requirement-specific evidence for required criteria.
- **Task-level fail:** verify decision is `FAIL`.
- **Inconclusive:** verify decision is `UNCERTAIN`, missing required metrics, or fairness control violated.
- **Pilot signal (positive):** Ezy-assisted arm has equal or better PASS rate with no material regression in unmet requirements, and no worse-than-baseline time/token trend on comparable pairs.
- **Pilot signal (negative):** lower PASS rate, more unmet requirements, or clear time/token regression without quality gain.
- **No decision:** mixed/inconclusive results below minimum sample or with fairness violations.

Do not claim "Ezy is better" from a single run or from UNCERTAIN evidence.

## Privacy / no hosted telemetry

- Local-only data. No hosted telemetry, no external metrics service, no automatic upload.
- Records may contain local paths, git metadata, and changed-file names; treat as sensitive project metadata.
- Do not record secrets, tokens, credentials, or raw private prompts beyond the task/outcome text needed for verification.
- Token/cost fields are optional and only recorded when locally available and user-approved.

## Approval gate

**Do not run benchmark tasks under this protocol until the protocol is reviewed and explicitly approved.**  
After approval, run only the predeclared comparable pairs and report raw local records alongside any summary.
