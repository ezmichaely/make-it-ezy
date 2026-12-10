# Decision: Verify, brief and project memory

Covers requirement evidence for `ezy verify`, retry metadata, the clarification flow and build profile, and Git as shared memory. Merged on 2026-12-08 from four earlier decisions (R6/R7, R14, R12/R13, 3C shared memory); originals are recoverable via [`docs/archive/README.md`](../archive/README.md). Exact CLI behavior lives in [`MVP-SPECIFICATION.md`](../MVP-SPECIFICATION.md).

| Part | Status |
|---|---|
| A. Requirement evidence | Accepted, shipped (R7); strict evidence parsing since 2026-12-08 |
| A1. Check origin | Accepted (Ez, 2026-12-10), shipped in #168 (slice 1); slice 2 is A3 |
| A2. Golden gates | Accepted (Ez, 2026-12-10); shipped on `staging` (runbook step 4, #179), reaches `main` with #195 |
| A3. Done-when checks | Accepted (Ez, 2026-12-10); shipped on `staging` (runbook step 5, #186), reaches `main` with #195 |
| B. Retry metadata | Accepted, shipped (R14) |
| C. Clarification and build profile | Profile shipped in briefs (R13); clarify-first shipped through C1; the `--clarify` flag (#88) is approved next work, not shipped |
| C1. Prompt Master + Grill Me in intake | Accepted (Ez, 2026-12-10); shipped on `staging` (runbook step 6, #187), reaches `main` with #195 |
| D. Git as shared memory | Accepted direction |
| E. Strict handoff | Accepted (Ez, 2026-12-10); shipped on `staging` (runbook step 7, #188, stage input/output/gate in #196), reaches `main` with #195 |
| F. Opt-in hooks | Accepted (Ez, 2026-12-10); shipped on `staging` (runbook step 8, #189), reaches `main` with #195 |
| G. Rules for every agent | Accepted (Ez, 2026-12-10); shipped on `staging` (runbook step 9, #190), reaches `main` with #195 |
| H. Always-on skills | Accepted (Ez, 2026-12-11); built, not released |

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

Delivery: **slice 1** is the rules above. **Slice 2** (shipped; see A3) adds an optional per-requirement `check` that `ezy verify --run` executes itself to produce `ezy-executed` checks, plus a zero-test check (a check that ran no tests is FAIL).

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

## C1. Prompt Master + Grill Me in intake (implements C for #88)

When a request is too vague to build without guessing, Ezy's intake asks the person before any capability is chosen. The questions are asked by the host agent, following Ezy's procedure; Ezy makes no LLM call.

- **Sharpen first (Prompt Master rules):** before deciding what is blocking, the agent rewrites the request into one outcome line for the brief, following rules adapted from `nidhinjs/prompt-master` (MIT, commit `49b3a72469b1e7287d66387004ccfcca90e5968a`; the skill file credits it):
  1. Keep every detail the person gave (names, numbers, limits, "do not" items).
  2. Drop filler and repetition; every word must carry meaning.
  3. Add nothing the person did not say or the repository does not show. Anything assumed goes to `productProfile.assumptions`, never into the outcome line.
  4. Keep the person's own terms; do not rename things.
  The original request is kept word for word (its first 200 characters if longer, the brief's string limit) in the brief's research as `{ kind: "project", finding: "<original request>", source: "person" }`, so the rewrite can always be checked against it.
- **Trigger:** the brief's `productProfile.openQuestions` has at least one question with `blocking: true`. A question is blocking only when its answer would change the product, the architecture, the capability choice, the plan or the acceptance criteria (section C). The brief instructions say so.
- **Stop:** `ezy next` and `ezy plan` with such a brief print a "Clarify first" section with the blocking questions, numbered, and no handoff. Exit code 2 (the brief is not ready yet), same as other input that must be fixed before planning.
- **Procedure** (in `skills/ezy/SKILL.md`, adapted from the `grilling` skill in `mattpocock/skills`, MIT, commit `1fffdf0c54d934d4cde43044cdf7477ec5284dfd`; the skill file credits it):
  1. Look in the repository first; never ask what the code or the brief already answers.
  2. Ask in rounds. Each round asks every question whose prerequisites are already answered, numbered, each with a recommended answer.
  3. Wait for the answers before the next round. At most 3 rounds and 10 questions in total.
  4. The person may answer "you choose": the agent picks, and records why and what else it considered.
- **After the answers:** the agent updates the brief. Answered questions leave `openQuestions`. A decision the person gave gets state `specified`; one the person delegated gets state `delegated` with `rationale` and `alternatives`. Then it runs `ezy next` again.
- **Downstream:** decisions in state `specified` or `delegated` appear under SETTLED in the strict handoff (E), marked "do not ask again", so the orchestrator does not ask the same things.
- **Not in C1:** Prompt Master or Grill Me as installed skills (Ezy carries their adapted rules; Grill Me's upstream file also sets `disable-model-invocation: true`, so an agent cannot start it), and any extra question when nothing is blocking.

## D. Git as shared memory

The repository is the durable shared memory between conversations and coding agents (Claude, Cursor, Codex). Important knowledge from conversations is distilled into the repo instead of relying on transcripts.

Precedence: architecture (what Ezy is) → decisions (why) → roadmap and approved issues/PRs (what is next) → conversations and research (evidence only, lowest).

Non-goals: no raw-chat dependency for agents, no vector database for chat history, no automatic promotion of conversational ideas into decisions. Any future conversation-memory feature first needs a concrete need, a privacy boundary, a retention model and a retrieval contract.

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

- **Claude Code:** a `Stop` hook in the project's `.claude/settings.json` that runs `ezy verify --run --hook`. In `--hook` mode Ezy prints only the failing reasons to stderr and exits with the code that tells Claude Code to keep working. If a subagent-stop hook exists, it runs only the gate checks (fast path).
- **Claude Code facts this relies on** (official hooks reference, https://code.claude.com/docs/en/hooks, read 2026-12-10):
  - Settings shape: `hooks` → event (`Stop`, `SubagentStop`) → list of groups → `hooks: [{ "type": "command", "command": "..." }]`. `.claude/settings.json` is the project file that can be committed; entries from different settings files merge. `Stop` takes no matcher.
  - On `Stop`, exit code **2** "prevents Claude from stopping, continues the conversation", and stderr is the reason Claude receives. Exit 0 lets it stop; on exit 0 Claude Code reads stdout as JSON, so hook mode prints nothing to stdout. Other exit codes are non-blocking errors.
  - Stop input includes `stop_hook_active`, true "when Claude Code is already continuing as a result of a stop hook". Ezy lets Claude stop when it is true, so a failure Claude cannot fix does not loop. Claude Code also ends the turn after a stop hook has blocked eight times in a row.
  - `SubagentStop` blocks the same way and receives `stop_hook_active` too.
  - Default timeout for a command hook: 600 seconds.
- **No task, no nagging:** in a project with no brief and no anchored gates, the Stop hook exits 0; there is nothing to verify.
- **Git:** a `pre-push` hook (in the directory `git rev-parse --git-path hooks` names) that runs `ezy verify --run` and blocks the push on FAIL only; UNCERTAIN does not block a push.
- Install merges into existing settings and hooks, keeps a backup, never overwrites, and `uninstall` removes only what Ezy added.

## G. Rules for every agent and subagent

`ezy rules sync` writes a block between `<!-- ezy:begin -->` and `<!-- ezy:end -->` in the project's `AGENTS.md` (and `CLAUDE.md` if it exists): the RULES list from E and the anchored gates. It never changes text outside the markers, is idempotent, and creates `AGENTS.md` only with the person's yes. Subagents that never see the handoff still read these files.

## H. Always-on skills (owner-set)

**Decision (Ez, 2026-12-11):** the project owner can name skills that apply to every task, for example a workflow (Superpowers) and behavior guidelines (Karpathy guidelines, Ponytail). The owner decides; Ezy does not pick them.

- The owner writes `.ezy/always-on.json`: `{ "version": 1, "skills": ["<skill folder name>", …] }`, at most 10, lowercase letters, digits and hyphens. Commit it like any project rule.
- `ezy next` lists each one under SKILLS as "always on, set by the owner; use in every stage", after the workflow owner and the recommended skills, so Rule 1 ("use exactly the skills listed") covers them instead of forbidding them.
- A skill that is not in the project's `.agents/skills` or `.claude/skills`, not declared by the host (`EZY_HOST_SKILLS`) and not in the global skill folders is marked "not installed; tell the person", with a checklist line. Ezy never installs it from this file.
- An unreadable or invalid file is shown in SKILLS, never dropped silently.
- `ezy rules sync` adds an `ALWAYS ON` list to its block, so subagents see it.

**Why:** the strict handoff (E) only lists skills the plan picks, so standing guidelines that fit every task were forbidden by Rule 1. Found while dogfooding Ezy on its own repository. This is a first slice of the curated kit's "when each loads" (VISION); the kit decision may replace the file format.

**Not in scope:** choosing always-on skills automatically, per-task exceptions, installing them.

