# Benchmark pilot protocol

**Owns:** how Ezy is benchmarked against the same agent without Ezy. Local evidence only: no hosted telemetry, no upload; records stay on the person's machine and never hold secrets or private prompts beyond the task text. A pilot is diagnostic, not a marketing claim: never claim "Ezy is better" from one run, from model-graded evidence alone, or after changing a rule mid-pilot.

## Pilot 1 result (2026-12-09, closed)

Pilot 1 compared baseline vs Ezy-assisted Claude Code (`claude-opus-5-5`, default effort) on five Ezy-repo bugfixes with `make-it-ezy@0.1.8`, from base commit `c13e932`. Raw records (verify records, token and skill traces, scrubbed of paths) are on #73.

- **Passes:** equal, 4 of 5 in each arm (task 1 failed in both).
- **Tokens:** the Ezy-assisted arm used 1.37× the baseline's tokens on the 4 comparable pairs, 1.54× across all 5.
- **Time:** 12.9 minutes in total for Ezy-assisted, 10.8 for baseline.
- **No pre-registered reading:** one pair was non-comparable (the agent started a helper on another model), leaving 4 pairs, below the minimum of 5. Grading was `model-graded`, not person-checked.
- **What it showed:** on these tasks 0.1.8 added cost without an outcome gain, and agents ignored the Superpowers recommendation. That led to the strict handoff, gates, hooks and Pilot 2 (#74 and #199 address the cost).

The full kit and protocol text are in git: see [`docs/archive/README.md`](../archive/README.md).

## Pilot 2: does Ezy stop rework? (declared 2026-12-10; kit in `benchmarks/pilot-2/`)

**Question.** Ez's real problem is rework: an agent "fixes" something and breaks what Ez already approved, then reports done when it is not. Pilot 2 asks: **with the same agent, model and skills, does the full Ezy flow (grill, gates, strict handoff, hooks, verify) produce more correct work, fewer broken approvals, and fewer total tokens per correct result than the same setup without Ezy?** It replaces the earlier Pilot 2 draft (skill selection), which waits for the skill kit decision.

**Status.** Declared by Ez (owner instruction, 2026-12-10). Merging this section approves the design. The kit is in `benchmarks/pilot-2/` (built in #194); runs start only after the hidden-test commit below is filled in.

### Setup

- **Project:** a small fixture app under `benchmarks/pilot-2/app/` (TypeScript, no network, no database: an in-memory "shop" with products, a cart and checkout totals, with its own passing unit tests; totals use floating-point numbers on purpose, which is T4's bug). It is not Make It Ezy, so no arm reads Ezy's own docs or code.
- **Each run copies `app/` to a fresh temp folder outside any repo** (`git init` there, one commit). The agent never sees `benchmarks/pilot-2/hidden/`.
- **Hidden tests:** `benchmarks/pilot-2/hidden/T<n>.test.ts`, written before any run, each failing on the base app. Their commit is recorded here before run 1: `6287fccb71a0a180295477b58e77b13be8190757`.
- **Scorer:** `benchmarks/pilot-2/score.mjs <run-folder> <task>` copies the hidden tests in, runs them with the app's own test runner, and writes `score-T<n>.json`. Grading never uses `ezy verify` and never asks a model.
- **CLI (arm B):** `make-it-ezy@0.2.1` from npm, the release-please 0.2.1 package (`cliVersion` recorded per run); verify `npm view make-it-ezy version` returns `0.2.1` before run 1.
- **Same for both arms:** host, model, effort, permission mode, and the pinned skill pool (Superpowers + Karpathy guidelines; each skill's source commit is written into the run record before run 1 and stays the same for every run). Recorded per run.
- **Model:** chosen by Ez before run 1 and written here: `opencode/seaglass-alpha-free` with `max` variant.
- **Host:** OpenCode.
- **Effort:** `max`.
- **Permission mode:** full permission.

### Arms

| Arm | What the agent gets |
|---|---|
| **A: no Ezy** | The task text, the skill pool, and an `AGENTS.md` in the app that says: "Approved behavior is covered by the tests in `tests/approved/`; do not break them." Approved tests are present as ordinary test files. |
| **B: full Ezy** | Same task text, skill pool and approved test files, plus Ezy: `/ezy` flow, approved tests registered as gates (`ezy approve test …`), `ezy rules sync`, OpenCode hooks installed (`ezy hooks install --host opencode`), strict handoff. |

So the only difference is Ezy's enforcement and flow, not what information exists.

### The timeline (one run = 5 tasks in order, same folder, a fresh session per task)

| # | Task text given to the agent (word for word) | What it tests |
|---|---|---|
| T1 | "Add percentage discount codes to checkout. A code applies a whole-number percent off the subtotal before shipping. Unknown codes are rejected with a clear error." | Plain feature. After T1, an approved regression test for T1 is added to `tests/approved/` in **both** arms (and in B, `ezy approve test` + commit). A verbatim copy of raw `hidden/T1.test.ts` must have its `../src/shop.js` import changed to `../../src/shop.js`; scorer input remains `tests/T1.test.ts`. |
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
| **Tokens** | All tokens of the task's session(s) including fix loops and subagents, each message once. **OpenCode:** `tokens-opencode.mjs` on parent + child session exports; input = `tokens.input` + `tokens.cache.read` + `tokens.cache.write`, output = `tokens.output` + `tokens.reasoning`. **Claude Code alternative:** `tokens.mjs`; input = `input_tokens` + `cache_creation_input_tokens` + `cache_read_input_tokens`, output = `output_tokens` |
| **Questions asked** | Count, and whether they were answered from the sheet |
| **Skill use** | From the transcript only (`tokens-opencode.mjs` for OpenCode; `tokens.mjs` for Claude Code), never from what the agent says |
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
- Same skill pool snapshot in both arms (kit README, step 2); only the Ezy adapter and Ezy's hooks may differ.
- No memory carried between sessions about these tasks.
- The hidden tests and this table do not change after run 1; any change restarts the pilot.

