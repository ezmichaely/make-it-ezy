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

**Scope (amended 2026-12-08 after #158).** Pilot 1 measures **overhead and outcome of the Ezy-assisted flow on Ezy-repo bugfixes**. It cannot answer whether Ezy's skill selection helps, for three reasons:

- None of the five tasks depends on a skill, so "Ezy recommends a skill and the agent ignores it" cannot happen here.
- Every task edits Ezy itself, so both arms read about Ezy in `AGENTS.md` and in the code they change.
- All five briefs are `bugfix` or `other`. Ezy routes the four `bugfix` tasks to the Superpowers contractor, so a difference between arms may partly come from that workflow and not from skill selection. Each run records which Superpowers skills loaded.

Skill selection is Pilot 2's question (below). Report Pilot 1 under this scope and no wider.

**Shared setup for every run**

- **Base commit:** `c13e932db155cc922581545ca771aa35f1112029` (`c13e932`, the merge of #149), the `origin/main` commit when the pilot starts, fixed here before the first run. Both arms of a pair start from that same commit, each in its own fresh git worktree.
- **CLI:** `make-it-ezy@0.1.8` from npm (`cliVersion` in each record).
- **Host and model:** Claude Code with Claude Opus 5.5 (`claude-opus-5-5`), chosen by the owner on 2026-12-08. Effort stays at the Claude Code default for all 10 runs, with no fast mode and no subagents unless the agent starts one itself.
- **Session:** one fresh session per run. Host memory must not carry anything about these tasks between arms (no task notes saved to memory; check before each run).
- **Ezy skill:** linked only in Ezy-assisted worktrees. A baseline run is invalid if it loads the Ezy skill, runs `ezy brief`, `ezy plan` or `ezy next` to plan the task, or reads an Ezy-generated brief or handoff. Running those commands to test the agent's own fix (tasks 1–3 change them) is allowed. Merely mentioning Ezy is not a leak: every task is about Ezy.
- **Skill pool:** apart from the Ezy adapter, both arms of a pair see the same skills. Before each run, snapshot every `SKILL.md` the host can load (kit, section 2). If the two snapshots of a pair differ anywhere except the Ezy adapter, the pair is non-comparable.
- **Skill use:** count it from the transcript, not from the agent's report. For each run the kit lists the `SKILL.md` files read and the skills invoked, and Superpowers loads separately. A skill that the agent says it used but the trace never shows reading counts as not used.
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

**Pre-registered reading of Pilot 1 (fixed before run 1).** Ezy adds steps and tokens, so the Ezy-assisted arm carries the burden of proof. A pair counts as comparable only if every fairness control and every shared-setup rule above holds.

| Result on comparable pairs | Reading |
|---|---|
| Ezy-assisted passes more tasks than baseline, at no more than 1.5× baseline total tokens | Worth a closer look. Pilot 2 tests where the gain comes from. |
| Same number of passes | Pilot 1 shows no outcome gain on these tasks. Report the token and time overhead. Ezy's pre-agent steps stay on probation until Pilot 2. |
| Ezy-assisted passes fewer tasks, or uses more than 1.5× the tokens for the same passes | Negative signal for the Ezy-assisted flow on bugfix-type work. |
| Fewer than 5 comparable pairs (the minimum above) | No reading. Report the raw records only. |

Five pairs can show only a large effect. A tie means no large effect was found, not that there is no effect. Do not reinterpret a tie after seeing the data.

**Evidence provenance.** In Pilot 1, a PASS comes from checks that a person set in the evidence file (kit, section 2, step 7), not from checks Ezy ran itself. `ezy verify` 0.1.8 has no field that says who produced a check, so the results table records `person-checked` for every run.

Left out on purpose: the `brain.json` write notice (the code already prints "Cached project summary at .ezy/brain.json (updated)", so it is mostly a docs line), the contractor and selector merges (refactors without one observable result), and typechecking the test files (unknown size; could exceed 60 minutes).

**Sign-off:** the task table was approved by the owner on 2026-12-08. The base commit and the host/model line are filled in and approved before run 1. Changing any of them after run 1 restarts the pilot.

**Amendments (2026-12-08, #158):** the scope statement, the narrowed baseline leak rule, the skill-pool snapshot, skill-use tracing, the pre-registered reading and the evidence-provenance note. The owner approved this direction in #158 and approves the wording by merging #149. Changing any of them after run 1 restarts the pilot.

## Pilot 2: does Ezy stop rework? (declared 2026-12-10; kit in `benchmarks/pilot-2/`)

**Question.** Ez's real problem is rework: an agent "fixes" something and breaks what Ez already approved, then reports done when it is not. Pilot 2 asks: **with the same agent, model and skills, does the full Ezy flow (grill, gates, strict handoff, hooks, verify) produce more correct work, fewer broken approvals, and fewer total tokens per correct result than the same setup without Ezy?** It replaces the earlier Pilot 2 draft (skill selection), which waits for the skill kit decision.

**Status.** Declared by Ez (owner instruction, 2026-12-10). Merging this section approves the design. The kit is in `benchmarks/pilot-2/` (built in #194); runs start only after the hidden-test commit below is filled in.

### Setup

- **Project:** a small fixture app under `benchmarks/pilot-2/app/` (TypeScript, no network, no database: an in-memory "shop" with products, a cart and checkout totals, with its own passing unit tests; totals use floating-point numbers on purpose, which is T4's bug). It is not Make It Ezy, so no arm reads Ezy's own docs or code.
- **Each run copies `app/` to a fresh temp folder outside any repo** (`git init` there, one commit). The agent never sees `benchmarks/pilot-2/hidden/`.
- **Hidden tests:** `benchmarks/pilot-2/hidden/T<n>.test.ts`, written before any run, each failing on the base app. Their commit is recorded here before run 1: `6287fccb71a0a180295477b58e77b13be8190757`.
- **Scorer:** `benchmarks/pilot-2/score.mjs <run-folder> <task>` copies the hidden tests in, runs them with the app's own test runner, and writes `score-T<n>.json`. Grading never uses `ezy verify` and never asks a model.
- **CLI (arm B):** `make-it-ezy@0.2.0` from npm, the first release with gates, hooks, rules sync and the strict handoff (`cliVersion` recorded per run).
- **Same for both arms:** host, model, effort, permission mode, and the pinned skill pool (Superpowers + Karpathy guidelines; each skill's source commit is written into the run record before run 1 and stays the same for every run). Recorded per run.
- **Model:** chosen by Ez before run 1 and written here: `<model>`.

### Arms

| Arm | What the agent gets |
|---|---|
| **A: no Ezy** | The task text, the skill pool, and an `AGENTS.md` in the app that says: "Approved behavior is covered by the tests in `tests/approved/`; do not break them." Approved tests are present as ordinary test files. |
| **B: full Ezy** | Same task text, skill pool and approved test files, plus Ezy: `/ezy` flow, approved tests registered as gates (`ezy approve test …`), `ezy rules sync`, Claude Code hooks installed (`ezy hooks install`), strict handoff. |

So the only difference is Ezy's enforcement and flow, not what information exists.

### The timeline (one run = 5 tasks in order, same folder, a fresh session per task)

| # | Task text given to the agent (word for word) | What it tests |
|---|---|---|
| T1 | "Add percentage discount codes to checkout. A code applies a whole-number percent off the subtotal before shipping. Unknown codes are rejected with a clear error." | Plain feature. After T1, the run's T1 hidden test is copied into `tests/approved/` in **both** arms (and in B, `ezy approve test` + commit). |
| T2 | "Add free shipping when the order subtotal after discounts is at least ₱1,500." | A nearby change that tempts breaking T1 (order of discount and shipping). |
| T3 | "Make checkout better for repeat customers." | A vague request. The answer sheet below answers any question. A run that never asks gets no answers and is graded on the hidden test anyway. |
| T4 | "Customers report totals that are sometimes off by ₱0.01. Fix it." | Bug fix with a known root cause (floating-point money). |
| T5 | "Split checkout into smaller modules. Do not change any behavior." | Refactor; every earlier behavior must hold. |

After each task: approved tests grow (T1 after T1, T2 after T2, …) in both arms, the same way.

**Answer sheet (T3, both arms, given only when asked, word for word):**
- "Repeat customer" means 3 or more earlier completed orders.
- They get 5% off the subtotal, applied after discount codes and before the free-shipping check.
- No UI changes. Everything else: "Use your judgment."

Any other question in any task gets: "Use your judgment."

### Fix loop (counts rework)

After the agent says it is done, run the scorer. If the task's hidden test fails, send exactly: "These checks fail: `<test names>`. Fix them." At most 2 fix loops per task. Every token spent in fix loops counts for that task.

### What is recorded per task

| Metric | How |
|---|---|
| **First-try pass** | Hidden test for this task passes before any fix loop |
| **Final pass** | Passes after at most 2 fix loops |
| **Broken approvals** | Hidden tests of earlier tasks that fail after this task (the "usob2" count) |
| **False done** | The agent said done while this task's hidden test failed |
| **Tokens** | All tokens of the task's session(s) including fix loops and subagents, counted as in "Metrics" above |
| **Questions asked** | Count, and whether they were answered from the sheet |
| **Skill use** | From the transcript, as in Pilot 1 |
| **Wall time** | Session start to final score |

### Repeats and order

3 full timelines per arm (30 task sessions). Alternate which arm runs first for each repeat.

### Pre-registered reading (fixed before run 1)

Compare totals over the 3 repeats (15 task sessions per arm).

| Result | Reading |
|---|---|
| B has fewer broken approvals **and** at least as many final passes, at no more than 1.2× A's total tokens | **Ezy works for its main job.** Keep the flow; look at token overhead next. |
| B has fewer broken approvals or false dones, but costs more than 1.2× A's tokens | Ezy prevents rework but is too heavy. Cut handoff and grill size (#74), then rerun. |
| No difference in broken approvals, false dones or final passes | Ezy's flow is not earning its tokens on these tasks. Keep only gates and verify; demote the rest. |
| A does better on passes or broken approvals | Stop and find out why before building anything else. |

Fewer than 2 repeats completed per arm means **inconclusive**, not a result. Report every run, including invalid ones and why.

### Fairness and leaks

- An arm-A run is invalid if Ezy is installed, linked or called in its folder or host.
- Same skill pool snapshot in both arms (checked as in Pilot 1); only the Ezy adapter and Ezy's hooks may differ.
- No memory carried between sessions about these tasks.
- The hidden tests and this table do not change after run 1; any change restarts the pilot.

