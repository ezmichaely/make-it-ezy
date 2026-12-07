# Make It Ezy — Human Decision Queue

**Audit:** `docs/audit/MASTER-AUDIT.md`
**Date:** 2026-12-07
**Phase:** Discovery only. Nothing in this file authorizes implementation, deletion, merging, archival, CI changes, issue changes, or documentation rewrites.
**Repository basis:** checked-out `main` @ `6b2d27a`, plus preserved uncommitted working-tree changes; code was verified against the checkout. Committed-but-deleted and untracked historical material was examined for recovery evidence.

Every question below has an `Answer:` slot. Preserve the exact choice. Ask questions **one at a time**; do not infer answers from this audit.

---

## Feature questions

Allowed answers for every Feature question:

- **IMPLEMENT** — Build it.
- **DO NOT IMPLEMENT** — Reject it.
- **FUTURE** — Keep the idea but do not build it now.

### Q-001 — Prompt Master + Grill Me clarification layer

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `docs/decisions/DECISION-PROMPT-MASTER-GRILL-ME.md`; `docs/MVP-SPECIFICATION.md:119-127`; `packages/core/src/brief-types.ts:48-74`; `packages/core/src/brief.ts:188-261,306-356`; `packages/core/src/plan.ts:205-223`; `packages/core/src/handoff.ts:176-213`; issue [#88](https://github.com/ezmichaely/make-it-ezy/issues/88).
- **Current reality:** Optional `productProfile` and `stages[]` can be loaded and rendered; `ezy brief` prints schema/instructions. No code asks clarification questions, inspects which decisions are materially missing, runs a bounded Grill Me gate, produces a profile itself, or blocks capability resolution. `planOutcome` only reports blocking questions already present in a supplied brief. The accepted decision says implementation is approved, not shipped. **PARTIALLY IMPLEMENTED.**
- **Decision required:** Build the bounded Prompt Master + Grill Me clarification layer before capability resolution?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** IMPLEMENT
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = IMPLEMENT`; exact recorded decision: `IMPLEMENT`.

### Q-002 — Full Engineering Orchestrator

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `docs/decisions/DECISION-ENGINEERING-ORCHESTRATOR.md`; `packages/core/src/contractors.ts`; `packages/core/src/plan.ts:180-224`; `packages/core/src/capability-catalog*.ts`; issue [#93](https://github.com/ezmichaely/make-it-ezy/issues/93); PRs #119/#126/#131.
- **Current reality:** Two built-in contractors (`superpowers`, `deep-research`), deterministic `routeContractors`, trust-tier filtering, minimum-skill selection, ordered handoff, advisory `catalogMatches`, and plan-only provisioning infrastructure exist. No complete engineering-capability taxonomy, reviewer/security/specialist routing, context/cost budgeting, evidence loop, independent review, or controlling orchestrator pipeline. **PARTIALLY IMPLEMENTED.**
- **Decision required:** Build the full Engineering Orchestrator rather than keep only the minimum contractor/capability routing slice?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** IMPLEMENT
- **Answer evidence:** Human replied `1 but we also need to do the engeneering for runtime build for ezy.. use existing skills that are already installed. It orchestrates when those skills are needed for building ezy`; leading `1` corresponds to choice `1 = IMPLEMENT`; exact recorded decision: `IMPLEMENT`. Additional human requirements are preserved verbatim above.
- **Answer scope:** Full Engineering Orchestrator is requested. Human clarification says include engineering for runtime build for Ezy; use existing skills that are already installed; orchestrate when those skills are needed for building Ezy. No inference is recorded for Q-003 shape, Q-004 catalog scope, installation policy, or execution boundary.

### Q-003 — Host-skill meta-skill versus code registry

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `docs/decisions/DECISION-ENGINEERING-ORCHESTRATOR.md`; `packages/core/src/contractors.ts`; `packages/core/src/index.ts:40-51`; issue [#93](https://github.com/ezmichaely/make-it-ezy/issues/93); repo-owned `skills/ezy/SKILL.md`.
- **Current reality:** Both seeds exist informally: a code registry/router in `packages/core`, and a host adapter in `skills/ezy`. Neither is a separate Engineering Orchestrator meta-skill. The accepted record says thin deterministic code routing, not replacing Superpowers or creating a multi-agent runtime. **PARTIALLY IMPLEMENTED / shape unresolved.**
- **Decision required:** Add a separate Engineering Orchestrator host meta-skill instead of continuing only with code registry + router?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** IMPLEMENT
- **Answer evidence:** Human replied `This one the question that i just answered with question 2. So 1 implement it`; human identifies Q-003 as already answered with Q-002; explicitly chooses `1` = `IMPLEMENT`; exact recorded decision: `IMPLEMENT`. Exact verbatim human reply preserved.
- **Answer scope:** Add separate Engineering Orchestrator host meta-skill. Choice `IMPLEMENT` adds a separate meta-skill rather than keeping only code registry + router; it does not remove the code registry + router. Q-002 explicitly requires reuse of existing installed skills for building Ezy. No inference is recorded for Q-004 catalog scope or other pending questions.

### Q-004 — Broader first-class capability catalog

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `docs/decisions/DECISION-CAPABILITY-CATALOG-V1-SCHEMA.md`; `catalog/capabilities.v1.json`; `packages/core/src/capability-catalog*.ts`; `packages/core/src/load-curated-skills.ts`; `packages/core/src/search.ts`; issue [#94](https://github.com/ezmichaely/make-it-ezy/issues/94).
- **Current reality:** Five curated `SKILL.md` packages; three metadata entries (`contractor:superpowers`, `contractor:deep-research`, `tool:ezy-verify`); local/read-only loader + query; repo-owned and external discovery; advisory matches. No marketplace, external ingestion, full skill bundling, signed provenance, full compatibility matrix, or catalog-first guarantee. **PARTIALLY IMPLEMENTED.**
- **Decision required:** Build the broader Ezy-native first-class capability/skill catalog in issue #94, or keep the small local catalog plus existing external discovery?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** IMPLEMENT
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = IMPLEMENT`; exact verbatim human reply preserved; exact recorded decision: `IMPLEMENT`.
- **Answer scope:** Build broader Ezy-native first-class capability/skill catalog for issue #94 rather than keeping only small local catalog + existing external discovery. No inference is recorded for Q-005 trust enforcement or other pending questions.

### Q-005 — Contractor trust and safety metadata

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `docs/decisions/DECISION-CAPABILITY-TRUST-PROVENANCE.md`; `packages/core/src/contractors.ts:54-74`; `packages/core/src/capability-policy.ts`; `packages/core/src/capability-catalog-types.ts`; `packages/core/src/install.ts`; issue [#85](https://github.com/ezmichaely/make-it-ezy/issues/85).
- **Current reality:** `trustTier`, `reviewState`, provenance-like `source`/`maintainer`, verification/freshness fields, policy evaluation, and contractor trust-tier gating exist. But contractor routing checks only `trustTier`, not `reviewState=rejected`; install has no equivalent review-state gate; explainability/provenance output is incomplete; unknown/rejected are not reliably blocked across all routing/install paths. **PARTIALLY IMPLEMENTED.**
- **Decision required:** Require complete contractor trust/safety metadata and enforce unknown/rejected/unverified blocking across routing and install?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** IMPLEMENT
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = IMPLEMENT`; exact verbatim human reply preserved; exact recorded decision: `IMPLEMENT`.
- **Answer scope:** Require complete contractor trust/safety metadata; enforce unknown/rejected/unverified blocking across routing and install. No inference is recorded for Q-006 compatibility checks or other pending questions.

### Q-006 — Contractor/repository compatibility checks

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `packages/core/src/contractors.ts`; `packages/core/src/capability-provision.ts`; `packages/core/src/analyze.ts`; `packages/core/src/capability-manifest-types.ts`; issue [#80](https://github.com/ezmichaely/make-it-ezy/issues/80); decision `DECISION-CAPABILITY-DISCOVERY-MANIFEST-PROVISIONING.md`.
- **Current reality:** Project language/framework/package-manager detection, requirements, catalog metadata, and `executionProfile` schema exist. `buildCapabilityProvisionPlan` does not read `executionProfile`, filter compatibility, inspect framework version/deployment/test setup, exclude incompatible contractors, or emit compatibility reasons. **NOT IMPLEMENTED.**
- **Decision required:** Implement contractor/repository compatibility checks before recommending or routing contractors?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** IMPLEMENT
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = IMPLEMENT`; exact verbatim human reply preserved; exact recorded decision: `IMPLEMENT`.
- **Answer scope:** Implement contractor/repository compatibility checks before recommending or routing contractors. No inference is recorded for Q-007 task checkpoints/resume or other pending questions.

### Q-007 — Task decomposition, checkpoints, and resume

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `packages/core/src/brief-types.ts:56-67`; `packages/core/src/plan.ts:217-221`; `packages/core/src/handoff.ts:185-213`; `apps/cli/src/index.ts:760-795,980-1020`; `docs/decisions/DECISION-RESUME-RETRY-HANDLING.md`; issue [#77](https://github.com/ezmichaely/make-it-ezy/issues/77); closed issue [#78](https://github.com/ezmichaely/make-it-ezy/issues/78).
- **Current reality:** Optional ordered `stages[]`, `dependsOn`, checkpoint text, ordered output, and **verification** retry metadata (`attempt`, `previousRunId`, `retryReason`, `interrupted`, `sessionId`) shipped. No stage execution, independent stage rerun, checkpoint persistence, state preservation, checkpoint/resume orchestration, automatic retry, or host/provider session resume. Closed #78 is only the accepted minimal verify retry-metadata slice. **PARTIALLY IMPLEMENTED.**
- **Decision required:** Build task decomposition with verifiable stages, checkpoints, preserved state, independent rerun, and resume?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** IMPLEMENT
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = IMPLEMENT`; exact verbatim human reply preserved; exact recorded decision: `IMPLEMENT`.
- **Answer scope:** Build task decomposition with verifiable stages, checkpoints, preserved state, independent rerun, and resume. No inference is recorded for Q-008 context overhead or other pending questions.

### Q-008 — Reduce context and handoff token overhead

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `packages/core/src/handoff.ts`; `packages/core/src/format.ts`; `docs/architecture/SHARED-EVIDENCE-LEARNING.md`; committed `docs/runbooks/R24-HANDOFF-OVERHEAD-EVIDENCE.md` (deleted in checked-out working tree); issue [#74](https://github.com/ezmichaely/make-it-ezy/issues/74); related closed issue [#75](https://github.com/ezmichaely/make-it-ezy/issues/75), closed issue [#81](https://github.com/ezmichaely/make-it-ezy/issues/81), closed issue [#86](https://github.com/ezmichaely/make-it-ezy/issues/86); PR #130.
- **Current reality:** Duplicate repeated handoff sections are removed. Verify runs can record token/time/cost fields, export, compare; an evidence pilot and small optimization are in committed history. Current handoff can still be large; no baseline proof that handoff size or total token delta improves while outcomes stay equivalent. **PARTIALLY IMPLEMENTED.**
- **Decision required:** Build further context/handoff reduction with measured token savings and equivalent outcomes?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** IMPLEMENT
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = IMPLEMENT`; exact verbatim human reply preserved; exact recorded decision: `IMPLEMENT`.
- **Answer scope:** Build further context/handoff reduction; require measured token savings and equivalent outcomes. No inference is recorded for Q-009 controlled benchmark pilot or other pending questions.

### Q-009 — Benchmark pilot Ezy vs baseline

- **Category:** Feature
- **Status:** resolved
- **Evidence:** issue [#73](https://github.com/ezmichaely/make-it-ezy/issues/73); committed `docs/runbooks/BENCHMARK-PILOT-PROTOCOL.md` (deleted in checked-out working tree); `docs/archive/EXECUTION-HISTORY.md`; verification/run-record code in `apps/cli/src/index.ts`, `packages/core/src/verify.ts`; PRs #123/#124/#127/#130.
- **Current reality:** Protocol material and metrics foundations exist in committed history; minimal verify metrics, export, comparison, retry/attribution, and an R24 evidence pilot are implemented. No 3–5 controlled baseline-vs-Ezy benchmark runs on one fixed task/commit, extracted OpenCode/T3 telemetry, clear winner or tradeoff, or clarification-on/off comparison. **PARTIALLY IMPLEMENTED.**
- **Decision required:** Run the controlled benchmark pilot for Ezy vs baseline?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** IMPLEMENT
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = IMPLEMENT`; exact verbatim human reply preserved; exact recorded decision: `IMPLEMENT`.
- **Answer scope:** Run controlled benchmark pilot for Ezy vs baseline. No inference is recorded for Q-010 multi-contractor routing or other pending questions.

### Q-010 — Full multi-contractor routing

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `packages/core/src/contractors.ts`; `docs/MVP-SPECIFICATION.md:129-150`; `docs/decisions/DECISION-ENGINEERING-ORCHESTRATOR.md`; `catalog/capabilities.v1.json`; closed issue [#79](https://github.com/ezmichaely/make-it-ezy/issues/79); open issue [#80](https://github.com/ezmichaely/make-it-ezy/issues/80); open issue [#85](https://github.com/ezmichaely/make-it-ezy/issues/85); open issue [#93](https://github.com/ezmichaely/make-it-ezy/issues/93).
- **Current reality:** `BUILTIN_CONTRACTORS` has Superpowers + Deep Research; `routeContractors` returns at most one contractor; Deep Research requires `taskType=research` plus intent signals. Closed #79 documents only minimal routing. Full repository/contractor fit, trust, evidence, composition, multi-contractor selection, and automatic contractor installation are not shipped. **PARTIALLY IMPLEMENTED.**
- **Decision required:** Expand routing to multiple contractors, one at a time, with compatibility and trust rules?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** IMPLEMENT
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = IMPLEMENT`; exact verbatim human reply preserved; exact recorded decision: `IMPLEMENT`.
- **Answer scope:** Expand routing to multiple contractors, one at a time, with compatibility and trust rules. No inference is recorded for Q-011 security reviewer install or other pending questions.

### Q-011 — Security reviewer install

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `docs/decisions/DECISION-SECURITY-REVIEWER-INSTALL.md`; `docs/runbooks/SKILL-CAPABILITY-SAFETY-REVIEW-PASS.md`; `packages/core/src/capability-catalog-types.ts`; `packages/core/src/capability-policy.ts`; `docs/MVP-SPECIFICATION.md:173-175`; `skills/` (no `security-reviewer`); `catalog/capabilities.v1.json` (no reviewer); decision references `#25`, but repository `#25` is merged release PR `chore(main): release 0.1.6`, not a matching issue.
- **Current reality:** `kind=reviewer`, trust/action policy, read-only safety review runbook, inspection/pinning/approval requirements, and active-testing restrictions are prepared. No specific `security-reviewer` candidate, verified provenance, license review, contents review, pinned immutable version, installation, or rollback verification. **APPROVED BUT NOT IMPLEMENTED.**
- **Decision required:** Install a specific external `security-reviewer` skill after inspection, pinning, provenance verification, explicit maintainer approval, and scope approval?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** IMPLEMENT
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = IMPLEMENT`; exact verbatim human reply preserved; exact recorded decision: `IMPLEMENT`.
- **Answer scope:** Install a specific external `security-reviewer` skill after inspection, pinning, provenance verification, explicit maintainer approval, and scope approval. Choice `IMPLEMENT` does not supply the still-required specific candidate, pinned ref, inspected contents, license, permissions, residual risk, rollback, or actual explicit approval details. No inference is recorded for Q-012 or other pending questions.

### Q-012 — Capability manifest provisioning execution

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `docs/decisions/DECISION-CAPABILITY-DISCOVERY-MANIFEST-PROVISIONING.md`; `packages/core/src/capability-manifest*.ts`; `packages/core/src/capability-policy.ts`; `packages/core/src/capability-provision.ts`; `apps/cli/src/index.ts:451-549`; `docs/MVP-SPECIFICATION.md:203-214`; issue [#87](https://github.com/ezmichaely/make-it-ezy/issues/87).
- **Current reality:** `.ezy/capabilities.json` schema, read/write/validate helpers, `evaluateCapabilityActionPolicy`, `evaluateManifestRefPolicy`, `buildCapabilityProvisionPlan`, pinned `skills-cli` command **preview**, and `ezy capability plan` shipped. `plan` and `next` do not create/update the manifest. No execution-profile snapshot, compatibility filter, `link-local`, `install-skill`, `enable-tool`, `configure-provider`, or `manual` execution; `ezy install` is not wired to capability-manifest approvals. Nothing mutates without separate approval because nothing executes. **PARTIALLY IMPLEMENTED (plan-only).**
- **Decision required:** Build approved capability provisioning execution for explicitly approved actions?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** IMPLEMENT
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = IMPLEMENT`; exact verbatim human reply preserved; exact recorded decision: `IMPLEMENT`.
- **Answer scope:** Build approved capability provisioning execution for explicitly approved actions. No inference is recorded for Q-013 verification or other pending questions.

### Q-013 — Deeper Phase 9 outcome verification

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `docs/ROADMAP.md:86-92`; `docs/MVP-SPECIFICATION.md:164-193,234-240`; `packages/core/src/verify.ts`; `packages/core/src/lifecycle.ts`; `apps/cli/src/index.ts:710-1053`; closed issue [#76](https://github.com/ezmichaely/make-it-ezy/issues/76); open issue [#87](https://github.com/ezmichaely/make-it-ezy/issues/87).
- **Current reality:** Bounded local verification shipped: PASS/FAIL/UNCERTAIN, required-criterion mapping, local evidence or test/build runs with approval, run records, retry metadata, metrics, export, compare; `evaluateOutcome` reused. No autonomous repair, LLM judge, full lifecycle, broader verification integrations, or requirement-specific evidence generated automatically. **PARTIALLY IMPLEMENTED.**
- **Decision required:** Build deeper requirement-evidence contracts and broader verification where justified?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** IMPLEMENT
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = IMPLEMENT`; exact verbatim human reply preserved; exact recorded decision: `IMPLEMENT`.
- **Answer scope:** Build deeper requirement-evidence contracts and broader verification where justified. No inference is recorded for Q-014 or other pending questions.

### Q-014 — Web UI / Phase 10

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `docs/ROADMAP.md:94-98`; `docs/MVP-SPECIFICATION.md:242-249`; `docs/architecture/FUTURE-ECOSYSTEM.md`; `apps/` (CLI only); `packages/` (core only); issue #88 and other discussion references; no UI package or server.
- **Current reality:** No web UI, server API, deployment target, or user-facing web app. Phase 10 is approved for implementation in roadmap, but its scope must remain same core, not provider routing/agent control/unified control plane. **PLANNED.**
- **Decision required:** Build a minimal Phase 10 Web UI using the same `packages/core` decision layer?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** FUTURE
- **Answer evidence:** Human replied `3`, corresponding to choice `3 = FUTURE`; exact verbatim human reply preserved; exact recorded decision: `FUTURE`.
- **Answer scope:** Keep minimal Phase 10 Web UI but do not build it now. No inference is recorded for Q-015 context systems or other pending questions.

### Q-015 — RAG / ECC / context systems + Project Brain Phase 13

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `docs/ROADMAP.md:126-136`; `docs/PRODUCT-DIRECTION.md:167-185`; `docs/architecture/SHARED-EVIDENCE-LEARNING.md`; `packages/core/src/brain.ts`; `packages/core/src/brain-types.ts`; `docs/decisions/DECISION-SHARED-MEMORY-3C.md`.
- **Current reality:** Project Brain persists a small machine slice plus optional host-maintained agent slice, staleness, last plan, conventions, rejected skills; Git stores durable repo knowledge. No RAG, vector DB, embeddings, ECC retrieval, cross-session retrieval engine, durable current-objective reconstruction, or automatic memory. Phase 13 is approved for implementation in roadmap but not shipped. **PARTIALLY IMPLEMENTED / PLANNED.**
- **Decision required:** Build RAG/ECC/context retrieval and strengthen Project Brain for project continuity?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** IMPLEMENT
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = IMPLEMENT`; exact verbatim human reply preserved; exact recorded decision: `IMPLEMENT`.
- **Answer scope:** Build RAG/ECC/context retrieval and strengthen Project Brain for project continuity. No inference is recorded for Q-016 local self-improvement or other pending questions.

### Q-016 — Local self-improvement

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `docs/decisions/DECISION-IMPROVEMENT-PROPOSALS-GOLDEN-VALIDATION.md`; `docs/architecture/SHARED-EVIDENCE-LEARNING.md`; `packages/core/src/lifecycle.ts:221-285`; `packages/core/src/lifecycle-types.ts`; `packages/core/src/golden*.ts`; `packages/core/src/golden/`.
- **Current reality:** `aggregateEvidence`, `proposeImprovement`, types, and golden test infrastructure are implemented. No CLI, evidence persistence to `.ezy/local-evidence.json`, opt-in flow, approval UI, golden-validation harness for proposed changes, controlled validation, human apply/review workflow, or improvement application. Accepted scope is local-only, opt-in, human-gated, reversible. **PARTIALLY IMPLEMENTED.**
- **Decision required:** Build local self-improvement proposals with evidence aggregation, golden validation, human approval, and controlled application?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** FUTURE
- **Answer evidence:** Human replied `3`, corresponding to choice `3 = FUTURE`; exact verbatim human reply preserved; exact recorded decision: `FUTURE`.
- **Answer scope:** Keep local self-improvement proposals with evidence aggregation, golden validation, human approval, and controlled application but do not build it now. No inference is recorded for Q-017 or other pending questions.

### Q-017 — Provider routing, fallback, cloud/local/hybrid execution

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `docs/PRODUCT-DIRECTION.md:114-165`; `docs/architecture/FUTURE-ECOSYSTEM.md`; `docs/ROADMAP.md:146-148`; committed `docs/ezy-routing/LOCAL-AI-MODEL-ROUTING.md` (deleted in checked-out working tree); no provider router in `apps/` or `packages/`.
- **Current reality:** Provider/model selection is left to host/user; no Ezy Router, fallback policy, cloud/local/hybrid routing, cost/latency/quality/availability scoring, model registry, or execution backend. Future documents call this Phase 10+ / decision-gated; a committed local-model routing reference exists but says it is not an implemented Ezy feature. **PLANNED.**
- **Decision required:** Build provider routing/fallback across cloud/local/hybrid providers?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** IMPLEMENT
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = IMPLEMENT`; exact verbatim human reply preserved; exact recorded decision: `IMPLEMENT`.
- **Answer scope:** Build provider routing/fallback across cloud/local/hybrid providers. No inference is recorded for Q-018 Home Ezy Node, Q-014 Web UI, trust/installation policy, or other pending questions.

### Q-018 — Home Ezy Node / Home AI ecosystem

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `docs/PRODUCT-DIRECTION.md:187-224`; `docs/architecture/FUTURE-ECOSYSTEM.md`; `docs/ROADMAP.md:146-148`; no deployment, multi-agent runtime, or node service.
- **Current reality:** Home Ezy Node is a future self-hosted destination. Local-only evidence/self-improvement notes refer to it but nothing currently ships it. **PLANNED.**
- **Decision required:** Build Home Ezy Node / broader Home AI ecosystem?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** FUTURE
- **Answer evidence:** Human replied `3`, corresponding to choice `3 = FUTURE`; exact verbatim human reply preserved; exact recorded decision: `FUTURE`.
- **Answer scope:** Keep Home Ezy Node / broader Home AI ecosystem but do not build it now. No inference is recorded for Q-019 domain expansion or other pending questions.

### Q-019 — Broader domain expansion

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `docs/ROADMAP.md:138-144`; `docs/PRODUCT-DIRECTION.md:106-112`; `docs/MVP-SPECIFICATION.md:5-8`; no domain-specific runtime.
- **Current reality:** Coding tasks are the only current product scope; JS/TS first, Python next; other domains are conditional/future. **PLANNED.**
- **Decision required:** Expand beyond repository coding into another domain now?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** FUTURE
- **Answer evidence:** Human replied `3`, corresponding to choice `3 = FUTURE`; exact verbatim human reply preserved; exact recorded decision: `FUTURE`.
- **Answer scope:** Keep broader domain expansion but do not expand beyond repository coding now. No inference is recorded for which domain, Q-020 autonomous execution, or other pending questions.

### Q-020 — LLM inside Ezy / autonomous execution / trusted-auto / Soft-C

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `docs/STATUS.md:54-63`; `docs/MVP-SPECIFICATION.md:89-96,145-150,242-251`; `docs/PRODUCT-DIRECTION.md`; `packages/core/src/lifecycle-boundary.test.ts`; no LLM clients or autonomous executor in `apps/cli` / `packages/core` runtime.
- **Current reality:** Ezy has no mandatory LLM, autonomous repair, autonomous self-modification, trusted-auto, Soft-C, or generalized autonomous runtime. The host agent executes; verification is bounded; lifecycle contracts are not controlling. Some accepted future docs mention stronger later direction but current authority says deliberately not current. **NOT IMPLEMENTED / DELIBERATELY NOT CURRENT.**
- **Decision required:** Change the product boundary to allow LLM inside Ezy, autonomous execution, trusted-auto, or Soft-C?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** FUTURE
- **Answer evidence:** Human replied `3`, corresponding to choice `3 = FUTURE`; exact verbatim human reply preserved; exact recorded decision: `FUTURE`.
- **Answer scope:** Keep possible LLM inside Ezy, autonomous execution, trusted-auto, or Soft-C but do not change product boundary now. No inference is recorded for Q-021 automatic synchronization or other pending questions.

### Q-021 — Automatic skill synchronization

- **Category:** Feature
- **Status:** resolved
- **Evidence:** committed `docs/ezy-routing/LOCAL-AI-MODEL-ROUTING.md`; `docs/archive/work-plans/FOLLOW-UP-WORK-PLAN-2026-11-25.md`; `docs/research/RESEARCH-INVENTORY.md`; `packages/core/src/load-local-skills.ts`, `packages/core/src/load-curated-skills.ts`, `packages/core/src/install.ts`; `scripts/bootstrap-global-skills.mjs`, `scripts/link-builder-skills.mjs`; `docs/BUILDER-SKILLS.md`.
- **Current reality:** Explicit gated `ezy install`, explicit builder-skill `pnpm skills:install`, curated/local discovery. No automatic syncing of external skills into a user's project, no silent third-party installation, no automatic skill updates. Builder skills sync only when explicitly invoked. **NOT IMPLEMENTED.**
- **Decision required:** Add automatic skill synchronization?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** IMPLEMENT
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = IMPLEMENT`; exact verbatim human reply preserved; exact recorded decision: `IMPLEMENT`.
- **Answer scope:** Add automatic skill synchronization. **Possible conflict preserved, not resolved:** Q-002 asks reuse existing installed skills, Q-005 requires trust enforcement, accepted security policy blocks unknown/unapproved sources; Q-021 does not explicitly waive explicit approval, trusted source, or existing-only scope. No inference is recorded for Q-022 local AI routing or Q-023 MCP/tool integration.

### Q-022 — Local AI model routing reference

- **Category:** Feature
- **Status:** resolved
- **Evidence:** committed `docs/ezy-routing/LOCAL-AI-MODEL-ROUTING.md` (deleted in checked-out working tree); no implementation; `docs/architecture/FUTURE-ECOSYSTEM.md`; checked-out `git status` shows `D docs/ezy-routing/LOCAL-AI-MODEL-ROUTING.md`.
- **Current reality:** A committed reference describes client-agnostic local model routing, model roles, and a repo-change routing rule, and says it is not an implemented Ezy feature. It conflicts with current provider-routing-deferred posture and names a specific model without current evidence. The checked-out working tree already marks it deleted pending decision. **ABANDONED / NOT IMPLEMENTED.**
- **Decision required:** Add local AI model routing itself? Separate old-document disposition is Q-D010; provider-neutral principles can only be extracted after choosing appropriate disposition.
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** FUTURE
- **Answer evidence:** Human replied `3`, corresponding to choice `3 = FUTURE`; exact verbatim human reply preserved; exact recorded decision: `FUTURE`.
- **Answer scope:** Keep local AI model routing itself but do not build it now. Old-document disposition remains Q-D010; provider-neutral principles require choosing appropriate disposition first. Q-017 provider routing `IMPLEMENT` doesn’t settle Q-022. No inference is recorded for Q-023 MCP/tool integration.

### Q-023 — MCP / tool integration

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `docs/architecture/CAPABILITY-MODEL.md`; `docs/PRODUCT-DIRECTION.md`; `docs/architecture/FUTURE-ECOSYSTEM.md`; `packages/core/src/capability-catalog-types.ts` (`kind` includes `mcp`, `tool`); no MCP client/server, tool adapter, or execution path.
- **Current reality:** Catalog can represent MCP/tools; curated content includes ordinary skills; no actual MCP server or external API integration beyond discovery HTTP, skills installer, npm update checks, and local test/build execution. **SCAFFOLDED (metadata only).**
- **Decision required:** Build actual MCP/tool integration?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** IMPLEMENT
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = IMPLEMENT`; exact verbatim human reply preserved; exact recorded decision: `IMPLEMENT`.
- **Answer scope:** Build actual MCP/tool integration. No inference is recorded for Q-024 host integrations, Q-012 provisioning execution, or which specific MCP/tool integration; those require separate explicit choices.

### Q-024 — Additional host integrations

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `docs/INTEGRATIONS.md`; `docs/decisions/DECISION-AGENT-BOOTSTRAP.md`; `docs/architecture/CAPABILITY-MODEL.md`; `CLAUDE.md`; `.cursor/rules/make-it-ezy.mdc`; `.agents/skills`; `.claude/skills`; `.cursor/skills`; `skills/ezy/SKILL.md`; `tests/bootstrap-adapters.test.ts`.
- **Current reality:** Thin bootstrap for Claude/Cursor/Codex/Qwen/OpenCode; repo-owned `ezy` adapter; symlinks created by explicit `pnpm skills:install`. Integration targets are not claims of end-to-end verified adapters; no new host-specific product direction. Codex/OpenCode/Cursor/Claude are thin instruction discovery, not tested execution integration. **PARTIALLY IMPLEMENTED.**
- **Decision required:** Prove or add one or two end-to-end host integrations (Phase 12)?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** IMPLEMENT
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = IMPLEMENT`; exact verbatim human reply preserved; exact recorded decision: `IMPLEMENT`.
- **Answer scope:** Prove or add one or two end-to-end host integrations for Phase 12. No inference is recorded for Q-025 shared learning, Q-026 machine-readable JSON output, which hosts, or what “end-to-end” checks; those need separate explicit choices.

### Q-025 — Shared learning service

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `docs/architecture/SHARED-EVIDENCE-LEARNING.md`; `docs/decisions/DECISION-SHARED-MEMORY-3C.md`; `docs/decisions/DECISION-IMPROVEMENT-PROPOSALS-GOLDEN-VALIDATION.md`.
- **Current reality:** Git is the durable repository knowledge boundary; local-only self-improvement contracts exist. No hosted telemetry, shared learning service, cross-user evidence pool, network transfer, raw conversation ingestion, or vector chat history. **NOT IMPLEMENTED / DELIBERATELY NOT CURRENT.**
- **Decision required:** Build a shared learning service or cross-device learning?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** FUTURE
- **Answer evidence:** Human replied `3`, corresponding to choice `3 = FUTURE`; exact verbatim human reply preserved; exact recorded decision: `FUTURE`.
- **Answer scope:** Keep shared learning service / cross-device learning but do not build it now. No inference is recorded for Q-026 machine-readable JSON output or other pending questions.

### Q-026 — Machine-readable JSON output

- **Category:** Feature
- **Status:** resolved
- **Evidence:** `apps/cli/src/index.ts`; `docs/MVP-SPECIFICATION.md`; `docs/audits/FULL-REPOSITORY-AUDIT-DEEPSEEK-V4-1-FLASH-FREE-2026-11-27.md:97`; `ezy capability plan --json`, `ezy verify`, `ezy verify export`, `ezy compare --json`, `ezy verify` machine-readable output.
- **Current reality:** `ezy capability plan --json`, `ezy verify` JSON records, `ezy verify export`, `ezy compare --json` exist. `plan` / `next` have no `--json`; output is formatted text. Older canonical audit lists `--json` for plan/handoff as intentionally deferred. **PARTIALLY IMPLEMENTED.**
- **Decision required:** Add machine-readable `--json` for `plan` / `next` (and any other outputs still needed)?
- **Allowed answers:** IMPLEMENT / DO NOT IMPLEMENT / FUTURE
- **Answer:** IMPLEMENT
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = IMPLEMENT`; exact verbatim human reply preserved; exact recorded decision: `IMPLEMENT`.
- **Answer scope:** Add machine-readable `--json` for `plan` / `next`; any other outputs still needed require separate explicit selection. No inference is recorded for Q-D001 documentation disposition.

---

## Documentation questions

Allowed answers for every Documentation question:

- **KEEP**
- **MERGE**
- **DELETE**
- **EXTRACT-THEN-DELETE**
- **REWRITE**
- **ARCHIVE**

### Q-D001 — Long-form product handoff

- **Category:** Documentation
- **Status:** resolved
- **Evidence:** `docs/handoff/MAKE-IT-EZY-HANDOFF.md` (2826 lines); `docs/handoff/README.md`; `docs/PRODUCT-DIRECTION.md`; `docs/archive/handoff/README.md`; `docs/convo/README.md`; overlap findings in `docs/audit/MASTER-AUDIT.md`.
- **Current reality:** Explicitly historical/product-intent/trust context, not current authority. Contains huge valuable history, phases, architecture, feature inventories, shipped/next tables, trust principles, rejected directions, and contradictions with current docs. Unique material would need extraction before removal.
- **Decision required:** Keep, merge unique material, archive, delete, extract then delete, or rewrite around current reality?
- **Allowed answers:** KEEP / MERGE / DELETE / EXTRACT-THEN-DELETE / REWRITE / ARCHIVE
- **Answer:** EXTRACT-THEN-DELETE
- **Answer evidence:** Human replied `4`, corresponding to choice `4 = EXTRACT-THEN-DELETE`; exact verbatim human reply preserved; exact recorded decision: `EXTRACT-THEN-DELETE`.
- **Answer scope:** Extract verified unique material then delete original; which material, destination, and conflict resolutions are not inferred.

### Q-D002 — Old canonical audit

- **Category:** Documentation
- **Status:** resolved
- **Evidence:** `docs/audits/FULL-REPOSITORY-AUDIT-DEEPSEEK-V4-1-FLASH-FREE-2026-11-27.md`; `docs/archive/audits/README.md`; `docs/AGENT-WORKFLOW.md:214-234`; new `docs/audit/MASTER-AUDIT.md`.
- **Current reality:** Old audit is explicitly historical/snapshot-stale; current phase, counts, version, release trigger, shipped surface, and verification claims no longer match. New audit is under the user-requested `docs/audit/MASTER-AUDIT.md`, which conflicts with repo's `docs/audits/FULL-REPOSITORY-AUDIT-{MODEL}-{DATE}.md` convention. Exactly one active audit per repo policy.
- **Decision required:** Keep, rewrite in place, archive to `docs/archive/audits/`, merge into new master, delete, or extract then delete old audit; also choose canonical location?
- **Allowed answers:** KEEP / MERGE / DELETE / EXTRACT-THEN-DELETE / REWRITE / ARCHIVE
- **Answer:** MERGE
- **Answer evidence:** Human replied `2`, corresponding to choice `2 = MERGE`; exact verbatim human reply preserved; exact recorded decision: `MERGE`.
- **Answer scope:** Merge old canonical audit into new master. Canonical location not inferred; separate Q-D019.

### Q-D003 — Prior incomplete audit artifacts in `docs/audit/`

- **Category:** Documentation
- **Status:** resolved
- **Evidence:** Pre-existing untracked `docs/audit/FEATURE-INVENTORY.md`, `docs/audit/DOCUMENTATION-AUDIT.md`, `docs/audit/MASTER-AUDIT.md`; pre-existing `docs/questions/FEATURE-QUESTIONS.md`, `docs/questions/DOCUMENTATION-QUESTIONS.md`; new `docs/questions/QUESTIONS.md`.
- **Current reality:** An earlier session produced partial/unverified inventories, question banks, and a master draft; several references use wrong case/paths or point to non-existent files, including `docs/audit/DECISION-AUDIT.md`, `CODE-DOC-RECONCILIATION.md`, `DOCUMENTATION-CONSOLIDATION-PLAN.md`, `docs/ARCHITECTURE`, `docs/CONVO`, `docs/ARCHIVE`, `docs/ARCHITECTURE-EXPLAINED`, `docs/ARCHITECTURE/FUTURE-ECOSYSTEM`, `docs/CI`, and `docs/ARCHITECTURE/FUTURE-ECOSYSTEM`. Actual homes include `docs/architecture`, `docs/convo`, `docs/archive`, `docs/archive/ARCHITECTURE-EXPLAINED.md`, `docs/architecture/FUTURE-ECOSYSTEM.md`, `docs/CI.md`. Canonical verified outputs are `MASTER-AUDIT.md` + `QUESTIONS.md`. No extra file was deleted.
- **Decision required:** Merge/delete/extract/archive/rewrite extra generated outputs, or keep them temporarily? Should `QUESTIONS.md` supersede FEATURE-QUESTIONS + DOCUMENTATION-QUESTIONS?
- **Allowed answers:** KEEP / MERGE / DELETE / EXTRACT-THEN-DELETE / REWRITE / ARCHIVE
- **Answer:** EXTRACT-THEN-DELETE
- **Answer evidence:** Human replied `4`, corresponding to choice `4 = EXTRACT-THEN-DELETE`; exact verbatim human reply preserved; exact recorded decision: `EXTRACT-THEN-DELETE`.
- **Answer scope:** Disposition `EXTRACT-THEN-DELETE` recorded for extra generated outputs: extract verified unique material, then delete originals; no extra output removed in discovery. Whether `docs/questions/QUESTIONS.md` should supersede `FEATURE-QUESTIONS` + `DOCUMENTATION-QUESTIONS`, which files to extract, and destinations are not inferred without separate explicit human choice.

### Q-D004 — `docs/archive/**` bulk disposition

- **Category:** Documentation
- **Status:** resolved
- **Evidence:** 32 tracked markdown files under `docs/archive/`; `docs/archive/README.md`; `docs/archive/audits/README.md`; archived specs for Phases 2–8; archived work-plans; historical handoff/conversation summaries; `docs/archive/ARCHITECTURE-EXPLAINED.md`; `docs/archive/EXECUTION-HISTORY.md`.
- **Current reality:** Archive is clearly marked historical, not current authority. Valuable durable reasons often duplicate current docs; several old phase docs explicitly superseded; no file was scanned as automatic work. Some historical findings no longer apply; some unique rationale may remain. **Archive ≠ useless.**
- **Decision required:** Keep history, bulk archive already-archived material, delete redundant material, extract valuable information first then delete, or merge/rewrite anything?
- **Allowed answers:** KEEP / MERGE / DELETE / EXTRACT-THEN-DELETE / REWRITE / ARCHIVE
- **Answer:** EXTRACT-THEN-DELETE
- **Answer evidence:** Original human reply `3`, corresponding to choice `3 = DELETE`; correction human reply `Change my answer in q4 it should be extract and delete`. Final human choice `4 = EXTRACT-THEN-DELETE`; original + correction verbatim preserved; exact recorded decision: `EXTRACT-THEN-DELETE`. Correction applied to Q-D004.
- **Answer scope:** Extract valuable information first, then delete originals; not inferred that every archive file is redundant. Which files, extracted recovery value, destination, and conflicts are not inferred. Q-D005+ per-document choices remain separate.

### Q-D005 — `docs/archive/ARCHITECTURE-EXPLAINED.md`

- **Category:** Documentation
- **Status:** resolved
- **Evidence:** `docs/archive/ARCHITECTURE-EXPLAINED.md`; `docs/architecture/ARCHITECTURE.md`; `docs/archive/README.md` cleanup record; `docs/PRODUCT-DIRECTION.md`.
- **Current reality:** Human-friendly archived explainer; current architecture exists; likely overlap; may contain useful analogies/rationale not in concise current architecture. Not current authority.
- **Decision required:** Keep, merge unique content, extract then delete, archive as history, or delete?
- **Allowed answers:** KEEP / MERGE / DELETE / EXTRACT-THEN-DELETE / REWRITE / ARCHIVE
- **Answer:** EXTRACT-THEN-DELETE
- **Answer evidence:** Human replied `4`, corresponding to choice `4 = EXTRACT-THEN-DELETE`; exact verbatim human reply preserved; exact recorded decision: `EXTRACT-THEN-DELETE`. Human requested recommendations + explanations + pros/cons for all remaining questions.
- **Answer scope:** Extract verified unique human-friendly analogies, rationale, mental model, discovery-≠-trust framing, build-vs-product distinction; correct stale claims before extraction; delete original only after verified extraction. Destination not inferred. Q-D005 `EXTRACT-THEN-DELETE` rather than `REWRITE` to avoid retaining duplicate current-authority conflicts.

### Q-D006 — `docs/archive` recovered features/decisions

- **Category:** Documentation
- **Status:** resolved
- **Evidence:** Archived Phase 2–8 specs/work-plans; `docs/archive/handoff/README.md`; `docs/archive/conversations/README.md`; `docs/archive/work-plans/FOLLOW-UP-WORK-PLAN-2026-11-25.md`.
- **Current reality:** Several shipped features' original designs are implemented and currently documented. Some proposals remain unimplemented and are already represented as Feature questions Q-001…Q-026. Superseded distribution/lifecycle directions are historical. Automatic skill sync, local model routing, benchmark protocol, metrics extensions, token reduction, security reviewer, provisioning, trust, catalog, clarification, orchestrator, task decomposition, resume/retry, and lifecycle validation appear in history. **No automatic resurrection.**
- **Decision required:** Keep history, extract durable rationale, delete redundant history, or rewrite any still-relevant unique material?
- **Allowed answers:** KEEP / MERGE / DELETE / EXTRACT-THEN-DELETE / REWRITE / ARCHIVE
- **Answer:** EXTRACT-THEN-DELETE
- **Answer evidence:** Human replied `4`, corresponding to choice `4 = EXTRACT-THEN-DELETE`; exact verbatim human reply preserved; exact recorded decision: `EXTRACT-THEN-DELETE`. Recommendation requested for remaining questions; recommendation itself was not treated as answer until human chose `4`.
- **Answer scope:** Review per-doc inventory; extract verified unique rationale, durable reasons, rejected/superseded alternatives, provenance, analogies, scenarios not preserved elsewhere; merge verified facts into current docs or accepted decisions; remove only redundant originals. No unimplemented proposal is revived; destination + files not inferred. Git history + explicit rejected scope retained.

### Q-D007 — `docs/research/*`

- **Category:** Documentation
- **Status:** resolved
- **Evidence:** `docs/research/PROJECT-COMPARISON.md`; `docs/research/REANALYSIS-2026-11-05.md`; `docs/research/REFERENCE-DIRECTORY.md`; `docs/research/RESEARCH-INVENTORY.md`; `docs/research/SKILL-SCAN-CORPUS-PLAN.md`; `docs/research/RESEARCH-INVENTORY` + `docs/skill-scan` links.
- **Current reality:** Research/evidence only, not current authority. Some capability comparisons informed accepted direction; some proposals obsolete/superseded; some links stale. No implementation claim should rest on research alone.
- **Decision required:** Keep, merge into current evidence docs, archive, delete redundant material, extract then delete, or rewrite?
- **Allowed answers:** KEEP / MERGE / DELETE / EXTRACT-THEN-DELETE / REWRITE / ARCHIVE
- **Answer:** EXTRACT-THEN-DELETE
- **Answer evidence:** Human replied `4`, corresponding to choice `4 = EXTRACT-THEN-DELETE`; exact verbatim human reply preserved; exact recorded decision: `EXTRACT-THEN-DELETE`. Recommendation before answer was `ARCHIVE`; human chose `4`, final recorded answer is `EXTRACT-THEN-DELETE`. Verified evidence path `docs/research/SKILL-SCAN-CORPUS-PLAN.md`.
- **Answer scope:** Extract verified unique research insights, provenance, rejected/deferred rationale, useful source references; then delete originals only after verified extraction + removal of current-authority conflicts. Which files, extracted destinations, stale-link fixes are not inferred. No automatic implementation or trust promotion. Simple `ARCHIVE` would preserve without removing; no inference for Q-D008.

### Q-D008 — `docs/skill-scan/**`

- **Category:** Documentation
- **Status:** resolved
- **Evidence:** `docs/skill-scan/README.md`; `docs/skill-scan/ANALYSIS.md`; `docs/skill-scan/REANALYSIS-2026-11-24.md`; `docs/skill-scan/skill-eval/README.md`; `docs/skill-scan/skill-evaluator/README.md`; `docs/skill-scan/skill-repo/README.md`; `docs/skill-scan/make-it-ezy-final.xlsx`; ~744 MB untracked generated `skill-evaluator`; ~444 KB generated `skill-eval`; `.gitignore`.
- **Current reality:** Six tracked research notes + workbook; generated per-skill evaluator output removed from tracked repo but present locally; repo policy says research only, not runtime, not trust, keep generated output out. Its disposition note says keep workbook/analysis/reanalysis/evaluator notes/reproduction guidance; reproducing says store generated outputs outside repo. **Findings vs document disposition conflict.** No product docs depend on generated caches.
- **Decision required:** Keep tracked research + workbook, slim, archive, delete, extract then delete, or rewrite; separately what happens to local generated outputs? Choose one document action; local cache deletion still needs separate approval.
- **Allowed answers:** KEEP / MERGE / DELETE / EXTRACT-THEN-DELETE / REWRITE / ARCHIVE
- **Answer:** KEEP
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = KEEP`; exact verbatim human reply preserved: `1 keep it, wee need the xlxs for skill checking and adding it to the capability catalog/recommended skill later`. Original human text `xlxs` + `wee` preserved; file is actually `.xlsx`. Recommendation before answer was `ARCHIVE`; human chose `1`, final recorded answer `KEEP`. Future purpose stated: XLSX needed for **skill checking** + **adding to capability catalog / recommended skills later**.
- **Answer scope:** Keep `docs/skill-scan/make-it-ezy-final.xlsx` + tracked research + reproduction evidence. No automatic conversion, catalog insertion, trust promotion, or current runtime dependency inferred; Q-004/Q-D004 choices don’t authorize which workbook rows are added. No local generated cache deletion; no tracked `DELETE`; canonical location not inferred. Choice `KEEP`, not `ARCHIVE`; no repo move. Future catalog/recommended-skill work requires separate verification + approval.

### Q-D009 — `docs/convo/**` + `SESSION-TRANSCRIPT.md`

- **Category:** Documentation
- **Status:** resolved
- **Evidence:** `docs/convo/README.md`; `docs/archive/conversations/README.md`; `docs/archive/handoff/README.md`; root `SESSION-TRANSCRIPT.md` (untracked, ~3158 lines); repo policy says raw conversation exports not allowed.
- **Current reality:** Repo conversation archive retains compact durable context; raw transcripts were removed; `SESSION-TRANSCRIPT.md` is a new root-level session export in the checked-out working tree, not tracked. Some prior-session findings may conflict with verified main. No raw chat should become authority.
- **Decision required:** Keep conversation policy + extract durable content then delete root transcript, archive it, delete it, merge only verified facts, or keep it temporarily?
- **Allowed answers:** KEEP / MERGE / DELETE / EXTRACT-THEN-DELETE / REWRITE / ARCHIVE
- **Answer:** EXTRACT-THEN-DELETE
- **Answer evidence:** Human replied `4`, corresponding to choice `4 = EXTRACT-THEN-DELETE`; exact verbatim human reply preserved; exact recorded decision: `EXTRACT-THEN-DELETE`. Recommendation before answer was `EXTRACT-THEN-DELETE`; human confirmed `4`. Keep `docs/convo/README`.
- **Answer scope:** From `SESSION-TRANSCRIPT.md`, extract only verified unique facts, durable decisions, corrections, rejected alternatives, provenance, open questions not already documented; verify against repo; check secrets + private data; reject stale/speculative/contradictory claims; remove raw transcript only after verified extraction. Don’t copy raw transcripts into `docs/archive`; don’t add active TODOs/secrets; destination + extracted items not inferred. No repo mutation in discovery. `docs/convo/README` remains `KEEP`.

### Q-D010 — Checked-out working-tree changes + already-deleted documents

- **Category:** Documentation
- **Status:** resolved
- **Evidence:** `git status`: 24 tracked changes + untracked outputs on `main`; modified current docs/architecture/decisions; deleted `docs/0.1.8-EXECUTION-WORKPATH.md`, `docs/DEPENDABOT-TRIAGE.md`, `docs/R1-PHASE-AUTHORITY-DECISION-PACKET.md`, `docs/R3-ISSUE-TRACKER-RECONCILIATION.md`, `docs/ezy-routing/LOCAL-AI-MODEL-ROUTING.md`, `docs/runbooks/BENCHMARK-PILOT-PROTOCOL.md`, `docs/runbooks/R24-HANDOFF-OVERHEAD-EVIDENCE.md`.
- **Current reality:** These are preserved pre-existing user/prior-session changes, not made by this audit. Some checked-out edits introduce contradictions or claim stronger shipped status than code. Committed HEAD versions differ. Deleted files remain recoverable in Git but are absent on disk. No reset/clean/checkout performed.
- **Decision required:** Keep existing changes, merge/rewrite/archive/delete specific changes, or restore any document? This audit needs human disposition but must not infer it.
- **Allowed answers:** KEEP / MERGE / DELETE / EXTRACT-THEN-DELETE / REWRITE / ARCHIVE
- **Answer:** MERGE
- **Answer evidence:** Human replied `2`, corresponding to choice `2 = MERGE`; exact verbatim human reply preserved; exact recorded decision: `MERGE`. Recommendation before answer was `KEEP`; human chose `2`, final recorded answer `MERGE`.
- **Answer scope:** `MERGE`, but which pre-existing checked-out + committed-deleted + untracked files + destinations + what to merge + verification are not inferred. No bulk merge. Requires explicit per-file list + scope + checks + preservation safeguards; no repo mutation in discovery. No inference for Q-D011.

### Q-D011 — Release documentation consolidation

- **Category:** Documentation
- **Status:** resolved
- **Evidence:** `docs/RELEASE-CHECKLIST.md`; `docs/RELEASE-PUBLISHING.md`; `docs/CI.md`; `docs/AGENT-WORKFLOW.md`; `README.md`; `CHANGELOG.md`; `docs/decisions/DECISION-SINGLE-PACKAGE-DISTRIBUTION.md`; actual `.github/workflows/release-please.yml`.
- **Current reality:** Release mechanics duplicated. `docs/RELEASE-PUBLISHING.md` best matches actual `release-please.yml`. `docs/RELEASE-CHECKLIST.md`, `docs/CI.md`, `docs/RELEASE-CHECKLIST.md`, decision revision, and old audit refer stale `.github/workflows/publish.yml` + `release: published`; actual publish runs inside `release-please.yml` when `release_created`. `docs/RELEASE-CHECKLIST.md` also says `CHANGELOG`, `docs/CI.md`, etc. No separate `publish.yml`.
- **Decision required:** Keep all, merge checklist into publishing, merge into CI, delete redundant content, rewrite stale references, or extract then delete? `REWRITE` can repair; `MERGE` can choose one home; `DELETE` only after content review.
- **Allowed answers:** KEEP / MERGE / DELETE / EXTRACT-THEN-DELETE / REWRITE / ARCHIVE
- **Answer:** MERGE
- **Answer evidence:** Human replied `2`, corresponding to choice `2 = MERGE`; exact verbatim human reply preserved; exact recorded decision: `MERGE`. Recommendation before answer was `MERGE`; human confirmed `2`.
- **Answer scope:** Merge checklist + publishing into canonical `docs/RELEASE-PUBLISHING.md`; correct `publish.yml`→`release-please.yml`, `release: published`→`release_created`, `docs/CI`→`docs/CI.md`, `CHANGELOG`→`CHANGELOG.md`, stale package + trigger + release condition. Keep `docs/CI.md` CI-only + link; `README` link canonical. `RELEASE-CHECKLIST` removal only after verified content review. No inference for Q-D012 or separate release-correctness questions.

### Q-D012 — CI/CD documentation mismatches

- **Category:** Documentation
- **Status:** resolved
- **Evidence:** `docs/CI.md`; `docs/AGENT-WORKFLOW.md:128-161`; `docs/MVP-SPECIFICATION.md:224-232`; `scripts/check-workflow-completion.mjs`; `scripts/workflow-complete.mjs`; `.github/workflows/ci.yml`; `.ezy/workflow-completed.json`.
- **Current reality:** Actual generator/checker require non-empty `headCommit`; current docs list only `version/task/workflowName/workflow/status/completedAt/branch`. Actual checker also validates `headCommit`, matching `headCommit`, optional ancestor; remote checkout uses `fetch-depth: 1`. Docs `version` wording in `AGENT-WORKFLOW` differs from artifact. `docs/CI.md` omits `headCommit`. Local `pnpm check:ci` passes in full clone; shallow reproduction fails; remote main CI fails. Workflow trigger/protection details not all documented.
- **Decision required:** Keep as-is, rewrite docs to actual checker, merge workflow docs, simplify checker, or delete checker? See CI questions Q-C002/Q-C015.
- **Allowed answers:** KEEP / MERGE / DELETE / EXTRACT-THEN-DELETE / REWRITE / ARCHIVE
- **Answer:** DELETE
- **Answer evidence:** Human replied `Kill process`, exact verbatim human reply preserved; interpreted in immediately preceding one-question mapping as Q-D012 `3 = DELETE`. Exact recorded decision for Q-D012: `DELETE`. Full removal direction includes matching Q-C002 `DELETE`, but Q-C002 must be answered separately in numeric order; no Q-C002 answer inferred here.
- **Answer scope:** `DELETE` applies to disposition of workflow-completion documentation/check content for Q-D012; no inference for Q-D013. CI `KILL PROCESS` full removal requires Q-C002 `DELETE` + verified code + policy + artifact + docs + test + `.gitignore` + `check:ci` + ruleset removal. No repo mutation in discovery.

### Q-D013 — CLI flow + shipped-surface inconsistencies

- **Category:** Documentation
- **Status:** resolved
- **Evidence:** `apps/cli/src/index.ts:54-111,1243-1415`; `docs/MVP-SPECIFICATION.md:9-31`; `docs/HOW-IT-WORKS.md`; `docs/architecture/ARCHITECTURE.md`; `docs/STATUS.md`.
- **Current reality:** CLI HELP `Flow: ANALYZE → REQUIREMENTS → DISCOVER → FILTER → PLAN → INSTALL → NEXT`; docs `analyze → requirements → search → select → plan → handoff`. `capability`, `verify export`, `compare`, `ezy verify --session-id`, `ezy verify` metrics and other code-supported flags are omitted in places. `docs/architecture/ARCHITECTURE` currently lists clarification/orchestrator/provisioning/trust as current while also listing them approved-not-shipped; checked-out edits conflict with code and other current docs. CLI has `session-id` accepted but not shown in HELP/MVP. CLI `capability plan` uses `--manifest`, docs one section says `[--manifest <file>]`, CLI help says `[--manifest <path>]`. Flag aliases differ across documents.
- **Decision required:** Keep current docs, rewrite one canonical CLI/flow reference, merge duplicate shipped-surface lists, delete stale claims, or extract corrected material then delete duplicates?
- **Allowed answers:** KEEP / MERGE / DELETE / EXTRACT-THEN-DELETE / REWRITE / ARCHIVE
- **Answer:** REWRITE
- **Answer evidence:** Human replied `5`, corresponding to choice `5 = REWRITE`; exact verbatim human reply preserved; exact recorded decision: `REWRITE`. Recommendation before answer was `REWRITE`; human confirmed `5`.
- **Answer scope:** Rewrite one canonical CLI + actual flow + shipped/partial/approved/future + flag/alias + contractor + verification + capability reference; merge duplicates + remove stale claims only after code + tests + callers verified; preserve checked-out work. Prefer `MERGE` into existing `MVP`, don’t create competing summary. No inference for Q-D014.

### Q-D014 — `catalog/README.md` stale paths + catalog status

- **Category:** Documentation
- **Status:** resolved
- **Evidence:** `catalog/README.md`; `packages/core/src/load-curated-skills.ts`; `packages/core/src/capability-catalog.ts`; `apps/cli/src/index.ts:451-549`; `packages/core/src/plan.ts`; actual `catalog/skills/<name>/SKILL.md`.
- **Current reality:** Says `catalog/skills/curated/`, but scanner checks `catalog/` + `catalog/skills`, actual packages are `catalog/skills/code-review`, etc. Says capability metadata is “not currently wired into default CLI planning flow,” but `ezy capability plan` + `plan/next` `catalogMatches` read it; it is advisory, not controlling. Curated skill source kinds/paths inaccurate in places.
- **Decision required:** Keep, rewrite `catalog/README.md` around current reality, merge into main docs, or delete/extract? If rewriting, correct `catalog/skills/curated/` → `catalog/skills/`.
- **Allowed answers:** KEEP / MERGE / DELETE / EXTRACT-THEN-DELETE / REWRITE / ARCHIVE
- **Answer:** REWRITE
- **Answer evidence:** Human replied `5`, corresponding to choice `5 = REWRITE`; exact verbatim human reply preserved; exact recorded decision: `REWRITE`. Recommendation before answer was `REWRITE`; human confirmed `5`.
- **Answer scope:** Rewrite `catalog/README.md` around verified current reality; correct `catalog/skills/curated/`→`catalog/skills/`, layout, `catalog/skills/<name>/SKILL.md`, `catalog/capabilities.v1.json`, source kinds, advisory `catalogMatches`, `ezy capability plan`, provisioning plan-only + trust + no auto-install/execution. No catalog additions or Q-004 implementation inferred.

### Q-D015 — `docs/architecture` + `docs/MVP-SPECIFICATION.md` + `docs/HOW-IT-WORKS.md` contradictions

- **Category:** Documentation
- **Status:** resolved
- **Evidence:** `docs/architecture/ARCHITECTURE.md`; `docs/architecture/CAPABILITY-MODEL.md`; `docs/architecture/SECURITY-MODEL.md`; `docs/architecture/SHARED-EVIDENCE-LEARNING.md`; `docs/MVP-SPECIFICATION.md`; `docs/HOW-IT-WORKS.md`; `docs/ROADMAP.md`; `docs/PRODUCT-DIRECTION.md`; `docs/STATUS.md`; actual code.
- **Current reality:** Some accepted/approved language says shipped; shipped sections say not shipped; `HOW-IT-WORKS` says `.ezy/capabilities.json` provisioning records/provisions explicitly approved while only plan-only reads it; Security says unknown/rejected blocked across routing/install while code checks only trust tier; Security says `--local-only` for skills.sh while actual flag stops remote lookup; `docs/architecture/CAPABILITY-MODEL` says Specialist implemented while only contractor registry exists; `docs/architecture` lists Phase 10 approved vs MVP checked-out approved vs AGENTS later. **DOC ≠ CURRENT ARCHITECTURE.**
- **Decision required:** Keep historical wording, rewrite current authority around shipped/partial/planned, merge duplicate claims, delete obsolete claims, or extract/rewrite archived history?
- **Allowed answers:** KEEP / MERGE / DELETE / EXTRACT-THEN-DELETE / REWRITE / ARCHIVE
- **Answer:** REWRITE
- **Answer evidence:** Human replied `5`, corresponding to choice `5 = REWRITE`; exact verbatim human reply preserved; exact recorded decision: `REWRITE`. Recommendation before answer was `REWRITE`; human confirmed `5`.
- **Answer scope:** Rewrite current authority around verified SHIPPED / PARTIALLY IMPLEMENTED / APPROVED-NOT-SHIPPED / FUTURE; correct provisioning + trust + research-flag + specialist + phase + lifecycle claims; merge duplicates + remove obsolete claims only after verification; preserve checked-out work. `MVP` shipped; `ROADMAP` phase; `HOW` current; `ARCHITECTURE` current + separate approved; don’t create competing summary. No inference for Q-D016.

### Q-D016 — `docs/decisions/**`

- **Category:** Documentation
- **Status:** resolved
- **Evidence:** `docs/decisions/README.md`; 14 `DECISION-*.md`; accepted labels including `Accepted`, `Accepted for implementation`, `Accepted — approved for implementation`, `Accepted direction`, `Accepted for minimal implementation`; actual implementation evidence in `apps/` + `packages/`.
- **Current reality:** 14 accepted durable decision records + README; many accepted decisions are only partially or not implemented. Several revisions point to removed `.github/workflows/publish.yml`, old verify scope, old issue numbers, earlier phase states, “implementation not yet specified.” Some currently implemented decisions no longer need full historical story; some rejected alternatives/options are valuable. Actual `DECISION-RESUME-RETRY-HANDLING` appendix has stray `MD`; `DECISION-SECURITY-REVIEWER-INSTALL` references `#25`, which in this repository is merged release PR `chore(main): release 0.1.6`, not a matching issue; `DECISION-SINGLE-PACKAGE-DISTRIBUTION` revision is stale. Actual `DECISION-CAPABILITY-DISCOVERY-MANIFEST-PROVISIONING.md` is correctly spelled; no `DECISION-CAPABILITY-DISCOVERY-MANIFEST-PROVENANCE.md` exists.
- **Decision required:** Keep all, consolidate duplicates, update statuses, rewrite current constraints, archive implemented historical records, delete obsolete records, or extract valuable reasons then delete? Relabel `Accepted — approved for implementation` vs `implemented`?
- **Allowed answers:** KEEP / MERGE / DELETE / EXTRACT-THEN-DELETE / REWRITE / ARCHIVE
- **Answer:** REWRITE
- **Answer evidence:** Human replied `5`, corresponding to choice `5 = REWRITE`; exact verbatim human reply preserved; exact recorded decision: `REWRITE`. Recommendation before answer was `REWRITE`; human confirmed `5`.
- **Answer scope:** Keep durable records + rejected alternatives; rewrite status + current constraints + stale revisions + evidence + issue + phase + verify + release + clarification references + links + typo/stray `MD`, verified against `HEAD` + checked-out diff + code + tests. Correct accepted vs approved vs implemented vs partial vs shipped vs superseded vs historical; merge verified duplicates only; preserve checked-out work; no specific record removal + no implementation inferred.

### Q-D017 — `docs/architecture/FUTURE-ECOSYSTEM.md`

- **Category:** Documentation
- **Status:** resolved
- **Evidence:** `docs/architecture/FUTURE-ECOSYSTEM.md`; `docs/PRODUCT-DIRECTION.md`; `docs/ROADMAP.md`; `docs/architecture/ARCHITECTURE.md`; `AGENTS.md`.
- **Current reality:** Authoritative long-term compass, not current backlog; large future architecture overlaps product direction/roadmap; provider routing, agent control, Home Ezy Node, Home AI, multi-agent, cloud/local/hybrid are future; some language is aspirational or too strong. It must remain separate unless human decides consolidation; current implementation truth wins.
- **Decision required:** Keep, rewrite stale future claims, merge unique direction into product direction, delete duplicate future material, or extract then delete?
- **Allowed answers:** KEEP / MERGE / DELETE / EXTRACT-THEN-DELETE / REWRITE / ARCHIVE
- **Answer:** REWRITE
- **Answer evidence:** Human replied `5`, corresponding to choice `5 = REWRITE`; exact verbatim human reply preserved; exact recorded decision: `REWRITE`. Recommendation before answer was `KEEP`; human chose `5`, final recorded answer `REWRITE`.
- **Answer scope:** `REWRITE`, not `KEEP`, chosen. Rewrite stale + overstrong + conditional wording; link verified current truth in `MVP`, `ROADMAP`, `HOW`, `ARCHITECTURE`, accepted decisions; preserve separation + unique long-term constraints + rejected/deferred + future provider/multi-agent + ecosystem direction; don’t convert approved + `IMPLEMENT` + `FUTURE` answers into shipped; don’t revive rejected scope. `MERGE` only verified unique direction into `PRODUCT-DIRECTION` only if separately chosen; don’t remove valuable content. No implementation inferred.

### Q-D018 — `docs/BUILDER-SKILLS.md`, `docs/CI.md`, `CONTRIBUTING`, bootstrap adapters

- **Category:** Documentation
- **Status:** resolved
- **Evidence:** `docs/BUILDER-SKILLS.md`; `skills/builder-skill-router/SKILL.md`; `skills/ci-before-push/SKILL.md`; `CONTRIBUTING.md`; `CLAUDE.md`; `.cursor/rules/make-it-ezy.mdc`; `docs/decisions/DECISION-AGENT-BOOTSTRAP.md`; `tests/bootstrap-adapters.test.ts`.
- **Current reality:** Builder skills are development aids, not runtime. `CONTRIBUTING` says `pnpm check` “same gates as CI” though CI includes packaged smoke/audit/workflow and CodeQL; `CONTRIBUTING` allows `docs/superpowers` while `docs/archive/README` says removed and no standing directory; `CONTRIBUTING` says `.agents` links repo-owned skills after `pnpm skills:install`. `docs/BUILDER-SKILLS` says lockfile truth, no vendored commits. Bootstrap thin adapters verified by tests but not every host end-to-end.
- **Decision required:** Keep, rewrite accuracy, merge bootstrap guidance, delete duplicates, archive historical setup, or extract then delete?
- **Allowed answers:** KEEP / MERGE / DELETE / EXTRACT-THEN-DELETE / REWRITE / ARCHIVE
- **Answer:** REWRITE
- **Answer evidence:** Human replied `5`, corresponding to choice `5 = REWRITE`; exact verbatim human reply preserved; exact recorded decision: `REWRITE`. Recommendation before answer was `REWRITE`; human confirmed `5`.
- **Answer scope:** Rewrite accuracy + verification + paths + CI + builder-skill + bootstrap + trust + host boundaries; merge bootstrap guidance into one home + link; don’t delete/archive/extract currently needed instructions; preserve checked-out conflicts + accurate history; no runtime implied. No inference for Q-D019. `docs/superpowers` corrected target `docs/archive/specs/superpowers` + `docs/archive/work-plans/superpowers` in recommendation, not repository mutation.

### Q-D019 — `docs/audit` output location + permanent audit policy

- **Category:** Documentation
- **Status:** resolved
- **Evidence:** User instruction requests `docs/audit/MASTER-AUDIT.md` + `docs/questions/QUESTIONS.md`; `AGENTS.md` says audits are evidence; `docs/AGENT-WORKFLOW.md:214-234` says repository audits go under `docs/audits/FULL-REPOSITORY-AUDIT-{MODEL}-{YYYY-MM-DD}.md`, exactly one active audit, no generic name; `docs/archive/README.md` says canonical current audit under `docs/audits/`; `docs/audit` is pre-existing untracked.
- **Current reality:** Conflict between explicit user output location and repo convention. We created requested outputs without deleting/moving existing `docs/audits`. Requirement says prefer one canonical audit + question bank, no permanent audit sprawl.
- **Decision required:** Keep `docs/audit/MASTER-AUDIT.md`, move it to `docs/audits/`, rewrite naming policy, merge into existing canonical audit, archive, or delete redundant outputs?
- **Allowed answers:** KEEP / MERGE / DELETE / EXTRACT-THEN-DELETE / REWRITE / ARCHIVE
- **Answer:** REWRITE
- **Answer evidence:** Human replied `5`, corresponding to choice `5 = REWRITE`; exact verbatim human reply preserved; exact recorded decision: `REWRITE`. Recommendation before answer was `REWRITE`; human confirmed `5`.
- **Answer scope:** `REWRITE`, not relocate this file in discovery. Rewrite canonical location + naming + active-audit policy; explicit user output `docs/audit/MASTER-AUDIT.md` + `docs/questions/QUESTIONS.md` for this audit; choose canonical home + reconcile repo `docs/audits` + conventional `FULL-REPOSITORY-AUDIT-{MODEL}-{DATE}` + user conflict + preserve existing `docs/audit` + `docs/audits`. Links + inventories + `AGENTS` + `AGENT-WORKFLOW` + `docs/archive/README`. Prefer `MERGE` Q-D002 + Q-D003 into one canonical only if separately chosen + verified; no automatic deletion + no inference. No repo mutation in discovery.

### Q-D020 — `graphify-out/**`, generated repo artifacts, `.ezy`, `.agents`, `.claude`, `.cursor`, `.pnpm-store`, `dist`, `SESSION` hygiene

- **Category:** Documentation
- **Status:** resolved
- **Evidence:** `.gitignore`; `docs/BUILDER-SKILLS.md`; `docs/AGENT-WORKFLOW.md`; `docs/archive/README.md`; `git ls-files graphify-out`; local `graphify-out` ~6.7 MB; `.ezy` generated state; `apps/cli/dist`, `packages/core/dist`, `apps/cli/LICENSE`, `*.tsbuildinfo`; root `SESSION-TRANSCRIPT.md`; `.agents/skills` symlinks; `.claude/skills`, `.cursor/skills`.
- **Current reality:** Only `graphify-out/graph.json` + `GRAPH_REPORT.md` are tracked; graph report says built from `c55ba7d3`, stale relative to `HEAD`; generated caches/HTML/manifests are local. `.ezy/workflow-completed.json` tracked process evidence; `.ezy/brief`/`.ezy/brain` ignored; `.ezy/verification` ignored. Build outputs exist but ignored. `apps/cli/LICENSE` generated. `.pnpm-store` empty. Builder links explicit. Test runs can mutate `.ezy/brain.json`; notably `packages/core/src/lifecycle-boundary.test.ts` calls `planOutcome(... cwd: process.cwd())`, which can rewrite repo-root `.ezy/brain.json`. No repo source file was changed, but read-only audit test runs can mutate ignored local state.
- **Decision required:** Keep generated history, simplify Graphify, rewrite/update tracked generated outputs, delete local artifacts after approval, archive session transcript, or extract valuable content then delete? Fix test hermeticity separately only after approval.
- **Allowed answers:** KEEP / MERGE / DELETE / EXTRACT-THEN-DELETE / REWRITE / ARCHIVE
- **Answer:** REWRITE
- **Answer evidence:** Human replied `5`, corresponding to choice `5 = REWRITE`; exact verbatim human reply preserved; exact recorded decision: `REWRITE`. Recommendation before answer was `REWRITE`; human confirmed `5`.
- **Answer scope:** Keep required tracked outputs + policy; regenerate + verify tracked `GRAPH_REPORT.md` + `graph.json` at current `HEAD`, only if Graphify available + permitted; don’t hand-edit; don’t rewrite `.ezy/workflow-completed.json` merely to clean cache. No local `DELETE` inferred. Separate explicitly approved local cleanup + test-hermeticity fix. `SESSION-TRANSCRIPT` Q-D009; checked-out Q-D010; builder Q-D018; Graphify Q-D004. No repo mutation + no install in discovery.

---

## CI/CD questions

Allowed answers for every CI question:

- **KEEP**
- **SIMPLIFY**
- **DELETE**
- **FUTURE**

### Q-C001 — `.github/workflows/ci.yml` `check` job

- **Category:** CI
- **Status:** resolved
- **Evidence:** `.github/workflows/ci.yml`; `package.json` `check`, `check:ci`; `docs/CI.md`; `skills/ci-before-push/SKILL.md`; GitHub ruleset `only merge via PR`.
- **What it does:** On pushes to `main`, PRs, Node 20 + Node 22: install frozen lockfile; build; packaged artifact smoke; strict ESLint; `tsc`; all 351 tests; production dependency audit; workflow evidence check.
- **Current reality:** Essential local + PR gate. Build first supports type-aware ESLint. Packaged smoke tests real tarball install + CLI + capability + verify export. Both Node versions are required status checks on `main`. No evidence it can be removed. Some overlap exists with separate `workflow-completion`, audit, release-please checks; duplication does not imply no value.
- **Decision required:** Keep, simplify overlapping checks, delete, or defer changes?
- **Allowed answers:** KEEP / SIMPLIFY / DELETE / FUTURE
- **Answer:** SIMPLIFY
- **Answer evidence:** Human replied `2`, corresponding to choice `2 = SIMPLIFY`; exact verbatim human reply preserved; exact recorded decision: `SIMPLIFY`. Recommendation before answer was `KEEP`; human chose `2`, final recorded answer `SIMPLIFY`.
- **Answer scope:** `SIMPLIFY`, which checks/duplicates are removed + which checks are retained + branch protections + test + runtime + coverage verification are not inferred. No inference for Q-C002. No repo mutation.

### Q-C002 — `.github/workflows/ci.yml` `workflow-completion` job + `pnpm workflow:check` gate

- **Category:** CI
- **Status:** resolved
- **Evidence:** `.github/workflows/ci.yml`; `scripts/check-workflow-completion.mjs`; `scripts/workflow-complete.mjs`; `tests/workflow-completion.test.ts`; `docs/AGENT-WORKFLOW.md:128-161`; `.ezy/workflow-completed.json`; GitHub ruleset required checks (only Node 20/22 `check`, not this job).
- **Current reality:** Separate Node 22 job repeats validation already run inside both `check` jobs; not currently required by the inspected `main` ruleset. `check` alone would still enforce it on required PR paths. But actual gate has real teeth on PRs, independently validates a tracked self-authored artifact, and CI does not independently verify actual work, only process evidence. Contradiction: docs omit `headCommit`; checker requires it and checks match/ancestor. Current tracked artifact points at ancestor `893c741`, not current `HEAD`; local full-clone check passes, shallow clone reproduction fails. Remote `main` CI run `47638554944` failed at `pnpm workflow:check`; all substantive checks passed. `actions/checkout@v4` uses `fetch-depth: 1`. Current `.ezy/workflow-completed.json` `branch` was `staging/0.1.8-r-slices`, accepted on `main`; on a new PR it must be regenerated. Discrepancy: accepted `DECISION-AGENT-BOOTSTRAP` says artifact + check + CI “minimum machine-readable completion contract,” not unforgeable proof; repository says it proves process completion only.
- **Decision required:** Keep, simplify (e.g. remove duplicate separate job, set checkout `fetch-depth` or relax `headCommit`, fix docs/schema, change artifact freshness policy), delete, or defer? If choosing SIMPLIFY, choose retain enforcement while reducing duplication; it is not merely duplicate CI.
- **Allowed answers:** KEEP / SIMPLIFY / DELETE / FUTURE
- **Answer:** DELETE
- **Answer evidence:** Human replied `3`, corresponding to choice `3 = DELETE`; exact verbatim human reply preserved; exact recorded decision: `DELETE`. Earlier human wording `Kill process`, `Fully remove the ci workflow complete process`, + Q-D012 `Kill process` preserved as supporting direction. Recommendation before answer was `SIMPLIFY` for duplicate-only + `DELETE` for full removal; human explicitly chose `3`.
- **Answer scope:** `DELETE` means full removal, not merely removing duplicate `workflow-completion`. Verified scope: remove `workflow-completion`; `check` `pnpm workflow:check`; `check:ci` `pnpm workflow:check`; `package.json workflow:check` + `workflow:complete`; `scripts/check-workflow-completion.mjs`; `scripts/workflow-complete.mjs`; `tests/workflow-completion.test.ts` + fixtures; tracked `.ezy/workflow-completed.json`; `.gitignore` exception; `AGENTS`, `AGENT-WORKFLOW`, `CI`, `MVP`, PR + builder + CI-before-push + release + `skills` references + process requirement; verify no shared callers + tests + `check` + `check:ci` + CI; remove GitHub `workflow-completion` required check + process rules + templates if any; retain unrelated CI. No repo mutation. No inference for Q-C003. `SIMPLIFY`, if chosen instead, removes only separate job + retains checks; `KEEP`, if chosen instead, leaves shallow + ancestry + docs + artifact issues; `FUTURE`, if chosen instead, postpones.

### Q-C003 — `.github/workflows/ci.yml` `windows-install-spawn` job

- **Category:** CI
- **Status:** resolved
- **Evidence:** `.github/workflows/ci.yml`; `docs/decisions/DECISION-WINDOWS-SUPPORT.md`; `packages/core/src/install.ts` `runSpawn`; `tests/bootstrap-adapters.test.ts`; remote run `47638554944` Windows job passed; focused Windows verification in CI.
- **Current reality:** Windows-latest Node 22; install + build; `spawnSync("npx", ["--version"], { shell: process.platform === "win32" })`. Protects the exact `.cmd` spawn issue; not full Windows parity. Not a required `main` check in inspected ruleset. Accepted decision says add focused verification, full Windows support not claimed. On GitHub Actions runner Node 20 deprecation warnings are emitted for v4 actions but don't fail.
- **Decision required:** Keep focused Windows smoke, simplify, delete because not required, or defer broader Windows testing?
- **Allowed answers:** KEEP / SIMPLIFY / DELETE / FUTURE
- **Answer:** KEEP
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = KEEP`; exact verbatim human reply preserved; exact recorded decision: `KEEP`. Recommendation before answer was `KEEP`; human confirmed `1`.
- **Answer scope:** Keep focused Windows `npx` `.cmd` smoke + scoped `shell=win32`; don’t infer full Windows; don’t remove due non-required status; Q-C002 `DELETE` removes only workflow-completion; no repo mutation.

### Q-C004 — CI Node-version matrix

- **Category:** CI
- **Status:** resolved
- **Evidence:** `.github/workflows/ci.yml` `matrix.node-version: [20, 22]`; `package.json.engines node >=20`; `docs/CI.md`; `docs/archive/audits/README` historical; actual local Node v24; GitHub ruleset required checks Node 20 + Node 22; release uses Node 22; CodeQL uses own runtime.
- **Current reality:** Node 20 + 22 test shipped minimum + current-ish release. Node 24 works locally but is not CI tested. Node 20 GitHub **actions** runtime deprecation warnings are separate from testing Node 20. Required checks match matrix names. Historical audit says Node 24 local.
- **Decision required:** Keep Node 20 + 22, simplify to one/fewer versions, delete a leg, or defer adding Node 24?
- **Allowed answers:** KEEP / SIMPLIFY / DELETE / FUTURE
- **Answer:** KEEP
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = KEEP`; exact verbatim human reply preserved; exact recorded decision: `KEEP`. Recommendation before answer was `KEEP`; human confirmed `1`.
- **Answer scope:** Keep Node 20 + Node 22 + both required checks + `node>=20`; don’t add Node 24 blocking + don’t infer which leg + no simplification + no repo mutation. No inference for Q-C005.

### Q-C005 — `.github/workflows/ci.yml` trigger scope

- **Category:** CI
- **Status:** resolved
- **Evidence:** `.github/workflows/ci.yml`; `.github/workflows/codeql.yml`; recent runs including release-please `action_required`; no `paths` / `paths-ignore` filters on CI.
- **Current reality:** CI runs all changes on PRs + pushes to main, including docs-only and research changes; no irrelevant-file filter. Concurrency cancels in-progress per workflow+ref. Release-please-generated PRs can require maintainer approval for Actions (`action_required`). No schedule. No evidence docs-only can safely skip because docs correctness tests and workflow artifact are in CI.
- **Decision required:** Keep universal CI, simplify with path filters or event scope, delete redundant runs, or defer optimization?
- **Allowed answers:** KEEP / SIMPLIFY / DELETE / FUTURE
- **Answer:** KEEP
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = KEEP`; exact verbatim human reply preserved; exact recorded decision: `KEEP`. Recommendation before answer was `KEEP`; human confirmed `1`.
- **Answer scope:** Keep universal trigger + concurrency; no path filters + no event reduction + no schedule + no docs-only shortcut; no repo mutation. No inference for Q-C006.

### Q-C006 — `.github/workflows/ci.yml` packaged artifact smoke

- **Category:** CI
- **Status:** resolved
- **Evidence:** `.github/workflows/ci.yml`; `apps/cli/scripts/prepare-package.mjs`; `docs/RELEASE-CHECKLIST.md`; `docs/audits` finding 14; remote Node 20 + 22 packaged smoke passed on run `47638554944`.
- **Current reality:** Packs real `make-it-ezy` tarball; installs globally in temp prefix; runs `ezy --help`, `ezy plan x --local-only`, `ezy capability plan --json`, `ezy verify export`; runs on both Node versions. Checks self-contained `dist/core`, catalog, LICENSE, import rewrite indirectly. Release publish repeats `ezy --help`, version/tag checks but not full smoke on published registry artifact.
- **Decision required:** Keep, simplify smoke set, delete because release repeats part, or defer adding post-publish registry smoke?
- **Allowed answers:** KEEP / SIMPLIFY / DELETE / FUTURE
- **Answer:** KEEP
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = KEEP`; exact verbatim human reply preserved; exact recorded decision: `KEEP`. Recommendation before answer was `KEEP`; human confirmed `1`.
- **Answer scope:** Keep pre-publish packaged artifact smoke + actual tarball + temp install + commands + Node matrix + package contents + separate optional FUTURE post-publish registry smoke; no repo mutation. No inference for Q-C007.

### Q-C007 — Dependency audit

- **Category:** CI
- **Status:** resolved
- **Evidence:** `package.json check:ci`; `.github/workflows/ci.yml`; `docs/CI.md`; `docs/DEPENDABOT-TRIAGE.md` committed version (deleted checked-out); `.github` has no `dependabot.yml`; repository Dependabot security updates + automated security fixes enabled; dynamic `Dependabot Updates` recent run failed.
- **Current reality:** PR/CI production-only `pnpm audit --prod --audit-level=high` passes currently. Local **full** `pnpm audit --audit-level=high` reports 7 dev-tool findings (1 critical, 2 high, 4 moderate), not covered by `pnpm audit --prod`. No shipped-runtime vulnerability found. Findings involve `cross-spawn`, `minimatch`, and `@vitest/mocker`. GitHub open Dependabot alerts (separate inspection) also total 1 critical + 2 high + 4 moderate, all development scope: `cross-spawn` (3), `@vitest/mocker` (2), `minimatch` (2). No `.github/dependabot.yml`, but repository Dependabot security updates + automated security fixes are enabled; recent `Dependabot Updates` failed. Recent security update attempt for `minimatch`/`@vitest/mocker` reported no possible update / earliest fixed `minimatch@11.0.10` vs latest installable `10.2.6`. No repo-owned version-update config was found.
- **Decision required:** Keep prod-only CI audit, simplify audit scope/tooling, delete because Dependabot/CodeQL replace it, or defer full dev-audit cleanup?
- **Allowed answers:** KEEP / SIMPLIFY / DELETE / FUTURE
- **Answer:** KEEP
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = KEEP`; exact verbatim human reply preserved; exact recorded decision: `KEEP`. Recommendation before answer was `KEEP`; human confirmed `1`.
- **Answer scope:** Keep production audit + `check:ci` + Dependabot + CodeQL; don’t weaken audit + don’t auto-merge; known verified dev-only findings + failed Dependabot + no currently known fix separate `FUTURE`, not answered; no inference for Q-C008. No repo mutation.

### Q-C008 — `.github/workflows/codeql.yml`

- **Category:** CI
- **Status:** resolved
- **Evidence:** `.github/workflows/codeql.yml`; `docs/CI.md`; `.github` paths; `docs/archive/audits/README`; remote `CodeQL` runs; ruleset required checks list only CI Node checks.
- **Current reality:** JavaScript/TypeScript `security-and-quality`; push/PR on main + PRs + weekly Monday 07:17 UTC; `security-events: write`, `contents: read`, `actions: read`; `actions/checkout@v4`, `codeql-action@v3`, autobuild; ignore `.agents`, `docs/skill-scan`, `graphify-out`. Security-essential but not a required `main` status check in inspected ruleset. Weekly schedule runs independently. No duplicate CodeQL job inside CI.
- **Decision required:** Keep, simplify (triggers/query set/actions version/paths), delete if replaced, or defer?
- **Allowed answers:** KEEP / SIMPLIFY / DELETE / FUTURE
- **Answer:** KEEP
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = KEEP`; exact verbatim human reply preserved; exact recorded decision: `KEEP`. Recommendation before answer was `KEEP`; human confirmed `1`.
- **Answer scope:** Keep CodeQL + language + query + triggers + schedule + permissions + scan + exclusions; don’t infer required status + no repo mutation. No inference for Q-C009.

### Q-C009 — `.github/workflows/release-please.yml` release-please job

- **Category:** CI
- **Status:** resolved
- **Evidence:** `.github/workflows/release-please.yml`; `release-please-config.json`; `.release-please-manifest.json`; `CHANGELOG.md`; `docs/RELEASE-PUBLISHING.md`; `docs/CI.md`; GitHub release `v0.1.7`; open PR #70 `chore(main): release 0.1.8`.
- **Current reality:** Push to `main`; release-please manages root component `.`, `release-type=node`, version lockstep root + `apps/cli` + `packages/core`, `CHANGELOG`, tag `vX.Y.Z`, GitHub Release; `include-component-in-tag=false`; `bump-minor-pre-major`, `bump-patch-for-minor-pre-major`; permissions `contents/pull-requests/issues: write`. Single release PR currently open. Current version `0.1.7`; PR #70 targets `0.1.8`; release PR must not merge until all GitHub issues resolved per repo instruction, even though release-please itself would publish on release creation. Not a duplicate CI test workflow; publish only runs when release created.
- **Decision required:** Keep release automation, simplify release-please configuration, delete release automation, or defer?
- **Allowed answers:** KEEP / SIMPLIFY / DELETE / FUTURE
- **Answer:** KEEP
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = KEEP`; exact verbatim human reply preserved; exact recorded decision: `KEEP`. Recommendation before answer was `KEEP`; human confirmed `1`.
- **Answer scope:** Keep Release Please + lockstep + changelog + release + publish trigger + permissions + verification + issue gate; no repo mutation. No inference for Q-C010. `release_created`, not `release: published`.

### Q-C010 — Release publishing to npm

- **Category:** CI
- **Status:** resolved
- **Evidence:** `.github/workflows/release-please.yml` `publish`; `docs/RELEASE-PUBLISHING.md`; `docs/RELEASE-CHECKLIST.md`; `apps/cli/package.json`; `packages/core/package.json` `private`; `apps/cli/scripts/prepare-package.mjs`; `secrets.NPM_TOKEN` name; `id-token: write`; `docs/decisions/DECISION-SINGLE-PACKAGE-DISTRIBUTION.md`.
- **Current reality:** On `release_created`, checkout tag; install/build; verify `apps/cli` name `make-it-ezy` + version == tag; `pnpm pack`; smoke install; `npm publish --access public` using `NPM_TOKEN`. Only `apps/cli` published; `@make-it-ezy/core` bundled; root private. Release checklist suggests trusted publishing/OIDC or token; `id-token: write` exists but no OIDC publishing command/config shown. `NPM_TOKEN` secret exists; value not inspected. Stale docs refer to `publish.yml`.
- **Decision required:** Keep npm publishing, simplify auth/version checks, delete npm output, or defer?
- **Allowed answers:** KEEP / SIMPLIFY / DELETE / FUTURE
- **Answer:** KEEP
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = KEEP`; exact verbatim human reply preserved; exact recorded decision: `KEEP`. Recommendation before answer was `KEEP`; human confirmed `1`.
- **Answer scope:** Keep npm publishing + verified checks + `NPM_TOKEN` + `release_created` + `id-token` only if used + smoke + version + tag + package + single-package + verification; `KEEP` doesn’t verify `NPM_TOKEN` + trusted publishing + server + retry + post-publish + provenance. No repo mutation. No inference for Q-C011.

### Q-C011 — Release publishing to GitHub Packages

- **Category:** CI
- **Status:** resolved
- **Evidence:** `.github/workflows/release-please.yml`; `docs/RELEASE-PUBLISHING.md`; `docs/CI.md`; `docs/RELEASE-CHECKLIST.md`; `docs/decisions/DECISION-SINGLE-PACKAGE-DISTRIBUTION.md`; `GITHUB_TOKEN`; `packages: write`.
- **Current reality:** Same tarball is unpacked; `package.name` rewritten to `@ezmichaely/make-it-ezy`; `npm publish --registry https://npm.pkg.github.com --access public`; `NODE_AUTH_TOKEN=GITHUB_TOKEN`; `packages: write`. **Configuration gap verified:** `actions/setup-node` uses `registry-url=https://registry.npmjs.org`, and no `_authToken` / `--//npm.pkg.github.com/:_authToken`, `.npmrc`, `NPM_CONFIG_USERCONFIG`, or `registry-url=https://npm.pkg.github.com` is supplied. Repo history has `ENEEDAUTH`; a verified recovery invocation explicitly added `--//npm.pkg.github.com/:_authToken="${NODE_AUTH_TOKEN}"`. No separate release event. Whether consumers need GitHub Packages output cannot be established from repo evidence; docs call it automated required output. Both registries receive same version; npm publish failure can prevent GitHub Packages publish; if npm publish succeeded but GitHub Packages failed, naïvely rerunning the whole job can conflict re-publishing npm (docs only describe rerunning failed job).
- **Decision required:** Keep GitHub Packages output, simplify, delete because npm is sufficient, or defer?
- **Allowed answers:** KEEP / SIMPLIFY / DELETE / FUTURE
- **Answer:** KEEP
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = KEEP`; exact verbatim human reply preserved; exact recorded decision: `KEEP`. Recommendation before answer was `SIMPLIFY` conditional on output required; human chose `1`, final recorded answer `KEEP`. **Not** accepting recommended `SIMPLIFY`; no repo mutation. Human `1`, not `2`, doesn’t trigger configuration fix.
- **Answer scope:** Keep GitHub Packages output; known `ENEEDAUTH` + registry `_authToken` + `registry-url` + permission + retry + consumer gaps not deleted/inferred; no inference for Q-C012. Choice `DELETE`, if later explicitly chosen, needs verified consumer + output + policy + docs + release + version + recovery.

### Q-C012 — Release retry semantics + version checks

- **Category:** CI
- **Status:** resolved
- **Evidence:** `.github/workflows/release-please.yml`; `docs/RELEASE-PUBLISHING.md`; `docs/RELEASE-CHECKLIST.md`.
- **Current reality:** Retry failed `publish` job from same Release Please run; do not create second release; release created in same run gate; checkout tag; version/tag match. No explicit duplicate-version handling, `workflow_dispatch`, partial-registry retry selection, or already-published-same-version tolerance in checked-in `release-please.yml`; npm would reject re-publish if npm publish succeeded but GitHub Packages failed and entire job rerun; repo recommends rerunning failed job only. Historical recovery runs show `E409`, `E403` re-publish conflicts, `ENEEDAUTH`, and manual `workflow_dispatch` recovery on a separate branch; that recovery logic is not checked in. No post-publish registry version smoke beyond pre-publish packed smoke; checklist suggests `npm view` + fresh install after publish. Release Please GitHub Release/tag creation is assumed. **Confidence HIGH.**
- **Decision required:** Keep, simplify retry/version checks, delete, or defer adding robust dual-registry retry/post-publish verification?
- **Allowed answers:** KEEP / SIMPLIFY / DELETE / FUTURE
- **Answer:** KEEP
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = KEEP`; exact verbatim human reply preserved; exact recorded decision: `KEEP`. Recommendation before answer was `SIMPLIFY`; human chose `1`, final recorded answer `KEEP`. **Not** accepting recommended `SIMPLIFY`. Known verified retry + post-publish gaps not deleted + not inferred fixed. No repo mutation.
- **Answer scope:** Keep current checked-in retry + version + tag + name verification + checkout tag + `release_created` + original release + no second release + rerun failed job recommendation. Do not infer `SIMPLIFY` additions + `workflow_dispatch`, partial-registry retry, duplicate + `already-published`, `E409`, `E403`, `ENEEDAUTH`, `E404`, post-publish, provenance + verification + rollback. No inference for Q-C013.

### Q-C013 — GitHub `main` branch protection + required checks

- **Category:** CI
- **Status:** resolved
- **Evidence:** `gh api repos/ezmichaely/make-it-ezy/rulesets`; ruleset `26607100` `only merge via PR`, active, default branch; rules `deletion`, `non_fast_forward`, `pull_request`, `required_status_checks`; required `lint · typecheck · test · build · audit (node 20)`, `lint · typecheck · test · build · audit (node 22)`; `strict_required_status_checks_policy=true`; `required_approving_review_count=1`; no code owner; no required review thread resolution; `dismiss_stale_reviews_on_push=false`; merge/squash/rebase; `delete_branch_on_merge=true` repo setting; bypass repository role always; branch `main/protection` returns “Branch not protected” because ruleset, not legacy protection.
- **Current reality:** Two required checks are both `check` matrix legs; separate `workflow-completion`, Windows, CodeQL, Dependabot, release checks are not inspected required checks. Docs `docs/CI.md` says CodeQL + workflow completion must pass on PR but that is not proven by ruleset inspection; repository policy says preserve protections. Current remote `main` CI run `47638554944` failed `pnpm workflow:check`, but required CI test/build/audit legs passed.
- **Decision required:** Keep actual protection, simplify required checks, delete extra checks, or defer? If changing, distinguish workflow `KEEP/SIMPLIFY/DELETE` from GitHub ruleset decisions not fully represented by those answers.
- **Allowed answers:** KEEP / SIMPLIFY / DELETE / FUTURE
- **Answer:** KEEP
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = KEEP`; exact verbatim human reply preserved; exact recorded decision: `KEEP`. Recommendation before answer was `KEEP`; human confirmed `1`. No repo mutation + no inference for Q-C014.
- **Answer scope:** Keep `main` ruleset + protections + Node20 + Node22 + review + up-to-date + no direct `main` + no unauthorized merge + no unrelated changes + other checks + verified + team + policy; fix `pnpm workflow:check` failure without weakening; no inference converting Q-C001 `SIMPLIFY`, Q-C002 `DELETE`, Q-D012 `DELETE`, Q-D018 rewrite into GitHub changes.

### Q-C014 — Repository automation beyond the three tracked workflows

- **Category:** CI
- **Status:** resolved
- **Evidence:** `.github/workflows/` has only `ci.yml`, `codeql.yml`, `release-please.yml`; recent GitHub `Dependabot Updates` dynamic runs; `automated-security-fixes.enabled=true`; `dependabot_security_updates.status=enabled`; secret scanning + push protection enabled; `.github/dependabot.yml` absent; `.github` has PR template only; no issue templates; no `CODEOWNERS`; no `FUNDING`; no deployment workflow; no scheduled custom automation; GitHub `delete_branch_on_merge=true`.
- **Current reality:** Repository-level Dependabot security updates are enabled independently of tracked version-update config; recent `Dependabot Updates` failed; secret scanning is enabled; no custom bots, release-please is the only release bot; no deployment. `docs/DEPENDABOT-TRIAGE.md` historical findings are not current vulnerability proof. `docs/CI.md` suggests repo setting auto-delete; already enabled. GitHub `Dependabot Updates` + `GitHub Advanced Security` dynamic workflows are active; exact internals are not repo-owned. Only repository secrets/configuration not printed here require separate inspection.
- **Decision required:** Keep, simplify repository-level Dependabot/security settings, delete extras, or defer?
- **Allowed answers:** KEEP / SIMPLIFY / DELETE / FUTURE
- **Answer:** KEEP
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = KEEP`; exact verbatim human reply preserved; exact recorded decision: `KEEP`. Recommendation before answer was `KEEP`; human confirmed `1`. No repo mutation. No inference for Q-C015.

### Q-C015 — GitHub Actions versions + Node-20 action runtime warnings

- **Category:** CI
- **Status:** resolved
- **Evidence:** `.github/workflows/*.yml` uses `actions/checkout@v4`, `actions/setup-node@v4`, `pnpm/action-setup@v4`, `github/codeql-action/*@v3`, `googleapis/release-please-action@v4`; recent run annotations say Node 20 actions are forced onto Node 24; CodeQL `v3` vs `v4` not verified in repo; no SHA pinning.
- **Current reality:** Build/test Node version matrix is Node 20/22, separate from actions runner Node 24. `actions/*@v4` + `pnpm/action-setup@v4` produce Node-20-runtime deprecation warnings; jobs still pass. No repo evidence that action versions are removed. No obsolete references to `publish.yml`, removed packages, removed files inside workflows; stale references occur in docs, not CI. No generated artifacts are committed by CI. No `actions/setup-node` cache issues reported. Actions are version-tag pinned, not immutable SHA pinned.
- **Decision required:** Keep, simplify/upgrade action versions and pinning, delete, or defer?
- **Allowed answers:** KEEP / SIMPLIFY / DELETE / FUTURE
- **Answer:** SIMPLIFY
- **Answer evidence:** Human replied `2`, corresponding to choice `2 = SIMPLIFY`; exact verbatim human reply preserved; exact recorded decision: `SIMPLIFY`. Recommendation before answer was `SIMPLIFY` conditional on verified upgrades; human chose `2`. No specific action version + test + permission + pinning scope inferred.
- **Answer scope:** Simplify/upgrade verified action versions + pinning; correct currently supported + verified versions + changelog + runtime + permissions + pnpm + CodeQL + Release Please + test; don’t delete actions + don’t guess version; no repo mutation.

### Q-C016 — `pnpm check`, `pnpm check:ci`, `pnpm workflow:check`, `pnpm workflow:complete`

- **Category:** CI
- **Status:** resolved
- **Evidence:** `package.json`; `docs/AGENT-WORKFLOW.md`; `docs/CI.md`; `skills/ci-before-push/SKILL.md`; `scripts/check-workflow-completion.mjs`; `scripts/workflow-complete.mjs`; `.github/PULL_REQUEST_TEMPLATE.md`.
- **Current reality:** `check=build+lint+typecheck+test`; `check:ci=check+pnpm audit --prod +workflow:check`; CI `check` adds packaged smoke; `workflow:check` validates artifact; `pnpm workflow:complete` writes artifact but does not infer completion, run tests, run Ezy, or create PR; `check:ci` does not generate artifact. We ran `pnpm check`, `pnpm check:ci`, audit, workflow check locally. We did not run `pnpm workflow:complete`. PR template has checkboxes, but repo itself says checkboxes aren't proof.
- **Decision required:** Keep, simplify scripts/docs/gates, delete `workflow:check`, or defer?
- **Allowed answers:** KEEP / SIMPLIFY / DELETE / FUTURE
- **Answer:** DELETE
- **Answer evidence:** Human replied `3`, corresponding to choice `3 = DELETE`; exact verbatim human reply preserved; exact recorded decision: `DELETE`. Recommendation before answer was `DELETE` conditional on confirming Q-C002 `DELETE`, else `SIMPLIFY`; human explicitly chose `3`. Human answered Q-C002 `DELETE` + Q-D012 `DELETE`. No repo mutation + no inference for Q-C017.
- **Answer scope:** `DELETE`, matching Q-C002 `DELETE`, means full removal verified scope incl `check`, `check:ci`, `workflow-completion`, `workflow:check`, `workflow:complete`, scripts + tests + artifact + `.gitignore`, policy + docs + `PR`, `CI`, `AGENT-WORKFLOW`, `MVP`, `AGENTS`, `ci-before-push`, `builder`, release + generated state + references + GitHub + verification. No partial removal inferred.

### Q-C017 — Publishing provenance + trusted publishing

- **Category:** CI
- **Status:** resolved
- **Evidence:** `.github/workflows/release-please.yml` `id-token: write`; `Publish to npm` uses `NPM_TOKEN`, no `--provenance`, `publishConfig.provenance`, `.npmrc`, or OIDC configuration; published `make-it-ezy@0.1.7` has registry `dist.signatures` but no `dist.attestations`; `docs/RELEASE-PUBLISHING.md` says trusted publishing/OIDC or token are alternatives for `NPM_TOKEN`, not currently proven provenance. GitHub Packages has separate scope/auth requirements in Q-C011.
- **Current reality:** `id-token: write` alone does not enable npm provenance. No npm trusted-publishing server configuration or `NPM_TOKEN` validity can be verified from repo evidence. No provenance for GitHub Packages can be claimed. **Confidence HIGH for repo/registry evidence; UNKNOWN for server-side npm settings.**
- **Decision required:** Keep token-based publishing, simplify by removing unused `id-token`, adopt trusted publishing/provenance, delete one registry output (see Q-C011), or defer?
- **Allowed answers:** KEEP / SIMPLIFY / DELETE / FUTURE
- **Answer:** KEEP
- **Answer evidence:** Human replied `1`, corresponding to choice `1 = KEEP`; exact verbatim human reply preserved; exact recorded decision: `KEEP`. Recommendation before answer was `SIMPLIFY`, remove unused `id-token`, if verified + trusted publishing `FUTURE`; human chose `1`, final recorded answer `KEEP`. **Not** accepting recommended `SIMPLIFY`. No repo mutation.
- **Answer scope:** Keep current token-based publishing + current `id-token` + `NPM_TOKEN` + publishing output + release process; no removal `id-token`, no `SIMPLIFY`, no `FUTURE`, no `DELETE`, no trusted publishing + provenance inferred. Known `id-token` alone doesn’t enable provenance + `dist.attestations` absent + trusted server + `NPM_TOKEN` + GitHub Packages + verification UNKNOWN + verified conflicts preserved.

---

## Conflict index

The following verified conflicts are represented above; no silent resolution was chosen.

1. `docs/architecture/ARCHITECTURE.md` says clarification/orchestrator/provisioning/trust are current while also listing them approved-not-shipped; code shows partial/plan-only. See Q-001, Q-002, Q-012, Q-D015.
2. `docs/HOW-IT-WORKS.md` says `.ezy/capabilities.json` provisioning records/provisions explicitly approved; actual CLI only reads it and emits plan. See Q-012, Q-D015.
3. `docs/MVP-SPECIFICATION.md`, `docs/CI.md`, `docs/RELEASE-CHECKLIST.md`, `docs/RELEASE-PUBLISHING.md`, `docs/decisions/DECISION-SINGLE-PACKAGE-DISTRIBUTION`, old audit disagree on release trigger/workflow. Actual `release-please.yml`. See Q-D011, Q-C009…Q-C012.
4. `docs/CI.md`, `docs/AGENT-WORKFLOW.md`, `docs/MVP-SPECIFICATION.md`, generated schema vs `scripts/check-workflow-completion.mjs`: `headCommit`. See Q-C002, Q-D012.
5. CLI HELP `Flow`, repo `analyze → …`, user-visible command/flag lists vs actual dispatch. See Q-D013.
6. `catalog/README.md`. See Q-D014.
7. Release Please condition `release_created` vs docs `release: published`.See Q-D011, Q-C009.
8. `docs/architecture` says Phase 10 later/approved/future vs Roadmap approved + MVP checked-out approved + AGENTS later; pick one phase-label vocabulary. See Q-D015.
9. `docs/architecture/SECURITY-MODEL` unknown/rejected + `--local-only` wording vs `contractors.ts`, `install.ts`, `search*`. See Q-005, Q-D015.
10. `docs/architecture/SHARED-EVIDENCE-LEARNING` “approved implementation” vs lifecycle contracts only. See Q-016, Q-D015.
11. `docs/CONVO` references in prior generated audit; actual `docs/convo`. See Q-D009, Q-D003.
12. `docs/AGENT-WORKFLOW.md` audit output location vs user-requested `docs/audit/MASTER-AUDIT.md`. See Q-D002, Q-D019.
13. `CONTRIBUTING` `docs/superpowers` vs repo `docs/archive` cleanup + AGENTS no standing directory. See Q-D018.
14. `docs/decisions/DECISION-RESUME-RETRY-HANDLING` stray `MD`; `DECISION-SINGLE-PACKAGE-DISTRIBUTION` revision stale; `DECISION-SECURITY-REVIEWER-INSTALL` issue reference not verified; `DECISION-CAPABILITY-DISCOVERY-MANIFEST-PROVISIONING` correctly spelled path must not be misstated as `...PROVENANCE`. See Q-D016.
15. Checked-out working-tree doc edits are themselves uncommitted and internally contradictory; committed HEAD differs. See Q-D010.

---

## Grilling order

After the human chooses **exactly one answer per question**, proceed in numerical order **Q-001 → Q-026 → Q-D001 → Q-D020 → Q-C001 → Q-C017**, skipping questions explicitly marked `skipped` by the human. Do not combine unrelated questions. Record the exact answer in `Answer:`; mark `Status: resolved`; preserve the decision. No answer implies permission for implementation/deletion unless it explicitly chooses that allowed answer. No implementation, deletion, consolidation, CI cleanup, documentation restructuring, issue changes, or commits begin until questions are answered.

**Next question:** none — all 63 questions resolved.
