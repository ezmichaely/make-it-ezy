# Runbook: golden gates, strict handoff and verify

**From:** Ez (owner). **To:** the agent running this session (Iceman).
**Repo:** `ezmichaely/make-it-ezy`. **Prepared:** 2026-12-10, against `origin/main` at `2691177`.

This file is Ez's explicit instruction for this session. In `AGENTS.md` terms it is the **AUTHORITY** for every task below (approved in `docs/ROADMAP.md`, "Approved next work"). It lives at `docs/runbooks/RUNBOOK-GATES-AND-HANDOFF.md` on `main`; always read it from `origin/main`, never from a task branch. Step 6's PR deletes this file, so it can never become a stale work order. It does not replace `AGENTS.md`: follow `AGENTS.md` for everything this file does not say. If the two conflict, stop and report.

---

## 0. Read first, every time you start or resume

1. Read `AGENTS.md` completely. Then `docs/ROADMAP.md`, `docs/MVP-SPECIFICATION.md`, `docs/architecture/ARCHITECTURE.md`, `docs/architecture/SECURITY-MODEL.md`, `docs/decisions/DECISION-VERIFY-AND-BRIEF.md`.
2. Find your place: run `gh api repos/ezmichaely/make-it-ezy/pulls?state=all&per_page=20` and compare with the PR table in §2. The first PR in the table that is not **merged** is your current step.
3. Never trust your memory of an earlier part of this session over the repository. The repo and GitHub are the truth.

## 1. Standing rules for the whole session

1. **One PR at a time.** Each step is one branch from the latest `origin/main`, named exactly as in §2. Never start the next step until the previous PR is **merged** into `main`.
2. **Never merge. Never push to `main`.** Ez merges.
3. **Waiting:** after you open a PR and report, poll its state every 10 minutes with `gh api repos/ezmichaely/make-it-ezy/pulls/<n>`. If `merged: true`, start the next step. If it has new review comments, or is closed without merging, stop and report. Do not poll more than 48 hours; then stop and report.
4. **Build exactly what the decision text says.** It is in Appendix B and, after Step 1 merges, in `docs/decisions/DECISION-VERIFY-AND-BRIEF.md`. Do not add features, flags, files or abstractions it does not name. Do not "improve" the design.
5. **No new runtime dependencies, no network calls, no LLM calls, no telemetry** (AGENTS.md §5).
6. **Tests first:** for each behavior in the step, write the failing test, then the code.
7. **Before every push:** `pnpm check:ci` must pass. Never push red. Read the output; do not claim a pass you did not see.
8. **Graphify:** if a step changes code structure, run `graphify update .` and commit `graphify-out/GRAPH_REPORT.md` and `graphify-out/graph.json` with the step.
9. **Commits:** Conventional Commits. The PR title is exactly the one in §2. The PR body follows `.github/PULL_REQUEST_TEMPLATE.md` with real Before/Now, Why, files, verification and known limitations.
10. **Docs sync** per AGENTS.md §5 table, in the same PR as the code.
11. **Protected files:** after Step 1, any PR that changes `VISION.md`, `AGENTS.md` or `docs/decisions/` fails the owner-approval check until Ez adds the `owner-approved` label. Say so in the PR body; never try to get around the check.

## 2. The sequence

| Step | Branch | PR title (exact) | Depends on | Who acts |
|---|---|---|---|---|
| 0 | `task/verify-check-origin` (exists, PR #168) | `fix(security)!: stop agent-written evidence from passing ezy verify` | nothing | **Ez:** change row A1 to Accepted and merge. Iceman only re-checks CI if asked |
| 1 | `task/vision-and-gates-decision` | `docs: add owner-protected vision and the gates, handoff and hooks decision` | 0 merged | Iceman opens; **Ez** changes the new decision rows to Accepted and merges |
| 2 | `task/golden-gates` | `feat(verify): add ezy approve and golden gates` | 1 merged | Iceman |
| 3 | `task/done-when-checks` | `feat(verify): run brief requirement checks inside ezy verify` | 2 merged | Iceman |
| 4 | `task/strict-handoff` | `feat(next)!: strict handoff with done-when, do-not-change and rules` | 3 merged | Iceman |
| 5 | `task/verify-hooks` | `feat(hooks): opt-in hooks that run ezy verify when the agent stops or pushes` | 4 merged | Iceman |
| 6 | `task/rules-sync` | `feat(rules): write ezy rules and gates into AGENTS.md for subagents` | 5 merged | Iceman |

**Hard gate:** steps 2 to 6 are code. `AGENTS.md` forbids building them until their decision rows say **Accepted**. Before writing any code in a step, open `docs/decisions/DECISION-VERIFY-AND-BRIEF.md` on `origin/main` and check the status row for that step (A2, A3, E, F, G). If it is not Accepted, stop and report.

---

## Step 0: PR #168 (Ez)

Ez: in `docs/decisions/DECISION-VERIFY-AND-BRIEF.md` on the PR branch, change row A1 from **Proposed** to **Accepted**, wait for CI, merge.

Iceman: nothing, unless Ez asks you to rebase. If asked: rebase onto latest `origin/main`, run `pnpm check:ci`, force-push the branch with `--force-with-lease`, report.

## Step 1: Docs (vision + decision + guard)

**Changes:**

1. Add `VISION.md` at the repo root, verbatim from Appendix A.
2. Delete `docs/architecture/FUTURE-ECOSYSTEM.md` (VISION.md replaces it). Update the three places that link it:
   - `AGENTS.md` §3: rename the section "Long-term direction" and point it at `VISION.md`. Keep the five bullet rules in §3 unchanged. Add one rule: "`VISION.md` is owner-protected; never change it without Ez's explicit approval."
   - `README.md` line with "Long-term direction": link `VISION.md`.
   - `docs/ROADMAP.md` "Beyond" line: link `VISION.md`.
   - Then `grep -rn FUTURE-ECOSYSTEM --include=*.md . | grep -v docs/archive | grep -v docs/audits` must return nothing. Record the deletion in `docs/archive/README.md` (AGENTS.md §7 style).
3. Append Appendix B verbatim to `docs/decisions/DECISION-VERIFY-AND-BRIEF.md`, after section A1. Add status rows to the table at the top:
   - `| A2. Golden gates | **Proposed** (Ez, 2026-12-10); code must not merge until Accepted |`
   - same for `A3. Done-when checks`, `E. Strict handoff`, `F. Opt-in hooks`, `G. Rules for every agent`.
4. Add `.github/workflows/owner-approval.yml`:
   - Trigger: `pull_request` with types `opened, synchronize, reopened, labeled, unlabeled`.
   - Job: list changed files with `git diff --name-only origin/${{ github.base_ref }}...HEAD` (checkout with `fetch-depth: 0`).
   - If any changed file is `VISION.md`, `AGENTS.md`, or under `docs/decisions/`, the job fails unless the PR has the label `owner-approved` (read `github.event.pull_request.labels`).
   - Permissions: `contents: read` only. No third-party actions except `actions/checkout`, pinned to the same version `ci.yml` uses.
   - Document it in `docs/CI.md`.
5. `docs/ROADMAP.md`: add a row to "Approved next work" for steps 2 to 6 ("Golden gates and strict handoff, decision A2/A3/E/F/G"), status "decision proposed".

**This PR itself changes protected files, so the new guard will fail on it. That is expected:** say so in the PR body and ask Ez to add the `owner-approved` label.

**Verify:** `pnpm check:ci`; links resolve (`grep` the three edited files for `VISION.md`).

## Step 2: `ezy approve` and golden gates (decision A2)

**Read first:** `apps/cli/src/index.ts` verify section (around lines 776–1100), `packages/core/src/lifecycle.ts` (`evaluateOutcome`), `packages/core/src/verify.ts`, `packages/core/src/lifecycle-types.ts` (`CheckOrigin`), and their tests.

**Build:**

1. `packages/core/src/gates.ts` (new): types for `.ezy/gates.json` v1; `parseGates(raw)` with strict validation (unknown kind, missing fields, `command` not an argv array of strings → error); `sha256File(path)`; `readAnchoredGates(projectRoot, baseRef)` using `git merge-base` and `git show <sha>:.ezy/gates.json` through `execFileSync` with `shell: false`; `runGate(gate, root)` returning `{ id, kind, path, passed, reason, origin: "ezy-executed" }`.
2. A small shared runner for argv commands (timeout 300 s, 1 MiB output cap, `shell: false`). Reuse the installer's bounds code if it can be shared without changing its behavior; otherwise write a small new one and say why in the PR.
3. `apps/cli`: `ezy approve test <path> --command "<cmd>"` (split `<cmd>` on spaces into argv; reject shell metacharacters `| & ; $ > < \``), `ezy approve file <path>`, `ezy approve brief [<path>]`, `ezy approve list`, `ezy approve remove <id>`. Ids: `<kind>:<path>`. Writing `.ezy/gates.json` prints the path and reminds: "commit this file to make the gate count".
4. `ezy verify`: new `--base <ref>` flag. With `--run`, run anchored gates; add results to the record as `gates: [...]` and as checks; a failed gate → FAIL with `Approved gate broken: <id> (<path>)`. Without `--run` and with anchored gates → UNCERTAIN `Gates not run`. Branch changed `.ezy/gates.json` → note in the record.

**Tests (minimum):**
- `parseGates` rejects each invalid shape.
- File gate: unchanged → pass; edited → FAIL with the reason text.
- Test gate: command exits 0 → pass; exits 1 → FAIL; timeout → FAIL.
- **Anchor:** a temp git repo where `main` has a gate and the branch deletes it from `.ezy/gates.json` → the gate still runs.
- No base / no gates file → no gate step, no failure.
- Anchored gates without `--run` → UNCERTAIN.
- CLI: `approve file`, `list`, `remove` round trip; shell metacharacters rejected with exit 2.

**Docs:** `docs/MVP-SPECIFICATION.md` (new command, new flag, exit codes), `docs/architecture/SECURITY-MODEL.md` (gates run only with `--run`, argv only, bounds, anchor), `skills/ezy/SKILL.md` (one short paragraph: what a gate is; never edit `.ezy/gates.json`), `docs/ROADMAP.md` status.

## Step 3: Done-when checks (decision A3)

**Build:**
1. `packages/core/src/brief-types.ts`: `BriefRequirement.check?: { command: string[]; timeoutSec?: number }`. `brief.ts`: validate limits from A3; add the field to the printed schema and instructions in `formatBriefInstructions`, with one example.
2. `ezy verify --run`: run each requirement's `check` with the shared runner; map pass/fail to that requirement as `ezy-executed`.
3. Zero-test detection for vitest, jest, `node --test` and pytest output (one small pure function, table-tested).
4. Approved-brief rule from A3, using the `brief` gate from Step 2.

**Tests (minimum):** valid and invalid `check` shapes; passing check proves the requirement (full PASS, not manual); failing check → FAIL; zero-test output → FAIL `ran no tests`; brief changed after approval → FAIL `Approved brief changed`; checks present but no brief gate → UNCERTAIN `Brief not approved`.

**Docs:** MVP spec, SECURITY-MODEL, `skills/ezy/SKILL.md` (agent writes `check` commands; Ez approves the brief with `ezy approve brief` before work starts), ROADMAP. In the decision file, change A1's "Slice 2 (not shipped)" sentence to point at A3 as shipped.

## Step 4: Strict handoff (decision E)

**Read first:** `packages/core/src/handoff.ts`, `packages/core/src/format.ts`, `packages/core/src/plan.ts`, the golden fixtures in `packages/core/src/golden/`, and `skills/ezy/SKILL.md`.

**Build:** the prompt order and texts in E exactly. SETTLED comes from `productProfile.decisions` with state `specified` or `delegated`. DONE WHEN from required requirements and their `check`. DO NOT CHANGE from anchored gates (Step 2 reader). Remove the "Optional (only if needed)" list from the prompt (it stays in the full non-prompt report). The workflow owner always appears under SKILLS. `skills/ezy/SKILL.md`: add the required final verify step and rule 3 ("stop and tell the person"), and keep the file under its current length budget by tightening wording elsewhere.

**Tests (minimum):** section order; RULES and FINISH always present; no contradiction (contractor in workflow ⇒ listed under SKILLS); no "Optional" in prompt-only output; DO NOT CHANGE lists anchored gates; golden fixtures updated and reviewed line by line (explain every golden change in the PR body).

**Breaking:** the prompt text changes, so the title has `!`. Say in Before/Now what an agent sees differently.

## Step 5: Opt-in hooks (decision F)

**Before any code:**
1. Read Claude Code's official hooks documentation (docs.claude.com / docs.anthropic.com, Claude Code → Hooks). Record: the stop and subagent-stop hook names, the JSON the hook receives on stdin, which exit code makes Claude Code continue working and where stderr goes, and the `.claude/settings.json` shape.
2. Write those facts, with the doc URL and the date, into decision F in a docs-only commit on this branch.
3. If the docs do not support "keep working on failure", stop and report. Do not invent behavior.

**Build:** `ezy hooks install|uninstall|status`, `ezy verify --hook` mode, git `pre-push` hook, JSON merge with backup, exactly as F says. Install asks for yes unless `--yes`.

**Tests (minimum):** install into an empty project; install into a project with existing `.claude/settings.json` and an existing `pre-push` (both preserved); uninstall removes only Ezy's entries; `--hook` exit code on PASS, FAIL and UNCERTAIN; status reports both hooks.

**Docs:** MVP spec, SECURITY-MODEL (hooks run local commands; opt-in), `skills/ezy/SKILL.md`, ROADMAP.

## Step 6: Rules sync (decision G)

**Build:** `ezy rules sync` per G. Markers exactly `<!-- ezy:begin -->` and `<!-- ezy:end -->`.

**Tests (minimum):** create block; update block in place; text outside markers byte-identical; idempotent (two runs, same bytes); `CLAUDE.md` updated only if it exists; asks before creating `AGENTS.md`.

**Docs:** MVP spec, `skills/ezy/SKILL.md`, ROADMAP (mark A2/A3/E/F/G shipped). Delete `docs/runbooks/RUNBOOK-GATES-AND-HANDOFF.md` and its ROADMAP link in this PR; record it in `docs/archive/README.md`.

---

## 3. Stop and report (do not push on) when

- A decision row for the current step is not Accepted.
- The decision text and the code disagree in a way the text does not settle.
- `pnpm check:ci` stays red after three honest fix attempts.
- A step seems to need a new dependency, a network call, deleting user data, or changing a public contract not named in the decision.
- The Claude Code docs (Step 5) do not match decision F.
- Anything would change `VISION.md` beyond Step 1.

**Report format** (AGENTS.md §6): WHAT CHANGED / WHY / FILES / TESTS RUN (with the real `pnpm check:ci` result) / DOCS UPDATED / KNOWN LIMITATIONS / NEXT ACTION. For a PR: number, URL, branch, commit, title, Before/Now.

## 4. Not in this session

Do not start, design or stub any of these, even if they look related: the curated skill kit and its catalog fields, the skill fence (`.agents/skills` linking), grilling inside intake, ECC, the router, the UI, Home Node, receipts or benchmarks, fixes for issues #151, #152, #157. They need their own decisions.

## 5. After Step 6 (Ez, by hand)

On one real project: make a fix you like, `ezy approve test ...`, commit; run `ezy hooks install`; ask an agent to change something nearby. Expected: if it breaks the approved test, Ezy says FAIL and the agent keeps fixing instead of saying "done". Report what happened in a new issue. That is the first receipt.

---

## Appendix A: `VISION.md` (copy verbatim, without the outer fence)

~~~~markdown
# Make It Ezy — Vision

> **Tell Ezy what you want. It figures out what you need.**

**Owner-protected.** Agents may not remove, reword or reorder this file without Ez's explicit approval. CI fails any PR that changes it unless the PR carries the `owner-approved` label, which only the owner adds. This file replaces `docs/architecture/FUTURE-ECOSYSTEM.md` as the one owner of product direction.

## North star

**General by design, specific by launch.** Coding first; other domains one at a time.

Ezy gives every AI agent one shared brain (Ez's decisions, standards and approved outputs), loads the minimum set of skills each task needs from Ez's curated kit with no overlaps or conflicts, never lets an agent re-break what Ez already approved, and proves every skill and feature with receipts (tokens, cost, pass/fail).

**Goal:** great output at lower token cost, across all of Ez's projects.

**Ezy decides; the host agent executes.** Ezy is the control layer: what to load, who does the work, with which model, under what rules, and whether the result passed. The host agent (Claude Code, Codex, Cursor, OpenCode, local models) does the thinking and the work.

## Principles

1. **Prove one small thing before building the next.** No feature grows until the previous one has a receipt.
2. **Receipts over claims.** A feature or skill is "working" only when a with/without comparison on a real task shows a better result or a lower cost. "It runs" and "the output looks right" are not enough.
3. **Approved outputs become gates.** When Ez approves an output, it becomes a test that no agent may break again. Each mistake is paid for once.
4. **Agent-written evidence is a claim, not proof.** Only checks that Ezy runs itself, or that Ez confirms, can prove a result.
5. **Minimum skills per task.** Load only what the task needs; each skill has a clear job; never stack duplicates (two question-askers) or conflicts (compress-output with humanize-output).
6. **Compose before building.** Reuse a mature capability before rebuilding it: USE, ADAPT, WRAP, REPLACE, DEFER, and BUILD only when a real gap remains.
7. **Local-first and private.** Projects, brain, keys and history stay on Ez's machines. Each user brings their own API keys.
8. **External content is untrusted.** Skills, repositories, catalogs and research are data until inspected. Discovery is not trust, installation or execution.

## The vision, piece by piece

**Now** = shipped or being hardened. **Next** = approved to build, in order. **Later** = direction only; may not be built until the owner moves it to Next.

| Piece | Status |
|---|---|
| CLI: `brief` → `next` → `verify`, with gated installs and honest verification (check origins) | **Now** |
| Golden gates: `ezy approve` turns an approved test, file or brief into a gate; `ezy verify` runs every gate itself | **Next (1)** |
| Done-when checks: each brief requirement carries a command that `ezy verify` runs itself | **Next (2)** |
| Strict handoff: task, settled answers, done-when, do-not-change, skills per stage, rules, finish with `ezy verify` | **Next (3)** |
| Automatic verify: opt-in hooks run `ezy verify` when the agent stops or pushes | **Next (4)** |
| Rules for subagents: Ezy writes its rules and gates into `AGENTS.md` so every agent and subagent sees them | **Next (5)** |
| Orchestrator as a black box: Ezy picks one workflow owner (Superpowers by default), gives it the rules, and checks the output; it does not run the steps inside | **Next (6)** |
| Curated skill kit with receipts: pinned skills, when each loads, conflict rules, a fence so only picked skills are visible, a with/without receipt per skill | **Later (needs its own decision)** |
| Shared brain across agents: decisions, standards, approved outputs, task state, in plain repo files every agent reads | **Later** |
| Thin router: an OpenAI-compatible local endpoint that sends read-only and grunt work to a local model and anything that changes the repository to the primary model; deterministic rules | **Later** |
| Sub-agents in sub-sessions: use the orchestrator's own (Superpowers subagent-driven development, worktrees); Ezy only passes the rules and verifies | **Later** |
| Ezy UI: one app (Rust/Tauri, Windows `.exe` first, macOS `.dmg`), simple setup wizard (detect agents and models, paste a key, Test, pick Free / Balanced / Best) | **Later** |
| Home Ezy Node: the PC workstation runs agents and models persistently; the phone works as a remote control (start tasks, watch agents, approve steps) | **Later** |
| Other domains, one at a time (research, writing, design, maker/CAD and more). Each needs its own golden cases before it ships | **Later** |
| Shared learning across users: only privacy-safe outcome signals, never private context; needs its own decision and consent model | **Later** |

The flow Ezy owns:

```text
/ezy <outcome> → Ezy intake (asks only if the idea is loose) → skill search → strict handoff
→ orchestrator does the work (black box) → ezy verify (gates + done-when, run by Ezy) → PASS or FAIL
```

## Evolution order

Grow under real pressure, not a schedule:

```text
Useful coding workflow → golden gates + verify → strict handoff + hooks
→ curated kit with receipts → shared brain → thin router → Ezy UI → Home Ezy Node → more domains
```

The order is directional; the owner can change it.

## How a feature earns its place

1. State the problem in one sentence and how it will be measured.
2. Build the smallest slice.
3. Compare the same real task with and without it, judged by golden gates, not by a model grading itself.
4. Keep it if the receipt shows a better result or a lower cost. Otherwise remove it; git keeps history.

## Must not / must protect

**Must not:** add a feature without a receipt; build Later items early; make one host, agent or provider the permanent center; rebuild mature capabilities without reason; let audits, research or old plans silently become requirements; let a docs cleanup delete product direction.

**Must protect the ability to:** work with any host agent; route between cloud and local models; add domains; run self-hosted; keep everything private and local-first.

## Reference projects

Studied for ideas, not dependencies: T3 Code and Paseo (agent control UI, sub-agent handoff), OmniRoute and FreeLLMAPI (provider routing and fallback), Linger (local personal agent, Home Node), ArtCraft launcher (signed, checksummed installs), Ponytail (skills that ship their own benchmark).
~~~~

## Appendix B: decision text to append to `docs/decisions/DECISION-VERIFY-AND-BRIEF.md` (copy verbatim, without the outer fence)

~~~~markdown
## A2. Golden gates (amends A)

An output Ez approved becomes a gate that no agent may break again. Each mistake is paid for once.

**Command:** `ezy approve`

| Form | Gate kind | What Ezy records | What `ezy verify --run` checks |
|---|---|---|---|
| `ezy approve test <path> --command "<argv>"` | `test` | path, command as an argv array | runs the command itself; exit 0 = pass |
| `ezy approve file <path>` | `file` | path, sha256 of the content | sha256 of the working-tree file is unchanged |
| `ezy approve brief [<path>]` (default `.ezy/brief.json`) | `brief` | path, sha256 | sha256 unchanged (see A3) |
| `ezy approve list` | none | none | prints the gates |
| `ezy approve remove <id>` | none | removes one gate from the file | none |

Rules:

- Gates live in `.ezy/gates.json` (schema `version: 1`, list of `{ id, kind, path, sha256?, command?, approvedAt, approvedBy, note? }`). `approvedBy` comes from `git config user.name`. The file is meant to be committed.
- **Anchor:** `ezy verify` reads gates from the **base branch**, not the working copy: `git show <merge-base(HEAD, <base>)>:.ezy/gates.json`, where `<base>` is `--base <ref>`, else `origin/main`, else `main`. An agent that edits or commits `.ezy/gates.json` on its branch cannot remove a gate. If the branch changes `.ezy/gates.json`, the record notes it and the base version is used.
- No base, or no `.ezy/gates.json` at the base: the gate step is skipped, and the record says "no anchored gates". It does not fail.
- Gates run only with `--run` (same rule as scripts today). Without `--run`, anchored gates that did not run make the result `UNCERTAIN` ("Gates not run").
- A broken gate gives **FAIL**, reason `Approved gate broken: <id> (<path>)`. Gate checks are `ezy-executed`.
- `command` is an argv array, run with `spawn` and `shell: false`, cwd = project root, timeout 300 s, output capped at 1 MiB (same bounds as the installer). A timeout is a fail.
- `test` gates should be preferred: they protect behavior and still allow refactors. `file` gates are for configs, copy and anything that must not change at all.

## A3. Done-when checks (implements A1 slice 2)

- `BriefRequirement` gets an optional `check: { command: string[]; timeoutSec?: number }` (argv array, max 20 items, each ≤ 200 chars; `timeoutSec` 1–1800, default 300).
- `ezy verify --run` runs every `check` itself, with the same spawn rules as A2. A passing run is an `ezy-executed` check mapped to that requirement; a failing run is FAIL.
- **Zero-test check:** if a check's output reports zero tests run (vitest, jest, node:test, pytest patterns), the check fails with `ran no tests`.
- **Approved brief:** if the base has a `brief` gate for the brief file and the current brief's sha256 differs, the result is FAIL, `Approved brief changed`. If a brief has `check` fields but no `brief` gate, the result can be at most `UNCERTAIN` with `Brief not approved: run ezy approve brief`. This stops an agent from writing its own easy checks.

## E. Strict handoff

`ezy next --prompt-only` prints the prompt in this fixed order. Each section is omitted only when it would be empty, except RULES and FINISH, which always print.

```text
TASK            the outcome, one line
SETTLED         productProfile decisions in state specified or delegated, with values; "do not ask again"
DONE WHEN       each required requirement: label, then its check command, or "(no check: manual)"
DO NOT CHANGE   each anchored gate: path and kind
SKILLS          only these: the workflow owner first (with its own process), then recommended skills; no "optional" list
WORKFLOW        stages in order; each stage names the skill to use, the input, the output and the gate to move on
CONTEXT         project summary and research findings
RULES           1. Use exactly the skills listed, at the stage listed. No others.
                2. Do not swap, skip or add a skill because you prefer another.
                3. If a listed skill does not fit, stop and tell the person why. Do not continue with your own choice.
                4. Do not change anything in DO NOT CHANGE.
                5. When you hand work to a subagent, copy DO NOT CHANGE and RULES into its instructions.
                6. Done means `ezy verify --run` printed PASS. Never say "done" yourself.
FINISH          run `ezy verify "<outcome>" --brief <path> --run`; on FAIL, fix what it names and run it again
```

- The current contradiction (a contractor in the workflow while the skills list says "none recommended yet") is removed: the workflow owner is always listed under SKILLS.
- `skills/ezy/SKILL.md` gets a required final step: run `ezy verify --run`, fix on FAIL, never report done before PASS.

## F. Opt-in hooks

`ezy hooks install` / `ezy hooks uninstall` / `ezy hooks status`. Nothing is installed without the person's yes (or `--yes`).

- **Claude Code:** a `Stop` hook in the project's `.claude/settings.json` that runs `ezy verify --run --hook`. In `--hook` mode Ezy prints only the failing reasons to stderr and exits with the code that tells Claude Code to keep working. The exact hook names, input and exit-code meaning must be confirmed from Claude Code's official documentation and written into this section before any code is written. If a subagent-stop hook exists, it runs only the gate checks (fast path).
- **Git:** a `pre-push` hook that runs `ezy verify --run` and blocks the push on FAIL.
- Install merges into existing settings and hooks, keeps a backup, never overwrites, and `uninstall` removes only what Ezy added.

## G. Rules for every agent and subagent

`ezy rules sync` writes a block between `<!-- ezy:begin -->` and `<!-- ezy:end -->` in the project's `AGENTS.md` (and `CLAUDE.md` if it exists): the RULES list from E and the anchored gates. It never changes text outside the markers, is idempotent, and creates `AGENTS.md` only with the person's yes. Subagents that never see the handoff still read these files.
~~~~
