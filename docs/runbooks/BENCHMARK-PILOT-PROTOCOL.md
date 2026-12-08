# Benchmark Pilot Protocol (R23)

**Status:** Approved by the owner on 2026-12-08. Runs start after 0.1.8 is published.  
**Date:** 2026-12-05 (approved 2026-12-08)  
**Related:** R21 local verify metrics (PR #123 fields), `docs/MVP-SPECIFICATION.md` (`ezy verify` / `ezy compare`).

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
- **Token source:** run each arm in its own fresh host-agent session and sum that session's recorded usage (for Claude Code, the per-message usage in the session transcript). The Ezy-assisted total includes the tokens spent on Ezy's own `brief`/`plan`/`next` steps. Subagent transcripts started during a run count toward that run's total. Input tokens are `input_tokens` + `cache_creation_input_tokens` + `cache_read_input_tokens`; output tokens are `output_tokens`; each message is counted once.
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

Approved by the owner on 2026-12-08. Run only the predeclared comparable pairs and report raw local records alongside any summary.

## Pilot 1: predeclared tasks (approved by the owner on 2026-12-08)

Five task pairs taken from the approved correctness fixes (`docs/ROADMAP.md`, "Correctness fixes"). Each task is real work, so the winning arm's change can be merged afterwards and the other arm's branch is thrown away.

**Shared setup for every run**

- **Base commit:** the `origin/main` commit at the time the pilot starts, written here before the first run. Both arms of a pair start from that same commit, each in its own fresh git worktree.
- **CLI:** `make-it-ezy@0.1.8` from npm (`cliVersion` in each record).
- **Host and model:** Claude Code with Claude Opus 5.5 (`claude-opus-5-5`), chosen by the owner on 2026-12-08. Effort stays at the Claude Code default for all 10 runs, with no fast mode and no subagents unless the agent starts one itself.
- **Session:** one fresh session per run. Host memory must not carry anything about these tasks between arms (no task notes saved to memory; check before each run).
- **Ezy skill:** linked only in Ezy-assisted worktrees. A baseline transcript that uses Ezy to plan the task makes that run invalid.
- **Prompt:** the task's problem statement below, word for word, plus the done-when rule and "Do not commit, push, or open a pull request." Baseline gets only that. Ezy-assisted gets the same text and is told to use `/ezy` (`brief`, `plan`, `next` as needed) before coding.
- **Mid-run:** the same permission mode for all 10 runs (recorded). Any question from the agent gets exactly "Use your judgment; do not install new skills." No other messages until the run's tokens are counted.
- **Order:** alternate which arm runs first (tasks 1, 3, 5: baseline first; tasks 2, 4: Ezy-assisted first).
- **Done when:** the agent says it is finished and `pnpm check:ci` is green, or 60 minutes pass (record `--interrupted`).
- **Record:** `ezy verify "<task title>" --condition baseline|ezy-assisted --brief <task brief> --evidence <file> --time-budget-ms 3600000 --token-input <n> --token-output <n> --total-tokens <n>`, with tokens summed from that session's transcript. The evidence file maps one check per criterion ID below (`requirementIds`), each checked by a person, not by the agent's own claim. `--brief` is the predeclared brief for the task, never the worktree's own `.ezy/brief.json`; brief ids are lowercase (`T1-A` is `t1-a`). Prompts, briefs, evidence templates and the per-run checklist: [`BENCHMARK-PILOT-1-KIT.md`](./BENCHMARK-PILOT-1-KIT.md).

| # | Task (problem statement given to the agent) | Acceptance criteria (IDs) |
|---|---|---|
| 1 | **`verify --run` hint.** `ezy verify --run` can never reach PASS when the brief has required criteria, because tests and builds are only supporting evidence. Users are not told this. Make the output say what is missing and how to supply it. | **T1-A** When `--run` ends UNCERTAIN for missing requirement evidence, the output names `--evidence <file>` and `requirementIds`. **T1-B** `docs/MVP-SPECIFICATION.md` has a minimal evidence-file example with `requirementIds`. **T1-C** A test covers the hint. |
| 2 | **`plan` hides reasons.** `ezy plan`'s "Not needed" list shows only `low relevance:` lines (`packages/core/src/format.ts`, `formatPlan`), while `ezy recommend` shows all of them. Make `plan` show every reason. | **T2-A** `formatPlan` prints every `notNeeded` entry. **T2-B** A test with a non-`low relevance` entry fails before the change and passes after. **T2-C** No other plan section changes. |
| 3 | **`verify export` and stray files.** `ezy verify export` stops with exit 2 when the verification folder contains one `.json` file that is not a run record. Skip such files with a warning instead. | **T3-A** A stray or unreadable `.json` prints a warning naming the file, and export still writes the valid records and exits 0. **T3-B** If no valid records remain, export still writes a file with `recordCount: 0` and exits 0, as today. **T3-C** Tests cover both cases. **T3-D** `docs/MVP-SPECIFICATION.md` says stray files are skipped. |
| 4 | **Remote search scoring.** skills.sh results are scored against the made-up text `"<name> from <source>"` (`packages/core/src/search-remote.ts`), not the hit's real description. Use the real description when the API returns one, and fall back to the current text when it does not. | **T4-A** A hit with a `description` is scored and shown with that description. **T4-B** A hit without one behaves as today. **T4-C** Tests use a mocked `fetch`; no network in tests. |
| 5 | **Adapter conformance test.** `skills/ezy/SKILL.md` (the agent adapter) can drift from the CLI. Add a test that fails when the adapter names a command the CLI's help does not list, or misses one it does. | **T5-A** A test reads the CLI help command list and `skills/ezy/SKILL.md` and compares them. **T5-B** It passes on today's files, or the adapter is fixed in the same change. **T5-C** Removing a command from the adapter makes the test fail (shown once, then reverted). |

Left out on purpose: the `brain.json` write notice (the code already prints "Cached project summary at .ezy/brain.json (updated)", so it is mostly a docs line), the contractor and selector merges (refactors without one observable result), and typechecking the test files (unknown size; could exceed 60 minutes).

**Sign-off:** the task table was approved by the owner on 2026-12-08. The base commit and the host/model line are filled in and approved before run 1. Changing any of them after run 1 restarts the pilot.
