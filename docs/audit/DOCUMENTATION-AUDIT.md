# Make It Ezy — Documentation Archaeology Audit

**Audit:** Full Repository + Documentation Archaeology Audit
**Date:** 2026-12-07
**Scope:** All live docs + all archive/docs subdirectories + root-level docs + `.cursor`/`.github`/skills/docs-index files.

---

## 1. Document inventory (counts)

| Bucket | Approx. count | Notes |
|---|---:|---|
| Live current docs (root `docs/`) | ~14 top-level md | AGENT-WORKFLOW, BUILDER-SKILLS, CI, HOW-IT-WORKS, INTEGRATIONS, MVP-SPEC, PRODUCT-DIRECTION, RELEASE-*, ROADMAP, STATUS; plus `architecture/` (6), `decisions/` (14), `handoff/` (2), `research/` (5), `runbooks/` (1), `skill-scan/` (3 md + dirs), `convo/` (1), `audits/` (1), `archive/**` (~40) |
| Live root-level md | 5 | AGENTS.md, README.md, CONTRIBUTING.md, CLAUDE.md, CHANGELOG.md, LICENSE(not md) |
| Archive md | ~40 | ARCHITECTURE-EXPLAINED, EXECUTION-HISTORY, README, audits/README, conversations/README, handoff/README, specs/**, work-plans/** |
| Architecture md | 6 | ARCHITECTURE, CAPABILITY-MODEL, FUTURE-ECOSYSTEM, INTEGRATION-STRATEGY, README, SECURITY-MODEL, SHARED-EVIDENCE-LEARNING (7 actually) |
| Decisions md | 14 | 13 DECISION-*.md + README.md |
| Research md | 5 | PROJECT-COMPARISON, REANALYSIS-2026-11-05, REFERENCE-DIRECTORY, RESEARCH-INVENTORY, SKILL-SCAN-CORPUS-PLAN (+ `skills-to-verify.json` data) |
| Skill-scan md | 3 | ANALYSIS.md, README.md, REANALYSIS-2026-11-24.md (+ dirs/sheets) |
| Handoff md | 2 | MAKE-IT-EZY-HANDOFF.md (2826), README.md |
| Runbooks md | 1 | SKILL-CAPABILITY-SAFETY-REVIEW-PASS.md (live) |
| Convo md | 1 | README.md (live) + convo/README.md (archive) |
| Audits md | 2 | `docs/audits/FULL-REPOSITORY-AUDIT-DEEPSEEK-V4-1-FLASH-FREE-2026-11-27.md` (live canonical), `docs/archive/audits/README.md` (index) |
| Root-level R-docs (deleted in worktree) | 7 | 0.1.8-EXECUTION-WORKPATH, DEPENDABOT-TRIAGE, R1-PHASE-AUTHORITY, R3-ISSUE-TRACKER-RECONCILIATION, ezy-routing/LOCAL-AI-MODEL-ROUTING, runbooks/BENCHMARK-PILOT-PROTOCOL, runbooks/R24-HANDOFF-OVERHEAD-EVIDENCE |

---

## 2. Duplicates / near-duplicates

1. **Product-intent duplication:** `docs/handoff/MAKE-IT-EZY-HANDOFF.md` (2826 lines) vs `docs/PRODUCT-DIRECTION.md` vs `docs/research/*` vs `docs/convo/README.md`. Handoff banner explicitly disclaims authority; product-direction is the destination authority. Overlap high; handoff is largest doc.
2. **Release documentation overlap:** `docs/RELEASE-CHECKLIST.md` vs `docs/RELEASE-PUBLISHING.md` vs `docs/CI.md` (Releases section) vs `README.md` (Distribution) vs `CHANGELOG.md` vs `docs/ROADMAP.md` (Phase 8 release coordination). Cross-cutting duplication; some content (publish flow) in RELEASE-PUBLISHING; checklist in RELEASE-CHECKLIST; changelog generated.
3. **Architecture duplication:** `docs/architecture/ARCHITECTURE.md` vs `docs/archive/ARCHITECTURE-EXPLAINED.md` (human explainer) vs `docs/handoff/MAKE-IT-EZY-HANDOFF.md` §20-21 architecture. Explained-vs-current split is reasonable; cross-content duplication moderate.
4. **Trust/eval content duplication:** trust tiers T0–T4, two evaluators, critical-FAIL, minimum-useful-set appear in handoff, decisions, runbook, capability model — consolidated principles, acceptable; risk is drift.
5. **Phase-status duplication:** `docs/STATUS.md`, `docs/ROADMAP.md`, `docs/MVP-SPECIFICATION.md`, `docs/HOW-IT-WORKS.md`, `docs/audits/FULL-...`, `docs/handoff/MAKE-IT-EZY-HANDOFF.md`, `docs/ARCHITECTURE.md` all state phase posture — each owns a different slice (current state / order / shipped behavior / flow / diagnostic / intent), which is by design, but manual drift is possible.

## 3. Contradictions

1. **Planning-path wording:** CLI HELP `ANALYZE → REQUIREMENTS → DISCOVER → FILTER → PLAN → INSTALL → NEXT` (`apps/cli/src/index.ts:109`) vs docs `analyze → requirements → search → select → plan → handoff` (`docs/MVP-SPECIFICATION.md:13`, `docs/HOW-IT-WORKS.md:85`). **Doc ≠ code wording drift.**
2. **Phase posture:** live docs (STATUS/ROADMAP/MVP) say Phase 8 complete / Phase 9 current; canonical audit (`docs/audits/...:20`) snapshot says Phase 8 current (historical 2026-11-27); handoff §71/§72 historical.
3. **`workflow:check` ownership:** prior-session finding — real owners still enforce `workflow:complete`/`check` despite doc cleanup intent (`docs/AGENT-WORKFLOW.md`, `docs/CI.md`, PR template, skill, script, tests).
4. **R20C/D provisioning status:** decision approved; code plan-only; `ARCHITECTURE.md:88`, `MVP-SPECIFICATION.md:143`, decision doc statuses vary (some "accepted — approved for implementation"); mixed wording.
5. **Security reviewer:** decision approved; no skill installed; candidate identification pending — status spread across decision, capability model, runbook, issues.
6. **Version drift:** canonical audit snapshot (213 tests, 23 test files, 0.1.6-era) vs current main (37 test files, 0.1.7, 0.1.8 staging PR #70 open).
7. **Catalog path:** `catalog/README.md:5-8` references `catalog/skills/curated/`; actual `catalog/skills/<name>/SKILL.md`.
8. **Help flow vs docs** (same as #1).
9. **Phase 8 launch design superseded** vs current single-package shipped state.
10. **Phase 6 project-brain design superseded** vs Phase 7 hybrid design.

## 4. Stale documents

1. `docs/audits/FULL-REPOSITORY-AUDIT-DEEPSEEK-V4-1-FLASH-FREE-2026-11-27.md` — canonical but snapshot-stale (phase, counts, versions).
2. `docs/STATUS.md:19,98-96` — current audit pointer + last verified date.
3. Archive design docs with Phase 8/9 labels (historical, expected).
4. `docs/MVP-SPECIFICATION.md` bounded-verify wording vs later additions (`ezy verify export`, `compare`) — partially covered.
5. `docs/HOW-IT-WORKS.md` — mostly current; has R20c+d phrasing in table.

## 5. Abandoned / orphaned documentation

1. Live-deleted docs (working tree): `docs/0.1.8-EXECUTION-WORKPATH.md`, `docs/DEPENDABOT-TRIAGE.md`, `docs/R1-*`, `docs/R3-*`, `docs/ezy-routing/LOCAL-AI-MODEL-ROUTING.md`, `docs/runbooks/BENCHMARK-PILOT-PROTOCOL.md`, `docs/runbooks/R24-HANDOFF-OVERHEAD-EVIDENCE.md`.
2. Archive-only feature ideas not implemented: local-AI routing, benchmark protocol, network opt-in proposal, docs:check, plan receipt, trust artifact, ezy coverage, etc.
3. `docs/skill-scan/` generated evaluator artifacts (~744 MB untracked) — local bloat, policy Task 019.

## 6. Coverage gaps (CODE > DOC)

1. CLI help flow wording drift (#3).
2. `catalog/README.md` curated path bug.
3. `ezy verify` flag set vs MVP doc list (`--session-id`, `--interrupted`, `--retry-*`, metrics flags) — code richer than doc in places; not a doc gap per se, but doc drift.
4. Provision execution not implemented vs docs saying approved/shipped plan-only.
5. Lifecycle boundary vs pipeline (well documented, still top confusion source).
6. `loadCuratedSkills` not exported from package index (internal-only; docs reference it).

## 7. Documentation quality issues (process)

1. Multiple docs restate phase posture (drift risk).
2. Archive contains near-duplicate content across handoff/spec/plan/audit layers.
3. Deleted docs remain referenced in some cross-refs? (to be verified by group-1 subagent).
4. Decision status labels mix "Accepted" and "Accepted — approved for implementation" — semantic drift.
5. Audit snapshot staleness.

---

## 8. Summary of documentation findings for MASTER-AUDIT

- **Total docs assessed:** ~70+ markdown files across live + archive + research + skill-scan + handoff + runbooks + convo + audits + architecture + decisions.
- **Duplicates found:** 4–5 thematic overlaps (product intent, release docs, architecture/human explainer, trust/eval, phase posture).
- **Contradictions found:** 8+ (planning-path wording, phase posture, workflow:check ownership, R20C/D status, security reviewer status, version drift, catalog path bug, help-flow drift).
- **Stale docs:** canonical audit + version-drifted docs.
- **Abandoned docs:** 7 live-deleted + several archive-only feature ideas.
- **Coverage gaps (code > doc):** curated catalog path, provision-execution doc nuance, lifecycle confusion.

---

## 9. Recommendation summary (per-document actions synthesized)

See `docs/audit/DOCUMENTATION-CONSOLIDATION-PLAN.md` for the full keep/merge/delete plan. Immediate low-risk actions:

1. **UPDATE** `catalog/README.md` curated path (`catalog/skills/curated/` → `catalog/skills/<name>/`).
2. **UPDATE** `apps/cli/src/index.ts` HELP flow wording OR docs — pick one canonical wording (decision pending: Q-???).
3. **UPDATE** `docs/architecture/ARCHITECTURE.md` approved-for-implementation list (R12/R15/R18/R20/R11 now implemented-as-code/contracts).
4. **UPDATE** canonical audit snapshot refresh (phase/counts/version).
5. **KEEP** archive content; cleanup staged in worktree.

---

## 10. Verification performed

- Read all assigned Group-2 docs in full via `read` tool.
- Cross-checked against current docs (`STATUS`, `ROADMAP`, `MVP-SPEC`, `HOW-IT-WORKS`) read in-session.
- No code/tests run in this group.

## 11. Unknowns

- Whether any live-deleted doc paths are still referenced by live docs (subagent group-1 pending).
- Whether `docs/superpowers/` still referenced anywhere (cleanup record says moved).

---

## 12. Open documentation questions arising from this group

See `docs/questions/DOCUMENTATION-QUESTIONS.md` (Q-101 … Q-108 drafted).
