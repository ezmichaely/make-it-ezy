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

### Network and local-only behavior

| Command | Default network behavior | `--local-only` / `--skip-remote` |
|---|---|---|
| `analyze`, `brief`, `brain`, `verify`, `compare` | Local only (except `verify` runs local test/build scripts unless `--evidence`/`--no-run`; no remote discovery). `compare` diffs two local run records. | n/a |
| `doctor` | Local checks + remote skill-source health checks (skills.sh + GitHub) by default | `--skip-remote` skips remote checks (no network) |
| `search`, `recommend`, `plan`, `next` | Queries skills.sh + GitHub when available, plus the repo-owned curated pool (`catalog/`) and local project/skills | `--local-only` skips remote lookup; curated pool + local skills remain |
| `inspect` | Reads local skill; fetches remote metadata via skills.sh by default when available | `--local-only` skips remote metadata lookup |
| `install` | Resolves missing source via discovery (skills.sh + GitHub + curated + local) by default; installs via pinned `npx --yes skills@1.9.1 add <source> --skill <name>` after preview + approval | `--local-only` skips remote source lookup; approved install still runs |
| `update` | Checks current `make-it-ezy` version against `npm view make-it-ezy version`; no update if latest cannot be checked; updates `make-it-ezy` only after `--yes` or TTY confirm | `--dry-run` prints plan without updating; no `--local-only`; offline/no npm means no changes |

Network is the default for discovery/source resolution. `--local-only` keeps lookups local; it does not silently install or execute skills.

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
- Checks latest `make-it-ezy` version from `npm view make-it-ezy version`.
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
- `next` handoff;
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
- brain does not replace the brief or become an autonomous planner.

## Brief clarification and decomposition (R12/R13)

Approved for implementation:

- `.ezy/brief.json` includes optional `productProfile` (R12) with `intent`, `projectMode`, `decisions[]` (`specified|detected|inferred|delegated|unresolved`), `assumptions[]`, `openQuestions[]`.
- `.ezy/brief.json` includes optional `stages[]` (R13) with `id`, `title`, `objective`, `dependsOn[]`, `checkpoint`.
- `ezy plan` / `ezy next` surface profile/stages in report, prompt, and handoff output when present in the brief.
- Prompt Master + Grill Me clarification layer runs before capability resolution when missing product/build decisions would materially change the outcome.
- No mandatory questionnaire; no autonomous architecture choice; no autonomous multi-agent runtime.

## Broker workflow — first slice

Shipped:

- supported coding briefs may recommend Superpowers as a contractor;
- `ezy next` can print ordered Workflow stages;
- individual skills can fill selected stages;
- uncovered work remains explicit as custom host-agent work.

Approved for implementation:

- Engineering Orchestrator: minimal capability registry + deterministic router selecting minimum required capabilities;
- Multi-contractor routing beyond Superpowers and deep-research;
- Trust/provenance enforcement: default deny for `unknown`/`rejected` trust tiers in routing and install;
- Capability manifest provisioning execution (R20c/d): execution-profile snapshot, compatibility filter, provisioning actions (`link-local`, `install-skill`, `enable-tool`, `configure-provider`, `manual`) — host/user approval required, no auto-execute.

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
- deeper verification where justified (requirement-evidence contracts, broader verification where justified).

Approved for implementation:

- Security reviewer install (R25): install external `security-reviewer` skill after inspection, pinning, and explicit human approval; read-only by default; active testing requires explicit authorization.

## Bounded `ezy verify` outcome evidence slice

`ezy verify "<outcome>" [--brief <path>] [--evidence <path>] [--run] [--no-run] [--yes] [--condition <value>] [--retry-of <runId>] [--retry-reason <text>] [--interrupted] [--time-budget-ms <n>] [--token-input <n>] [--token-output <n>] [--total-tokens <n>] [--cost-usd <n>]`

- Loads acceptance criteria from `.ezy/brief.json` or `--brief`; `.ezy/brief.json` is optional validated intake.
- `--run` or `--yes` runs existing package `test` and `build` scripts in the detected project root using the detected package manager; no autonomous repair; no installs; no third-party execution beyond project scripts; no network discovery.
- Default is safe: without `--run`/`--yes`, scripts are not run unless confirmed interactively; `--no-run` makes the skip explicit.
- `--evidence <path>` reads local JSON evidence (`execution`, `testsPassed`, `buildPassed`, `checks`, `artifactProduced`, `unmetRequirements`, optional nested `verification`) and skips running test/build. Each check may include `requirementIds: string[]` mapping it to acceptance criterion IDs; unmapped passing checks are supporting evidence only and do not satisfy required criteria. Optional local metrics fields may also be provided via evidence (`timeBudgetMs`, `tokenUsage.inputTokens/outputTokens/totalTokens/costUsd`, top-level or nested in `verification`).
- `--no-run` skips running test/build.
- Optional local budgeting flags record metrics when available: `--time-budget-ms`, `--token-input`, `--token-output`, `--total-tokens`, `--cost-usd`. Flags override evidence values when both are provided.
- Reuses `packages/core/src/lifecycle.ts` `evaluateOutcome` via `evaluateVerification`; outputs `PASS|FAIL|UNCERTAIN`, `reasons`, `unmetRequirements`, `evidence`, `nextAction`, human-readable reasons in JSON, and machine-readable JSON.
- Writes a small local run record to `.ezy/verification/<runId>.json` with `runId`, `sessionId`, `attempt`, `previousRunId`, `retryReason`, `interrupted`, `cliVersion`, `originalIntent`, `projectRoot`, `cwd`, `condition` (`--condition` or `EZY_BENCH_CONDITION`), `git` attribution (`branch`, `commit`, `dirty`, `headMessage`, `changedFiles`, capped), `acceptanceCriteria`, verification inputs, `scriptRuns`, `packageManager`, `scriptRunRoot`, outcome, timestamps, `durationMs`, `timeBudgetMs`, `tokenUsage` (`inputTokens/outputTokens/totalTokens/costUsd`, null when unavailable), `source`, evidence/brief paths.
- `UNCERTAIN` when evidence is insufficient, no acceptance criteria are recorded, or required acceptance criteria lack requirement-specific verified evidence. `PASS` is not inferred from command completion alone; tests/build are supporting evidence only.
- Exit codes: `PASS` 0; `FAIL` 1; `UNCERTAIN` 2; invalid usage/brief/evidence 1/2 as applicable.
- **Not** repository-workflow completion. `.ezy/workflow-completed.json`, `pnpm workflow:complete`, `pnpm workflow:check`, `pnpm check:ci` remain separate; `ezy verify` does not generate or validate `.ezy/workflow-completed.json`.
- No autonomous repair, no hosted telemetry, no second verification model, no big metric system.
- Local self-improvement (R11): improvement proposals and evidence aggregation are opt-in, human-gated, local-only for Home Ezy Node; no hosted telemetry, no network transfer, no autonomous self-modification without human review.

## `ezy compare`

`ezy compare <runA.json> <runB.json> [--json]`

- Compares two local verification run records (`.ezy/verification/<runId>.json`).
- Reports concise deltas: decision, durationMs, condition, source, tests/build/check counts, git branch/commit. `--json` emits machine-readable report.
- Local only; uses existing record fields only; no network, no telemetry.

## `ezy capability plan`

`ezy capability plan [--manifest <file>] [--catalog <file>] [--json]`

R20 capability discovery + project manifest + provisioning:

- reads a capability manifest (default `.ezy/capabilities.json`) and validates schema;
- resolves catalog metadata when available (explicit `--catalog` or default catalog);
- returns per-capability action plan + policy disposition (`allow|needs-approval|blocked`);
- for known safe `skills-cli` install refs, emits a **plan-only** command preview (pinned skills CLI) but does **not execute** it;
- provisioning actions (`link-local`, `install-skill`, `enable-tool`, `configure-provider`, `manual`) require explicit host/user approval;
- never installs, enables tools, configures providers, or runs provisioning actions without explicit approval.

## `ezy verify export`

`ezy verify export --out <file> [--dir <verification-dir>]`

- Reads local verification run records from `.ezy/verification/*.json` (or `--dir`) and writes a deterministic JSON export file.
- Records are sorted by `startedAt`, then `runId`; export includes `schemaVersion: 1`, `kind: "ezy.verify.metrics-export"`, `sourceDir`, `recordCount`, and `records`.
- Local-only; no network; no hosted telemetry.

## Repository workflow completion evidence

Shipped for repository maintenance:

- tracked `.ezy/workflow-completed.json`;
- `version: 1`, `task`, `workflowName`, ordered `workflow`, `status: "completed"`, `completedAt`, `branch`;
- `pnpm workflow:complete --task "<task identity>"` (`scripts/workflow-complete.mjs`; `WORKFLOW_TASK`, `--repo`, current branch; refuses missing task/branch; writes only artifact; no inference; no Ezy);

This proves repository-workflow process completion, not `Phase 9` outcome verification, not `Ezy` execution, and not `.ezy/workflow-completed.json` being `ezy verify` output or `evaluateOutcome` evidence. `.ezy/workflow-completed.json` is generated by `pnpm workflow:complete`, not by `ezy verify` or `pnpm workflow:check`. `.ezy/brief.json`, `.ezy/brain.json`, `ezy next`, PR prose, and PR checkboxes do not substitute. `Ezy` remains decide/route; host executes; verification proves outcome separately. `pnpm workflow:complete` generates evidence after actual `READ → VERIFY → CLASSIFY → PLAN → CHANGE → TEST → SYNC_DOCS → VERIFY_AGAIN`.

## Lifecycle contracts

`packages/core/src/lifecycle.ts` contains exported contracts for intent intake, skill evaluation, composition, outcome evaluation, evidence aggregation, and improvement proposals.

These are **boundary contracts; not a controlling CLI pipeline**. `ezy verify` uses `evaluateOutcome`, but not the full lifecycle. Local self-improvement (improvement proposals, evidence aggregation) is opt-in, human-gated, local-only for Home Ezy Node; no hosted telemetry, no network transfer, no autonomous self-modification without human review.

No CLI command currently uses the full lifecycle as a controlling pipeline. `ezy verify` uses the existing `evaluateOutcome` contract for a bounded verification slice; it does not wire autonomous improvement or the full lifecycle.

## Post-launch

| Phase | Status |
|---|---|
| 9 — Outcome verification | Current (bounded `ezy verify` slice shipped; deeper verification approved for implementation) |
| 10 — Web UI | Approved for implementation |
| 11 — Capability Ecosystem | Approved for implementation (trust enforcement, provisioning execution, multi-contractor routing) |
| 13 — Project Continuity | Approved for implementation (RAG/ECC/context systems, Project Brain strengthening) |

Soft-C, trusted-auto, mandatory Superpowers/Graphify, and a giant marketplace remain outside the current MVP.
