# Make It Ezy — Feature Inventory

**Audit:** Full Repository + Documentation Archaeology Audit
**Date:** 2026-12-07
**Source of status labels:** IMPLEMENTED / PARTIALLY / SCAFFOLDED / DEAD / PLANNED / ABANDONED / UNKNOWN — per feature, with evidence.

Confidence legend: **HIGH** = multiple verified code symbols + tests + docs agreement; **MEDIUM** = code verified + docs approximate; **LOW** = single-source evidence.

---

## Implemented features (HIGH / MEDIUM confidence)

| # | Feature | Code location | Status | Tests | Docs |
|---|---|---|---|---|---|
| F-01 | Project analysis | `packages/core/src/analyze.ts`, `detect-*.ts`, `find-project-root.ts`, `is-git-repo.ts` | IMPLEMENTED | `analyze.test.ts`, `detect-*.test.ts`, `find-project-root.test.ts`, `doctor.test.ts` | Accurate |
| F-02 | Doctor | `packages/core/src/doctor.ts`; `apps/cli/src/index.ts` (`doctor` handler) | IMPLEMENTED | `doctor.test.ts`, `cli.test.ts` | Accurate |
| F-03 | Skill discovery (local + curated + skills.sh + GitHub) | `packages/core/src/{search,skill-source,skills-sh-source,github-skill-source,load-local-skills,load-curated-skills,search-remote,search-cache,parse-skill-frontmatter}.ts` | IMPLEMENTED | `search.test.ts`, `github-skill-source.test.ts`, `skill-source.test.ts`, `load-curated-skills.test.ts`, `parse-skill-frontmatter.test.ts`, `cli.test.ts` | Accurate |
| F-04 | Candidate scoring / requirement relevance | `packages/core/src/{score-skill,requirements,capabilities}.ts` | IMPLEMENTED | `score-skill.test.ts`, `requirements.test.ts`, `capabilities.test.ts`, `select.test.ts` | Accurate |
| F-05 | Selection / planning | `packages/core/src/{plan,select,handoff}.ts` | IMPLEMENTED | `plan.test.ts`, `select.test.ts`, `handoff.test.ts`, `format-plan.test.ts`, `cli.test.ts` | Accurate |
| F-06 | Brief intake/validation/instructions | `packages/core/src/{brief,brief-types}.ts` | IMPLEMENTED | `brief.test.ts`, `cli.test.ts` | Accurate |
| F-07 | Project Brain | `packages/core/src/brain.ts`, `brain-types.ts` | IMPLEMENTED | `brain.test.ts`, `cli.test.ts` | Accurate |
| F-08 | Gated install | `packages/core/src/install.ts`, `apps/cli/src/index.ts` (`handleInstall`) | IMPLEMENTED | `install.test.ts`, `install-plan-once.test.ts`, `cli.test.ts` | Accurate |
| F-09 | Self-update + version | `apps/cli/src/update.ts`, `apps/cli/src/index.ts` (`handleUpdate`, `handleVersion`) | IMPLEMENTED | `update.test.ts`, `cli.test.ts` | Accurate |
| F-10 | Broker workflow first slice (Superpowers + Deep Research) | `packages/core/src/contractors.ts`, `plan.ts`, `handoff.ts` | IMPLEMENTED | `contractors.test.ts`, `handoff.test.ts` | Accurate |
| F-11 | Capability catalog V1 (R16/R17) | `packages/core/src/capability-catalog*.ts`, `catalog/capabilities.v1.json` | IMPLEMENTED | `capability-catalog.test.ts` | Accurate |
| F-12 | Capability manifest + provisioning **plan** (R20) | `packages/core/src/capability-manifest*.ts`, `capability-policy.ts`, `capability-provision.ts`; CLI `capability plan` | IMPLEMENTED (plan-only) | `capability-manifest.test.ts`, `capability-policy.test.ts` (incl. provision plan paths) | Mostly accurate |
| F-13 | Bounded `ezy verify` outcome evidence (R7–R9, R8, R21) | `packages/core/src/verify.ts`, `lifecycle.ts`; CLI handlers `handleVerify`, `handleVerifyExport`, `handleCompare` | IMPLEMENTED (bounded) | `verify.test.ts`, `lifecycle.test.ts`, `lifecycle-boundary.test.ts`, `cli.test.ts` | Accurate |
| F-14 | Lifecycle boundary contracts (R11/R12 partial) | `packages/core/src/lifecycle.ts`, `lifecycle-types.ts` | IMPLEMENTED as contracts; NOT controlling pipeline | `lifecycle.test.ts`, `lifecycle-boundary.test.ts` | Accurate |
| F-15 | Update/version/doctor/analyze/search/inspect/recommend coverage | `apps/cli/src/*.test.ts`, `tests/*.test.ts` | IMPLEMENTED | broad | Accurate |

## Partially implemented features

| # | Feature | Implemented portion | Missing portion | Status | Evidence |
|---|---|---|---|---|---|
| P-01 | Prompt Master + Grill Me (R12/R13) | `brief-types.ts` (`BuildProductProfile`, `DecisionState`, `TaskStage`), `brief.ts` (profile parse), `lifecycle-types.ts` (`ClarificationQuestion`), `plan.ts` (blocking questions), `handoff.ts`/`format.ts` (profile/stages in output) | End-to-end UX flow; "user chooses" delegation UX; small-number-of-questions behavior | PARTIALLY | `packages/core/src/brief-types.ts:32,42,48,64`; `packages/core/src/brief.ts:198-199,306-313`; decisions `DECISION-PROMPT-MASTER-GRILL-ME.md`; issue #88 OPEN; docs MVR-SPEC 119-127 |
| P-02 | Engineering Orchestrator (R15) | `contractors.ts` (registry + routing), `plan.ts` (catalog advisory + contractors in report) | Standalone orchestrator module; multi-contractor routing beyond superpowers/deep-research; auto-contractor-install | PARTIALLY | PRs #119/#126/#131; `packages/core/src/contractors.ts`; `docs/decisions/DECISION-ENGINEERING-ORCHESTRATOR.md`; issue #93 OPEN (design) |
| P-03 | Contractor trust/provenance enforcement (R18) | `capability-policy.ts` (default-deny, unknown→blocked/needs-approval), `contractors.ts` (`isContractorTrustRoutable`), `lifecycle.ts` (review gates), catalog `trustTier`/`reviewState` | Cross-contractor trust metadata completeness; security-reviewer install (#R25 pending candidate) | PARTIALLY | `packages/core/src/capability-policy.ts:112`; `packages/core/src/contractors.ts:59`; issue #85 OPEN |
| P-04 | Capability catalog build (#94) | V1 loader/validator/query + 3 entries | Ezy-native full catalog build; many more capabilities | PARTIALLY (infrastructure) / PLANNED (build) | `packages/core/src/capability-catalog*.ts`; `catalog/capabilities.v1.json`; issue #94 OPEN |
| P-05 | Deeper Phase 9 verification | Bounded slice shipped | Requirement-evidence contracts for all flows; broader verification where justified | PARTIALLY | `docs/MVP-SPECIFICATION.md:164-193`; decision `DECISION-VERIFY-REQUIREMENT-EVIDENCE.md`; issue #95 closed (audit fixes) |
| P-06 | Security reviewer install (R25) | Decision + policy shape (`kind: "reviewer"`) + runbook `docs/runbooks/SKILL-CAPABILITY-SAFETY-REVIEW-PASS.md` | Actual install of security-reviewer skill; candidate identification + provenance verification | PARTIALLY | `docs/decisions/DECISION-SECURITY-REVIEWER-INSTALL.md`; `docs/architecture/CAPABILITY-MODEL.md:10`; issue #85/#93 adjacent |

## Planned features (documented / issue-only / approved-not-shipped)

| # | Feature | Where planned | Implementation status |
|---|---|---|---|
| PL-01 | Web UI (Phase 10) | `docs/ROADMAP.md:94-98`, `docs/MVP-SPECIFICATION.md:247-248`, `docs/architecture/ARCHITECTURE.md:91`, FUTURE-ECOSYSTEM L321+ | PLANNED (not started) |
| PL-02 | Provider routing / Ezy Router | `docs/PRODUCT-DIRECTION.md:165`, `docs/ARCHITECTURE/FUTURE-ECOSYSTEM.md:107-121,268-383`, `docs/ezy-routing/LOCAL-AI-MODEL-ROUTING.md` (deleted pending) | PLANNED / DEFERRED (until UI) |
| PL-03 | Home Ezy Node / Home AI ecosystem | `docs/PRODUCT-DIRECTION.md:187-245`, `docs/ARCHITECTURE/FUTURE-ECOSYSTEM.md:385-477` | PLANNED (future) |
| PL-04 | Multi-domain expansion | `docs/ROADMAP.md:138-148`, `docs/PRODUCT-DIRECTION.md:106-112` | PLANNED (conditional) |
| PL-05 | LLM inside Ezy / autonomous execution / Soft-C / trusted-auto | `docs/STATUS.md:54-63`, `docs/MVP-SPECIFICATION.md:251` | NOT CURRENT / DELIBERATELY NOT |
| PL-06 | Capability provisioning execution | `docs/decisions/DECISION-CAPABILITY-DISCOVERY-MANIFEST-PROVISIONING.md`, issue #87 | APPROVED but not executed; plan-only shipped |

## Dead / abandoned / obsolete features (by evidence)

| # | Feature / artifact | Evidence of abandonment | Current disposition |
|---|---|---|---|
| D-01 | Local AI model routing doc | `docs/ezy-routing/LOCAL-AI-MODEL-ROUTING.md` deleted in uncommitted working tree; deferred-until-UI posture | ABANDONED (pending Q-XXX) / DELETED-in-worktree |
| D-02 | Benchmark pilot protocol | `docs/runbooks/BENCHMARK-PILOT-PROTOCOL.md` deleted in worktree; issue #73/#74 open | ABANDONED (pending decision) |
| D-03 | R1 phase-authority packet / R3 issue-tracker reconciliation / 0.1.8 execution workpath / DEPENDABOT triage | Deleted in uncommitted worktree | ARCHIVED-HISTORICAL (cleanup staged) |
| D-04 | `docs/skill-scan/` generated evaluator artifacts (~744 MB untracked) | Task 019 policy | LOCAL-BLOAT (ignored) |
| D-05 | Full lifecycle orchestration as product flow | `lifecycle-boundary.test.ts` + docs | NOT WIRED (by design) |

## UNKNOWN / insufficient evidence

| # | Item | Why unknown |
|---|---|---|
| U-01 | Whether `ezy plan` fully consumes `productProfile`/`stages` (beyond types/exports) | Needs direct code trace beyond subagent summary; MEDIUM confidence |
| U-02 | Whether all documented CLI flags match code exactly (e.g., `--session-id` in MVP) | Code handles `--session-id`; MVP doc list may be incomplete — LOW risk |
| U-03 | Actual runtime behavior of `ezy` binary / packaged artifact in this audit | Source-level only; CI smoke covers it |

---

## Feature status counts (this audit)

- **Implemented:** 15 feature groups (F-01 … F-15) + full CLI surface.
- **Partially implemented:** 6 (P-01 … P-06).
- **Planned:** 6 (PL-01 … PL-06).
- **Dead/abandoned:** 5 (D-01 … D-05).
- **Unknown:** 3 (U-01 … U-03).

## Top feature-level open questions

See `docs/questions/FEATURE-QUESTIONS.md` for full question bank (Q-001 … Q-010 drafted; grilling begins after user approval of audit).

---

## Feature-level documentation issues

1. `catalog/README.md` curated path mismatch (`catalog/skills/curated/` vs actual `catalog/skills/<name>/`).
2. HELP flow wording (`ANALYZE → REQUIREMENTS → DISCOVER → FILTER → PLAN → INSTALL → NEXT`) vs docs (`analyze → requirements → search → select → plan → handoff`).
3. R20C/D provisioning: decision approved; code plan-only; docs mixed (`ARCHITECTURE.md:88`, `MVP-SPECIFICATION.md:143`, `DECISION-...`).
4. Security reviewer: decision approved; no skill installed; candidate pending.
5. Lifecycle: contracts implemented, not controlling — well documented, but still a top source of confusion (Q-106-adjacent).
