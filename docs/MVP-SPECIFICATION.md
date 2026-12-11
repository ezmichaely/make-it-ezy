# MVP Specification

**This file describes shipped product behavior. It is not a future roadmap.**

## Scope

Today: coding tasks in a repository, JS/TS first and Python next.

## Current CLI behavior

Current planning path:

`analyze → requirements → search → select → plan → handoff`

Available commands:

- `doctor`
- `analyze`
- `search`
- `inspect`
- `recommend`
- `brief`
- `update`
- `version`
- `verify`
- `compare`
- `brain`
- `plan`
- `next`
- `install`
- `capability plan`
- `verify export`

Exit codes: `0` success; `1` failure, unknown command, or missing required argument (and `FAIL` from `verify`); `2` invalid flag, missing flag value, or invalid input file (and `UNCERTAIN` from `verify`). `plan` and `next` reject unknown flags with exit 2 instead of ignoring them, so a typo such as `--local-onyl` cannot silently trigger network lookups.

### Network and local-only behavior

| Command | Default network behavior | `--local-only` / `--skip-remote` |
|---|---|---|
| `analyze`, `brief`, `brain`, `verify`, `compare` | Local only (no remote discovery). `verify` runs the project's own test/build scripts only with `--run` or an interactive yes. `compare` diffs two local run records. | n/a |
| `approve`, `hooks`, `rules sync` | Local only. They write `.ezy/gates.json`, Claude Code / git hook entries, or the marked block in `AGENTS.md` (and an existing `CLAUDE.md`); `hooks` and `rules sync` ask first (`--yes` for scripts) | not applicable |
| `doctor` | Local checks + remote skill-source health checks (skills.sh + GitHub) by default | `--skip-remote` skips remote checks (no network) |
| `search`, `recommend`, `plan`, `next` | Queries skills.sh + GitHub when available, plus the repo-owned curated pool (`catalog/`) and local project/skills | `--local-only` skips remote lookup; curated pool + local skills remain |
| `inspect` | Reads local skill; fetches remote metadata via skills.sh by default when available | `--local-only` skips remote metadata lookup |
| `install` | Resolves missing source via discovery (skills.sh + GitHub + curated + local) by default; installs via pinned `npx --yes skills@1.9.1 add <source> --skill <name>` after preview + approval. If the name matches skills from more than one source, install stops and asks for `--source owner/repo`. The installer child gets an environment allowlist: `PATH`, `HOME`, locale, temp, proxy/TLS, non-secret npm config, and `GITHUB_TOKEN`/`GH_TOKEN`; other secrets (e.g. `NPM_TOKEN`, cloud keys) are not passed. The installer is stopped after 5 minutes, its output is capped at 1 MiB per stream, and install counts as successful only if `SKILL.md` exists at the destination afterwards. A built-in contractor (`ezy install superpowers`, with no `--source` or its own `obra/superpowers`) is installed as one unit: `--skill '*'`, every skill in its source, because upstream has no skill named `superpowers`. It counts as installed, both before and after the install, only when every skill of its unit is under `.agents/skills/` (`using-superpowers` plus the skills its workflow calls); any other `--source` installs an ordinary skill of that name. A source that is not a reviewed or approved entry in the catalog bundled with Make It Ezy (a project's own catalog is ignored for this check) is labelled **Not reviewed**; `--yes` alone is refused for it (exit 1) and needs `--allow-unreviewed`, and the interactive prompt says UNREVIEWED. `--source`, `--plan` and `--query` without a value exit 2 | `--local-only` skips remote source lookup; approved install still runs |
| `update` | Checks current `make-it-ezy` version against `npm view make-it-ezy version`; no update if latest cannot be checked; updates `make-it-ezy` only after `--yes` or TTY confirm | `--dry-run` prints plan without updating; no `--local-only`; offline/no npm means no changes |

Network is the default for discovery/source resolution. `search`, `recommend`, `inspect`, `plan`, `next` and `install` (when it must resolve a source) print `Searching skills.sh and GitHub (use --local-only to stay offline).` on stderr before going online; stdout stays clean. `--local-only` keeps lookups local and prints nothing; it does not silently install or execute skills. A GitHub `403` with `x-ratelimit-remaining: 0` is reported as `rate_limited`, not as an authentication problem.

Remote search results are cached in `.ezy/search-cache.json` for 7 days. Expired entries, or entries dated more than a day in the future, are ignored; cached names, sources and descriptions are sanitized before use.

Project root detection walks up from the current folder but stops at the git root or at your home folder; the home folder is never chosen as the project root just because `~/.agents/skills` exists.

## Distribution

The intended public CLI package is:

```bash
npm install --global make-it-ezy
ezy --help
```

The npm package is self-contained for runtime use. `@make-it-ezy/core` remains an internal workspace package and is bundled into the CLI during the release build.

## `ezy update` + `ezy version`

`ezy update [--yes] [--dry-run]`

- Checks current `make-it-ezy` version from package metadata.
- Checks latest `make-it-ezy` version from `npm view make-it-ezy version`. `npm view` and the global install run from your home folder, so a project's `.npmrc` cannot redirect the update to another registry.
- Detects `global`, `local`, or source `workspace` mode.
- `global`: `npm i -g make-it-ezy@latest`.
- `local`: uses detected package manager (`npm` / `pnpm` / `yarn` / `bun`) to update `make-it-ezy@latest` in project.
- `workspace`: source repository is detected; no automatic npm self-update; update checkout + `pnpm install && pnpm build`.
- Requires explicit approval `--yes` / `-y` or TTY confirm before update.
- `--dry-run` prints plan and does not update.
- No silent third-party skill install; no `ezy install` changes; no telemetry; no new runtime dependency; offline/no npm means no changes; document Windows `.cmd` command shims.

`ezy version` and `ezy --v` / `ezy -v` / `ezy --version`

- Prints `make-it-ezy@<version>` on the first line, then provenance: `mode`, `cli`, and `projectRoot` when available.
- Version source `apps/cli/package.json` / package metadata; no hardcoded version.
- `ezy --help` lists `ezy update`, `ezy version`, `ezy --v`.

## Phase 4 — Install + adapters

Shipped:

- gated `install`;
- `install --plan` / `install --query`;
- `next` handoff; `next --prompt-only` prints only the basis, requirements, checklist and the fenced prompt (compact output for agents);
- `skills/ezy` adapter.

Ezy does not silently install or execute external skills.

## Phase 5 — Project Capability Planner

Shipped:

- project-aware planning;
- goal + project requirements;
- minimum useful capability selection;
- no mandatory LLM;
- no mandatory Graphify;
- no Soft-C runtime.

## Phase 6 — Agent Brief

Shipped:

- `ezy brief`;
- `.ezy/brief.json`;
- untrusted brief validation;
- requirement-covering selection;
- heuristic fallback when no brief is supplied.

## Phase 7 — Project Brain

Shipped:

- `.ezy/brain.json` with machine slice and optional host-maintained `agent` slice;
- `ezy plan` / `ezy next` auto-write/update the machine slice (project summary cache) when a project root is available;
- `ezy brain` shows the brain and reports staleness (current/stale) using the existing fingerprint/age check;
- `ezy brain refresh` rewrites the machine slice from analyze;
- `ezy brain enrich` prints instructions for maintaining the agent slice;
- `brain.json` is treated as untrusted repo content: on load, every machine-slice string is stripped of control and invisible characters and length-capped, and non-string list entries are dropped, before anything reaches terminal output or a handoff prompt. `.ezy/capabilities.json` strings are cleaned the same way;
- when a plan updates the brain, `plan` and `next` print the note `Cached project summary at .ezy/brain.json (updated).` (a failed write prints a warning instead);
- brain does not replace the brief or become an autonomous planner.

## Brief clarification and decomposition (R12/R13 minimal slice)

Shipped (minimal):

- `.ezy/brief.json` may include optional `productProfile` (R12) with `intent`, `projectMode`, `decisions[]` (`specified|detected|inferred|delegated|unresolved`), `assumptions[]`, `openQuestions[]`.
- `.ezy/brief.json` may include optional `stages[]` (R13) with `id`, `title`, `objective`, `dependsOn[]`, `checkpoint`.
- Requirements may include optional `check` `{ command: string[]; timeoutSec?: number }`; `command` is argv (1–20 non-empty strings, each ≤200 chars); `timeoutSec` is an integer 1–1800 (default 300).
- `ezy plan` / `ezy next` surface profile/stages in report, prompt, and handoff output when present in the brief.
- **Clarify first:** when `productProfile.openQuestions` has any `blocking: true`, `ezy plan` / `ezy next` print a `Clarify first` section listing blocking questions numbered, print no handoff, and exit 2 (not-ready-to-plan; distinct from invalid brief). A question is blocking only when its answer would change the product, the architecture, the capability choice, the plan or acceptance criteria. Non-blocking questions proceed. Answered questions leave `openQuestions`; person-specified answers → `specified`; "you choose" → `delegated` with rationale + alternatives. `delegated` decisions require non-empty `rationale` (field `productProfile.decisions[i].rationale`); invalid brief, exit 2. Brief instructions include Prompt Master sharpen-first rules + original-word-for-word preservation.
- No mandatory questionnaire; no autonomous architecture choice; no autonomous multi-agent runtime.

### Minimal evidence-file example (requirement proof)

`evidence.json`:
```json
{
  "execution": "completed",
  "checks": [
    { "id": "acceptance-req-1", "passed": true, "requirementIds": ["req-1"], "origin": "person-checked" }
  ]
}
```
Run: `ezy verify "Add ezy verify" --brief .ezy/brief.json --evidence evidence.json`. Replace `req-1` with the acceptance-criterion `id`. `origin: person-checked` means a person checked it; `agent-claimed` / `model-graded` cannot prove a criterion.

## Strict handoff (`ezy next --prompt-only`)

`ezy next "<outcome>" [--brief <path>] [--local-only] --prompt-only`

- Always-on skills (decision H): skills named in `.ezy/always-on.json` (`{"version":1,"skills":[…]}`, at most 10) are listed under `SKILLS` as "always on, set by the owner; use in every stage"; a missing one is marked "not installed; tell the person" and gets a checklist line; an invalid file is shown, not dropped. `ezy rules sync` adds them as an `ALWAYS ON` list.
- Prompt order (omit empty sections except RULES + FINISH): `TASK`, `SETTLED`, `DONE WHEN`, `DO NOT CHANGE`, `SKILLS`, `WORKFLOW`, `CONTEXT`, `RULES`, `FINISH`.
- `SETTLED`: `productProfile.decisions` `specified`/`delegated`, values, `do not ask again` (+ rationale/alternatives for delegated); `DONE WHEN`: each required requirement + `check.command`, else `(no check: manual)`; `DO NOT CHANGE`: anchored gates (kind + path) from `readAnchoredGates`; if the base branch's `.ezy/gates.json` cannot be read, it says so and tells the agent to stop and ask before changing any file (a missing file is not an error); `SKILLS`: workflow owner first + recommended, no Optional; `WORKFLOW`: stages in order, each with `Input` (stage 1: the sections above; later: the previous stage's result), `Output` (the requirements it delivers) and `Gate` (its DONE WHEN checks pass, or manual items shown to the person; then the next stage or FINISH). A contractor followed by other stages owns the plan (`Gate: the plan names every DONE WHEN item`); a contractor alone owns every DONE WHEN item; `CONTEXT`: project + research.
- RULES (exactly 6): 1) Use exactly listed skills at listed stages; no others. 2) No swap/skip/add. 3) If a listed skill does not fit, stop and tell why; no own choice. 4) Do not change DO NOT CHANGE. 5) Subagents get DO NOT CHANGE + RULES. 6) Done means `ezy verify --run` printed PASS; never self-declare.
- FINISH: `ezy verify "<outcome>" --brief <path> --run`; on FAIL fix named issues + rerun.

## Broker workflow — first slice

Shipped:

- supported coding briefs may recommend a built-in contractor: Superpowers (coding workflow) or deep-research (research tasks); routing respects the contractor trust tier;
- `ezy next` can print ordered Workflow stages;
- a contractor stage counts as installed only when its whole unit is present; an incomplete install names the missing skills, and the stage names the contractor's entry skill (`using-superpowers`);
- individual skills can fill selected stages;
- uncovered work remains explicit as custom host-agent work;
- a contractor stage reports `availability`: `local` (installed whole: every skill of its unit is in the project's `.agents/skills`), `host` (provided by the host agent) or `missing`. A partial local install is `missing`, and the stage lists the unit skills still missing (`missingSkills`) so the agent reinstalls it whole. For `host`, a contractor with member skills (Superpowers: `brainstorming`, `writing-plans`, `test-driven-development`) counts as available only when all of them are. `host` means every required skill is listed in `EZY_HOST_SKILLS` (comma-separated names the host agent declares) or has a `SKILL.md` in `~/.claude/skills/<name>/` or `~/.agents/skills/<name>/`. A `host` contractor gets no install line; the prompt tells the agent to invoke those skills through its own skill tool. Host plugin caches are not scanned. Availability never changes a contractor's trust tier or review state.

Not shipped:

- generalized contractor catalog;
- automatic contractor installation;
- complete broad GitHub discovery broker;
- Ezy executing third-party skills.

## Phase 8 — Launch and Distribution

Complete:

- one public npm package: `make-it-ezy`;
- global executable: `ezy`;
- internal core bundled into the CLI package;
- distribution/release quality;
- CLI/adapter consistency;
- safe user-controlled installation;
- recommendation evidence/review-state work only where actually implemented.

## Phase 9 — Outcome Verification

Current:

- bounded `ezy verify` outcome-evidence slice shipped (local scripts/evidence; `PASS|FAIL|UNCERTAIN`; not autonomous repair);
- requirement-specific evidence required for PASS when required acceptance criteria exist; tests/build are supporting evidence only;
- local run records in `.ezy/verification/<runId>.json`;
- full Phase 9 outcome verification work continues (deeper requirement-evidence contracts, broader verification where justified).

## Bounded `ezy verify` outcome evidence slice

`ezy verify "<outcome>" [--brief <path>] [--evidence <path>] [--run] [--no-run] [--yes] [--base <ref>] [--session-id <id>] [--condition <value>] [--retry-of <runId>] [--retry-reason <text>] [--interrupted] [--time-budget-ms <n>] [--token-input <n>] [--token-output <n>] [--total-tokens <n>] [--cost-usd <n>]`

- Loads acceptance criteria from `.ezy/brief.json` or `--brief`; `.ezy/brief.json` is optional validated intake.
- Output: stdout is the JSON run record (also written to `.ezy/verification/<runId>.json`); stderr ends with a summary for people: `ezy verify: PASS|FAIL|UNCERTAIN`, one line per reason, and `Record: <path>`. Hook mode (`--hook`) prints only its own message.
- `--run` runs existing package `test` and `build` scripts in the detected project root using the detected package manager; no autonomous repair; no installs; no third-party execution beyond project scripts; no network discovery. Script output goes to stderr; each script has a 15-minute timeout. A script that cannot start, times out or is killed is recorded as not run (`execution: unknown`, so `UNCERTAIN`), not as a failed test.
- Default is safe: without `--run`, scripts are not run unless confirmed interactively; `--no-run` makes the skip explicit. `--yes` is still accepted but does **not** run scripts (it keeps its install/update meaning).
- `--run` alone never gives `PASS` when required acceptance criteria lack verified evidence: package test/build output is supporting evidence only. Passing per-requirement `check` commands can prove criteria as `ezy-executed`; otherwise, pass an `--evidence` file with checks mapping to the criteria with `requirementIds` and `"origin": "person-checked"`.
- `--evidence <path>` reads local JSON evidence (`execution`, `testsPassed`, `buildPassed`, `checks`, `artifactProduced`, `unmetRequirements`, optional nested `verification`) and skips running test/build. Each check may include `requirementIds: string[]` mapping it to acceptance criterion IDs; unmapped passing checks are supporting evidence only and do not satisfy required criteria. Each check may include `origin`: `agent-claimed` (the default), `model-graded` or `person-checked`. `ezy-executed` checks can satisfy required criteria; `person-checked` checks can satisfy them as a labelled manual PASS (`"manual": true`, a "Manual PASS" reason, `PASS (manual)` in `ezy compare`); `agent-claimed` and `model-graded` checks are kept and shown but give `UNCERTAIN`, with a "Claim-only evidence for: <criterion>" reason. `ezy-executed` is set only by Ezy, so an evidence file that claims it exits 2; Ezy itself produces `ezy-executed` checks by running anchored gates and per-requirement `check` commands. Rules: [DECISION-VERIFY-AND-BRIEF](./decisions/DECISION-VERIFY-AND-BRIEF.md) A1. The evidence file is strictly validated: unknown fields, `passed` that is not a boolean, `requirementIds` that is not `string[]`, a bad `origin`, or a bad `execution` value are rejected with a list of errors and exit 2. Optional local metrics fields may also be provided via evidence (`timeBudgetMs`, `tokenUsage.inputTokens/outputTokens/totalTokens/costUsd`, top-level or nested in `verification`).
- `--no-run` skips running test/build.
- With `--run`, each requirement's `check` runs itself (argv, `shell: false`, cwd = project root; per-check `timeoutSec` 1–1800, default 300; output capped at 1 MiB); pass/fail maps to that requirement as `ezy-executed`. Zero-test output for vitest, jest, `node --test`, or pytest fails `ran no tests`. If any requirement has `check`, an anchored `brief` gate (from `ezy approve brief`) for the current brief must exist; if the brief sha256 differs from the approved sha256 → FAIL `Approved brief changed`; checks present but no `brief` gate → at most UNCERTAIN `Brief not approved: run ezy approve brief`.
- Optional local budgeting flags record metrics when available: `--time-budget-ms`, `--token-input`, `--token-output`, `--total-tokens`, `--cost-usd`. Flags override evidence values when both are provided.
- Reuses `packages/core/src/lifecycle.ts` `evaluateOutcome` via `evaluateVerification`; outputs `PASS|FAIL|UNCERTAIN`, `reasons`, `unmetRequirements`, `evidence`, `nextAction`, human-readable reasons in JSON, and machine-readable JSON.
- Writes a small local run record to `.ezy/verification/<runId>.json` with `runId`, `sessionId`, `attempt`, `previousRunId`, `retryReason`, `interrupted`, `cliVersion`, `originalIntent`, `projectRoot`, `cwd`, `condition` (`--condition` or `EZY_BENCH_CONDITION`), `git` attribution (`branch`, `commit`, `dirty`, `headMessage`, `changedFiles`, capped), `acceptanceCriteria`, verification inputs (each check with its resolved `origin`), `manual` (true only for a manual PASS), `scriptRuns`, `packageManager`, `scriptRunRoot`, outcome, timestamps, `durationMs`, `timeBudgetMs`, `tokenUsage` (`inputTokens/outputTokens/totalTokens/costUsd`, null when unavailable), `source` (`evidence-file`, `existing-tests-and-build`, or `no-run`), and evidence/brief paths.
- `UNCERTAIN` when evidence is insufficient, no acceptance criteria are recorded, or required acceptance criteria lack requirement-specific verified evidence (including criteria backed only by `agent-claimed` or `model-graded` checks). `PASS` is not inferred from command completion alone; tests/build are supporting evidence only.
- Exit codes: `PASS` 0 (manual PASS included; read `manual` to tell them apart); `FAIL` 1; `UNCERTAIN` 2; missing outcome 1; invalid flag, brief or evidence file 2.
- No autonomous repair, no `ImprovementProposal`, no `SharedEvidenceEvent` persistence, no hosted telemetry, no second verification model, no big metric system.

## `ezy compare`

`ezy compare <runA.json> <runB.json> [--json]`

- Compares two local verification run records (`.ezy/verification/<runId>.json`).
- Reports concise deltas: decision, durationMs, condition, source, tests/build/check counts, git branch/commit. `--json` emits machine-readable report.
- Local only; uses existing record fields only; no network, no telemetry.

## `ezy capability plan`

`ezy capability plan [--manifest <file>] [--catalog <file>] [--json]`

Minimal R20c+d planning surface (local, no auto-execution):

- reads a capability manifest (default `.ezy/capabilities.json`) and validates schema;
- resolves catalog metadata when available: explicit `--catalog`, else the project's `catalog/capabilities.v1.json`, else the catalog bundled with make-it-ezy. A broken catalog prints a warning to stderr instead of being silently ignored;
- returns per-capability action plan + policy disposition (`allow|needs-approval|blocked`);
- `trustTier` + `reviewState` come only from the bundled catalog; project `catalog/`, `--catalog`, and manifest self-claims cannot raise trust/review. Capability matching uses `id` (and `source` for install); a project/`--catalog` entry reusing a bundled `id` with a different `source` is treated as not in the bundled catalog. Not in bundled → `blocked`. Bundled `unreviewed` → `needs-approval` + `Not reviewed`. `rejected` → `blocked`. 
- for known safe `skills-cli` install refs, emits a **plan-only** command preview (pinned skills CLI) but does **not execute** it;
- never installs, enables tools, configures providers, or runs provisioning actions.

## `ezy adapter`

`ezy adapter install|status [--target claude|agents] [--yes]`

- `install` copies the `/ezy` skill that ships with the CLI (`dist/adapter/ezy/SKILL.md`; `skills/ezy` when run from the repository) to `.claude/skills/ezy/` (default) or `.agents/skills/ezy/` (`--target agents`). Local only.
- It lists the file it will write and asks first; non-interactive runs need `--yes` (exit 2 without it).
- Same content → nothing changes. A different copy is backed up to `.ezy/backups/` before it is replaced. A target folder that is a symlink is never written through.
- `status` prints `current`, `outdated`, `missing` or `linked` for both targets.
- Only the product adapter ships in the package; builder skills never do.

## `ezy hooks` (opt-in)

`ezy hooks install|uninstall|status [--host claude|opencode] [--yes]`

- `install` adds two Claude Code hooks to the project's `.claude/settings.json` and a block to the git `pre-push` hook. It lists the files first and asks; without a terminal it refuses unless `--yes` is given (exit 2). Existing files are copied to `.ezy/backups/` before any change; other settings and hooks are kept; a `settings.json` that is not valid JSON is left untouched (exit 2).
  - `Stop`: `cd "$CLAUDE_PROJECT_DIR" && ezy verify --hook --run`.
  - `SubagentStop`: `cd "$CLAUDE_PROJECT_DIR" && ezy verify --hook --gates-only --run` (gates only).
  - `pre-push`: runs `ezy verify "pre-push check" --run` and blocks the push when it is FAIL (exit 1).
- `--host opencode` (OpenCode 2.x plugin API) writes `.opencode/plugins/ezy-verify/index.js` instead of the Claude Code hooks; the pre-push block is the same. OpenCode has no hook that blocks stopping, so the plugin uses the `experimental.idle` session hook: before a session goes idle it runs `ezy verify --hook --run` (`--gates-only` for a subagent session, one with a `parentID`); if that exits 2, it sends the reasons to the session as a synthetic message, so the agent keeps working, at most 3 times per session (counted in memory, so per OpenCode process). The check runs as a child process without blocking OpenCode's event loop. It waits while the session's own shell or subagent is still running, does nothing if `ezy` is not on `PATH`, and writes each session's token totals to `.ezy/opencode/<sessionID>.json`. It refuses to overwrite a file at that path that Ezy did not write. The default host is `claude`.
- `uninstall` removes only Ezy's entries (a pre-push file that held only Ezy's block is deleted; with `--host opencode`, only the plugin file Ezy wrote); `status` reports each hook. Installing twice changes nothing. The hooks call `ezy`, so it must be on `PATH`.
- `ezy verify --hook`: reads the hook JSON on stdin; if `stop_hook_active` is true it exits 0. With no brief and no anchored gates it exits 0; a base-branch `.ezy/gates.json` that cannot be read is not "no gates": it exits 2 and says so. Hook mode exits only 0 or 2. Otherwise PASS exits 0 and FAIL or UNCERTAIN exit 2 with the reasons on stderr; nothing is printed on stdout. The run record is still written. `--gates-only` (with `--hook` only) runs just the anchored gates.

## `ezy rules sync`

`ezy rules sync [--yes]`

- Writes/updates a block between `<!-- ezy:begin -->` / `<!-- ezy:end -->` in `AGENTS.md`, and in `CLAUDE.md` only if it already exists. Content outside markers is byte-identical; re-running is idempotent.
- Block contents: six RULES from strict handoff (decision E; imported, not duplicated in rendering logic) + anchored gates (kind + path).
- Creating `AGENTS.md` requires person's yes: `--yes`; on a terminal ask; non-TTY without `--yes` refuses (exit 2). Never creates `CLAUDE.md`.
- `CLAUDE.md` updated only if present. No network; local only.

## `ezy approve`

`ezy approve test <path> --command "<cmd>" | ezy approve file <path> | ezy approve brief [<path>] | ezy approve list | ezy approve remove <id>`

- Writes/updates `.ezy/gates.json` (v1). Record the file in git so gates count in CI/reviews.
- `test` gates run an argv command with `shell: false`, a 300s timeout, and a 1 MiB output cap; shell metacharacters are rejected.
- `file` and `brief` gates store a SHA-256 of the approved file.
- Each gate records `approvedAt` and `approvedBy` (from `git config user.name`, else `unknown`).
- Gates are read from the base branch's merge-base, never from the working copy: a branch that edits or deletes `.ezy/gates.json` cannot remove a gate, and the verification record notes the change (`gateNotes`).
- `ezy verify --run --base <ref>` (or default base detection) runs anchored gates from the merge-base; a failed gate fails verification (`Approved gate broken: ...`). Without `--run`, anchored gates cause `UNCERTAIN` (`Gates not run`).

## `ezy verify export`

`ezy verify export --out <file> [--dir <verification-dir>]`

- Reads local verification run records from `.ezy/verification/*.json` (or `--dir`) and writes a deterministic JSON export file. Stray `.json` files that are unreadable or not verification run records are skipped with a warning naming the file; valid records are still written; exits 0 even when no valid records remain (`recordCount: 0`); output includes `recordCount` + `records`.
- Records are sorted by `startedAt`, then `runId`; export includes `schemaVersion: 1`, `kind: "ezy.verify.metrics-export"`, `sourceDir`, `recordCount`, and `records`.
- Local-only; no network; no hosted telemetry.

## Lifecycle contracts

`packages/core/src/lifecycle.ts` contains exported contracts for intent intake, skill evaluation, composition, outcome evaluation, evidence aggregation, and improvement proposals.

These are **boundary contracts; not a controlling CLI pipeline**. `ezy verify` uses `evaluateOutcome`, but not the full lifecycle.

No CLI command currently uses the full lifecycle as a controlling pipeline. `ezy verify` uses the existing `evaluateOutcome` contract for a bounded verification slice; it does not wire autonomous improvement or the full lifecycle.

## Post-launch

Phase status and what comes next: [`docs/ROADMAP.md`](./ROADMAP.md) (the only owner).

Soft-C, trusted-auto, mandatory Superpowers/Graphify, and a giant marketplace remain outside the current MVP.
