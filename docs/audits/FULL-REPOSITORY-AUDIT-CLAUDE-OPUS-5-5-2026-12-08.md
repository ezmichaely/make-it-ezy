# Full repository audit: Claude Opus 5.5, 2026-12-08

**Status:** the one active audit (AGENT-WORKFLOW §6). Diagnostic evidence, **not a work order**: the plan below runs only through linked issues and owner approval.
**Audited:** code at `origin/main` = `6f0a8b2`, plus PR #139 (`task/verify-proof-hardening`), docs, issues, PRs and CI.
**Auditor:** Claude Opus 5.5 with read-only Sonnet sub-agents. Stages: 0 branch map, 1 code, 2 docs and reconciliation, 3 plan and owner questions.
**Tags:** FACT (checked; cites file:line or a command), ASSUMPTION, PROPOSAL. Line numbers point at `origin/main` unless a line says "on #139".
**Superseded audit:** `docs/archive/audits/FULL-REPOSITORY-AUDIT-DEEPSEEK-V4-1-FLASH-FREE-2026-11-27.md`.

**Contents:**
1. Owner decisions (Stage 3 answers)
2. Plan
3. Stage 1: code
4. Stage 2: docs, issues, reconciliation
5. Stage 0: branch actions taken
6. Features in plain words

---

## 1. Owner decisions (Stage 3 answers)

| Q | Answer | Q | Answer |
|---|---|---|---|
| 1 | C: re-approve each old answer before use | 14 | A: `--json` only when the Web UI starts |
| 2 | A: delete the whole workflow-completion process | 15 | Run the benchmark before 0.1.9 |
| 3 | A: docs sync inside #139 | 16 | A: close #77 #85 #87 #94; keep #73 (+#74), #80, #88, #93 |
| 4 | A: record the mixed-scope exception in the #139 PR body | 17 | A: #70 merges after #139 + the next security PR |
| 5 | B: one final report in `docs/audits/`; archive DeepSeek | 18 | A: network stays on; print what is sent |
| 6 | A: scrub local paths before merge | 19 | A: keep writing `brain.json`, but say so |
| 7 | Checked: no secrets in the #136 transcript → accept | 20 | A: doc cap 30 |
| 8 | B: keep Node 20 until forced | 21 | A: copy 1 trust page into SECURITY-MODEL; archive the handoff |
| 9 | A: integrate lifecycle (accepted decision first) | 22 | A: also require the Windows check |
| 10 | A: approve the orchestrator minimal slice | 23 | B: keep graphify tracked and refresh it |
| 11 | A: provider routing is FUTURE only | 24 | Extract into FUTURE-ECOSYSTEM, then archive |
| 12 | B: build `--clarify` next | 25 | No branch rule |
| 13 | B: `reviewState` gate in the next security PR | | |

§2 (Plan) was updated to match these answers.

**Conflicts these answers create, all handled in §2 (Plan):**
- Q2 removes rules that `AGENTS.md` §8 and `AGENT-WORKFLOW.md` require. PLAN step 2 deletes them together with the script, job and artifact.
- Q9 and Q10 contradict `AGENTS.md:153` and `lifecycle-boundary.test.ts`. PLAN step 7 writes the accepted decision before any code.
- Q5 turns this `.audit/` work into one report in `docs/audits/`; the `.audit/` folder is removed from #139.

The questions themselves are in the PR #139 history (`.audit/QUESTIONS.md`, removed before merge).

---

## 2. Plan

Date: 2026-12-08. Every item is a PROPOSAL unless it is tagged FACT. Evidence lives in Stage 1 (§3) and Stage 2 (§4). Answers are recorded in §1 (Q1–Q25).
Order: dependency first, then importance. Runtime security fixes go before feature work. No step may leave a half-built feature: each one ends with code, tests and docs together.
Sizes: S is under half a day, M is 1–2 days, L is more than 2 days.

---

### Step 1: Branch cleanup (S)

- **Goal:** only `main`, the #139 branch and the release-please branch (#70) exist.
- **Why now:** every later step starts from latest `main`, and stale branches make agents guess.
- **Unblocks:** everything else.
- **State:** FACT: almost done. `git branch -a` shows only `main`, `task/verify-proof-hardening` and the release-please branch, and there is one worktree.
- **Left to do:**
  - Turn on GitHub's "Automatically delete head branches" setting.
  - Delete the local #139 branch after it merges.
  - Q25 means there is no time-based branch rule.
- **Done when:** `git branch -a` lists only `main` plus branches that have an open PR, and auto-delete is on.

### Step 2: Finish, sync docs and merge PR #139 (M) [Q2–Q6]

- **Goal:** #139's security fixes reach `main` with correct docs. `main` is never wrong.
- **Why now:** #139 fixes runtime problems that users can hit today (FACT, Stage 1 (§3) §2):
  - secrets go to the third-party installer;
  - the project root can be `$HOME`;
  - `passed: "false"` counts as a pass;
  - `update` uses the project's `.npmrc`;
  - the search cache never expires;
  - the link scripts can delete real folders.
  - The 7 Dependabot alerts close only once this is on `main`.
- **Unblocks:** step 4 (it builds on #139), step 5 (the release), and CodeQL running on `main`.
- **Left to do, all inside #139:**
  1. **Docs sync [Q3]:**
     - everything in Stage 2 (§4) §2 "Docs that go stale when #139 merges";
     - fix `STATUS.md:95-97`: closed issues are listed as open, and the #70 rule is replaced per Q17;
     - one sentence that `verify --run` alone never gives PASS.
  2. **Delete the workflow-completion process [Q2]:**
     - `scripts/workflow-complete.mjs`, `scripts/check-workflow-completion.mjs` and its tests;
     - `.ezy/workflow-completed.json` and its `.gitignore` exception;
     - the `workflow:complete` and `workflow:check` scripts, and `workflow:check` inside `check:ci`;
     - the `workflow-completion` CI job;
     - its rules in `AGENTS.md` §8 and `AGENT-WORKFLOW.md`, and all 9 doc copies.
     - FACT: the ruleset does not require that job, so removing it does not block merges.
  3. **Audit home [Q5]:** combine Stage 1 (§3), Stage 2 (§4) and §2 (Plan) into **one** report at `docs/audits/FULL-REPOSITORY-AUDIT-CLAUDE-OPUS-5-5-2026-12-08.md`, and move the DeepSeek audit to `docs/archive/audits/`. Update the links in `AGENTS.md`, `STATUS.md` and `README.md`. Remove `.audit/` from the PR, including the salvage folders (they stay recoverable from git), and gitignore it. The old 63 answers stay local only (Q1: re-approve each before use).
  4. **Scrub local paths [Q6]:** make sure no home-folder path is in anything committed.
  5. **PR text [Q4]:**
     - one line recording the owner-approved mixed-scope exception;
     - fix the stale "CodeQL skipped while private" text;
     - list Q2's process removal.
  6. Run `pnpm check:ci`. You merge with admin bypass.
- **Done when:** #139 is merged; CI and CodeQL are green on `main`; Dependabot shows 0 open alerts; a grep of the docs finds no claim that `--yes` runs scripts; and no `workflow-completed` reference is left outside the archive.

### Step 3: Remaining reachable security fixes, the "next security PR" (M) [Q13, Q18]

- **Goal:** close the security and privacy gaps that #139 leaves open.
- **Why now:** each one can be triggered by a cloned repo, a remote skill or a default setting. Q17 makes this PR a blocker for 0.1.8.
- **Items:**
  1. **Untrusted text in prompts.** Sanitize `.ezy/brain.json` fields and the manifest's `installRef` and `source` before they are printed or put into the handoff prompt (FACT, `brain.ts:200-201,254-269`, `index.ts:541-543`). Otherwise a cloned repo can inject text into your agent's prompt.
  2. **Unbounded installer.** Give the installer child a timeout and an output cap, and after install check that `SKILL.md` really landed. Today exit 0 is trusted (FACT, `install.ts:216-238,318`).
  3. **`reviewState` gate [Q13].** `ezy install` and contractor routing refuse, or ask extra confirmation for, entries whose `reviewState` is not reviewed (FACT: today only the trust tier is checked, `contractors.ts:58-60`). Update `DECISION-CAPABILITY-TRUST-PROVENANCE.md` to Accepted.
  4. **Say when we go online [Q18].** `plan`, `next` and `search` print one line, such as "searching skills.sh + GitHub (use --local-only to stay offline)", when they use the network.
  5. **Wrong rate-limit message.** GitHub's HTTP 403 rate-limit reply is reported as an auth error. Report it as "rate limited" (FACT, `skill-source.ts:37`).
  6. **Flag parsing.** `install --plan --yes` takes `--yes` as the outcome, and `--source` with no value is ignored. Reject both with exit 2 (FACT, `index.ts:193-203`).
- **Branch:** one branch plus one issue.
- **Done when:** each item has a test that failed before and passes now, `SECURITY-MODEL.md` and the MVP spec are updated in the same PR, `pnpm check:ci` is green, and the PR is merged.

### Step 4: Release 0.1.8 (S) [Q16, Q17]

- **Goal:** 0.1.8 on npm with steps 2 and 3 inside it.
- **Why now:** users of 0.1.7 still have the `$HOME` root bug and the installer env leak.
- **Unblocks:** a clean baseline for the feature work and the benchmark.
- **Left to do:**
  - **Issues [Q16]:**
    - close #77, #85, #87 and #94 with "minimal slice shipped";
    - merge #74 into #73;
    - keep #73 (benchmark), #80 (compatibility), #88 (`--clarify`) and #93 (orchestrator slice).
  - Let release-please refresh #70 (FACT: it does that on every push to `main`).
  - Check the changelog for duplicate lines.
  - Merge with admin bypass (FACT: bot PRs never get CI).
  - Smoke test: `npx make-it-ezy@0.1.8 --help` from an empty folder.
- **Done when:** `npm view make-it-ezy version` prints `0.1.8`, the smoke test works, and only #73, #80, #88 and #93 are open.

### Step 5: Doc consolidation, 67 → about 25 (M) [Q20, Q21, Q23, Q24]

- **Goal:** one owner per fact, and a small doc set an unfamiliar agent can read in one pass.
- **Why now:** copies cause drift (FACT, Stage 2 (§4) §3), and step 9's cap of 30 needs the count low first. Doing this before the features means new decisions land in the small set.
- **Unblocks:** step 9 (doc cap), and the new decisions in step 7.
- **Order** (each is one commit):
  1. **Extract.**
     - Put about 10 open ideas from Stage 2 (§4) §7 into an "Ideas (not approved)" list in `ROADMAP.md`.
     - Copy one page of trust principles from the handoff into `SECURITY-MODEL.md` [Q21], including "Ezy must be able to say no".
     - Put the useful parts of `LOCAL-AI-MODEL-ROUTING.md` into a "Provider and model routing (FUTURE)" section of `FUTURE-ECOSYSTEM.md` [Q24, matching Q11].
  2. **Archive.** Move the ARCHIVE rows in Stage 2 (§4) §8, including the handoff and the routing doc, after step 1 above.
  3. **Merge.**
     - AGENT-WORKFLOW → AGENTS;
     - STATUS → ROADMAP;
     - HOW-IT-WORKS and CAPABILITY-MODEL → ARCHITECTURE;
     - PRODUCT-DIRECTION, INTEGRATIONS and INTEGRATION-STRATEGY → FUTURE-ECOSYSTEM;
     - both release docs → CI.md;
     - BUILDER-SKILLS → CONTRIBUTING;
     - the capability decisions → one.
  4. **Delete** the DELETE rows. Everything stays recoverable from git.
  5. **Add HISTORICAL banners** to the archived specs.
  6. **Graphify [Q23]:** keep it tracked. Refresh `graphify-out/` now, since it is stale since 2026-12-01, and after each code-changing PR. Add the refresh to the ci-before-push skill checklist so it is not forgotten.
- **No new doc**, except a merged decision that replaces 4–5 decisions.
- **Done when:**
  - 30 or fewer current `.md` files (outside `docs/archive/`, fixtures, `catalog/skills/`, `CHANGELOG.md` and `graphify-out/`);
  - no broken relative links;
  - the phase status sentence lives only in `ROADMAP.md`;
  - `GRAPH_REPORT.md` is built from the current `main`.

### Step 6: Close the correctness gaps (M) [Q19]

- **Goal:** remove the known places where the code and the product promise disagree, each one with a test and a doc line.
- **Why now:** they are small and proven. Item 1 also unblocks the benchmark in step 8.
- **Items:**
  1. **`verify --run` never gives PASS** (FACT, `lifecycle.ts:183-204`). Print a clear hint that an evidence file is needed, and add a tiny evidence-file example to the MVP spec.
  2. **Remote search results scored against made-up text.** skills.sh results are scored against `"<name> from <source>"`, not their real description (FACT, `search-remote.ts:103-113`, found in the #136 transcript check). Use the real description field when present.
  3. **Contractors defined twice** (`contractors.ts` and the catalog). Load them from the catalog only.
  4. **Two selectors** (`recommend.ts` caps at 3, `select.ts` caps at 4). Make them one.
  5. **`plan` hides reasons.** Its "Not needed" list shows only `low relevance:` lines (FACT, `format.ts:348`). Print every reason.
  6. **Silent `brain.json` write [Q19].** `plan` and `next` print "updated .ezy/brain.json", and the docs say so.
  7. **Test files are not typechecked** (FACT, `tsconfig.json:9`). Add a test tsconfig to `pnpm typecheck`.
  8. **No adapter conformance test.** `skills/ezy/SKILL.md` must name every HELP command and no removed one.
  9. **Exit codes not written down.** Add the 0/1/2 exit-code table to the MVP spec.
  10. **`verify export` stops on one stray `.json` file.** Skip the file with a warning.
- **Done when:** all 10 items are merged with tests, and `pnpm check:ci` is green.

### Step 7: Lifecycle integration and clarify (L) [Q9, Q10, Q12]

- **Goal:** Ezy asks the clarifying questions itself (`ezy plan --clarify`), built on the lifecycle `buildIntentIntake`. The Engineering Orchestrator gets its first minimal slice.
- **Why now:** you picked `--clarify` as the next feature (Q12), and integration needs an accepted decision first (Q9).
- **Unblocks:** issues #88 and #93; the later wiring of the other lifecycle functions.
- **Order:**
  1. **Decision first.** Write one accepted decision: "Lifecycle integration and Orchestrator minimal slice". It **replaces** `DECISION-ENGINEERING-ORCHESTRATOR.md` and `DECISION-IMPROVEMENT-PROPOSALS-GOLDEN-VALIDATION.md`, so it is not a net new doc. It must say:
     - which lifecycle function becomes controlling, and where;
     - how `AGENTS.md:153` ("not the controlling pipeline") changes;
     - what `lifecycle-boundary.test.ts` asserts now;
     - what the orchestrator slice is and is not.

     FACT: the current text and test forbid wiring, so this must land before any code.
  2. **`--clarify`** (#88), one branch:
     - `buildIntentIntake` produces blocking questions;
     - `plan --clarify` prints them;
     - with a TTY it asks, and saves the answers into the brief's `productProfile`;
     - without a TTY it prints them and exits 2;
     - tests, MVP spec, `skills/ezy/SKILL.md`.
  3. **Orchestrator minimal slice** (#93), one branch. The scope is exactly what the decision says. Proposed: route a coding outcome to an ordered set of at most 3 capabilities from the catalog, with a reason for each, shown in `plan`. It never executes anything. Plus tests and docs.
- **Done when:** the decision is accepted and merged; `--clarify` and the slice are merged with tests and docs; #88 and #93 are closed or re-scoped.
- **Watch:** do not grow this into a multi-agent runtime (`AGENTS.md` §3). Model routing stays FUTURE (Q11).

### Step 8: Benchmark pilot, before 0.1.9 (M, mostly your time) [Q15]

- **Goal:** 3–5 paired runs (baseline vs Ezy-assisted) following `docs/runbooks/BENCHMARK-PILOT-PROTOCOL.md`, with results written down.
- **Why now:** Q15 says before 0.1.9. It needs step 6 item 1, or the verify results are weak.
- **Left to do:**
  - Change the protocol status to "Approved 2026-12-08".
  - You pick the tasks.
  - Each run uses `ezy verify --condition …` with an evidence file, and token numbers copied from your agent's usage. FACT: Ezy does not measure tokens.
  - Compare each pair with `ezy compare --json`.
  - Write the results into the protocol doc as a "Results" section, not a new doc.
- **Done when:** the results are in the doc, and #73 is closed with the verdict (#74 is merged into it).

### Step 9 (last): STAY-FIXED (M) [Q20, Q22, Q25]

- **Goal:** the repo does not drift back.
- **Done when:** 9a–9d are merged, and CI fails on a deliberate test breach of the doc cap.

#### 9a. Branch rule: declined [Q25]

You chose **no time-based rule**. What is left: GitHub auto-deletes merged branches (step 1), and rule 2 in the agent rule block (9c) stops agents from creating branches without an issue.

#### 9b. Doc cap of 30, enforced by CI [Q20]

- `scripts/check-doc-cap.mjs`, run in `pnpm check:ci`.
- It counts tracked `.md` files outside `docs/archive/`, fixtures and golden files, `catalog/skills/`, `CHANGELOG.md` and `graphify-out/`. It fails when there are **more than 30**.
- It also fails:
  - on any current doc over **400 lines**, except `FUTURE-ECOSYSTEM.md` until it is trimmed;
  - when the phase status sentence appears outside `docs/ROADMAP.md`.
- To add a doc, a PR deletes or merges another one, or raises the cap with a linked issue.

#### 9c. Agent rule block

This is **not a new file**: these lines go at the top of `AGENTS.md`, which after step 5 has already absorbed `AGENT-WORKFLOW.md`.

```
## Rules (read first)
1. No issue, no work. Every branch and PR links one GitHub issue.
2. Never create a new doc or branch without a linked issue. Propose cleanup instead.
3. Prefer editing or deleting a doc over adding one. CI caps current docs at 30.
4. One fact, one owner: phase status only in docs/ROADMAP.md; behaviour only in docs/MVP-SPECIFICATION.md.
5. Behaviour change = code + test + doc in the same PR.
6. Old plans, audits, archive text and old questionnaires are not work orders.
7. Never merge, never push to main, never delete branches you did not create.
```

Enforcement: the PR template gets a required "Closes #N" line. A small CI check fails a PR with no `#\d+` issue link. It skips release-please and Dependabot PRs.

#### 9d. Dependabot

#139 adds an Actions-only `dependabot.yml`. Extend it:

```yaml
version: 2
updates:
  - package-ecosystem: npm
    directory: "/"
    schedule: { interval: weekly, day: monday }
    open-pull-requests-limit: 5
    groups:
      npm-minor-patch:
        update-types: [minor, patch]
    # Major bumps are not grouped: each gets its own PR for review.
  - package-ecosystem: github-actions
    directory: "/"
    schedule: { interval: weekly, day: monday }
    groups:
      actions-minor-patch:
        update-types: [minor, patch]
```

- **No auto-merge workflow.** Major bumps always get a human review.
- Keep "Dependabot security updates" on. FACT: it is on.
- Read the failed npm grouped-update log once. FACT: it failed 3 times, cause unknown.
- Exclude the golden-fixture lockfiles from updates. ASSUMPTION: their 41 alerts still exist.

#### 9e. Required checks [Q22]

Add "windows install spawn smoke" to the ruleset's required checks. Keep 1 approval with your admin bypass. FACT: the evidence job is gone after step 2, so nothing else needs adding.

---

### CUT (has not earned its place)

Each item can come back only through an issue plus an accepted decision.

| Cut | Why |
|---|---|
| `--json` on plan/next/brief | Q14: only when the Web UI starts |
| Provider/model routing inside Ezy | Q11: FUTURE. The useful notes move into FUTURE-ECOSYSTEM (Q24) |
| T0–T4 trust ladder (handoff §8) | The code already has `TrustTier` |
| README discovery crawl | Unvetted crawling; against the trust model |
| `ezy coverage`, `.ezy/steps.json`, shadowed-skill report | Depend on `--json` (cut) |
| Trust artifacts and version-aware trust | Heavy; revisit after the step 3 `reviewState` gate |
| `ezy brain validate`, bare `ezy "<outcome>"` | Nobody depends on them |
| Codex marketplace plugin, soft-C spawn, trusted auto-install | ROADMAP Phase 12+; "not the agent" boundary |
| Automatic skill sync (old Q-021) | Conflicts with "never silently install" |
| Home Ezy Node, shared learning service | FUTURE-ECOSYSTEM is a compass, not a backlog |
| Provisioning that really installs | Plan-only is the safe line |
| `saveCapabilityManifest` (no caller) | Delete it, unless the step 7 decision gives it a caller |
| Property tests, replay tests, repo size gate, `release:check` | Cost is above value now |
| Workflow-completion evidence process | Q2: deleted in step 2 |
| Time-based branch rule | Q25: declined |
| Old 63 answers as a work list | Q1: each must be re-approved before use |
| Web UI (Phase 10) now | Stays "later" on the ROADMAP |

---

## 3. Stage 1: code

Date: 2026-12-08. Target: **code at `origin/main` = `6f0a8b2`** (after #138 merged). No docs, README, AGENTS.md or issues were used as evidence.

**Start state (FACT, per the audit rules):** checkout branch = `task/verify-proof-hardening` — **not main**. `git status` clean except untracked/committed `.audit/`. The checkout differs from `origin/main` in 12 files (PR #139). Those files were read with `git show origin/main:<path>`; all other files from disk (identical to origin/main).

**Method.** Three read-only sub-agents (Sonnet) swept features, security/bugs, and dead code/tests. CI and token overhead were read in the main session. Nothing was executed.

**Evidence marks.**
- ✔ = re-checked in the main session against `origin/main` source.
- FACT without ✔ = cited by a sub-agent with file:line, not re-checked.
- Line numbers: `IDX` = `apps/cli/src/index.ts` at origin/main (1468 lines). `CORE` = `packages/core/src`.
- "Fixed on #139" means the open PR #139 changes it. It is NOT in main.

---

### 1. Features

The CLI has 16 entry points, dispatched by a plain if-chain in `IDX:1245-1446`. Unknown command → help + exit 1.

#### Solid
| Command | What it does | Tests |
|---|---|---|
| `help`, `-h`, `--help` | Prints usage | cli.test.ts:51 |
| `version`, `--v`, `-v`, `--version` | Prints `make-it-ezy@<ver>`, mode, CLI path, root. FACT: help lists only `version` and `--v` (IDX:70) | smoke; hard-codes `0.1.7` ✔ (cli.test.ts:330) |
| `doctor [--skip-remote]` | Checks node ≥20, pnpm, git, OS, root; probes skills.sh + GitHub. Remote failures are warn-only (CORE/doctor.ts:36-109) | thin; test hits real network |
| `analyze` | Package manager, frameworks, git, root | smoke + unit |
| `recommend <q>` | search → score → Recommended / Optional / Not needed | ok |
| `brief "<outcome>"` | Prints research instructions + brief schema. Writes nothing. Brief limits: ≤10 items per list, ≤200 chars per string ✔ (CORE/brief.ts:49-50) | thorough (parser) |
| `brain`, `brain refresh`, `brain enrich` | Show / rewrite / instruct `.ezy/brain.json` | unit ok; CLI covers only the stale case |
| `verify export --out f` | Deterministic export of `.ezy/verification/*.json` | ok |
| `compare a.json b.json [--json]` | Delta between two verify records | ok |

#### Needs work
| Command | Problem | Evidence |
|---|---|---|
| `plan` / `next` | Unknown flags silently ignored, so `--local-onyl` still calls the network | ✔ IDX:1392-1406 (`flags` Set; only `--local-only` read) |
| `plan` / `next` | Called "discovery", but writes `.ezy/brain.json` on every run | ✔ CORE/plan.ts:225 → brain.ts:221 |
| `plan` / `next` | Contractor routing only works with a brief: `routeContractors` returns `[]` when `taskType` is null (heuristic path) | FACT contractors.ts |
| `plan` / `next` | One remote search per requirement, **serially**, 8 s timeout each | FACT plan.ts search loop; ASSUMPTION slow |
| `search <q>` | Remote discovery quietly falls back to local + curated without `VERCEL_OIDC_TOKEN` (skills.sh) or `GITHUB_TOKEN`/`GH_TOKEN` (GitHub free-text) | FACT search-remote.ts:60, github-skill-source.ts:170 |
| `inspect <skill>` | Only inspects already-installed skills. The risk scan is keyword regex: the word "token" or "secret" alone gives a HIGH finding | FACT inspect-skill.ts:64,72,~200 |
| `install <skill>` | Without `--source`, takes the **first exact-name remote hit** | ✔ CORE/install.ts:132-142 (om). Fixed on #139 (asks for `--source` when ambiguous) |
| `install --plan/--query` | Arrow picker needs a TTY. Without one it prints candidates and asks for an explicit name, so agents cannot use this path | ✔ IDX:295-301 |
| `install` | "Installed" check looks only at `.agents/skills/<name>/SKILL.md`. A curated match reports `alreadyInstalled: true` but copies nothing | FACT install.ts:~32, 161-173 |
| `verify "<outcome>"` | `--run` alone can **never PASS**. PASS needs every required criterion mapped by a passing `checks[].requirementIds`, which only an `--evidence` file can supply. Scripts run with `stdio: "ignore"`, so the user sees no test output, and there is **no timeout** | ✔ lifecycle.ts:183-204; IDX:915, 650-661 |
| `verify` | On main, evidence is only checked to be an object. `passed: "false"` counts as passed (truthy) | ✔ IDX:890-896, lifecycle.ts:162-163. Fixed on #139 (IDX on branch :1132-1133) |
| `verify` | On main, `--yes` also runs scripts | ✔ IDX:929. Fixed on #139 |
| `update [--yes] [--dry-run]` | `npm view` / `npm i -g` run in the project cwd (project `.npmrc` applies); workspace mode never updates; no CLI test | FACT update.ts:133,205,232 |

#### Broken
| Feature | Why | Evidence |
|---|---|---|
| `capability plan` and plan's `catalogMatches` **in user projects** | The capability catalog is looked up only at `<userProjectRoot>/catalog/capabilities.v1.json`. The packaged copy (`dist/catalog`, copied by prepare-package.mjs) is never searched for it. Curated *skills* are found next to the installed package, but the capability catalog is not. In any real user project, catalog matches are always empty unless `--catalog` is passed. Load errors are swallowed (`catch { return null }`) | ✔ capability-catalog.ts:154-166 (om); plan.ts:184; prepare-package.mjs:48-52; load-curated-skills.ts:10-16 |
| Project root detection | `findProjectRoot` returns the nearest ancestor with `.agents/skills` or `pnpm-workspace.yaml` **anywhere up the tree**, before a nearer `package.json`. **`~/.agents/skills` exists on this machine** (✔ `ls`), so any project under `~` without its own `.agents/skills`/workspace file resolves to `~`. Then `install` targets `~/.agents/skills`, `.ezy/` goes to `~/.ezy`, and `verify --run` runs scripts in `~` | ✔ find-project-root.ts:20-36 |

#### Missing
- FACT: no way to create a capability manifest from the CLI. `capability` has only `plan`; `saveCapabilityManifest` has no caller.
- FACT: no command runs or applies a skill ("Skill execution is not in this slice", IDX:111, install.ts:72). ASSUMPTION: deliberate.

#### Unclear
- FACT: `lifecycle.ts` exports `buildIntentIntake`, `evaluateSkillCandidate`, `composeSkillSpec`, `aggregateEvidence` and `proposeImprovement`. Only tests use them; only `evaluateOutcome` is live (via verify). Unclear whether these are a planned API or dead code.
- FACT: `capability-provision` builds install commands but always sets `autoRunAllowed: false`. It is a plan-only feature with no execute step.

---

### 2. Security

No shell-injection path found. Skill names and sources are regex-validated and passed as argv; `shell: true` is Windows-only with fixed or validated args (FACT install.ts:35-61, 219).

| Sev | Issue | Where | Failure scenario | Tag |
|---|---|---|---|---|
| **High** | Project root can become `$HOME` (see Broken) | find-project-root.ts:20-36 | New project in `~/code/app`: `ezy install` writes into `~/.agents/skills`; `verify --run` runs `~`'s package scripts | ✔ FACT |
| Med | `install <name> --yes` trusts the first remote hit with that slug. Slugs are not unique across publishers. Content is not pinned between search and install (default-branch HEAD). Nothing is checked after install | install.ts:132-142 (om) | A squatter publishes `evil/frontend-design`; `ezy install frontend-design --yes` installs it | ✔ FACT; partly fixed on #139 |
| Med | Search cache is trusted and never expires. `.ezy/search-cache.json` is used whenever a remote source is unavailable (no token, offline). Validation is type-only; there is no TTL | search-cache.ts:37-46,122-127; search.ts:148-153 | A cloned repo ships a crafted cache: fake "remote" hits feed `install` | ✔ no TTL; rest FACT |
| Med | The installer child gets the **full env** (`GITHUB_TOKEN`, `NPM_TOKEN`, …), with no timeout and unbounded output. Exit 0 is trusted even if nothing landed | install.ts:216-238, 318 (om) | Third-party `skills` package (and its deps) can read every token in env | FACT |
| Med | `update` runs npm in the project cwd, so the project's `.npmrc` registry applies | update.ts:133,205,232 | A hostile repo's `.npmrc` serves a fake `make-it-ezy@latest`, installed globally | FACT; ASSUMPTION on npm behavior |
| Low-Med | Dev scripts `rmSync(recursive, force)` real `.agents/skills`, `.claude/skills` and `.cursor/skills` dirs | link-builder-skills.mjs:28,35,66; clean-builder-skill-links.mjs:10 | `pnpm skills:clean` deletes a user's personal skills | FACT |
| Low-Med | Unpinned supply chain in builder scripts: `npx skills install -y` (no pin) and `pip install graphifyy` (no pin, `--break-system-packages` fallback) | bootstrap-global-skills.mjs:57 (om); ensure-graphify.mjs:41-45 (om) | — | FACT; the pip flag is removed on #139 |
| Low | `verify --run` executes untrusted repo scripts with no timeout (by design, but hangs ezy) | IDX:650-661, 929 | — | ✔ FACT |
| Low | Unvalidated JSON printed raw: `brain.json` fields, manifest `installRef`/`source`, cached hit names | brain.ts:200-201,254-269; IDX:541-543 | Terminal escape / prompt-text injection into the agent handoff | FACT |
| Low | Manifest can self-declare `trustTier`/`source` over the catalog's values | capability-provision.ts:39-40 | Plan-only; approval still required | FACT |
| Low | Privacy: the outcome and requirement terms go to skills.sh and api.github.com unless `--local-only` is set. A typo in that flag silently sends them (Bug 2). Tokens are not logged or cached | github-skill-source.ts:120-127 | — | FACT |

---

### 3. Bugs

| Sev | Bug | Where | Tag |
|---|---|---|---|
| Med | `verify --run` never PASSes; a missing package manager is reported as FAIL, not UNCERTAIN | lifecycle.ts:183-204; IDX:662 | ✔ / FACT |
| Med | `checks[].passed: "false"` counts as passed. Non-array `checks` throws and exits 1 (same as a real FAIL). `requirementIds: "abc"` is iterated per character | lifecycle.ts:162-163; IDX:890-915 | ✔. Fixed on #139 |
| Med | `plan`/`next` silently ignore unknown flags | IDX:1392-1406 | ✔ |
| Med | A CRLF `SKILL.md` loses its name/description: `split("\n")` leaves `\r`, and `.` does not match it. Remote GitHub skills with CRLF are dropped | parse-skill-frontmatter.ts:24-33; github-skill-source.ts:301 | ✔ |
| Med | A malformed `skills-lock.json` (e.g. `"source": 123`) crashes search, inspect, plan and brain (`sanitizeText` iterates a number) | load-local-skills.ts:24,60; brief.ts:68 | FACT |
| Med-Low | GitHub repo discovery sorts alphabetically and truncates to `limit` (10) **before** scoring. `trees.truncated` is ignored. HTTP 403 (including rate limit) is mapped to `authentication_required` | github-skill-source.ts:233; skill-source.ts:37 | FACT |
| Low-Med | Ctrl-D at a y/N prompt: the promise never resolves and Node exits 0 with no message (install, update, verify) | select.ts:90-98 | FACT |
| Low-Med | `bootstrap-global-skills.mjs` copies the repo lock over the global lock **before** comparing them, so lock changes never trigger a reinstall. It also has no `shell` option for `npx` on Windows | bootstrap-global-skills.mjs:23-31 (om) | ✔ |
| Low | Option parsing: `install --plan --yes` takes `--yes` as the outcome; `--source` with no value is ignored; `--condition=` with an empty value becomes null; verify prompt prints `[y/N]` twice | IDX:193-203, 929 | FACT |
| Low | `doctor` reports pnpm/git "not found" on Windows (no shell for `.cmd` shims) | doctor.ts:11 | FACT |
| Low | `verify export` fails entirely on one stray non-record `.json` | IDX:1113-1128 | FACT |
| Low | `brain.json` has an 8 KB cap, so `brain refresh` can fail permanently on large skill lists | brain.ts:19,220 | FACT |
| Low | Windows path split in `loadCuratedSkills` (`split("/")`); symlinked skill dirs are ignored by loaders but counted as installed by `isSkillInstalledLocally` | load-curated-skills.ts:66; load-local-skills.ts:41 | FACT; ASSUMPTION that the skills CLI symlinks |
| Low | Squash/rebase merges could fail the `workflow-completion` ancestry check on main | check-workflow-completion.mjs:77-84,121-125 | ASSUMPTION (repo uses merge commits today) |

---

### 4. Dead code and test gaps

#### Dead or duplicated code
- ✔ `shouldUseSuperpowers` (contractors.ts:65): exported (index.ts:46), never called, not even by tests.
- FACT: five `lifecycle.ts` functions are used only by tests (see Unclear). Most of `lifecycle-types.ts` exists only for them.
- FACT: `saveCapabilityManifest` has no caller. `autoRunAllowed` is always `false`.
- ✔ The installer pin `skills@1.9.1` is written in **3 places**: install.ts:23, capability-provision.ts:91, format.ts:105. A bump in one misses the others.
- FACT: contractor data is defined twice, in contractors.ts:25-46 and catalog/capabilities.v1.json, with nothing keeping them in sync.
- FACT: `isRecord` is redefined in 5 files (+ `asRecord` in the CLI); `asString`/`asEnum` validators overlap.
- FACT: `packages/core/src/index.ts` exports far more than `apps/` imports (about 35 names used). PROPOSAL: shrink it to the used surface.

#### Test map (summary)
- **Thorough:** handoff, brief, verify CLI paths (~15 subprocess cases).
- **OK:** search, select, plan, requirements, install (injected spawn), inspect, capability-*, lifecycle, brain.
- **Thin or none:** `is-git-repo.ts`, `load-local-skills.ts` (indirect only), `search-cache.ts`, `search-remote.ts`, `capability-provision.ts`, `apps/cli/src/select.ts`, most `format*` functions, `update.ts` spawn paths, `scripts/bootstrap-global-skills.mjs`, `link-builder-skills.mjs`, `clean-builder-skill-links.mjs`, `apps/cli/scripts/prepare-package.mjs`.

#### Riskiest gaps (no test touches the dangerous part)
1. `ezy update`: npm spawn, `--yes`/non-TTY gating, failure path.
2. Dev scripts that `rmSync` skill directories.
3. `prepare-package.mjs`, the release packaging path. It is only exercised by the CI pack smoke.
4. Real `npx` install, the Windows `shell:true` branch, the TTY picker.
5. Search-cache corrupt / prune / write-failure branches.
6. Verify script error and timeout paths.

#### Weak tests
- ✔ `runs doctor` (cli.test.ts:197) hits the real network and passes anyway, because source failures don't fail `ok`.
- ✔ The version test hard-codes `make-it-ezy@0.1.7` (cli.test.ts:330), so it **will break when release PR #70 merges**. ASSUMPTION: the release-please bump changes the version the test reads.
- FACT: CLI tests inherit the real `HOME` and env tokens; none set HOME. Combined with the `findProjectRoot` issue, tests run under this user's home could resolve to `~`.
- FACT: `lifecycle-boundary.test.ts` greps source text for the word "lifecycle". `bootstrap-adapters.test.ts` asserts doc text. `install-plan-once.test.ts` checks mock call counts only.

---

### 5. CI workflows (read in main session) ✔

| Workflow / job | Needed? | Change | Why |
|---|---|---|---|
| `ci.yml` → `check` (Node 20 + 22 matrix) | **Yes**, the core gate | Drop Node 20 or run only the unit tests on it; run pack-smoke + audit once | ✔ Whole job runs twice (ci.yml:17-20). Node 20 is end-of-life (Apr 2026), though `engines` still says `>=20` (package.json:7-8) |
| `ci.yml` → `pnpm workflow:check` step inside `check` | No (duplicate) | Remove | ✔ ci.yml:80-81 repeats the separate `workflow-completion` job. Already removed on #139 |
| `ci.yml` → `workflow-completion` | Yes (repo process) | Keep | Process nudge, not a security control. FACT: forgeable on feature branches |
| `ci.yml` → `windows-install-spawn` | Weak | Run the built CLI (`node apps/cli/dist/index.js --help`, `plan x --local-only`) instead of only `npx --version` | ✔ ci.yml:120-123 never runs ezy. Windows bugs above (doctor, curated split, bootstrap) go uncaught |
| `ci.yml` (top level) | — | Add `permissions: contents: read` | ✔ No `permissions:` key; token scope depends on repo default |
| `ci.yml` → `pnpm audit --prod` | Yes | Keep; accept that new advisories fail unrelated PRs | FACT ci.yml:78 |
| `codeql.yml` | Not while private | Skip while private (done on #139); move to v4 | ✔ Fails since repo went private. v3 is deprecated Dec 2026 |
| `release-please.yml` → `release-please` | Yes | Keep | — |
| `release-please.yml` → `publish` | Yes | Remove `id-token: write` (unused: no `--provenance`), or add `--provenance` | ✔ release-please.yml:33-36 vs :104 |
| Release PR #70 | — | Note: bot PRs get **no CI runs** | ✔ `gh pr checks 70` → none. The release commit itself is never tested; the publish job rebuilds but runs no tests |
| All workflows | — | PROPOSAL: pin actions by SHA, at least `release-please-action` (write perms) | ✔ All pinned by tag (`@v4`) |

---

### 6. Token overhead (code reading only, no benchmarks) ✔

**What the host agent receives.** The agent runs the CLI and reads its whole stdout.
1. `ezy brief` → `formatBriefInstructions` (brief.ts:323-365): project summary, 6 instructions, schema limits, annotated JSON example. Fixed size ≈ 2.2 KB of template + schema example (~0.6–0.8k tokens).
2. `ezy next` → `formatHandoff` (format.ts:378-~500) prints a **report** and then a **Prompt** block built by `buildPrompt` (handoff.ts:152-242).
3. The adapter `skills/ezy/SKILL.md` is ~5.8 KB (~1.5k tokens) when loaded. Its frontmatter description (~440 chars) is always visible in the host's skill list.
4. The prompt tells the agent to "read each SKILL.md", so the real cost is the **skills themselves**, which Ezy does not inline. The number of recommended skills is the main multiplier.

**Biggest sources of size, ranked:**
1. **Everything is printed twice in `ezy next`.** Clarification decisions and questions, stages, skills and workflow appear in the report sections (format.ts: "Clarification", "Stages", "Skills", "Workflow") **and again** in the Prompt block (handoff.ts:176-237). Roughly 2× the handoff content. PROPOSAL: in agent mode, print only the Prompt + Checklist (or add `--prompt-only`).
2. **Brief-driven lists, bounded but large.** All research findings, decisions, open questions and stages are copied verbatim. Each list is capped at 10 items × 200 chars (brief.ts:49-50). Worst case ≈ 10 research × (finding + source) + 10 decisions + 10 questions + 10 stages × (title + objective + checkpoint) ≈ 15–20 KB in the prompt, so ~30–40 KB (~8–10k tokens) for `next` output. Typical briefs are much smaller. ASSUMPTION: estimate from caps.
3. **Repeats inside the Prompt.**
   - The outcome is repeated in the contractor stage (`Context: ${stage.task}` where task = outcome, handoff.ts:73,119-134).
   - Each recommended skill appears in both "Workflow" and "Use these skills" (handoff.ts:137-141, 198-208).
   - Each uncovered requirement prints its label twice and its rationale (handoff.ts:94-101, 143).
4. **Re-runs.** The adapter tells the agent to re-run `ezy next` after installs (SKILL.md:40), so the full output is paid again.
5. **Fixed boilerplate.** BASE_NOTES, checklist and closing lines are small (<0.5 KB).

There is no truncation or budget in `buildPrompt` itself. Size is bounded only by the brief schema caps and by how many skills are selected.

---

### Not covered

- Nothing was executed (no test run, no CLI run, no benchmark). Several "FACT" rows from sub-agents were not re-checked (marked without ✔).
- `skills/builder-skill-router` and `skills/ci-before-push` were not audited (dev aids).
- Behavior on Windows is inferred from code only.

---

## 4. Stage 2: docs, issues, reconciliation

Date: 2026-12-08. Read-only. Tags: **FACT** (checked; cites `file:line` or a command), **ASSUMPTION**, **PROPOSAL**.

### 0. Start state

- FACT: the checkout is on branch `task/verify-proof-hardening` (PR #139), **not main**. `git status` is clean.
- FACT: the audit target is `origin/main` = `6f0a8b2`. It is 13 commits behind the branch and 0 ahead (`git rev-list --count`).
- FACT: there are 2 remote branches besides main, `task/verify-proof-hardening` (#139) and the release-please branch (#70). The branch cleanup from Stage 0 is already done.
- FACT: origin/main has 134 tracked `.md` files. 67 are "current" docs; the rest are archive, research, fixtures and catalog stubs.
- Method: four read-only sub-agents (Sonnet) did the sweeps, and I spot-checked their key claims myself. Their raw reports are in the session scratchpad, not in the repo.

### 1. Summary

1. FACT: docs mostly match `origin/main`. There are no broken relative links, and the phase status (8 done, 9 current, 10 later) is the same everywhere.
2. FACT: once PR #139 merges, about 14 docs become wrong. The worst is `MVP-SPECIFICATION.md:170`, which says `--yes` runs verify scripts.
3. FACT: the same facts are copied many times. The phase status appears 8 times, the lifecycle caveat 7 times, the workflow-evidence description 9 times, and the reading order 5 times. That copying is the main cause of drift.
4. FACT: four decision docs have a status line that the code contradicts.
5. FACT: STATUS.md says closed issues #89 and #95 are open (`docs/STATUS.md:95-96`). It also has a release rule for #70 that blocks the release forever.
6. FACT: all 9 open issues are features. None is a security issue or a bug. 6 of them already shipped a minimal slice but were never closed.
7. FACT: the old 63-question file from PR #135 is "resolved" on paper only. About 25 answers have no scope, 9 conflict with rules or today's decisions, and nothing was applied.
8. FACT: several of today's decisions break written repo rules. Each one needs either a recorded exception or a rule change (§5).
9. PROPOSAL: shrink from 67 current docs to about 25 by merging, not by writing new docs (§7).

### 2. Code vs docs (origin/main)

| # | Doc claim | Code | Tag |
|---|---|---|---|
| 1 | `MVP-SPECIFICATION.md:36` says verify "runs local test/build scripts unless `--evidence`/`--no-run`" | Scripts run only with `--run`, `--yes`, or a TTY "y" (`apps/cli/src/index.ts:929`). The same doc says this correctly at `:171`, so the doc contradicts itself | FACT |
| 2 | `MVP:170` "`--run` or `--yes` runs test and build" | True on main (`index.ts:929`). **Wrong after #139**: there only `--run` runs scripts (`index.ts:948` on the branch) | FACT |
| 3 | `ARCHITECTURE.md:31` "`ezy verify` runs existing local test/build scripts" | Only runs them with an opt-in. No doc says that `--run` alone can **never** give PASS (`lifecycle.ts:183-204`) | FACT |
| 4 | Command lists in `MVP:17-30`, `ARCHITECTURE:67`, `HOW-IT-WORKS:44-55` | The parser has 16 entry points (`index.ts:54-78`). Every list misses `capability`; two lists also miss `compare`, `verify export`, `doctor` and `analyze` | FACT |
| 5 | "Superpowers is the contractor" (`HOW-IT-WORKS:81`, `MVP:132`, `CAPABILITY-MODEL`) | There are two built-ins, superpowers and deep-research, and they are defined twice: in `contractors.ts` and in `catalog/capabilities.v1.json` | FACT |
| 6 | Lifecycle "not the controlling pipeline" (7 docs) | Correct, but no doc says that 5 of the 6 functions are called only by tests | FACT |
| 7 | Capability manifest "read/write flow" (`DECISION-CAPABILITY-DISCOVERY…`) | `saveCapabilityManifest` (`capability-manifest.ts:165`) has no non-test caller | FACT |
| 8 | No doc mentions that `plan` writes `.ezy/brain.json` | `plan.ts:225` → `persistBrainAfterPlan` | FACT |
| 9 | No doc mentions that `plan` "Not needed" shows only `low relevance:` lines | `format.ts:348` (main), inside `formatPlan` (235-377). `formatRecommend` prints all of them (`:221`). So the old audit item RT-01 is **true** for `plan`, not wrong | FACT |
| 10 | The old audit says the verify `source` label is false | It is truthful on main and on #139 (`index.ts:1044` / `:1064`: `evidence-file`, `existing-tests-and-build` only if scripts ran, `no-run`). RT-02 and idea F3 are **wrong** | FACT |
| 11 | `ROADMAP.md:82` "through 0.1.8" | `package.json` is 0.1.7, and #70 (0.1.8) is not merged | FACT |
| 12 | `graphify-out/GRAPH_REPORT.md` header | Built from `c55ba7d3` on 2026-12-01, with many code commits since. It is stale under the refresh rule in `AGENT-WORKFLOW.md` | FACT |

#### Docs that go stale when #139 merges

| Doc | Lines | Why |
|---|---|---|
| `docs/MVP-SPECIFICATION.md` | 36, 40, 58-68, 170-172, plus new lines | `--yes` no longer runs scripts; strict evidence check; a script that cannot start gives UNCERTAIN; 15-min timeout; `install --source` needed when the name is ambiguous; env allowlist; update runs from home; unknown flags exit 2; `next --prompt-only` |
| `docs/architecture/SECURITY-MODEL.md` | verify and install rows | same reasons |
| `docs/architecture/ARCHITECTURE.md` | 31 | verify wording |
| `docs/CI.md` | 3, 5-16, 26 | SHA pins, read-only perms, Windows job runs the CLI, dependabot, CodeQL condition |
| `DECISION-WINDOWS-SUPPORT.md` | 18 | Windows job changed |
| `DECISION-OPTIONAL-SKILL-SOURCES.md` | 19, 35-37 | cache TTL and sanitizing; lines 35-37 are alert history, not a decision |
| `DECISION-SINGLE-PACKAGE-DISTRIBUTION.md:51`, `RELEASE-PUBLISHING.md:23`, `RELEASE-CHECKLIST.md:59` | | `id-token: write` removed, so OIDC is no longer "ready" |
| `DECISION-CAPABILITY-CATALOG-V1-SCHEMA.md`, `catalog/README.md` | | bundled-catalog fallback and the warning |
| `DECISION-VERIFY-REQUIREMENT-EVIDENCE.md` | | strict validation not described |
| `docs/BUILDER-SKILLS.md` | 33-45 | link/clean scripts now remove links only |
| `docs/DEPENDABOT-TRIAGE.md` | all | 7 dev alerts cleared |

FACT: `.ezy/workflow-completed.json` on #139 lists `SYNC_DOCS` as done, but the docs above were not synced. The owner said "not now" twice (D5).

### 3. Docs vs docs

| # | Contradiction | Where | Tag |
|---|---|---|---|
| 1 | The "current audit" is the DeepSeek audit, but that audit says "Phase 8 current" | `AGENTS.md:52`, `STATUS.md:19`, `README.md:120` vs audit `:13` | FACT |
| 2 | Verify runs "unless --no-run" vs runs "only with --run/--yes" | `MVP:36` vs `MVP:171` | FACT |
| 3 | PR #70 "must not merge until all issues resolved" vs owner D3 "wait, merge manually later" | `STATUS.md:97`, 0.1.8 workpath | FACT |
| 4 | Issues #89 and #95 are called OPEN, but both are closed | `STATUS.md:95-96` (`gh issue view`) | FACT |
| 5 | Phase 10 "accepted next" vs Phases 11-14 "future" | `STATUS.md:47-50` vs `ROADMAP.md:105-143` | FACT (minor) |
| 6 | `handoff/` treated as actionable vs "context only" | `DECISION-SHARED-MEMORY-3C:25-28` vs `AGENTS.md:23` | FACT |
| 7 | "Exactly one active audit under `docs/audits/`" vs today's `.audit/` reports (D14) | `AGENT-WORKFLOW.md:225,235` | FACT |
| 8 | Two integration docs and three vision docs cover the same ground | `INTEGRATIONS.md` + `architecture/INTEGRATION-STRATEGY.md`; `PRODUCT-DIRECTION` + `FUTURE-ECOSYSTEM` + `SHARED-EVIDENCE-LEARNING` | FACT |

**Copies of the same text** (FACT, counted by the sub-agent with line numbers; I spot-checked 3):

| Text | Copies |
|---|---|
| Phase status | 8 |
| Lifecycle caveat | 7 |
| `workflow-completed.json` description | 9 |
| Reading order | 5 |
| Release flow | 4 |
| PR rules | 4 |
| Product flow diagram | 3 |
| "Deliberately not current" list (`STATUS:54-64` = `ROADMAP:149-160`) | 2 |

### 4. Decisions vs implementation

| Decision | Status in doc | Code | Verdict |
|---|---|---|---|
| SINGLE-PACKAGE-DISTRIBUTION | Accepted | matches; OIDC line goes stale with #139 | UPDATE |
| AGENT-BOOTSTRAP | Accepted | matches (`CLAUDE.md`, `.cursor/rules`) | KEEP |
| SHARED-MEMORY-3C | Accepted direction | docs only; handoff wording conflicts (§3.6) | KEEP, fix one line |
| WINDOWS-SUPPORT | Accepted | matches; line 18 goes stale with #139 | UPDATE |
| OPTIONAL-SKILL-SOURCES | Accepted | matches; cache TTL is new in #139 | UPDATE |
| VERIFY-REQUIREMENT-EVIDENCE | Accepted, but it ends "design proposal only" | code implements it | UPDATE wording |
| PROMPT-MASTER-GRILL-ME | Accepted minimal | `productProfile` is carried and shown; Ezy asks nothing itself | UPDATE wording (`:36` "proposed") |
| RESUME-RETRY-HANDLING | Accepted minimal | `--retry-of` etc. exist (`index.ts:799-833`) | UPDATE wording (`:20` "proposed") |
| CAPABILITY-CATALOG-V1-SCHEMA | Accepted | matches; fallback is new in #139 | MERGE into one capability decision |
| CAPABILITY-DISCOVERY-MANIFEST-PROVISIONING | line 4 vs line ~167 contradict each other | plan-only; manifest never written | MERGE, fix the contradiction |
| CAPABILITY-TRUST-PROVENANCE | **Proposed, "no enforcement code"** (`:4`) | **code enforces it** (`capability-policy.ts:65-137`, `contractors.ts:58-60`) | UPDATE to Accepted, then MERGE |
| ENGINEERING-ORCHESTRATOR | Proposed | "single contractor" is stale (there are 2) | ARCHIVE or decide (Q10) |
| IMPROVEMENT-PROPOSALS-GOLDEN-VALIDATION | Proposed | `proposeImprovement` is test-only, which fits | KEEP |
| SECURITY-REVIEWER-INSTALL | Proposed | nothing installed | ARCHIVE after owner answer |

### 5. Issues and PRs vs code

| Issue | Ask | Code on main | Verdict (PROPOSAL) |
|---|---|---|---|
| #73 | Benchmark pilot, 3-5 runs | Protocol only (`docs/runbooks/BENCHMARK-PILOT-PROTOCOL.md`); no runs | KEEP or CUT (Q15) |
| #74 | Smaller handoff, proven token delta | Dedupe shipped (#130); `--prompt-only` in #139; no baseline proof | MERGE into #73 |
| #77 | Stages and checkpoints | `stages` is text in the brief and handoff only (`brief.ts:255-261`) | CLOSE: minimal slice shipped |
| #80 | Contractor fits the repo | No compatibility check outside test-only `evaluateSkillCandidate` | KEEP (real gap) or MERGE into #94 |
| #85 | Trust metadata gates routing | Done (`contractors.ts:58-60`, `capability-policy.ts`) | CLOSE |
| #87 | Capability composer, manifest, provisioning | Plan-only; manifest never written | CLOSE: plan-only shipped; the rest is CUT |
| #88 | Prompt Master / Grill Me | Profile carried, nothing asked | CLOSE: minimal slice shipped |
| #93 | Orchestrator design | ADR exists (Proposed) | CLOSE: design delivered |
| #94 | Capability catalog | v1 schema and loader shipped | CLOSE (or keep with #80) |

- FACT: PR #139 has no `Closes #N` link. Its work has no issue; its authority is owner instruction (D4).
- FACT: #70 (0.1.8) has **no checks at all**. Bot PRs made with `GITHUB_TOKEN` do not trigger workflows, so #70 can only merge with admin bypass. It is built from main **without** #139, so it would ship the installer env leak.
- FACT: closed issues #78 and #81 promise more in their titles than shipped (retry metadata only; optional token/time fields only). Not urgent.
- FACT: CI on main is green since the fix after #132. CodeQL failed on 2026-12-07 while the repo was private. The npm Dependabot grouped update failed 3 times; the cause is unknown because the logs need write access.
- FACT: the ruleset requires only the two node 20/22 jobs. The Windows smoke job and the evidence job are not required, so either one can go red and the PR can still merge.

### 6. The old questionnaire (`.audit/salvage/pr135/QUESTIONS.md`) and today's decisions

#### 6a. Is "63/63 resolved" true?

- FACT: 63 questions, 63 `Status: resolved`, 63 answers, no blanks.
- FACT: **nothing was applied**. The file says it is discovery only (`QUESTIONS.md:5`).
- FACT: about 25 answers explicitly leave the scope open ("destination not inferred", "candidate not named"), so they cannot be acted on as written.
- FACT: the recording agent turned 3 free-text replies into codes: Q-002, Q-003 ("same as Q-2" was recorded as a separate IMPLEMENT), and Q-D012 ("Kill process" became DELETE).
- FACT: in 12 of the 17 CI questions the owner just confirmed the agent's recommendation.
- Status (sub-agent count; I spot-checked Q-005, Q-026, Q-C017 and Q-D012): **DONE 21, NOT DONE 24, CONFLICTS 9, OBSOLETE 4, UNVERIFIABLE 5**.

#### 6b. Old answers that conflict

| Q | Old answer | Conflicts with | Tag |
|---|---|---|---|
| Q-002/003 | IMPLEMENT the full orchestrator | Decision doc still "Proposed"; AGENTS.md §3 "not a generic multi-agent runtime" | FACT |
| Q-017 | IMPLEMENT provider routing | Q-020 (same file) says FUTURE; AGENTS.md §3 "not a model host" | FACT |
| Q-021 | IMPLEMENT automatic skill sync | AGENTS.md §5.D "do not silently install"; #139 made install stricter | FACT |
| Q-D012, Q-C002, Q-C016 | DELETE the workflow-completion process | AGENTS.md §8 requires it, and #139 regenerated it | FACT |
| Q-D002, Q-D019 | audits stay in `docs/audits/` | D14 put reports in `.audit/` | FACT |
| Q-C013 | KEEP the old branch protection | D12 replaced it with your ruleset | FACT |
| Q-C017 | KEEP token publishing as is | #139 removed `id-token: write` | FACT (small) |
| Q-026 | IMPLEMENT `--json` for plan/next | Not built; after #139 `--json` on plan/next exits 2 | FACT |

#### 6c. Old MASTER-AUDIT findings (RT-01..30)

| Status | Items |
|---|---|
| Fixed on main | RT-11, 12, 13, 14, 16, 21 |
| Fixed by #139 | RT-19, 20, 23, 24 |
| Wrong | RT-02, 10, 15. RT-01 is wrong for `recommend` but true for `plan` (§2.9) |
| Still open | RT-03 (docs), 06, 08, 09 (trust gate), 17 (provenance, by choice), 18, 22 (Node 20, by choice), 30 |
| Obsolete | RT-25, 27, 28, 29 |

#### 6d. Today's decisions vs written rules

| Decision | Breaks | Fix (PROPOSAL) | Tag |
|---|---|---|---|
| D4: one mixed PR (#139) | "One task = one branch" (`AGENTS.md` §8, `AGENT-WORKFLOW.md:76,96-100`) | Record a one-line exception in the PR body; split next time | FACT |
| D5: docs "not now" | `AGENTS.md` §5.F, and the evidence file claims `SYNC_DOCS` | Docs-sync PR right after #139 (PLAN step 3) | FACT |
| D14: `.audit/` committed | Audit rule "do not commit"; "one active audit in `docs/audits/`" | Pick one home (Q5) | FACT |
| D11 + D14 | Public repo now holds a local home-folder path in `.audit/RULES.md`, `.audit/BRANCHES.md`, `.audit/salvage/pr135/MASTER-AUDIT.md` (`grep`) | Scrub before #139 merges | FACT |
| D11 | Commit `804d266` (the #136 transcript) is not on main | ASSUMPTION: GitHub keeps `refs/pull/136/head`, so it stays readable by SHA | ASSUMPTION |
| D6: keep Node 20 | Node 20 is end-of-life; old RT-22 | Fine as a choice; set a date (Q8) | FACT |
| D9: "integrate" lifecycle | `AGENTS.md:153` "not the controlling pipeline"; `lifecycle-boundary.test.ts` asserts the boundary | Needs a new accepted decision before any wiring (Q9) | FACT |
| D12: 1 approval + admin bypass | Nothing written; with a solo maintainer the approval is a speed bump only | Fine; consider requiring the Windows and evidence jobs (Q22) | PROPOSAL |
| D12 | Required check names are tied to the `check` job name in `ci.yml` | Renaming that job breaks merging; note it in `CI.md` | FACT |
| D13 | `codeql.yml` skips only while private; the repo is public now, so it runs. The PR text "skipped while private" is stale | Update the #139 PR text | FACT |
| D3: wait on #70 | The `STATUS.md:97` rule "after all issues resolved" | Replace the rule with "after #139 and a refreshed changelog" (Q17) | FACT |

### 7. Ideas from old docs (captured before any deletion)

The sub-agent captured 57 ideas from the archive, research, history and salvage, with code evidence for each. The ones still worth doing:

| Idea | Source | On main? | Tag |
|---|---|---|---|
| `--json` and `schemaVersion` on plan/next/brief | FOLLOW-UP-WORK-PLAN #2, OPUS audit (history `fe8890c^`) | No (`--json` only on `compare` and `capability plan`) | FACT; PROPOSAL (Q14) |
| Test that `skills/ezy/SKILL.md` names every shipped command and no removed one | FOLLOW-UP #11 | No | PROPOSAL, small |
| Typecheck the test files | FOLLOW-UP #8 | No (`tsconfig.json:9` excludes `*.test.ts`) | FACT |
| Docs contradiction gate (`docs:check`) | FOLLOW-UP #6 | No | PROPOSAL; becomes the doc cap in STAY-FIXED |
| Exit-code contract written down (0/1/2) | FOLLOW-UP #17 | #139 uses exit 2; not written down | PROPOSAL, tiny |
| One selector, not two | OPUS R3 | No: `recommend.ts:7` caps at 3, `select.ts:6` caps at 4 | FACT |
| "Ezy must say no" states (no safe candidate, security blocked) | handoff §11 | No | PROPOSAL |
| Network off by default (opt in) | FOLLOW-UP #5 | No: network is on unless `--local-only` (`index.ts:173`) | FACT; decision (Q18) |
| `plan` should not write `.ezy/brain.json` silently | FOLLOW-UP #12 | No (`plan.ts:225`) | FACT; decision (Q19) |
| Intent intake (`--clarify`) via `buildIntentIntake` | FOLLOW-UP #18, issue #88 | No (test-only) | Tied to Q9 |

#### Features that exist only in old docs (not in code)

All are FACT, proven missing by `git grep` on origin/main:

1. JSON plan/handoff receipts (`plan.json`, `handoff.json`)
2. `ezy coverage` gap report
3. `.ezy/steps.json` per-step mapping
4. Trust artifacts (`.ezy/trust/*.json`) and version-aware trust
5. T0-T4 trust ladder (the code uses different tier names; the code wins)
6. Recommendation states such as "insufficient evidence", "study only" and "security blocked"
7. README discovery crawl (should stay absent: unvetted crawling)
8. `docs:check`, `release:check`, repo size gate, property tests, replay ("cassette") tests
9. Shadowed-skill report
10. `ezy brain validate`
11. Bare `ezy "<outcome>"`
12. Codex marketplace plugin, soft-C agent spawn, trusted auto-install
13. Benchmark pilot results
14. Runtime skill evaluator, skill spec and improvement proposal (lifecycle, test-only)
15. Provisioning that really installs (`autoRunAllowed` is always false)

#### Archive text that can mislead an agent

- FACT: 6 archived specs say "Status: approved" with no HISTORICAL banner.
- FACT: 9 archived work plans keep unchecked boxes (phase6 has 44) and have no status line.
- FACT: `archive/work-plans/README` calls FOLLOW-UP-WORK-PLAN "superseded by the canonical audit". It is not; about 15 of its ideas are still open.
- FACT: the handoff numbers Phase 7 as "Verification", but ROADMAP has Phase 7 = Project Brain.
- FACT: the handoff's T0-T4 trust ladder conflicts with the code's `TrustTier`.
- FACT: `runbooks/SKILL-CAPABILITY-SAFETY-REVIEW-PASS.md` cites 3 files that do not exist on main (`apps/cli/src/install.ts`, `adapter.ts`, `external-skills.ts`).
- FACT: `runbooks/R24-HANDOFF-OVERHEAD-EVIDENCE.md` uses `--json` on plan/next/brief and `verify --yes`. Both break after #139.
- FACT: the salvaged caveman audit says `dist/` is committed. It is not on main (`git ls-tree` count = 0).

### 8. Verdict per doc

Target: **about 25 current docs** (from 67). No new doc unless it replaces two.

#### Current docs

| Path | Lines | Verdict | Reason |
|---|---|---|---|
| AGENTS.md | 298 | UPDATE (absorb AGENT-WORKFLOW) | one agent entry point; drop the stale audit link; trim the reading list |
| docs/AGENT-WORKFLOW.md | 271 | MERGE → AGENTS.md | duplicates AGENTS §5 and §8 |
| CLAUDE.md | 8 | KEEP (fix the import after the merge) | thin adapter |
| README.md | 124 | UPDATE | one status line plus links; drop the audit row |
| CONTRIBUTING.md | 58 | UPDATE (absorb BUILDER-SKILLS) | human dev setup; shrink the PR-rule copy |
| docs/BUILDER-SKILLS.md | 53 | MERGE → CONTRIBUTING | dev setup |
| CHANGELOG.md | 163 | KEEP | generated |
| .github/PULL_REQUEST_TEMPLATE.md | 60 | KEEP | required |
| docs/ROADMAP.md | 165 | UPDATE (absorb STATUS and the idea list) | the only owner of phase status |
| docs/STATUS.md | 101 | MERGE → ROADMAP | same facts; stale issue lines and #70 rule |
| docs/MVP-SPECIFICATION.md | 238 | UPDATE | behaviour owner; stale after #139; drop the per-phase copy |
| docs/HOW-IT-WORKS.md | 91 | MERGE → ARCHITECTURE | third copy of the flow |
| docs/architecture/ARCHITECTURE.md | 122 | UPDATE | absorbs HOW-IT-WORKS and CAPABILITY-MODEL |
| docs/architecture/CAPABILITY-MODEL.md | 47 | MERGE → ARCHITECTURE | stale Superpowers row |
| docs/architecture/SECURITY-MODEL.md | 46 | UPDATE (absorb a 1-page trust excerpt from the handoff) | the only security doc |
| docs/architecture/FUTURE-ECOSYSTEM.md | 477 | UPDATE (trim; absorb PRODUCT-DIRECTION, INTEGRATIONS, INTEGRATION-STRATEGY) | one vision doc |
| docs/PRODUCT-DIRECTION.md | 247 | MERGE → FUTURE-ECOSYSTEM | overlapping vision |
| docs/INTEGRATIONS.md | 102 | MERGE → FUTURE-ECOSYSTEM | duplicate pair |
| docs/architecture/INTEGRATION-STRATEGY.md | 42 | MERGE → FUTURE-ECOSYSTEM | duplicate pair |
| docs/architecture/SHARED-EVIDENCE-LEARNING.md | 267 | ARCHIVE | proposal; nothing built |
| docs/architecture/README.md | 25 | DELETE | index of a folder that shrinks to 3 files |
| docs/CI.md | 59 | UPDATE (absorb both release docs) | stale after #139 |
| docs/RELEASE-PUBLISHING.md | 32 | MERGE → CI.md | 4th copy of the release flow |
| docs/RELEASE-CHECKLIST.md | 66 | MERGE → CI.md | same |
| docs/DEPENDABOT-TRIAGE.md | 48 | ARCHIVE | dated 11-28 snapshot |
| docs/0.1.8-EXECUTION-WORKPATH.md | 345 | ARCHIVE | old plan; baseline `5f9ed06` |
| docs/R1-PHASE-AUTHORITY-DECISION-PACKET.md | 103 | ARCHIVE | superseded by PR #105 |
| docs/R3-ISSUE-TRACKER-RECONCILIATION.md | 73 | ARCHIVE | dated snapshot |
| docs/audits/FULL-REPOSITORY-AUDIT-DEEPSEEK-…-2026-11-27.md | 134 | ARCHIVE | says Phase 8 current |
| docs/convo/README.md | 233 | ARCHIVE (merge in archive/conversations/README) | self-labelled historical |
| docs/handoff/MAKE-IT-EZY-HANDOFF.md | 2826 | ARCHIVE after extracting ~1 page of trust principles | context only; ideas captured in §7 |
| docs/handoff/README.md | 38 | DELETE | copy of the reading order |
| docs/ezy-routing/LOCAL-AI-MODEL-ROUTING.md | 206 | ARCHIVE or move out of the repo (Q24) | your local setup, not the product |
| docs/runbooks/SKILL-CAPABILITY-SAFETY-REVIEW-PASS.md | 121 | UPDATE (fix 3 paths) | reusable process |
| docs/runbooks/BENCHMARK-PILOT-PROTOCOL.md | 96 | KEEP if #73 stays, else ARCHIVE (Q15) | protocol for #73 |
| docs/runbooks/R24-HANDOFF-OVERHEAD-EVIDENCE.md | 91 | ARCHIVE | one-off; commands break after #139 |
| docs/skill-scan/* (6 .md) | ~620 | ARCHIVE | research workspace |
| docs/decisions/README.md | 54 | UPDATE | fix the status rows |
| docs/decisions/* (15) | | see §4 | merge the 5 capability decisions into 1 (`DECISION-CAPABILITY-SYSTEM.md`, replaces 4) |
| skills/ezy/SKILL.md | 68 | KEEP (#139 edits it) | shipped adapter |
| skills/builder-skill-router, skills/ci-before-push | 63, 45 | KEEP | dev aids |
| apps/cli/README.md, packages/core/README.md | 14, 5 | KEEP | npm pages |
| catalog/README.md | 21 | UPDATE | bundled fallback |
| catalog/skills/*/SKILL.md (5) | 8 each | KEEP | data, not docs |
| graphify-out/GRAPH_REPORT.md | 820 | KEEP generated, or untrack (Q23) | stale since 12-01 |

#### Archive, research, salvage

| Path | Verdict | Reason |
|---|---|---|
| docs/archive/README.md, EXECUTION-HISTORY.md, audits/README.md | KEEP | the only index and history of deleted material |
| docs/archive/handoff/README.md | KEEP, fix the wording | keeps the "retained conclusions" |
| docs/archive/specs/* (12 + index) | KEEP + add a one-line HISTORICAL banner | design rationale; "approved" misleads |
| docs/archive/work-plans/superpowers/* (11) | DELETE | task checklists for shipped phases; no unique ideas; in git history |
| docs/archive/work-plans/FOLLOW-UP-WORK-PLAN-2026-11-25.md | MERGE → ROADMAP "Ideas" list, then DELETE | its open ideas are captured in §7 |
| docs/archive/work-plans/README.md | DELETE (with the plans) | |
| docs/archive/ARCHITECTURE-EXPLAINED.md | DELETE | non-English explainer duplicating HOW-IT-WORKS |
| docs/archive/conversations/README.md | MERGE → archived convo README | same chats summarised twice |
| docs/research/PROJECT-COMPARISON + REFERENCE-DIRECTORY | MERGE into one, marked stale since 2026-11-05 | same 24 projects |
| docs/research/RESEARCH-INVENTORY.md | KEEP + banner | the only build/reuse/integrate decisions |
| docs/research/REANALYSIS-2026-11-05.md, SKILL-SCAN-CORPUS-PLAN.md | DELETE | snapshot; cleanup already done |
| docs/research/skills-to-verify.json | ARCHIVE | 71 unverified entries; seed only |
| .audit/salvage/pr135/* | KEEP until Q1 is answered, then DELETE | old answers verified in §6 |
| .audit/salvage/caveman/* | DELETE after Stage 3 | covered by this audit and by #139 |
| .audit/salvage/codex-cli-stabilization/* | DELETE | tasks 1 and 4 are on main; tasks 2 and 3 were checked here (§2.9, §2.10) |

#### Resulting structure (PROPOSAL, 25 current docs)

```
AGENTS.md  CLAUDE.md  README.md  CONTRIBUTING.md  CHANGELOG.md
.github/PULL_REQUEST_TEMPLATE.md
docs/ROADMAP.md  docs/MVP-SPECIFICATION.md  docs/CI.md
docs/architecture/{ARCHITECTURE,SECURITY-MODEL,FUTURE-ECOSYSTEM}.md
docs/decisions/README.md + about 8 decisions
docs/runbooks/SKILL-CAPABILITY-SAFETY-REVIEW-PASS.md
skills/{ezy,builder-skill-router,ci-before-push}/SKILL.md
apps/cli/README.md  packages/core/README.md  catalog/README.md
```

### 9. Not covered

- The sub-agents read FUTURE-ECOSYSTEM, PRODUCT-DIRECTION, SHARED-EVIDENCE-LEARNING, INTEGRATIONS, the handoff body and the skill-scan docs only at the head. Verdicts on those rest on size and banner: ASSUMPTION.
- The evidence-file key list in `MVP:172` was not checked key by key.
- The chat behind the old 63 answers was not re-read.
- Nothing was run (no CLI, no tests) in this stage.

---

## 5. Stage 0: branch actions taken

### Actions taken 2026-12-08 (on user decision)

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

#### CodeQL failure (item 6)

- FACT: `gh run list --workflow codeql.yml`: last success 2026-12-07 07:22 UTC (PR #135, also `main` push 2026-12-06 10:27). Every run from 2026-12-07 08:29 UTC on fails, starting with `trash`, which changed docs only.
- FACT: failed log (run 47858000372) ends with `##[error] … Code scanning is not enabled for this repository.`
- FACT: `gh api repos/{owner}/{repo}` → `"visibility":"private"`. `gh api …/code-scanning/default-setup` → HTTP 403 "Code scanning is not enabled".
- ASSUMPTION: the repo was switched from public to private between 07:22 and 08:29 UTC on 2026-12-07. On private repos, code scanning needs GitHub Advanced Security. The audit log was not checked.
- Not a code problem. ASSUMPTION: PRs #138 and #139 are not at fault for this check.
- PROPOSAL (your call): make the repo public again, turn on Advanced Security, or skip/remove the CodeQL job while private.
- FACT (side note): the log also warns CodeQL Action v3 is deprecated in December 2026; `codeql.yml` should move to v4.

---

## 6. Features in plain words

This is what Ezy does today on `main` (FACT, Stage 1 (§3) §1). ⚠ marks a known gap.

| Command | Plain words |
|---|---|
| `ezy help`, `ezy version` | Shows the commands, or the installed version |
| `ezy doctor` | Checks your machine: Node, pnpm, git, and whether the skill sites can be reached |
| `ezy analyze` | Looks at your project: package manager, frameworks, git |
| `ezy search <words>` | Finds skills on your machine, in the bundled list, on skills.sh and on GitHub |
| `ezy inspect <skill>` | Reads an installed skill and warns about risky words. ⚠ The scan is keyword-only |
| `ezy recommend <words>` | Search plus scoring: what to use, what is optional, what to skip |
| `ezy brief "<goal>"` | Tells your AI agent how to write a short research brief before planning |
| `ezy plan "<goal>"` | Picks the smallest set of skills and contractors for the goal. ⚠ Also saves project memory |
| `ezy next "<goal>"` | The same as plan, plus a ready-to-paste prompt for your AI agent. `--prompt-only` (after #139) prints just the short version |
| `ezy install <skill>` | Shows what will be installed, asks, then installs with a pinned installer. After #139 it needs `--source` when the name is ambiguous, and it hides your secrets from the installer |
| `ezy brain` / `refresh` / `enrich` | Small project memory in `.ezy/brain.json` that the agent can read next time |
| `ezy verify "<goal>"` | Checks whether the work met the goal and saves a record. ⚠ It needs an evidence file to say PASS; running tests alone never gives PASS |
| `ezy verify export` | Copies all verify records into one file |
| `ezy compare a b` | Shows what changed between two verify records |
| `ezy capability plan` | Lists the tools a project would need and the install commands, but never runs them |
| `ezy update` | Updates Ezy itself from npm, asking first |
| Contractors | Hands bigger jobs to a known workflow (Superpowers, or deep-research for research) when the trust level allows it |
| Skill adapter (`skills/ezy/SKILL.md`) | Teaches Claude, Codex and others how to call Ezy and keep building afterwards |
