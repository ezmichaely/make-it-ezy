# R3 — Issue Tracker Reconciliation

**Status:** Evidence-based reconciliation plan. **No GitHub issue/PR state changes made.**  
**Date:** 2026-12-03  
**Task:** R3 (execution workpath `docs/0.1.8-EXECUTION-WORKPATH.md`)  
**Scope:** #72, #76, #95. Evidence only; human approval required before any issue comment/close/state change.

## Baseline

- `origin/main`: `20d348e` (PR #105 merged)
- Open issues checked: #72 OPEN, #76 OPEN, #95 OPEN
- Related merged PRs: #91, #92, #96–#102

## Reconciliation

| Issue | Title | Current | Evidence | Assessment | Proposed action (requires approval) |
|---:|---|---|---|---|---|
| #72 | 0.1.8: ezy update + ezy version | OPEN | PR #92 merged (`feat: add ezy update and version commands`, 2026-12-01). Current `ezy --help` lists `update`, `version`, `--v`. `ezy --version` reports package/mode/provenance. `docs/MVP-SPECIFICATION.md`, `docs/HOW-IT-WORKS.md`, `README.md`, `docs/CI.md` synced by PR #92. | Core acceptance criteria met: safe `ezy update`, `ezy version`/`--v`/`-v`/`--version`, help updated, tests/docs synced, no silent third-party skill install. | **Propose close** with evidence comment after human approval. |
| #76 | 0.1.8: Add ezy verify outcome evidence slice | OPEN | PR #91 merged (`feat: add bounded ezy verify outcome slice`, 2026-12-01). Follow-ups: #96 (requirement-specific evidence for PASS), #97 (verify run attribution), #99 (help/skill/security docs), #101 (Phase 9/coordination docs), #102 (version provenance). `apps/cli/src/index.ts` has `handleVerify`; `packages/core/src/verify.ts` reuses `evaluateOutcome`. Local run records written to `.ezy/verification/<runId>.json`. | Bounded slice acceptance met: evidence recorded locally; no autonomous repair/heavy evaluation platform; PASS/FAIL/UNCERTAIN surfaced. Broader Phase 9 lifecycle integration follow-ups remain tracked separately (#82, #75, #81, #86, R6-R11 workpath). #76's clarified scope comment is satisfied for the bounded vertical slice. | **Propose close** with evidence comment noting bounded slice shipped and follow-ups tracked elsewhere; after human approval. |
| #95 | Audit: Fix Fable-identified Ezy planning, verification, evidence, and build-version inconsistencies | OPEN | PRs #96–#102 merged addressing Fable slices A–E. See finding map below. | Most findings addressed; some acceptance criteria remain partially open or tracked by other issues (#75/#82/#88/#93). Umbrella should not be closed silently; needs evidence comment and explicit decision on residual scope. | **Propose comment + keep open (or split/close with residual issues linked)** pending human decision. Do not close without confirming residuals. |

## #95 finding map

| Finding | Status | Evidence | Residual / related |
|---|---|---|---|
| 1. Installed vs checkout Ezy can be different builds | **Addressed (bounded)** | PR #102 merged: `ezy --version`/`ezy version` provenance (`mode`, `cli`, `projectRoot`, `globalRoot`); docs synced. | Not every ambiguity eliminated; provenance makes identification possible. |
| 2. Brief-free planning can generate poor requirements / miss routing | **Addressed (targeted)** | PR #98 merged: CLI command noise filtered from brief-free pseudo-requirements/capability query. Regression tests added. | R5 in workpath covers regression sweep for remaining cases. #88 remains open for Prompt Master/Grill Me. |
| 3. `ezy verify` can falsely PASS without requirement-specific evidence | **Addressed (bounded)** | PR #96 merged: PASS requires requirement-specific evidence for required acceptance criteria; tests/build supporting evidence only; FAIL on unmet requirement evidence; UNCERTAIN when missing. | R6-R8 cover deeper requirement-evidence model/capture. |
| 4. Post-run evidence insufficient for reliable reconstruction | **Partially addressed** | PR #97 merged: verify run records include attribution (`cwd`, project/package root, git branch/commit/dirty, head message, `packageVersion`, package name). #75/#82 remain open for broader run attribution/evidence capture. | Keep #75/#82 open; #95 residual overlaps them. |
| 5. Current documentation can lag shipped behavior | **Addressed (targeted)** | PRs #99/#100/#101 merged: verify/update/version help+skill+security guidance aligned; STATUS coordination drift notes added. R1 Option 2 / PR #105 reconciled Phase 8/9 authority. | Ongoing process discipline needed; no automation added. |
| 6. Existing issues/PRs can leave contradictory repository state | **Partially addressed by process** | R3 creates this reconciliation plan; STATUS already notes drift. #72/#76 remain open despite merged work; #89/#90 drift tracked. | Needs human-approved tracker updates. |

## #95 acceptance criteria check (evidence-based)

- [x/partial] Every Fable finding explicitly reproduced, invalidated, or updated against current code — addressed through PRs #96-#102 and this reconciliation; R5/R6+ cover residuals.
- [x] Plan identifies related issues including #72, #74, #75, #76, #82, #87, #88, #89, #93 where relevant — tracked in workpath and prior audit docs.
- [x/partial] Installed-vs-checkout Ezy ambiguity resolved or explicitly documented with reliable identification mechanism — PR #102 added provenance; residual edge cases possible.
- [x/partial] Brief-free planning produces meaningful task intent/requirements — PR #98 fixed identified case; R5 regression sweep still open.
- [partial] Appropriate capability routing can occur without requiring a manually authored brief when the task is sufficiently clear — improved, but not fully proven across cases; R5/R12 related.
- [x] `ezy verify` cannot PASS solely from generic tests/build evidence when required acceptance criteria lack supporting evidence — PR #96.
- [x] PASS / FAIL / UNCERTAIN semantics are explicit and tested — PR #96 + verify tests.
- [partial] Run evidence is sufficient to reconstruct the execution context — PR #97 improved verify records; #75/#82 remain open for broader capture.
- [x/partial] Current docs accurately describe shipped CLI behavior — PRs #99/#100/#101/#105 addressed major drift; ongoing vigilance needed.
- [x] Tests cover the corrected behavior — PRs #96/#97/#98/#102 added/updated tests.
- [x] No unnecessary parallel architecture introduced merely because existing issues overlap.

## Draft issue comments (for human approval before posting)

### #72 draft comment

> Reconciliation (R3, 2026-12-03, main @ 20d348e): Core acceptance criteria appear met by PR #92 (merged 2026-12-01). `ezy update [--yes] [--dry-run]` and `ezy version`/`ezy --v`/`-v`/`--version` are shipped; help lists them; version reads package metadata; docs/tests synced; no silent third-party skill install. Proposed action: close this issue as completed by #92. No state change made by this note; awaiting explicit human approval.

### #76 draft comment

> Reconciliation (R3, 2026-12-03, main @ 20d348e): Bounded `ezy verify` outcome-evidence slice appears met by PR #91 (merged 2026-12-01), with follow-ups #96 (requirement-specific evidence for PASS), #97 (run attribution), #99/#101 (docs/guidance), #102 (version provenance). `ezy verify` reuses `evaluateOutcome`, records local `.ezy/verification/<runId>.json`, reports PASS/FAIL/UNCERTAIN, and does not perform autonomous repair. Broader Phase 9 follow-ups remain tracked separately (#75/#82/#81/#86 and workpath R6-R11). Proposed action: close this issue as completed for the bounded slice, with follow-ups tracked in existing issues/workpath. No state change made by this note; awaiting explicit human approval.

### #95 draft comment

> Reconciliation (R3, 2026-12-03, main @ 20d348e): Fable A–E slices addressed/merged via PRs #96–#102 (requirement-specific verify evidence, verify attribution, brief-free CLI noise filtering, help/skill/security alignment, Phase 9/coordination drift docs, version provenance). Remaining residuals are partially tracked by existing open issues: #75/#82 (broader run/evidence capture), #88 (Prompt Master/Grill Me), #93 (orchestrator design), and workpath R5/R6-R11/R12+. Proposed action: keep #95 open pending explicit decision — either (a) keep open as umbrella until residual acceptance criteria are met/explicitly descoped, or (b) close after posting a residual mapping comment and confirming remaining work is tracked in specific issues. No state change made by this note; awaiting explicit human approval.

## Risks / notes

- **Do not close #95 automatically.** It is an umbrella with partial residuals.
- **Do not close #72/#76 without human approval.** Evidence supports closure, but tracker changes are human-gated.
- #89/#90 remain separate R1/authority drift items; not part of R3 closure scope except context.
- PR #70 remains constrained: do not merge until all GitHub issues resolved.

## R3 exit criteria

- [x] Evidence gathered for #72/#76/#95
- [x] Mapped to merged PRs and current main behavior
- [x] Draft comments/actions prepared (no state changes made)
- [ ] Human approval for any issue comment/close/state change (pending)
