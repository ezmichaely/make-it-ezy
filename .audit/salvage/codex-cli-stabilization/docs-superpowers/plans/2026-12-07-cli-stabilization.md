# CLI Stabilization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use native task-by-task execution. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Correct verified CI, CLI-truthfulness, release configuration, and documentation drift without broadening the product scope.

**Architecture:** Preserve the existing CLI and workflow interfaces. Make the narrowest changes at the existing workflow, command handler, formatter, and authority-document layers; lock each correction with focused tests before running the complete repository checks.

**Tech Stack:** TypeScript, Vitest, Node.js, pnpm, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-07-cli-stabilization-design.md`

## Global Constraints

- Start from `main` in `chore/cli-stabilization`; do not modify `trash` or any release-please branch.
- No new runtime dependencies, hosted services, telemetry, LLM calls, or future-product features.
- Audit findings are evidence: verify each against current code before changing it.
- Preserve the Ezy/host-agent boundary and explicit-approval safety model.
- Update authoritative documentation only when its described behavior changes or is verified stale.
- Run `pnpm check:ci` after all focused tests pass; do not publish or merge.

## Review Focus

- Shallow CI checkout: the workflow-completion validator must receive enough history for the existing ancestor rule.
- `ezy verify` without `--run`, `--yes`, or an evidence file: its record must not imply scripts were executed.
- `ezy verify --run`: its record must distinguish executed scripts from supplied evidence and no-run mode.
- `formatPlan` with non-low-relevance `notNeeded` entries: no user-facing classification may be silently dropped.
- GitHub Packages release: scoped package publishing must use the GitHub registry and `GITHUB_TOKEN`, while unscoped npm publishing still uses `NPM_TOKEN` and npmjs.

---

### Task 1: Repair workflow-evidence checkout requirements

**Files:**
- Modify: `.github/workflows/ci.yml`
- Modify: `docs/AGENT-WORKFLOW.md`
- Modify: `docs/CI.md`
- Test: `tests/workflow-completion.test.ts`

**Interfaces:**
- Consumes: `scripts/check-workflow-completion.mjs` ancestor validation using `git merge-base --is-ancestor`.
- Produces: CI checkouts with history sufficient for the already-existing `headCommit` contract and docs that name every required evidence field.

- [ ] **Step 1: Add a regression test for accepted ancestor evidence**

Exercise `checkWorkflowCompletion` with an ancestor-style `headCommit` context and preserve rejection of a non-ancestor commit.

- [ ] **Step 2: Run the workflow-completion test before configuration changes**

Run: `pnpm vitest run tests/workflow-completion.test.ts`

Expected: PASS; the test establishes the validator contract that CI must support.

- [ ] **Step 3: Configure full history for CI jobs that run workflow completion validation**

In `.github/workflows/ci.yml`, add `fetch-depth: 0` to every `actions/checkout@v4` invocation whose job executes `scripts/check-workflow-completion.mjs`, directly or through `pnpm check:ci`.

- [ ] **Step 4: Synchronize workflow-evidence documentation**

Update `docs/AGENT-WORKFLOW.md` and `docs/CI.md` to document `headCommit`, its ancestor rule on integration branches, and the full-history checkout requirement. Do not change unrelated process requirements.

- [ ] **Step 5: Run focused verification**

Run: `pnpm vitest run tests/workflow-completion.test.ts`

Expected: PASS.

### Task 2: Make `ezy verify` source records truthful

**Files:**
- Modify: `apps/cli/src/index.ts`
- Test: `apps/cli/src/cli.test.ts`
- Modify: `docs/MVP-SPECIFICATION.md`
- Modify: `docs/HOW-IT-WORKS.md`

**Interfaces:**
- Consumes: `handleVerify(argv)` and its persisted `.ezy/verification/<runId>.json` record.
- Produces: a source field that distinguishes evidence-file input, explicit no-run mode, script execution, and no script execution.

- [ ] **Step 1: Add failing CLI tests for each source path**

In `apps/cli/src/cli.test.ts`, add subprocess tests that parse the emitted JSON record for: no script execution, explicit `--no-run`, supplied `--evidence`, and explicit script execution. Assert the exact source label and `scriptRuns` state for each path.

- [ ] **Step 2: Run the new CLI tests to prove the current false label**

Run: `pnpm vitest run apps/cli/src/cli.test.ts`

Expected: FAIL for the no-script case because current code writes `existing-tests-and-build`.

- [ ] **Step 3: Derive record source from actual execution state**

In `handleVerify`, preserve `evidence-file` and `no-run`; emit a distinct label for actual script execution and a distinct label when neither scripts nor evidence were used. Keep the versioned record shape and all existing decision semantics unchanged.

- [ ] **Step 4: Update authoritative verification documentation**

Correct `docs/MVP-SPECIFICATION.md` and `docs/HOW-IT-WORKS.md` so the described source semantics and CLI flags match the verified handler behavior.

- [ ] **Step 5: Run focused verification**

Run: `pnpm vitest run apps/cli/src/cli.test.ts packages/core/src/verify.test.ts`

Expected: PASS.

### Task 3: Preserve complete plan classifications in CLI output

**Files:**
- Modify: `packages/core/src/format.ts`
- Test: `packages/core/src/format-plan.test.ts`
- Modify: `docs/MVP-SPECIFICATION.md` only if it makes an incompatible output claim

**Interfaces:**
- Consumes: `PlanReport.notNeeded: string[]`.
- Produces: a `Not needed` display section that retains every supplied classification.

- [ ] **Step 1: Extend the formatter regression test**

Update the existing `notNeeded` fixture to assert both the low-relevance entry and a non-low-relevance entry appear under `Not needed` exactly once.

- [ ] **Step 2: Run the formatter test to expose the omission**

Run: `pnpm vitest run packages/core/src/format-plan.test.ts`

Expected: FAIL because current formatter filters the section to `low relevance:` entries.

- [ ] **Step 3: Render all `notNeeded` entries without changing their underlying classification**

Replace the low-relevance-only filter in `formatPlan` with iteration over the full `report.notNeeded` list. Preserve empty-section behavior.

- [ ] **Step 4: Run focused verification**

Run: `pnpm vitest run packages/core/src/format-plan.test.ts`

Expected: PASS.

### Task 4: Repair GitHub Packages release configuration and stale release references

**Files:**
- Modify: `.github/workflows/release-please.yml`
- Test: `tests/release-please-config.test.ts`
- Modify: `docs/CI.md`
- Modify: `docs/RELEASE-CHECKLIST.md`
- Modify: `docs/decisions/DECISION-SINGLE-PACKAGE-DISTRIBUTION.md`

**Interfaces:**
- Consumes: the existing Release Please `publish` job, `NPM_TOKEN`, `GITHUB_TOKEN`, and scoped package rewrite to `@ezmichaely/make-it-ezy`.
- Produces: correct npmjs publishing for the unscoped tarball and authenticated GitHub Packages publishing for the scoped package.

- [ ] **Step 1: Extend release workflow configuration tests**

In `tests/release-please-config.test.ts`, assert the publish job’s Node setup configures the `@ezmichaely` scope for `https://npm.pkg.github.com`, retains `packages: write`, and preserves the separate npm publish token path.

- [ ] **Step 2: Run the release configuration test before the repair**

Run: `pnpm vitest run tests/release-please-config.test.ts`

Expected: FAIL for the absent scoped GitHub Packages registry setup.

- [ ] **Step 3: Configure scoped GitHub Packages authentication without logging tokens**

Update the publish job’s `actions/setup-node@v4` configuration to establish GitHub Packages as the registry for the `@ezmichaely` scope. Retain explicit npmjs behavior for the unscoped npm publish and the existing `GITHUB_TOKEN` environment binding for the scoped publish.

- [ ] **Step 4: Correct current release documentation**

Replace stale `publish.yml` and `release: published` references in current CI/checklist/distribution documentation with the actual `release-please.yml` and `release_created` flow. Describe token requirements accurately; do not claim a release was published.

- [ ] **Step 5: Run focused verification**

Run: `pnpm vitest run tests/release-please-config.test.ts`

Expected: PASS.

### Task 5: Verify the full stabilization slice and prepare review delivery

**Files:**
- Modify: `.ezy/workflow-completed.json` (generated only after all prior steps genuinely finish)

**Interfaces:**
- Consumes: all completed task changes and repository workflow helper.
- Produces: validated workflow-completion evidence for this task branch.

- [ ] **Step 1: Run the focused test suite**

Run: `pnpm vitest run tests/workflow-completion.test.ts apps/cli/src/cli.test.ts packages/core/src/verify.test.ts packages/core/src/format-plan.test.ts tests/release-please-config.test.ts`

Expected: PASS.

- [ ] **Step 2: Generate truthful workflow evidence**

Run: `pnpm workflow:complete --task "cli-stabilization"`

Expected: `.ezy/workflow-completed.json` records this branch and its current commit.

- [ ] **Step 3: Run the repository acceptance check**

Run: `pnpm check:ci`

Expected: build, lint, typecheck, tests, production dependency audit, and workflow-completion validation all pass.

- [ ] **Step 4: Inspect documentation and final diff**

Run: `git diff --check main...HEAD` and `git diff main...HEAD`

Expected: no whitespace errors, no unintended files, and each changed document describes the verified behavior.

- [ ] **Step 5: Commit, push, and open a review PR without merging**

Use a Conventional Commit summary based on the final diff, push `chore/cli-stabilization`, create a PR to `main`, and report its Before/Now behavior, verification, and remaining non-goals.

## Self-review

- **Spec coverage:** Tasks 1–4 cover the approved CI, CLI-truthfulness, release, formatter, and documentation corrections; Task 5 verifies and delivers them.
- **Step scan:** Each change has a pre-change regression test, smallest implementation action, and focused verification.
- **Type consistency:** No public TypeScript interfaces are introduced; the plan preserves existing record shape and command signatures.
- **Review focus:** Every listed high-risk input/state is assigned to Tasks 1–4.
- **Proportion:** The plan avoids planned product features and leaves policy-gated audit findings for later approved work.
