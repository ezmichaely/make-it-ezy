# Caveman Full Audit Book (2026-12-07)

Big audit. Plain words. No fancy talk.

## How to read this

- **Pass 1** = code + CI only. I did **not** read AGENTS/docs/md first. I looked at code, tests, scripts, config, workflows.
- **Pass 2** = docs/archive/decisions/issues/branches check (comes after Pass 1).
- This file is **proposal only**. No fixes done. No branch deleted.

## Score key (use this for every question)

Answer with **1-5** or **a-e**.

- `1` / `a` = bad / broken / missing
- `2` / `b` = weak / shaky
- `3` / `c` = ok / mixed
- `4` / `d` = good / mostly solid
- `5` / `e` = strong / solid

---

## Caveman Questionnaire (new)

Mark one answer per question.

### A. Product truth (code only)

1. Can a new person understand what Ezy does from code + CLI help alone? (`1-5` / `a-e`)
2. Is the main flow clear (analyze -> plan/search/select -> handoff/install/verify)? (`1-5`)
3. Do command names match what they really do? (`1-5`)
4. Are “plan only / no run / no install” promises clear in code? (`1-5`)
5. Is the product boundary clear (Ezy plans, host agent does work)? (`1-5`)

### B. Feature solidness

6. `doctor` feels solid? (`1-5`)
7. `analyze` feels solid? (`1-5`)
8. `search` feels solid? (`1-5`)
9. `inspect` feels solid? (`1-5`)
10. `recommend` feels solid? (`1-5`)
11. `brief` feels solid? (`1-5`)
12. `plan` feels solid? (`1-5`)
13. `next` (handoff) feels solid? (`1-5`)
14. `install` feels solid and safe enough? (`1-5`)
15. `verify` feels honest/useful (not fake-pass)? (`1-5`)
16. `compare` / `verify export` feel solid? (`1-5`)
17. `capability plan` feels solid (plan-only, safe)? (`1-5`)
18. `brain` feels solid? (`1-5`)
19. `update` / `version` feel solid? (`1-5`)
20. contractor routing (Superpowers / Deep Research) feels solid? (`1-5`)

### C. Code health

21. Is code easy to follow? (`1-5`)
22. Are modules split in a clean way? (`1-5`)
23. Is there dead or half-wired code? (`1-5` = no dead/half-wired, `1` = lots)
24. Are errors handled in a clear way? (`1-5`)
25. Are tests covering the real risky spots? (`1-5`)

### D. Security / safety

26. Is input validation good enough? (`1-5`)
27. Is command running/spawn safe enough? (`1-5`)
28. Is remote/network use safe and limited? (`1-5`)
29. Is secret/token handling safe? (`1-5`)
30. Is “no auto install / no auto execute untrusted stuff” rule held by code? (`1-5`)

### E. CI / release / repo hygiene

31. Are CI workflows needed and clear? (`1-5`)
32. Is CI stable (not flaky/noise)? (`1-5`)
33. Is release flow safe and clear? (`1-5`)
34. Are scripts safe/useful? (`1-5`)
35. Are there repo files that make CI confusing (like stale evidence files)? (`1-5` = clean, `1` = confusing)

### F. Docs / decisions / archive (Pass 2 answers go here)

36. Code vs doc match? (`1-5`)
37. Doc vs doc match? (`1-5`)
38. Code vs issues match? (`1-5`)
39. Doc vs issues match? (`1-5`)
40. Archive is clean/useful? (`1-5`)
41. Decision files are clean/not duplicated? (`1-5`)
42. Doc folder is easy to walk? (`1-5`)

### G. Go-forward pick

43. Which should we do first? (`a-e`)
- `a` = fix CI/workflow friction
- `b` = make verify/plan/install flow more solid
- `c` = clean docs/archive/decisions
- `d` = fix security/quality bugs
- `e` = reconcile branches/issues

44. Which risk hurts most now? (`a-e`)
- `a` = fake confidence (tests/pass says ok but not really)
- `b` = messy docs/old truth
- `c` = CI/release friction
- `d` = unsafe command/network behavior
- `e` = half-done features/cliffhangers

45. What is “good enough” for next milestone? (`a-e`)
- `a` = CLI flow rock solid
- `b` = docs truth clean
- `c` = CI/release clean
- `d` = security cleaned up
- `e` = all small but balanced

---

## Pass 1 — Code + CI only (no docs read)

### What I looked at

- Code: `apps/cli/src/*`, `packages/core/src/*`, `packages/core/package.json`, `apps/cli/package.json`, root `package.json`
- CI: `.github/workflows/ci.yml`, `.github/workflows/codeql.yml`, `.github/workflows/release-please.yml`
- Scripts: `scripts/*.mjs`
- Config: `tsconfig*.json`, `eslint.config.js`, `vitest.config.ts`, `pnpm-workspace.yaml`, `release-please-config.json`, `.release-please-manifest.json`
- Catalog/data: `catalog/capabilities.v1.json`, `catalog/skills/*/SKILL.md`
- Tests: `apps/cli/src/*.test.ts`, `packages/core/src/*.test.ts`, `tests/*.test.ts`
- Repo state signals: `.ezy/brain.json`, `.ezy/brief.json`, `.ezy/workflow-completed.json` (JSON files, not docs), git branch/head

### What this product is (from code)

Make It Ezy is a local-first CLI (`ezy`) + core library.

Main job from code:
- look at project
- understand outcome
- pick needed skills/capabilities
- make plan/handoff for host agent
- optionally help install skill (after approval)
- verify outcome evidence (local record)

Not in code as real runtime:
- no real coding agent runtime
- no cloud brain
- no auto-skill-execution engine
- no full lifecycle orchestration wired into CLI (lifecycle contracts exist but mostly not wired)

### Commands found (real)

- `ezy doctor` — checks node/pnpm/git/os/project root + remote source health. (`apps/cli/src/index.ts`, `packages/core/src/doctor.ts`)
- `ezy analyze` — reads project root, package manager, frameworks, language, notes. (`analyze.ts`, `detect-*`, `find-project-root.ts`)
- `ezy search <query> [--local-only]` — local + curated + remote (skills.sh, github) search/merge. (`search.ts`, `load-local-skills.ts`, `load-curated-skills.ts`, `skills-sh-source.ts`, `github-skill-source.ts`, `search-cache.ts`)
- `ezy inspect <skill> [--local-only]` — local skill inspect + shallow risk scan + optional remote installs lookup. (`inspect-skill.ts`)
- `ezy recommend <query> [--local-only]` — heuristic shortlist recommended/optional/not-needed. (`recommend.ts`)
- `ezy brief "<outcome>"` — prints instructions/schema for agent-written `.ezy/brief.json`. (`brief.ts`)
- `ezy plan "<outcome>" [--brief] [--local-only]` — builds plan/report. (`plan.ts`, `select.ts`, `requirements.ts`, `capabilities.ts`)
- `ezy next "<outcome>" [--brief] [--local-only]` — builds handoff/checklist/prompt. (`handoff.ts`)
- `ezy install ...` — suggest-then-go install via pinned `skills@1.9.1` (`npx --yes ...`), with source validation and approval. (`install.ts`, `cli select/confirm`)
- `ezy verify "<outcome>" ...` — evaluates evidence vs brief requirements, can run test/build scripts, writes `.ezy/verification/<runId>.json`. (`verify.ts`, CLI handleVerify)
- `ezy verify export --out <file>` — exports verification records JSON. (CLI)
- `ezy compare <a> <b> [--json]` — compares two run records. (CLI)
- `ezy capability plan --manifest ... [--catalog ...] [--json]` — plan-only capability provisioning/policy check. (`capability-*.ts`, CLI)
- `ezy update [--yes] [--dry-run]` — self-update plan/run (npm/global/local/workspace aware). (`update.ts`)
- `ezy version|--v` — prints version + mode + cli path. (`update.ts`)
- `ezy brain` / `refresh` / `enrich` — brain read/refresh/instructions. (`brain.ts`)

### Main flows (code truth)

1. **Plan flow**
- input outcome (+ optional brief)
- analyze project
- get requirements (brief or heuristic)
- search local/curated/remote
- score/select candidates
- route contractor (Superpowers / Deep Research by rules)
- make plan report + notes
- save brain digest

2. **Handoff flow**
- planOutcome -> composeHandoffFromItems
- make workflow stages (contractor -> recommended skills -> uncovered custom steps)
- make checklist + prompt

3. **Install flow**
- resolve target (direct skill, or from plan/query)
- build preview (resolve source, validate, show risk/command)
- if already installed: stop nice
- if unresolved/invalid source: fail
- ask approval (`--yes` or TTY confirm)
- run pinned npx skills add

4. **Verify flow**
- load optional brief/evidence
- optional run test/build scripts (detected package manager)
- evaluate with `evaluateVerification` (wraps lifecycle evaluateOutcome + no-criteria honesty rule)
- add git attribution/session/retry/token/time metadata
- write local run record JSON
- print record

5. **Capability plan flow**
- load manifest (+ optional/default catalog)
- build provision plan
- policy decides allow/needs-approval/blocked
- print plan (no execution)


### CI workflows (Pass 1 check)

Checked files:
- `.github/workflows/ci.yml`
- `.github/workflows/codeql.yml`
- `.github/workflows/release-please.yml`

What they do:
- **CI (`ci.yml`)**: runs on push to `main` and pull requests. Job `check` (matrix node 20,22) does checkout, pnpm setup, node setup, `pnpm install --frozen-lockfile`, `pnpm build`, packed-artifact smoke test (`npm pack` + install global + run `ezy --help`, `ezy plan x --local-only`, `ezy capability plan --json`, `ezy verify export --out ...`), `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm audit --prod --audit-level=high`, `pnpm workflow:check`. Second job `workflow-completion` (ubuntu, node 22) checks out and runs `node scripts/check-workflow-completion.mjs` again. Third job `windows-install-spawn` runs build and checks `npx --version` spawn on Windows.
- **CodeQL (`codeql.yml`)**: runs on push to `main`, pull requests, weekly cron. JS/TS scan with `security-and-quality`, ignores `.agents`, `docs/skill-scan`, `graphify-out`.
- **Release Please (`release-please.yml`)**: runs on push to `main`. Job makes/updates release PR. On release created, publishes: build, metadata check, pack, smoke, publish to npm, then publish to GitHub Packages by rewriting package name to `@ezmichaely/make-it-ezy`.

CI proposals (proposal only, no fix):
- **`workflow-completion` separate job is likely duplicate.** Same check already runs inside `check` job (`pnpm workflow:check`). Proposal: keep one source of truth. Either keep only the step in `check`, or keep a tiny dedicated job but remove duplicate step. Do not keep both unless there is a clear reason.
- **Workflow evidence gate is high-friction.** `check-workflow-completion.mjs` needs `.ezy/workflow-completed.json` to match current branch/head rules. On normal feature work this means evidence must be regenerated for the exact HEAD. Local/CI can fail for stale evidence. Proposal: decide if this gate is still worth it. If kept, make it clearer and less foot-gunny; if not, remove from `check:ci` and CI.
- **Stale evidence is real right now.** `.ezy/workflow-completed.json` says branch `staging/0.1.8-r-slices`, head `893c741...`, but repo is on `main` at `6b2d27a`. Proposal: treat as process debt; do not fake-update except in a real task.
- **Node matrix (20,22) is probably useful** because package says Node >=20. Keep, but watch cost.
- **`pnpm audit --prod --audit-level=high` can be noisy/flaky** when unrelated advisories appear. Proposal: keep for now but consider scheduled audit or allowlisted advisory process if it blocks normal work too often.
- **Windows smoke job is narrow but useful** (it caught shell/spawn risk area). Keep. Maybe rename to show what it proves.
- **CodeQL is useful** and low drama. Keep. Weekly cron is fine.
- **Release-please publish job is powerful and sensitive.** It publishes to npm and GitHub Packages. Proposal: keep only if both registries are wanted. If GitHub Packages mirror is not needed, drop that step to reduce risk/secrets surface. Also verify NPM_TOKEN / permissions ownership (ops check, not code fix).
- **Missing CI for docs-only mess guard.** There is no guard for giant generated files in docs (see docs/skill-scan cache mess). Proposal: add lightweight guard later (size/path blocklist), but only after cleanup plan.

CI verdict (caveman): mostly useful, but workflow-evidence gate feels heavy and duplicate.

---

## Pass 2 — docs/archive/decisions/issues/branches (in progress)

### GitHub issues snapshot (read-only)

Open issues (from `gh issue list --state open` on 2026-12-07):
- `#94` 0.1.8: Build the Ezy capability and skill catalog
- `#93` Design: Create an Ezy Engineering Orchestrator meta-skill
- `#88` 0.1.8: Prompt Master + Grill Me requirements and build-target clarification
- `#87` 0.1.8: Capability discovery, project manifest, and runtime provisioning
- `#85` 0.1.8: Contractor trust and safety metadata
- `#80` 0.1.8: Contractor and repository compatibility checks
- `#77` 0.1.8: Task decomposition for large slices
- `#74` 0.1.8: Reduce Ezy context and handoff token overhead
- `#73` 0.1.8: Benchmark pilot for Ezy vs baseline

Recently closed (sample): #95, #89, #86, #84, #83, #82, #81, #79, #78, #76, #75, #72, #52, #51, #50 etc.

Code vs issue quick read (proposal, not closure):
- **#76 verify slice**: closed, and code has `ezy verify` bounded slice. Matches.
- **#84 compare**: closed, code has `ezy compare`. Matches.
- **#86 export**: closed, code has `ezy verify export`. Matches.
- **#83 doctor**: closed, code has `ezy doctor --skip-remote` + source checks. Matches.
- **#78 retry handling**: closed, verify has retry linkage fields (`--retry-of`, attempt/previousRunId/retryReason/interrupted). Partial but real; matches "minimal/resume-retry metadata" more than full resume engine.
- **#75 run attribution**: closed, verify records git attribution/condition/session/run metadata. Matches.
- **#81 token/time budgeting**: closed, verify records token/time budget fields. Local metrics only. Matches.
- **#79 multi-contractor routing**: closed, code routes Superpowers + Deep Research. Matches minimal multi-contractor.
- **#87 manifest/provisioning**: still OPEN. Code has manifest schema/read-write + `ezy capability plan` + policy + provision plan (no execution). So partial slice exists; issue likely still open because full discovery/runtime provisioning not done. Proposal: split into "done slice" vs "remaining slice", don’t just close or ignore.
- **#94 capability/skill catalog**: OPEN. Code has `catalog/capabilities.v1.json` (3 entries) and 5 curated skills. Partial foundation exists; full catalog product not done.
- **#85 trust/safety metadata**: OPEN. Code has trust tiers in catalog/contractor/policy and inspect risk notes. Partial.
- **#77 task decomposition**: OPEN. Brief/stages exist (R13 minimal slice) and handoff prints stages. Partial/minimal maybe done; issue text needs reconciliation.
- **#80 compatibility checks**: OPEN. No clear dedicated compatibility checker beyond basic checks.
- **#88 prompt master/grill me**: OPEN. No dedicated prompt-master/grill-me flow in CLI; brief has schema/instructions only.
- **#93 engineering orchestrator**: OPEN. No meta-skill runtime/orchestrator command in code.
- **#74 context/handoff token overhead**: OPEN. No clear token-reduction mechanism beyond normal formatting.
- **#73 benchmark pilot**: OPEN. Runbook exists in docs, but no full benchmark pilot system in code.

Issue proposals:
- Do not mass-close open issues. Reconcile each with evidence.
- Split partial issues (#87, #94, #85, #77) into "shipped slice" and "remaining gap".
- Keep #73/#74/#80/#88/#93 open unless narrowed by evidence.

### Branch / PR snapshot (read-only)

Local/remote branches seen:
- `main` (current)
- `audit/caveman-full-audit-2026-12-07` (this audit work)
- `chore/cli-stabilization` (local, same commit as main, 0 ahead/0 behind)
- `task/cli-reconciliation-hardening` (local+remote, 1 ahead of main; PR #138 OPEN)
- `task/full-repository-audit-questions` (local+remote, 1 ahead of main; PR #135 OPEN)
- `trash` (local+remote, 2 ahead of main; PR #136 OPEN titled "Trash")
- `release-please--branches--main--components--make-it-ezy` (local+remote, 1 ahead / 135 behind main; stale release branch)

Open PRs:
- **#138** `fix: harden cli verification, ci, and docs consistency` from `task/cli-reconciliation-hardening` (OPEN) — real work candidate, touches verify/ci/docs; do not conflict.
- **#135** `docs: add full repository audit and question bank` from `task/full-repository-audit-questions` (OPEN) — audit/doc PR.
- **#136** `Trash` from `trash` (OPEN) — looks accidental/junk.

Branch proposals (proposal only, NO deletion done):
- **Delete candidate after confirm:** `chore/cli-stabilization` (local only in effect; same as main, no unique work).
- **Delete candidate after confirm:** `release-please--branches--main--components--make-it-ezy` (stale, far behind main; only if release-please automation no longer needs it). Safer to refresh/let release-please recreate.
- **Keep for now:** `task/cli-reconciliation-hardening` + PR #138 (active/open).
- **Keep/review:** `task/full-repository-audit-questions` + PR #135 (active/open audit doc work).
- **Delete/close candidate after confirm:** `trash` branch and PR #136 ("Trash") look junk/accidental. But confirm first because branch has 2 commits not on main.

### Big doc mess found

- `docs/` has **35,987 files** total.
- `docs/skill-scan` is **744M**. Most of that is `docs/skill-scan/skill-evaluator/.cache/uv/...` (Python/uv cache junk committed inside docs).
- This breaks "simple readable doc folder" badly. It also makes audits slow and noisy.
- Proposal: do NOT keep tool caches inside `docs/`. Move/delete cache from git (proposal), keep only small human docs/results if needed.


### Code vs doc (main mismatches)

- **STATUS is stale about closed issues.** `docs/STATUS.md` says issue `#89` and `#95` remain open / need reconciliation, but live GitHub shows both are **CLOSED** now. PR `#70` is still OPEN (that part matches). Proposal: update STATUS "Known coordination drift" and "Last verified" date with evidence.
- **Command surface matches docs mostly.** MVP spec lists `doctor/analyze/search/inspect/recommend/brief/update/version/verify/compare/brain/plan/next/install` and `capability plan`/`verify export` sections; code has them. Good match.
- **Verify truth mostly matches.** Docs say bounded local outcome-evidence slice, PASS/FAIL/UNCERTAIN, no autonomous repair, not workflow completion evidence. Code matches (`evaluateVerification` wraps `evaluateOutcome`, writes `.ezy/verification/*`, compare/export exist). Good.
- **Capability plan truth matches but is easy to overread.** Docs say plan-only/no auto-exec. Code matches (`buildCapabilityProvisionPlan`, policy `autoRunAllowed:false`, CLI prints plan only). But issue #87 is still open for bigger provisioning story; docs should keep “minimal slice” wording clear.
- **Contractor routing matches minimal slice.** Code routes only Superpowers + Deep Research with trust gate. Docs say first broker workflow slice / no generalized contractor catalog. Good.
- **Lifecycle docs match code boundary.** Both say lifecycle contracts exist but are not controlling CLI planner pipeline. Code confirms only `evaluateOutcome` used by verify path.
- **Dist folders committed are not explained in main docs.** Code has `apps/cli/dist` and `packages/core/dist` tracked. This is a code/repo reality that can confuse “source of truth” and release/build flow. Proposal: document why or stop committing generated dist.
- **Workflow evidence gate is under-documented in user docs.** CI/check:ci requires `.ezy/workflow-completed.json` validation (`pnpm workflow:check`), but README/MVP do not explain this repo-maintenance gate much. STATUS mentions it briefly. Proposal: document clearly in CONTRIBUTING/CI or simplify gate.

### Doc vs doc (conflicts / duplicates / confusion)

- **Authority stack is mostly clear**, but there are many “state” docs: STATUS, ROADMAP, MVP-SPECIFICATION, HOW-IT-WORKS, README, 0.1.8 workpath, R1/R3 packets, handoff. Some overlap is on purpose, but drift risk is high.
- **STATUS vs GitHub live state** conflict (issue #89/#95 closed now).
- **0.1.8-EXECUTION-WORKPATH.md** is historical tracker style and very long; AGENTS says no execution plan/current work from old plans. It can look like active queue. Proposal: move to archive or clearly mark historical snapshot.
- **R1-PHASE-AUTHORITY-DECISION-PACKET.md** and **R3-ISSUE-TRACKER-RECONCILIATION.md** are point-in-time packets. Useful history, but easy to mistake as current. Proposal: archive or mark historical.
- **Handoff exists in two places**: `docs/handoff/` (current handoff context) and `docs/archive/handoff/README.md` (archive index). This is okay but needs one-line clarity.
- **README / HOW-IT-WORKS / MVP-SPECIFICATION / PRODUCT-DIRECTION** repeat product story. Needed a bit, but should be trimmed to links + role.
- **Docs folder has giant non-doc cache** (`docs/skill-scan/skill-evaluator/.cache/uv`) which makes doc structure unusable.

### Code vs issues (quick map)

- **Closed and matching code:** #50, #51, #52, #72, #75, #76, #78, #79, #81, #82, #83, #84, #86, #89, #95.
- **Open but partially shipped:** #77 (stages exist in brief/handoff minimal), #85 (trust metadata/risk notes exist partial), #87 (manifest+plan-only provisioning exists partial), #94 (small catalog exists partial).
- **Open and not clearly shipped:** #73 benchmark pilot system, #74 token-overhead reduction work, #80 compatibility checks, #88 prompt master/grill me real flow, #93 engineering orchestrator.

### Doc vs issues

- Docs/runbooks mention benchmark pilot protocol (#73 area) but no full implemented benchmark system. Match = “planned/protocol only”.
- Decisions mention R12/R13/R14/R16-R20/R25 etc; issues still open for bigger parts (#87/#88/#94/#85/#77/#93). Docs should show “slice shipped / remainder open”.
- STATUS drifted from actual issue states (#89/#95).

### Archive docs audit (every archive file reviewed)

I reviewed every file under `docs/archive/` (31 files) by reading them directly in this session.

Archive file groups:
- `docs/archive/README.md` — archive rules/index. Useful. Keep.
- `docs/archive/ARCHITECTURE-EXPLAINED.md` — old human explainer, says historical. Useful background only; can stay archived.
- `docs/archive/EXECUTION-HISTORY.md` — completed task log. Useful historical record. Keep.
- `docs/archive/audits/README.md` — points to canonical audit. Keep.
- `docs/archive/conversations/README.md` — says raw chats removed. Keep.
- `docs/archive/handoff/README.md` — points to current handoff + warns historical. Keep.
- `docs/archive/specs/README.md` + 11 phase specs — completed design specs for phases 2-8/builder graphify etc. Historical but useful provenance. Keep archived.
- `docs/archive/work-plans/README.md` + 11 work plans + `FOLLOW-UP-WORK-PLAN-2026-11-25.md` — completed/superseded plans. Historical. Keep archived unless merged into execution history summary.

Archived features mentioned but NOT implemented in main (consolidated):
- **Autonomous execution / Soft-C runtime** (agent runs everything by itself) — not implemented.
- **Full autonomous verify/repair loop** (auto-fix then auto-rerun until pass) — not implemented.
- **Trusted-auto / deep trust scoring system** beyond shallow inspect/risk notes/policy gates — not implemented.
- **Generalized contractor marketplace/catalog/runtime** (many contractors, auto-pick/install/run) — not implemented.
- **Automatic contractor installation/execution** — not implemented.
- **Full capability provisioning/execution engine** (real install/enable/configure actions) — only plan/policy exists.
- **Web UI / control plane** — not implemented.
- **Mandatory Graphify runtime** — not implemented (only optional builder-skill support/scripts).
- **Hosted telemetry / cloud sync** — not implemented.
- **Autonomous self-improvement / learning engine** that changes behavior automatically — not implemented.
- **ECC/RAG/persistent memory engine integration** as runtime — not implemented.
- **Multi-agent runtime / swarm orchestration** — not implemented.
- **Provider/model routing runtime** — not implemented.
- **Multi-domain runtime expansion** (beyond coding focus) — not implemented.
- **Giant skills marketplace** — not implemented.
- **Full security reviewer install/automation** — not implemented (decision packet only).
- **Full benchmark system/product feature** — not implemented (protocol/runbook docs only).
- **Prompt-master / grill-me interactive CLI flow** as full product flow — not implemented (brief schema/profile fields exist).
- **Task decomposition engine/runtime** beyond brief stages handoff text — not implemented.

Archive cleanup proposal:
- Keep archive index READMEs and completed phase specs/plans as historical record.
- Do **not** move archive content back into active docs.
- Consider merging very old "follow-up" plans into a short archive index note if they add no unique value.
- Delete nothing blindly; first confirm no unique evidence missing.

### Decisions audit (all files reviewed)

Files reviewed: 15 files in `docs/decisions/`.

Per-decision proposal (caveman):

- `DECISION-AGENT-BOOTSTRAP.md` — **Keep**. Matches thin-adapter direction; still useful.
- `DECISION-CAPABILITY-CATALOG-V1-SCHEMA.md` — **Keep, mark implemented slice**. Catalog/manifest schema exists in code; decision accepted for R17 and code landed.
- `DECISION-CAPABILITY-DISCOVERY-MANIFEST-PROVISIONING.md` — **Keep, update status text carefully**. R20a/b/c+d slices exist (manifest + plan/policy). Execution/provisioning still not auto-run. Make “what shipped” vs “still proposed” crystal clear.
- `DECISION-CAPABILITY-TRUST-PROVENANCE.md` — **Keep as proposed/policy**. Some trust metadata/gates exist, but full enforcement/routing policy not fully wired. Needs status note.
- `DECISION-ENGINEERING-ORCHESTRATOR.md` — **Keep as proposed design**. No code implementation. 
- `DECISION-IMPROVEMENT-PROPOSALS-GOLDEN-VALIDATION.md` — **Keep as proposed/gated**. No autonomous improvement runtime.
- `DECISION-OPTIONAL-SKILL-SOURCES.md` — **Keep**. Matches code (skills.sh + github optional sources).
- `DECISION-PROMPT-MASTER-GRILL-ME.md` — **Keep, clarify partial implementation**. Brief profile/stages support exists; full grill-me flow does not.
- `DECISION-RESUME-RETRY-HANDLING.md` — **Keep**. Minimal retry metadata in verify matches.
- `DECISION-SECURITY-REVIEWER-INSTALL.md` — **Keep (deferred decision)**. No install done.
- `DECISION-SHARED-MEMORY-3C.md` — **Keep but mark future/directional**. No runtime shared-memory implementation in code.
- `DECISION-SINGLE-PACKAGE-DISTRIBUTION.md` — **Keep**. Matches shipped packaging.
- `DECISION-VERIFY-REQUIREMENT-EVIDENCE.md` — **Keep**. Matches verify behavior (requirement-evidence mapping, supporting-only tests/build).
- `DECISION-WINDOWS-SUPPORT.md` — **Keep**. Focused Windows smoke exists in CI.
- `README.md` (decisions index) — **Update**. It should show which are accepted+shipped slice vs proposed vs deferred. Also fix any stale wording.

Decision cleanup proposal:
- No mass delete. Most are useful.
- Add one small “Status: accepted / proposed / partial-shipped / deferred” line pattern consistently.
- Consolidate only if two decisions become exact duplicates later (none obvious now).

### Active doc cleanup / stale doc proposals

Proposal only:
- **Update `docs/STATUS.md`**: refresh issue/PR drift (89/95 closed), refresh “last verified” date, keep PR #70 note if still open.
- **Trim or archive `docs/0.1.8-EXECUTION-WORKPATH.md`**: useful history, but reads like active queue. Move to archive/history with date or split into short “0.1.8 summary”.
- **Mark `docs/R1-PHASE-AUTHORITY-DECISION-PACKET.md` historical** (or archive). It says date 2026-11-28 and is a decision packet.
- **Mark `docs/R3-ISSUE-TRACKER-RECONCILIATION.md` historical** (or archive). Snapshot only.
- **Keep `docs/HOW-IT-WORKS.md`, `docs/MVP-SPECIFICATION.md`, `docs/ROADMAP.md`, `docs/PRODUCT-DIRECTION.md`** as main docs, but trim repeated text.
- **Review `docs/DEPENDABOT-TRIAGE.md`** for freshness/date.
- **Keep `docs/research/*` as research evidence**, not product truth. Add/keep clear "evidence only" note where missing.
- **`docs/skill-scan/` needs surgery**: keep tiny human summaries if valuable, remove/move cache dump out of docs.

### Fresh doc folder structure proposal (simple)

Current problem: docs has 35k+ files because of cache junk. Real docs are few.

Proposed simple structure:

```text
docs/
  README.md                  (optional small index)
  STATUS.md                  (now)
  ROADMAP.md                 (phase/order)
  MVP-SPECIFICATION.md       (shipped behavior)
  HOW-IT-WORKS.md            (simple flow)
  PRODUCT-DIRECTION.md       (north star)
  AGENT-WORKFLOW.md          (how agent works)
  CI.md                      (ci/release basics)
  CONTRIBUTING-DOCS.md?      (optional)
  architecture/
    ARCHITECTURE.md
    FUTURE-ECOSYSTEM.md
    CAPABILITY-MODEL.md
    SECURITY-MODEL.md
    INTEGRATION-STRATEGY.md
  decisions/
    README.md
    *.md                     (accepted/proposed decisions only)
  runbooks/
    *.md                     (real runbooks only)
  audits/
    CAVEMAN-FULL-AUDIT-2026-12-07.md
    (latest canonical audit files only)
  archive/
    README.md
    execution-history.md
    specs/
    work-plans/
    audits/
    notes/                   (old packets like R1/R3/workpath snapshots)
```

Rules for clean docs:
- No tool caches in docs (ever).
- No generated uv/python caches.
- No duplicate “current truth” copies.
- Archive old point-in-time packets.
- Keep active docs under ~15-25 files total (not counting archive).

### Features / flows list (caveman, code-observed)

Big picture:
- Ezy is CLI brain helper. It looks at project, picks skills, makes handoff. Host agent does real coding.

Main features/flows:
1. **Doctor check** — checks machine/tools/project/source health.
2. **Analyze** — reads project shape (root, language, package manager, frameworks).
3. **Search** — finds skills from local, curated catalog, skills.sh, GitHub.
4. **Inspect** — looks at one skill, shows files/risk notes.
5. **Recommend** — gives short skill shortlist.
6. **Brief** — gives agent instructions/schema for `.ezy/brief.json`.
7. **Plan** — turns outcome into requirements + picked skills + notes.
8. **Next handoff** — turns plan into checklist + paste-ready prompt + workflow.
9. **Install** — shows preview, asks approval, installs skill with pinned skills CLI.
10. **Verify** — checks evidence/tests/build against outcome, saves run record, says PASS/FAIL/UNCERTAIN.
11. **Verify export** — exports run records to one JSON file.
12. **Compare** — compares two verify run records.
13. **Capability plan** — reads capability manifest/catalog, shows safe plan/policy (no auto-run).
14. **Brain** — stores/shows project memory snapshot (`.ezy/brain.json`).
15. **Update/version** — checks/updates Ezy itself, shows version.
16. **Contractor routing** — can route to Superpowers or Deep Research in handoff when rules match.
17. **Workflow evidence script** — repo process gate (`.ezy/workflow-completed.json`), separate from product verify.

### “No docs” code check — what needs to be made solid next (sequence)

Caveman order (proposal only):

1. **Make truth one place.** Fix STATUS drift and stale evidence/process docs so code truth and doc truth stop fighting.
2. **Make CI gate simple.** Decide keep/fix/remove duplicate workflow-completion gate; stop stale-evidence pain.
3. **Make verify story solid.** Keep verify honest; tighten evidence input schema/validation and make script-run behavior clearer.
4. **Make install/search trust path solid.** Better source disambiguation, better inspect depth note, safer/clearer remote failure messages.
5. **Make plan/handoff less fuzzy.** Clarify recommend vs plan scoring differences; make “why this skill” easier to trust.
6. **Make capability slice clear.** Keep manifest/provision as plan-only until explicit next decision; connect catalog/manifest story without fake runtime.
7. **Clean repo junk.** Remove/relocate committed dist confusion (if intended) and docs cache junk with a safe plan.
8. **Only then add bigger features.** Benchmark pilot, compatibility checks, deeper provisioning, etc.

### Sequential proposal tasks (after audit)

Do one task at a time. One branch per task. Proposal only.

1. **Task A — Status truth sync (docs only)**
   - Update `docs/STATUS.md` issue/PR drift (#89/#95 closed, PR #70 still open), last verified date, and current focus note.
   - Proof: STATUS matches live GitHub snapshot.

2. **Task B — CI/workflow gate decision + cleanup proposal**
   - Decide keep/simplify/remove duplicate `workflow-completion` job and stale `.ezy/workflow-completed.json` gate pain.
   - Proposal doc/issue first; no blind CI behavior change.

3. **Task C — Verify contract hardening**
   - Schema-validate evidence JSON; separate “--yes means approve” vs “run scripts” behavior; clearer script-run errors/timeouts.
   - Proof: tests for bad evidence shapes and run flag behavior.

4. **Task D — Search/install provenance hardening**
   - Disambiguate same-name skill sources; show why source chosen; keep pinned installer; improve remote/auth error text.
   - Proof: tests for ambiguous source and exact-match selection.

5. **Task E — Plan/recommend consistency pass**
   - Document or align recommend vs plan scoring rules; reduce user confusion.
   - Proof: golden/CLI tests updated.

6. **Task F — Capability slice boundary cleanup**
   - Mark shipped vs not-shipped in R20/#87/#94/#85 docs/issues; keep plan-only safe.
   - Proof: docs + issue reconciliation note.

7. **Task G — Docs folder cleanup (safe)**
   - Remove `docs/skill-scan/skill-evaluator/.cache` junk from docs (plan first), keep only useful small scan outputs.
   - Proof: docs file count drops a lot; no useful doc lost.

8. **Task H — Archive/decision tidy**
   - Mark R1/R3/workpath as historical or move to archive notes; normalize decision statuses.
   - Proof: active docs list is short and clear.

9. **Task I — Branch/PR hygiene**
   - Close PR #136 / delete `trash` after confirm; refresh or drop stale release-please branch after confirm; keep PR #138/#135 reviewed.
   - Proof: branch list understandable.

10. **Task J — Open-issue reconciliation**
    - For #73 #74 #77 #80 #85 #87 #88 #93 #94: write “shipped slice / remaining gap / next decision”.
    - Proof: each open issue has evidence note.

### Big caveman verdict

- Code core is real and useful. Many commands exist.
- Main danger now is **confusion mess**: stale status bits, noisy docs, giant doc cache, workflow gate friction, and half-shipped big issues.
- Product is not fake. But it needs cleanup and tightening before bigger dreams.


### Decisions audit detail (all 15 files read)

Evidence from decision audit pass:
- **Stale body/status drift:** `DECISION-PROMPT-MASTER-GRILL-ME.md` and `DECISION-RESUME-RETRY-HANDLING.md` say accepted/minimal implementation in header but still keep proposal/no-implementation/approval-required body text. Proposal: update bodies to match shipped slice.
- **Policy vs code drift:** `DECISION-CAPABILITY-TRUST-PROVENANCE.md` says “no enforcement code in this slice” but code has trust gate/policy/provision-plan surfaces. Proposal: mark as accepted policy with minimal enforcement slices landed.
- **R20 is the most current capability decision** (manifest + validate/read/write + policy/approval gate + provision plan only). Keep it; add concrete code paths.
- **R11 improvement proposals** stays proposed/gated. Matches code (no autonomous loop).
- **R25 security reviewer install** stays deferred. Matches code.
- **Shared memory 3C** stays accepted direction, not runtime. Matches code.
- **Optional skill sources / single-package / Windows / verify requirement evidence** mostly match.

Simple decision structure proposal:
- Keep decisions flat in `docs/decisions/`.
- Make `docs/decisions/README.md` the status board.
- Add header fields when touched: `Status`, `Implemented in`, `Supersedes/Superseded by`, `Related`.
- Use `Accepted / Accepted (partial) / Proposed / Deferred / Superseded`.
- No mass delete (audit traceability matters).

### Final proposal pack (short)

If we do only next 3 things:
1. sync STATUS + issue truth,
2. clean CI/workflow-evidence friction,
3. clean docs junk (skill-scan cache) with safe plan,

Ezy gets much less confusing fast.

