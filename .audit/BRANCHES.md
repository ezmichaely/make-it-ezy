# Stage 0 — Branch Map (pass 2)

Pass 2 date: 2026-12-08, after the cleanup and the #138 merge. Pass 1 is kept below as history.

**Start state (FACT, per RULES.md):** checkout branch = `task/verify-proof-hardening` — **not main**. `git status` = clean except untracked `.audit/`. One worktree. `git fetch --prune` run first. Audit target `origin/main` = `6f0a8b2` ("Merge pull request #138"); local `main` = same commit.

**Squash check:** `git cherry origin/main <branch>`. All unique commits below show `+` (not in main by patch).

## Table

| # | Branch | What it is (from commits) | Last commit | Author | Behind / Ahead main | In main? | Unique work | PR / issue | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `main` / `origin/main` | Trunk, now includes #138 | 2026-12-08 01:47 +08 | human (merge) | 0 / 0 | — | — | — | KEEP |
| 2 | `task/verify-proof-hardening` (local + remote, checked out) | Stricter `ezy verify` evidence, `--yes` no longer runs scripts, `install` needs `--source` when ambiguous, script hardening, CodeQL skip while private, fresh workflow evidence | 2026-12-08 01:51 +08 | agent (4 of 6 commits carry a Claude `Co-Authored-By`; 2 have none) | 0 / 6 | No | 6 commits, 12 files, +243/−38 | PR #139 (open, MERGEABLE, no linked issue) | **ASK ME** → MERGE after docs sync |
| 3 | `origin/release-please--…--make-it-ezy` (remote only) | Release-please 0.1.8: version bumps + CHANGELOG; regenerated after #138 merged | 2026-12-07 17:48 UTC | bot | 0 / 1 | No | 1 commit, 5 files, +65/−4 | PR #70 (open, MERGEABLE) | **WAIT** (user decision) |
| 4 | **dependabot/\*** (grouped) | **0 branches.** 1 PR ever (#22, merged 2026-11-29). 7 open alerts (unchanged) | — | bot | — | #22 merged | none | #22 | Nothing to batch-merge or close |

Gone since pass 1 (FACT, `git branch -a`): `trash`, `task/full-repository-audit-questions`, `audit/caveman-full-audit-2026-12-07`, `chore/cli-stabilization`, local `release-please` copy, `task/cli-reconciliation-hardening` (merged as #138, `6f0a8b2`). Open PRs went from 5 to 2.

## Details

### 2. `task/verify-proof-hardening` — PR #139
- FACT commits (oldest first): `61b4e66` verify evidence validation + `--yes` decoupled; `fe60231` install `--source`; `7a31815` reject silently ignored evidence; `24d09ef` clearer failures + safer scripts; `b22db6e` CodeQL skip while private; `d7d8a45` workflow evidence.
- FACT CI (`gh pr checks 139`): node 20 pass, node 22 pass, windows smoke pass, workflow completion evidence **pass**, CodeQL **skipping**. The CodeQL skip works as designed.
- FACT local: `pnpm check:ci` exit 0 on `b22db6e` + evidence (37 files, 360 tests passed; no known vulnerabilities; evidence valid).
- FACT open gap: `docs/MVP-SPECIFICATION.md:170-171` still says `--run` **or `--yes`** runs scripts; code now says `--yes` does NOT (`apps/cli/src/index.ts:938-939`). PR body says "Docs are not updated yet". User chose "not now" (2026-12-08).
- FACT: `.ezy/workflow-completed.json` lists `SYNC_DOCS` as done, but the doc gap above is open. The evidence file overstates.
- FACT: still mixes verify, install, catalog, scripts and CI in one branch (AGENTS.md "one task = one branch").
- Verdict: ASK ME. Code is green. Merge is blocked only by the docs gap.
- Command (not run): after a docs commit, `gh pr merge 139 --merge --delete-branch` (repo history uses merge commits).
- If wrong (merged now): shipped docs tell users `--yes` runs tests/builds when it no longer does. Fully revertible with `git revert -m 1 <merge>`.

### 3. `origin/release-please--…` — PR #70
- FACT: force-updated by the bot to `b0c732d` after #138 merged. CHANGELOG now lists `e4ec210` (#138).
- FACT: `gh pr checks 70` → "no checks reported". CI does not run on this bot PR.
- FACT: the 0.1.8 CHANGELOG has duplicate lines with different SHAs (e.g. "add builder-skill-router dev aid" ×2, "add ezy update and version commands" ×2, "add minimal verify metrics export" ×2). ASSUMPTION: same change landed twice via separate commits (direct + staging merge).
- FACT: #139 is not in it yet.
- Verdict: WAIT (user decision 4). Merge after #139 if #139 should ship in 0.1.8.
- Command (not run): `gh pr merge 70 --merge`.
- If wrong: an early merge publishes 0.1.8 without #139; npm versions cannot be cleanly un-published.

### 4. dependabot/*
- FACT: no `dependabot/*` branch; 1 dependabot PR total (#22, merged); `gh api …/dependabot/alerts?state=open` → 7 (unchanged from pass 1: `cross-spawn` ×3 incl. 1 critical, `minimatch` ×2, `@vitest/mocker` ×2, all `development` scope).
- FACT: `pnpm check:ci` → `pnpm audit --prod` "No known vulnerabilities found", consistent with all 7 being dev-only.
- PROPOSAL: one small task to bump/override `cross-spawn`. Not Stage 0 work.

### Repo-level facts found during pass 1 → 2
- FACT: repo is private; branch protection and rulesets return HTTP 403 on this plan. Nothing blocks direct pushes to `main` or merging with red checks.
- FACT: CodeQL fixed by skip (commit `b22db6e`, on #139 only). Until #139 merges, pushes to `main` and other PRs still run CodeQL and fail.

---

## Pass 1 record (2026-12-08, before cleanup) — HISTORICAL

Audit date: 2026-12-08. Read-only. Nothing was run except git read commands and `gh` reads.

**Baseline caveat (FACT):** `git fetch` is not allowed in this audit. All numbers compare against the **local** `origin/main` ref = `6b2d27a` (2026-12-06, "Merge pull request #132"). If someone merged to main after the last fetch, the counts are stale. Local `main` = `origin/main` = `6b2d27a`.

**Squash check method (FACT):** `git cherry origin/main <branch>` (compares patch IDs). Every unique commit below shows `+`, so **none** of them is already in main, either by ancestry or as a same-patch copy.

## Table

| # | Branch (local / remote) | What it is (from commits) | Last commit | Author | Behind / Ahead main | In main? | Unique work | PR / issue | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `main` / `origin/main` | Trunk | 2026-12-06 | human (merge) | 0 / 0 | — | — | — | KEEP |
| 2 | `chore/cli-stabilization` (local only) | Empty label: points at exactly `6b2d27a` = main | 2026-12-06 | — | 0 / 0 | **Yes** (same commit) | none | none | **DELETE** |
| 3 | `task/verify-proof-hardening` (local + remote, current checkout) | Stricter `ezy verify` proof, `--yes` no longer runs scripts, `install` needs `--source` when ambiguous, script hardening, CI change | 2026-12-07 23:45 | agent (2 of 4 commits carry `Co-Authored-By: Claude Sonnet 5.5`) | 0 / 4 | No | 4 commits, 8 files, +232/−30 | PR #139 (open, no linked issue) | **ASK ME** (fix CI first, then MERGE) |
| 4 | `task/cli-reconciliation-hardening` (local + remote) | `verify` source honesty (`no-run`), reject unknown CLI flags, CI `fetch-depth: 0`, release workflow publish hardening, docs sync | 2026-12-07 17:30 | agent (`Co-authored-by: Claude Opus 4.6`) | 0 / 1 | No | 1 commit, 17 files, +135/−53 | PR #138 (open, no linked issue) | **MERGE** (first; see order note) |
| 5 | `task/full-repository-audit-questions` (local + remote) | Adds `docs/audit/MASTER-AUDIT.md` + `docs/questions/QUESTIONS.md` | 2026-12-07 15:21 | ASSUMPTION: agent (no trailer; PR body is agent-style) | 0 / 1 | No | 1 commit, 3 files, +1649/−4 | PR #135 (open) | **ASK ME** |
| 6 | `trash` (local + remote) | Contains #5's commit **plus** `804d266 "trash/unsure"`: a 3158-line session transcript, deletes 7 docs, rewrites ROADMAP/STATUS/decisions to mark Phases 10, 11, 13 "Approved for implementation" | 2026-12-07 15:51 | ASSUMPTION: agent output committed by human | 0 / 2 | No | 2 commits, 32 files, +5641/−1213 | PR #136 "Trash" (open, empty template body) | **ASK ME** (lean: close, do not merge) |
| 7 | `audit/caveman-full-audit-2026-12-07` (local only, never pushed) | Two audit docs under `docs/audits/` | 2026-12-07 21:49 | ASSUMPTION: agent output | 0 / 2 | No | 2 commits, 2 files, +666 | none | **ASK ME** (lean: SALVAGE into `.audit/` or archive) |
| 8 | `release-please--…--make-it-ezy` **local** | Stale copy of the **0.1.7** release commit `6ed5d4a` | 2026-11-28 | bot | 136 / 1 | **Yes, in effect** (0.1.7 shipped via PR #61 → `a25b68c`, tag `v0.1.7`) | none of value | old PR #61 (merged) | **DELETE (local only)** |
| 9 | `origin/release-please--…--make-it-ezy` | Release-please **0.1.8** release PR: version bumps + CHANGELOG | 2026-12-06 | bot | 0 / 1 | No (main manifest still `0.1.7`) | 1 commit, 5 files, +63/−4 | PR #70 (open) | **ASK ME** (release decision) |
| 10 | **dependabot/\*** (all, grouped) | **0 branches** exist (local or remote). **1 PR ever**: #22, merged 2026-11-29. **7 open alerts**, all `development` scope, created 2026-11-24 … 2026-12-06 | — | bot | — | #22 merged | none | #22 (merged) | **Nothing to batch-merge or close.** Alerts need a separate dep bump. |

### Suggested merge order (PROPOSAL)

`#138` → rebase `#139` onto new main → `#70` regenerates (release-please) → decide `#135` / `#136` / caveman audit.
Reason: #138, #139 and #135 all edit `.ezy/workflow-completed.json`; #138 and #139 both edit `.github/workflows/ci.yml`, `apps/cli/src/index.ts` (`handleVerify`) and `apps/cli/src/cli.test.ts`.

---

## Details

### 2. `chore/cli-stabilization`
- FACT: `git rev-list --left-right --count origin/main...chore/cli-stabilization` → `0 0`. Tip `6b2d27a` = main tip. No upstream.
- FACT (found after Stage 0, `git worktree list`): this branch is checked out in a Codex worktree at `/Users/michael.yucor/.codex/worktrees/cli-stabilization/make-it-ezy`. `git branch -d` will refuse while that worktree exists.
- Verdict: DELETE. Nothing is lost.
- Command (not run): `git worktree remove ~/.codex/worktrees/cli-stabilization/make-it-ezy` then `git branch -d chore/cli-stabilization` (check the Codex worktree has no uncommitted work first).
- If wrong: nothing lost. The commit is main itself. Only the name goes.

### 3. `task/verify-proof-hardening` — PR #139
- FACT commits: `bde05c0` verify evidence validation + decouple `--yes` from script runs; `d0f19bd` install needs explicit `--source`; `c805c68` reject silently-ignored evidence; `0096038` clearer failures, pinned bootstrap, removes `pip --break-system-packages`, removes `pnpm workflow:check` step from the main CI job.
- FACT files: `apps/cli/src/index.ts`, `apps/cli/src/cli.test.ts`, `packages/core/src/install.ts`, `packages/core/src/install.test.ts`, `packages/core/src/capability-catalog.ts`, `.github/workflows/ci.yml`, `scripts/bootstrap-global-skills.mjs`, `scripts/ensure-graphify.mjs`.
- FACT CI (`gh pr view 139`): build/test node 20 + 22 = SUCCESS; `workflow completion evidence` = **FAILURE**; CodeQL `Analyze` = **FAILURE**.
- FACT likely cause of the evidence failure: the branch never updated `.ezy/workflow-completed.json`. On this branch it still says `"branch": "staging/0.1.8-r-slices"`, `"task": "Staging rollup R20-R26…"` (`git show task/verify-proof-hardening:.ezy/workflow-completed.json`). AGENT-WORKFLOW.md says the branch field must match.
- FACT: PR body says "Docs are not updated yet." `--yes` behavior change is user-facing → MVP-SPECIFICATION / README sync is owed per AGENTS.md §5F.
- FACT: AGENTS.md "one task = one branch" — this branch mixes verify, install, catalog, scripts, and CI changes.
- ASSUMPTION: will conflict with #138 in `handleVerify` (hunks at ~L875–1041 vs ~L887–956) and in `.ezy/workflow-completed.json`.
- Verdict: ASK ME. Not mergeable as-is (red check, docs missing). After #138 lands: rebase, regenerate evidence, sync docs, then MERGE.
- Command (not run): `git switch task/verify-proof-hardening && git rebase origin/main` then `pnpm workflow:complete --task "verify-proof-hardening"` then `pnpm check:ci`.
- If wrong (e.g. closed instead): lose 4 tested fixes incl. a security-ish change (`--yes` no longer auto-runs scripts).

### 4. `task/cli-reconciliation-hardening` — PR #138
- FACT commit `e4ec210`: 17 files. Code: `apps/cli/src/index.ts` (unknown-flag rejection for `brief/recommend/search/inspect/doctor/analyze`, `no-run` verify source), `packages/core/src/format.ts`, tests. CI: `fetch-depth: 0` + `persist-credentials: false`. Release workflow: GitHub Packages auth + skip already-published. Docs: CI.md, MVP-SPECIFICATION.md, SECURITY-MODEL.md, 2 decisions, etc.
- FACT CI: build/test 20 + 22 SUCCESS, workflow evidence SUCCESS, CodeQL `Analyze` FAILURE.
- FACT: CodeQL `Analyze` also fails on #135, #136, #139. ASSUMPTION: CodeQL failure is repo-wide / pre-existing, not caused by this PR. Needs a check in a later stage.
- Verdict: MERGE (first). Branch is 0 behind main.
- Command (not run): `gh pr merge 138 --squash --delete-branch` (only after CodeQL failure is understood).
- If wrong: a squash is revertible with `git revert`. Risk: release workflow change only proves itself on the next real release.

### 5. `task/full-repository-audit-questions` — PR #135
- FACT commit `966cd92`: adds `docs/audit/MASTER-AUDIT.md` (818 lines), `docs/questions/QUESTIONS.md` (827 lines), updates `.ezy/workflow-completed.json`.
- FACT: path is `docs/audit/` (singular). AGENT-WORKFLOW.md §6 says audits go in `docs/audits/` named `FULL-REPOSITORY-AUDIT-{MODEL}-{DATE}.md`, and only one active audit. This PR breaks that naming rule.
- FACT: the same commit `966cd92` is also inside `trash` (#136).
- FACT CI: latest run shows SUCCESS for build/evidence/CodeQL; an older run failed (two entries per check in rollup).
- Verdict: ASK ME. Value is the "63 human questions resolved" content. It is evidence, not authority.
- Options: (a) MERGE after renaming to `docs/audits/FULL-REPOSITORY-AUDIT-…` and archiving the current audit; (b) close and keep the file in `.audit/`.
- Command (not run, option b): `gh pr close 135` (branch stays; nothing deleted).
- If wrong: closing loses nothing (branch kept). Merging as-is adds a second, mis-named "active" audit.

### 6. `trash` — PR #136 "Trash"
- FACT commits: `966cd92` (same as #135) + `804d266 "trash/unsure"`.
- FACT `804d266` adds `SESSION-TRANSCRIPT.md` (3158 lines, a raw agent chat export) at repo root.
- FACT it deletes: `docs/0.1.8-EXECUTION-WORKPATH.md`, `docs/DEPENDABOT-TRIAGE.md`, `docs/R1-PHASE-AUTHORITY-DECISION-PACKET.md`, `docs/R3-ISSUE-TRACKER-RECONCILIATION.md`, `docs/ezy-routing/LOCAL-AI-MODEL-ROUTING.md`, `docs/runbooks/BENCHMARK-PILOT-PROTOCOL.md`, `docs/runbooks/R24-HANDOFF-OVERHEAD-EVIDENCE.md`.
- FACT it changes `docs/ROADMAP.md`: Phase 10 "Later" → "Approved for implementation"; Phase 11 and 13 "Future" → "Approved"; removes "autonomous self-improvement" from "Deliberately not current". Also edits STATUS, MVP-SPECIFICATION, HOW-IT-WORKS, ARCHITECTURE, 6 decisions.
- FACT: these are authority changes with no decision record and an empty PR body. AGENTS.md forbids promoting work without approval.
- FACT CI: build/test FAILURE on node 20 + 22, evidence FAILURE.
- ASSUMPTION: the transcript may contain private context. Not read in full.
- Verdict: ASK ME. Lean: close PR, keep branch for now. Only SALVAGE if you want specific files: `docs/audit/DOCUMENTATION-AUDIT.md`, `docs/audit/FEATURE-INVENTORY.md`, `docs/questions/DOCUMENTATION-QUESTIONS.md`, `docs/questions/FEATURE-QUESTIONS.md` (new files, no conflicts).
- Commands (not run): `gh pr close 136` ; salvage example: `git checkout trash -- docs/audit/FEATURE-INVENTORY.md` on a new task branch.
- If wrong: merging would silently approve 3 phases and delete 7 docs. Closing loses nothing while the branch exists; deleting the branch (`git push origin --delete trash`) loses the only copy of the transcript and the 4 new audit files.

### 7. `audit/caveman-full-audit-2026-12-07` (local only)
- FACT: no upstream, no PR. 2 commits: `docs/audits/CAVEMAN-FULL-AUDIT-2026-12-07.md` (574 lines), `docs/audits/CAVEMAN-CODE-REVIEW-PASS1-2026-12-07.md` (92 lines).
- FACT: names break the `FULL-REPOSITORY-AUDIT-{MODEL}-{DATE}.md` rule and would make 3 active audits in `docs/audits/`.
- Verdict: ASK ME. Lean: SALVAGE the two files into `.audit/` as input for later stages, then delete branch.
- Command (not run): `git show b4900cf:docs/audits/CAVEMAN-FULL-AUDIT-2026-12-07.md > .audit/caveman-full.md` (and same for the other), then `git branch -D audit/caveman-full-audit-2026-12-07`.
- If wrong: this branch exists **only on this machine**. `-D` without salvage = permanent loss of 666 lines.

### 8. Local `release-please--branches--main--components--make-it-ezy`
- FACT: local tip `6ed5d4a` "release 0.1.7", 136 behind. Main already has `a25b68c chore(main): release 0.1.7` (merged via PR #61) and tag `v0.1.7`. `git cherry` shows `+` only because release-please rewrote the commit.
- Verdict: DELETE local ref only. Remote is managed by the bot.
- Command (not run): `git branch -D release-please--branches--main--components--make-it-ezy`
- If wrong: nothing lost. Remote and bot recreate it.

### 9. `origin/release-please--…` — PR #70 "release 0.1.8"
- FACT: tip `cd4de7a` (2026-12-06), 0 behind. Bumps manifest/packages to 0.1.8, adds 59-line CHANGELOG.
- FACT: `statusCheckRollup` is empty — no CI ran on it. ASSUMPTION: bot-created PRs via `GITHUB_TOKEN` do not trigger CI.
- ASSUMPTION: release-please will rewrite this PR when #138/#139 land.
- Verdict: ASK ME. Merging = cutting release 0.1.8 (publish). Wait until the fix PRs you want in 0.1.8 are merged.
- Command (not run): `gh pr merge 70 --merge` (bot convention in history is a merge commit).
- If wrong: an early merge ships 0.1.8 without #138/#139 fixes; a published npm version cannot be un-published cleanly.

### 10. dependabot/* (grouped)
- FACT: `git branch -a` shows **no** `dependabot/*` branch.
- FACT: `gh pr list --state all` → only #22 (`dependabot/npm_and_yarn/npm_and_yarn-9d349b809c`), opened 2026-11-24, **merged** 2026-11-29.
- FACT: `.github/dependabot.yml` does not exist → no scheduled version-update PRs.
- FACT open alerts (`gh api …/dependabot/alerts?state=open`): 7, all `development` scope: `cross-spawn` ×3 (#50 critical, #52 high, #53 high; 2026-12-06), `minimatch` ×2 (medium), `@vitest/mocker` ×2 (medium; oldest 2026-11-24).
- FACT: `docs/DEPENDABOT-TRIAGE.md` exists on main and is deleted by `trash`.
- Verdict: nothing to batch-merge or close. PROPOSAL: one small task branch to bump/override `cross-spawn` (critical) — out of scope for Stage 0.
- If wrong: none; no action proposed here.

### Hint check (user hint, "last seen Dec 7")
- FACT: all hinted branches and PRs (#138, #136, #135, #70) still exist and are open.
- FACT: missing from the hint: PR **#139** (`task/verify-proof-hardening`), local `chore/cli-stabilization`, local `audit/caveman-full-audit-2026-12-07`.
- FACT: 9 open issues (#73–#94, all "0.1.8: …" planning). None is linked to any open PR.

---

## Actions taken 2026-12-08 (on user decision)

User decisions: 1 delete; 2–3 keep files in `.audit/`, drop branches; 4 wait; 5 keep working on `task/verify-proof-hardening`; 6 "CodeQL was not failing before"; keep only 1 worktree.

- FACT: kept files (byte-checked with `cmp` against the branch commits):
  - `.audit/salvage/pr135/MASTER-AUDIT.md`, `.audit/salvage/pr135/QUESTIONS.md` (from `966cd92`)
  - `.audit/salvage/caveman/CAVEMAN-FULL-AUDIT-2026-12-07.md`, `.audit/salvage/caveman/CAVEMAN-CODE-REVIEW-PASS1-2026-12-07.md` (from `b4900cf`)
  - `.audit/salvage/codex-cli-stabilization/`: uncommitted work from the Codex worktree (a `tests/workflow-completion.test.ts` patch, the superpowers plan + spec, and the `.superpowers/sdd` notes). Dated 2026-12-07 17:01–17:08; precursor of PR #138.
- FACT: PR #136 and PR #135 closed (`gh pr close`). Remote branches `trash` and `task/full-repository-audit-questions` deleted. Local branches `trash` (was `804d266`), `task/full-repository-audit-questions` (was `966cd92`), `audit/caveman-full-audit-2026-12-07` (was `b4900cf`) deleted.
- FACT: `trash` content not kept (user chose delete). It still exists as commit `804d266` in the local reflog/objects until git garbage-collects it, and GitHub keeps PR #136's diff.
- FACT: worktrees removed: `../make-it-ezy-audit` (clean) and `~/.codex/worktrees/cli-stabilization/make-it-ezy` (forced after its files were copied). `git worktree list` now shows one worktree.
- Not done (not asked): branch `chore/cli-stabilization` and local `release-please--…` branch still exist. Both are safe to delete.
- PR #70: waiting (user decision 4).

### CodeQL failure (item 6)

- FACT: `gh run list --workflow codeql.yml`: last success 2026-12-07 07:22 UTC (PR #135, also `main` push 2026-12-06 10:27). Every run from 2026-12-07 08:29 UTC on fails, starting with `trash`, which changed docs only.
- FACT: failed log (run 47858000372) ends with `##[error] … Code scanning is not enabled for this repository.`
- FACT: `gh api repos/{owner}/{repo}` → `"visibility":"private"`. `gh api …/code-scanning/default-setup` → HTTP 403 "Code scanning is not enabled".
- ASSUMPTION: the repo was switched from public to private between 07:22 and 08:29 UTC on 2026-12-07. On private repos, code scanning needs GitHub Advanced Security. The audit log was not checked.
- Not a code problem. ASSUMPTION: PRs #138 and #139 are not at fault for this check.
- PROPOSAL (your call): make the repo public again, turn on Advanced Security, or skip/remove the CodeQL job while private.
- FACT (side note): the log also warns CodeQL Action v3 is deprecated in December 2026; `codeql.yml` should move to v4.
