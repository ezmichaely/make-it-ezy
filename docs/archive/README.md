# Archive index

Removed documents are **not kept in the tree**. Git keeps them. This file is the only record of what was removed and where to recover it. Recovered text is HISTORICAL evidence, never authority or a work order; when it disagrees with the code, the code wins.

```bash
git show <commit>:<path>              # read a removed file
git log --oneline --all -- <path>     # find older versions
```

## 2026-12-08 docs consolidation (recover from `c9610be`)

Merged into a current owner (content kept, condensed):

| Removed | Now in |
|---|---|
| `docs/AGENT-WORKFLOW.md` | `AGENTS.md` |
| `docs/STATUS.md` | `docs/ROADMAP.md` (current state) |
| `docs/HOW-IT-WORKS.md`, `docs/architecture/CAPABILITY-MODEL.md`, `docs/architecture/README.md` | `docs/architecture/ARCHITECTURE.md` |
| `docs/runbooks/SKILL-CAPABILITY-SAFETY-REVIEW-PASS.md` | `docs/architecture/SECURITY-MODEL.md` (safety review pass) |
| `docs/PRODUCT-DIRECTION.md`, `docs/INTEGRATIONS.md`, `docs/architecture/INTEGRATION-STRATEGY.md`, `docs/architecture/SHARED-EVIDENCE-LEARNING.md`, `docs/ezy-routing/LOCAL-AI-MODEL-ROUTING.md` | `docs/architecture/FUTURE-ECOSYSTEM.md` |
| `docs/BUILDER-SKILLS.md` | `CONTRIBUTING.md` |
| `docs/RELEASE-PUBLISHING.md`, `docs/RELEASE-CHECKLIST.md` | `docs/CI.md` |
| `DECISION-CAPABILITY-CATALOG-V1-SCHEMA`, `-CAPABILITY-DISCOVERY-MANIFEST-PROVISIONING`, `-CAPABILITY-TRUST-PROVENANCE`, `-OPTIONAL-SKILL-SOURCES`, `-SECURITY-REVIEWER-INSTALL` | `docs/decisions/DECISION-CAPABILITY-SYSTEM.md` |
| `DECISION-VERIFY-REQUIREMENT-EVIDENCE`, `-RESUME-RETRY-HANDLING`, `-PROMPT-MASTER-GRILL-ME`, `-SHARED-MEMORY-3C` | `docs/decisions/DECISION-VERIFY-AND-BRIEF.md` |
| `DECISION-AGENT-BOOTSTRAP`, `-WINDOWS-SUPPORT`, `-SINGLE-PACKAGE-DISTRIBUTION` | `docs/decisions/DECISION-PLATFORM-AND-RELEASE.md` |
| `DECISION-ENGINEERING-ORCHESTRATOR`, `-IMPROVEMENT-PROPOSALS-GOLDEN-VALIDATION` | `docs/decisions/DECISION-ORCHESTRATOR.md` |

## 2026-12-10 vision consolidation (recover from this branch's parent)

| Removed | Now in |
|---|---|
| `docs/architecture/FUTURE-ECOSYSTEM.md` | [`VISION.md`](../../VISION.md) (root; owner-protected) |

Deleted as history (completed work, superseded plans, evidence):

| Removed | What it was |
|---|---|
| `docs/0.1.8-EXECUTION-WORKPATH.md` | 0.1.8 execution plan (R-task workpath); completed or superseded by the roadmap |
| `docs/R1-PHASE-AUTHORITY-DECISION-PACKET.md`, `docs/R3-ISSUE-TRACKER-RECONCILIATION.md` | One-time decision and issue-reconciliation packets |
| `docs/DEPENDABOT-TRIAGE.md` | One-time Dependabot triage |
| `docs/runbooks/R24-HANDOFF-OVERHEAD-EVIDENCE.md` | Handoff-overhead measurement notes |
| `docs/handoff/MAKE-IT-EZY-HANDOFF.md`, `docs/handoff/README.md` | Early product handoff (context, not authority) |
| `docs/convo/README.md` | Conversation-export policy |
| `docs/research/*` (`PROJECT-COMPARISON`, `REANALYSIS-2026-11-05`, `REFERENCE-DIRECTORY`, `RESEARCH-INVENTORY`, `SKILL-SCAN-CORPUS-PLAN`, `skills-to-verify.json`) | Research notes and reference lists |
| `docs/skill-scan/*` (`ANALYSIS`, `REANALYSIS-2026-11-24`, evaluator READMEs and `run-local.sh`) | Skill-scan research workspace; the curated result lives in `catalog/`. `make-it-ezy-final.xlsx` was restored and is tracked again |
| `docs/archive/ARCHITECTURE-EXPLAINED.md`, `docs/archive/EXECUTION-HISTORY.md` | Older architecture explainer and execution log |
| `docs/archive/audits/FULL-REPOSITORY-AUDIT-DEEPSEEK-V4-1-FLASH-FREE-2026-11-27.md`, `docs/archive/audits/README.md` | Superseded audit and the consolidated record of older audits (OPUS 5.5 2026-11-26 and earlier) |
| `docs/archive/conversations/README.md`, `docs/archive/handoff/README.md` | Summaries of removed chat exports and handoffs |
| `docs/archive/specs/**`, `docs/archive/work-plans/**` | Completed Phase 2–8 Superpowers design specs and implementation plans, plus `FOLLOW-UP-WORK-PLAN-2026-11-25.md` |

## 2026-12-11 runbook close-out (recover from `a830b4e`)

| Removed | What it was |
|---|---|
| `docs/runbooks/RUNBOOK-GATES-AND-HANDOFF.md` | Owner runbook for steps 0–18 (golden gates, done-when checks, clarify-first, strict handoff, hooks, rules sync, issue fixes, Pilot 2 kit). Finished: steps 2–17 reached `main` with #195, follow-ups #196–#198; deleted so it cannot become a stale work order |
| `docs/runbooks/BENCHMARK-PILOT-1-KIT.md` | Pilot 1 kit (setup, prompts, briefs, evidence templates, results table) for `make-it-ezy@0.1.8`. Pilot 1 is closed; its result is summarized in the pilot protocol and its raw records are on #73. `tokens.mjs` moved to `benchmarks/pilot-2/` |
| `docs/runbooks/BENCHMARK-PILOT-PROTOCOL.md` general and Pilot 1 sections (objective, metrics, fairness, sample size, Pilot 1 tasks and pre-registered reading) | Replaced by a short Pilot 1 result; Pilot 2 keeps its own rules. Recover from `a830b4e` |

## Earlier removals

- 2026-11-29: `docs/superpowers/` moved under `docs/archive/` (now deleted, see above); `apps/cli/CHANGELOG.md` removed (root `CHANGELOG.md` is the only changelog); `docs/execution/` removed.
- 2026-11-27: 11 raw conversation exports and older raw audit files removed. Use `git log --all -- docs/archive` to find them.
- 2026-12-08 (PR #139): the workflow-completion process (`scripts/*workflow*`, `.ezy/workflow-completed.json`) removed.

## Superseded audits

At most one audit is active, in `docs/audits/` (the 2026-12-12 one). When one is retired, add it here with its last commit.

| Audit | Recover from |
|---|---|
| `FULL-REPOSITORY-AUDIT-MIMO-V2-6-FLASH-2026-12-11.md` | `f5cdfeb:docs/audits/` (retired 2026-12-12 by the next full audit; written at 0.2.0) |
| `FULL-REPOSITORY-AUDIT-CLAUDE-OPUS-5-5-2026-12-08.md` | `a830b4e:docs/audits/` (retired 2026-12-11: written before 0.2.0; most findings were fixed by it) |
| `FULL-REPOSITORY-AUDIT-DEEPSEEK-V4-1-FLASH-FREE-2026-11-27.md` | `c9610be:docs/archive/audits/` |
| `FULL-REPOSITORY-AUDIT-OPUS5.5-2026-11-26.md` and earlier | `git log --all -- docs/archive/audits` |
