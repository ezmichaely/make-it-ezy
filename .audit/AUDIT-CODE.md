# Stage 1 — Code-only audit

Date: 2026-12-08. Target: **code at `origin/main` = `6f0a8b2`** (after #138 merged). No docs, README, AGENTS.md or issues were used as evidence.

**Start state (FACT, per RULES.md):** checkout branch = `task/verify-proof-hardening` — **not main**. `git status` clean except untracked/committed `.audit/`. The checkout differs from `origin/main` in 12 files (PR #139). Those files were read with `git show origin/main:<path>`; all other files from disk (identical to origin/main).

**Method.** Three read-only sub-agents (Sonnet) swept features, security/bugs, and dead code/tests. CI and token overhead were read in the main session. Nothing was executed.

**Evidence marks.**
- ✔ = re-checked in the main session against `origin/main` source.
- FACT without ✔ = cited by a sub-agent with file:line, not re-checked.
- Line numbers: `IDX` = `apps/cli/src/index.ts` at origin/main (1468 lines). `CORE` = `packages/core/src`.
- "Fixed on #139" means the open PR #139 changes it. It is NOT in main.

---

## 1. Features

The CLI has 16 entry points, dispatched by a plain if-chain in `IDX:1245-1446`. Unknown command → help + exit 1.

### Solid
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

### Needs work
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

### Broken
| Feature | Why | Evidence |
|---|---|---|
| `capability plan` and plan's `catalogMatches` **in user projects** | The capability catalog is looked up only at `<userProjectRoot>/catalog/capabilities.v1.json`. The packaged copy (`dist/catalog`, copied by prepare-package.mjs) is never searched for it. Curated *skills* are found next to the installed package, but the capability catalog is not. In any real user project, catalog matches are always empty unless `--catalog` is passed. Load errors are swallowed (`catch { return null }`) | ✔ capability-catalog.ts:154-166 (om); plan.ts:184; prepare-package.mjs:48-52; load-curated-skills.ts:10-16 |
| Project root detection | `findProjectRoot` returns the nearest ancestor with `.agents/skills` or `pnpm-workspace.yaml` **anywhere up the tree**, before a nearer `package.json`. **`~/.agents/skills` exists on this machine** (✔ `ls`), so any project under `~` without its own `.agents/skills`/workspace file resolves to `~`. Then `install` targets `~/.agents/skills`, `.ezy/` goes to `~/.ezy`, and `verify --run` runs scripts in `~` | ✔ find-project-root.ts:20-36 |

### Missing
- FACT: no way to create a capability manifest from the CLI. `capability` has only `plan`; `saveCapabilityManifest` has no caller.
- FACT: no command runs or applies a skill ("Skill execution is not in this slice", IDX:111, install.ts:72). ASSUMPTION: deliberate.

### Unclear
- FACT: `lifecycle.ts` exports `buildIntentIntake`, `evaluateSkillCandidate`, `composeSkillSpec`, `aggregateEvidence` and `proposeImprovement`. Only tests use them; only `evaluateOutcome` is live (via verify). Unclear whether these are a planned API or dead code.
- FACT: `capability-provision` builds install commands but always sets `autoRunAllowed: false`. It is a plan-only feature with no execute step.

---

## 2. Security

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

## 3. Bugs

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

## 4. Dead code and test gaps

### Dead or duplicated code
- ✔ `shouldUseSuperpowers` (contractors.ts:65): exported (index.ts:46), never called, not even by tests.
- FACT: five `lifecycle.ts` functions are used only by tests (see Unclear). Most of `lifecycle-types.ts` exists only for them.
- FACT: `saveCapabilityManifest` has no caller. `autoRunAllowed` is always `false`.
- ✔ The installer pin `skills@1.9.1` is written in **3 places**: install.ts:23, capability-provision.ts:91, format.ts:105. A bump in one misses the others.
- FACT: contractor data is defined twice, in contractors.ts:25-46 and catalog/capabilities.v1.json, with nothing keeping them in sync.
- FACT: `isRecord` is redefined in 5 files (+ `asRecord` in the CLI); `asString`/`asEnum` validators overlap.
- FACT: `packages/core/src/index.ts` exports far more than `apps/` imports (about 35 names used). PROPOSAL: shrink it to the used surface.

### Test map (summary)
- **Thorough:** handoff, brief, verify CLI paths (~15 subprocess cases).
- **OK:** search, select, plan, requirements, install (injected spawn), inspect, capability-*, lifecycle, brain.
- **Thin or none:** `is-git-repo.ts`, `load-local-skills.ts` (indirect only), `search-cache.ts`, `search-remote.ts`, `capability-provision.ts`, `apps/cli/src/select.ts`, most `format*` functions, `update.ts` spawn paths, `scripts/bootstrap-global-skills.mjs`, `link-builder-skills.mjs`, `clean-builder-skill-links.mjs`, `apps/cli/scripts/prepare-package.mjs`.

### Riskiest gaps (no test touches the dangerous part)
1. `ezy update`: npm spawn, `--yes`/non-TTY gating, failure path.
2. Dev scripts that `rmSync` skill directories.
3. `prepare-package.mjs`, the release packaging path. It is only exercised by the CI pack smoke.
4. Real `npx` install, the Windows `shell:true` branch, the TTY picker.
5. Search-cache corrupt / prune / write-failure branches.
6. Verify script error and timeout paths.

### Weak tests
- ✔ `runs doctor` (cli.test.ts:197) hits the real network and passes anyway, because source failures don't fail `ok`.
- ✔ The version test hard-codes `make-it-ezy@0.1.7` (cli.test.ts:330), so it **will break when release PR #70 merges**. ASSUMPTION: the release-please bump changes the version the test reads.
- FACT: CLI tests inherit the real `HOME` and env tokens; none set HOME. Combined with the `findProjectRoot` issue, tests run under this user's home could resolve to `~`.
- FACT: `lifecycle-boundary.test.ts` greps source text for the word "lifecycle". `bootstrap-adapters.test.ts` asserts doc text. `install-plan-once.test.ts` checks mock call counts only.

---

## 5. CI workflows (read in main session) ✔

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

## 6. Token overhead (code reading only, no benchmarks) ✔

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

## Not covered

- Nothing was executed (no test run, no CLI run, no benchmark). Several "FACT" rows from sub-agents were not re-checked (marked without ✔).
- `skills/builder-skill-router` and `skills/ci-before-push` were not audited (dev aids).
- Behavior on Windows is inferred from code only.
