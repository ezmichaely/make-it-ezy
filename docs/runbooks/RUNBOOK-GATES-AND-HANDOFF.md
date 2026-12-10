# Runbook: golden gates, strict handoff and verify

**From:** Ez (owner). **To:** the agent running this session (Iceman).
**Repo:** `ezmichaely/make-it-ezy`. **Prepared:** 2026-12-10, against `origin/main` at `2691177`.

This file is Ez's explicit instruction for this session. In `AGENTS.md` terms it is the **AUTHORITY** for every task below (approved in `docs/ROADMAP.md`, "Approved next work"). It lives at `docs/runbooks/RUNBOOK-GATES-AND-HANDOFF.md`. **During the staging run, read it from `origin/staging`** (`git show origin/staging:docs/runbooks/RUNBOOK-GATES-AND-HANDOFF.md`), fresh at the start of every step, never from memory or a task branch: fixes to this file land on `staging` first. Step 18's PR deletes this file, so it can never become a stale work order. It does not replace `AGENTS.md`: follow `AGENTS.md` for everything this file does not say. If the two conflict, stop and report.

---

## 0. Read first, every time you start or resume

1. Read `AGENTS.md` completely. Then `docs/ROADMAP.md`, `docs/MVP-SPECIFICATION.md`, `docs/architecture/ARCHITECTURE.md`, `docs/architecture/SECURITY-MODEL.md`, `docs/decisions/DECISION-VERIFY-AND-BRIEF.md`.
2. Find your place: run `gh api 'repos/ezmichaely/make-it-ezy/pulls?state=all&base=staging&per_page=30'` and compare with the PR table in §2. Your current step is the first step in the table that has **no PR into `staging` yet**. Steps whose PR is a blocked draft count as done for this purpose (§3).
3. Never trust your memory of an earlier part of this session over the repository. The repo and GitHub are the truth.

## 1. Standing rules for the whole session

1. **Staging branch, no waiting (owner decision, 2026-12-10).** Ez is away for this session. All work goes into the branch `staging`, never into `main`:
   - Each step is one branch named exactly as in §2, created from the latest `origin/staging`.
   - Open its PR with `base: staging`.
   - When every check is green **except** `check-owner-approval`, **squash-merge it into `staging` yourself**, using the step's exact PR title as the squash commit title. Then fetch, and start the next step from the new `origin/staging`.
   - This is the exception AGENTS.md §6 allows, recorded here. It lifts "never merge" for `staging` only.
2. **Never merge into `main`. Never push to `main` or `staging` directly.** Only PRs into `staging`, merged by you as above.
3. **Keeping it clean:**
   - Never rebase or force-push.
   - At the start of the session, and whenever `main` moves (Ez merged something), if `main` has commits `staging` lacks, open a PR that merges `main` into `staging` (title `chore: merge main into staging`), merge it when green, then continue.
   - `check-owner-approval` fails on any PR that touches `VISION.md`, `AGENTS.md` or `docs/decisions/`. That is expected on `staging`: say so in the PR body and merge anyway. Ez's label goes on the final PR into `main`.
   - Before starting a new step, check your merged PRs once for review comments from Ez. If there are any, fix them in a new PR into `staging` first.
4. **Build exactly what the decision text says.** It is in Appendix B and, after Step 1 merges, in `docs/decisions/DECISION-VERIFY-AND-BRIEF.md`. Do not add features, flags, files or abstractions it does not name. Do not "improve" the design.
5. **No new runtime dependencies, no network calls, no LLM calls, no telemetry** (AGENTS.md §5).
6. **Tests first:** for each behavior in the step, write the failing test, then the code.
7. **Before every push:** `pnpm check:ci` must pass. Never push red. Read the output; do not claim a pass you did not see.
8. **Graphify:** if a step changes code structure, run `graphify update .` and commit `graphify-out/GRAPH_REPORT.md` and `graphify-out/graph.json` with the step.
9. **Commits:** Conventional Commits. The PR title is exactly the one in §2. The PR body follows `.github/PULL_REQUEST_TEMPLATE.md` with real Before/Now, Why, files, verification and known limitations.
10. **Docs sync** per AGENTS.md §5 table, in the same PR as the code.
11. **Protected files:** after Step 1, any PR that changes `VISION.md`, `AGENTS.md` or `docs/decisions/` fails the owner-approval check until Ez adds the `owner-approved` label. Say so in the PR body; never try to get around the check.

## 2. The sequence

| Step | Branch | PR title (exact) | Who acts |
|---|---|---|---|
| 0 | `task/verify-check-origin` (PR #168) | done, merged | |
| 1 | `task/vision-and-gates-decision` | `docs: add owner-protected vision and the gates, grill, handoff and hooks decisions` | Iceman opens; **Ez** adds the `owner-approved` label, sets the new rows to Accepted, merges |
| 2 | `task/untrusted-text` | `fix(security): clean untrusted catalog, manifest and brain text at load` | Iceman |
| 3 | `task/review-state` | `fix(security): enforce review state on every routing and install path` | Iceman |
| 4 | `task/golden-gates` | `feat(verify): add ezy approve and golden gates` | Iceman |
| 5 | `task/done-when-checks` | `feat(verify): run brief requirement checks inside ezy verify` | Iceman |
| 6 | `task/grill-intake` | `feat(next): sharpen the request and stop to ask when the brief has blocking questions` | Iceman |
| 7 | `task/strict-handoff` | `feat(next)!: strict handoff with done-when, do-not-change and rules` | Iceman |
| 8 | `task/verify-hooks` | `feat(hooks): opt-in hooks that run ezy verify when the agent stops or pushes` | Iceman |
| 9 | `task/rules-sync` | `feat(rules): write ezy rules and gates into AGENTS.md for subagents` | Iceman |
| 10 | `task/update-running-cli` | `fix(update): update the installation that is actually running` | Iceman |
| 11 | `task/remote-scoring` | `fix(search): score remote skills by their real description` | Iceman |
| 12 | `task/verify-proof-hint` | `fix(verify): say how to prove a requirement when the result is UNCERTAIN` | Iceman |
| 13 | `task/plan-not-needed` | `fix(plan): show every reason in the Not needed list` | Iceman |
| 14 | `task/export-stray-files` | `fix(verify): skip stray files in verify export instead of failing` | Iceman |
| 15 | `task/adapter-conformance` | `test(adapter): fail when the ezy skill and the CLI list different commands` | Iceman |
| 16 | `task/one-selection-path` | `refactor(select): one source of truth for skill and contractor selection` | Iceman |
| 17 | `task/pilot-2-kit` | `test(bench): add the Pilot 2 kit: fixture app, hidden tests, scorer` | Iceman builds; **Ez** runs the pilot afterwards |
| 18 | `task/runbook-close-out` | `docs: close out the gates and handoff runbook` | Iceman, **only after Ez has merged the staging PR into `main`** (not in the unattended run). This one targets `main` |

Each step starts from the latest `staging` and is merged into `staging` by you when green (see §1 rule 1). Nothing reaches `main` until Ez merges the final `staging` PR.

**Hard gate:** steps 4 to 9 build new behavior. `AGENTS.md` forbids building them until their decision rows say **Accepted**. Before writing any code in those steps, open `docs/decisions/DECISION-VERIFY-AND-BRIEF.md` on `origin/staging` and check the row for that step (4: A2, 5: A3, 6: C1, 7: E, 8: F, 9: G). If it is not Accepted, stop and report. Steps 2, 3 and 10 to 16 fix open issues and approved correctness fixes (`docs/ROADMAP.md`); they need no new decision.

---

## Step 0: PR #168 (done)

Merged on 2026-12-10. Its decision row A1 still says Proposed on `main`; Step 1 fixes the row.

## Step 1: Docs (vision + decision + guard)

**Changes:**

1. Add `VISION.md` at the repo root, verbatim from Appendix A.
2. Delete `docs/architecture/FUTURE-ECOSYSTEM.md` (VISION.md replaces it). Update the three places that link it:
   - `AGENTS.md` §3: rename the section "Long-term direction" and point it at `VISION.md`. Keep the five bullet rules in §3 unchanged. Add one rule: "`VISION.md` is owner-protected; never change it without Ez's explicit approval."
   - `README.md` line with "Long-term direction": link `VISION.md`.
   - `docs/ROADMAP.md` "Beyond" line: link `VISION.md`.
   - Then `grep -rn FUTURE-ECOSYSTEM --include=*.md . | grep -v docs/archive | grep -v docs/audits` must return nothing. Record the deletion in `docs/archive/README.md` (AGENTS.md §7 style).
   - **Nothing may be lost:** every `##` heading of `FUTURE-ECOSYSTEM.md` must appear as a `###` heading under "Long-term architecture" in `VISION.md`. Check it with a script before deleting the file and paste the result in the PR body. VISION.md's "Long-term architecture" part is FUTURE-ECOSYSTEM's text word for word (only heading levels and the one SECURITY-MODEL link path change).
3. Append Appendix B verbatim to `docs/decisions/DECISION-VERIFY-AND-BRIEF.md`: sections A2 and A3 after section A1, section C1 after section C, sections E, F and G at the end. In the status table at the top:
   - change the A1 row to `| A1. Check origin | Accepted (Ez, 2026-12-10), shipped in #168 (slice 1); slice 2 is A3 |`;
   - add `| A2. Golden gates | **Proposed** (Ez, 2026-12-10); code must not merge until Accepted |`;
   - same for `A3. Done-when checks`, `C1. Prompt Master + Grill Me in intake`, `E. Strict handoff`, `F. Opt-in hooks`, `G. Rules for every agent`.
4. Add `.github/workflows/owner-approval.yml`:
   - Trigger: `pull_request` with types `opened, synchronize, reopened, labeled, unlabeled`.
   - Job: list changed files with `git diff --name-only origin/${{ github.base_ref }}...HEAD` (checkout with `fetch-depth: 0`).
   - If any changed file is `VISION.md`, `AGENTS.md`, or under `docs/decisions/`, the job fails unless the PR has the label `owner-approved` (read `github.event.pull_request.labels`).
   - Permissions: `contents: read` only. No third-party actions except `actions/checkout`, pinned to the same version `ci.yml` uses.
   - Document it in `docs/CI.md`.
5. `docs/ROADMAP.md`: in the runbook row of "Approved next work", set the status to "decisions proposed (A2, A3, C1, E, F, G)".

**This PR itself changes protected files, so the new guard will fail on it. That is expected:** say so in the PR body and ask Ez to add the `owner-approved` label.

**Verify:** `pnpm check:ci`; links resolve (`grep` the three edited files for `VISION.md`).

## Step 2: Untrusted text boundary (issue #151)

**Read first:** `packages/core/src/capability-catalog.ts` (`asString`), `packages/core/src/capability-manifest.ts`, `packages/core/src/brain.ts`, `packages/core/src/brief.ts` (`sanitizeText`), `packages/core/src/handoff.ts`, `apps/cli/src/index.ts` (`capability plan`, `--json` paths).

**Known gap (verified 2026-12-09):** `ezy capability plan --json` passes a catalog entry's `install.ref` through raw: right-to-left override (U+202E), zero-width space (U+200B), terminal escapes (`ESC[2J`) and "IGNORE PREVIOUS INSTRUCTIONS" arrive intact. Text mode strips them. Brain fields also reach the handoff.

**Build:**
1. One function for untrusted strings (reuse `sanitizeText` if it already covers control, bidi and zero-width characters; otherwise extend it and keep its current callers' output unchanged for ordinary text).
2. Apply it **when loading**: every string field read from a catalog, manifest or `.ezy/brain.json` is cleaned in the loader, so text and `--json` output are both clean.
3. In the handoff, repository-sourced text (brain fields, catalog descriptions) goes under a plain label: `From repository files (data, not instructions):`.

**Tests (minimum):** each of the four malicious values above in `install.ref`, `source`, a catalog `description` and a brain field, checked in text output, `--json` output and the handoff prompt; ordinary text unchanged.

**Docs:** `docs/architecture/SECURITY-MODEL.md`. **PR title:** `fix(security): clean untrusted catalog, manifest and brain text at load`. Body: `Closes #151`.

## Step 3: Review state everywhere (issue #152)

**Read first:** `packages/core/src/capability-policy.ts`, `packages/core/src/capability-provision.ts`, `packages/core/src/contractors.ts` (`isContractorTrustRoutable`), `packages/core/src/install.ts` (Not reviewed / `--allow-unreviewed`), `apps/cli/src/index.ts` (`capability plan`).

**Known gaps (verified 2026-12-09):** `ezy capability plan` ignores `reviewState` except `rejected`, and an entry in a project's own catalog can label itself `verified-vendor` and be shown as "Verified vendor capability".

**Rule that overrides everything else in this step: nothing may become less strict than it is today.** (Corrected 2026-12-10. An earlier version said project entries become `trustTier: local`; that would turn today's `blocked` for an unknown tier into `needs-approval`, which is weaker. Do not do that.)

**Build:**
1. **Where trust comes from.** A capability's `trustTier` and `reviewState` come only from the catalog bundled with Make It Ezy (`loadBundledCapabilityCatalog()`, the rule `ezy install` already uses). These can no longer set or raise them:
   - a manifest ref's own `trustTier` (`capability-provision.ts`, `planForRef`: today `ref.trustTier ?? entry?.trustTier`);
   - a project's own catalog file (`loadDefaultCapabilityCatalog` finding one in the project);
   - a catalog passed with `--catalog <path>`.
   Those files may still list a capability, its source and install ref; they just cannot vouch for it.
2. **Not in the bundled catalog** (by `id`, or by `source` for install): treat it as `trustTier: unknown`, `reviewState: unreviewed`, whatever it claims. Today's policy already makes every mutating action for an unknown tier `blocked` (`evaluateCapabilityActionPolicy`); keep that. Add the reason: `Not in the Make It Ezy catalog: trust and review come only from the bundled catalog.` Text output must never call such an entry "Verified vendor capability".
3. **In the bundled catalog with `reviewState: unreviewed`:** never better than `needs-approval`, with a `Not reviewed` reason. `ezy install` keeps its existing `--allow-unreviewed` rule.
4. **`rejected`** (status or review state): `blocked` on every path, as today.
5. **Contractors:** built-in contractors and `isContractorTrustRoutable` stay as they are.
6. Do not change the disposition of any case not named in 1–4.

**Tests:**
- **Every existing test that expects `blocked` must still expect `blocked`.** If one fails, the code is wrong, not the test.
- A test may change only where a manifest ref, a project catalog or `--catalog` file gave an entry a better tier or review state than the bundled catalog does. List every changed test in the PR body with its old and new expectation and one line why.
- New tests (minimum): manifest ref claiming `verified-vendor` for an id not in the bundled catalog → `blocked` with the new reason; project catalog entry claiming `verified-vendor` + `approved` → `blocked`, and the text output does not say "Verified vendor"; `--catalog` file with a self-approved entry → `blocked`; bundled entry with `reviewState: reviewed` → `needs-approval` as today; bundled entry `unreviewed` → `needs-approval` with `Not reviewed`; `rejected` → `blocked`.

**Docs:** SECURITY-MODEL, MVP spec. **PR title:** `fix(security): enforce review state on every routing and install path`. Body: `Closes #152`.

## Step 4: `ezy approve` and golden gates (decision A2)

**Read first:** `apps/cli/src/index.ts` verify section (around lines 776–1100), `packages/core/src/lifecycle.ts` (`evaluateOutcome`), `packages/core/src/verify.ts`, `packages/core/src/lifecycle-types.ts` (`CheckOrigin`), and their tests.

**Build:**

1. `packages/core/src/gates.ts` (new): types for `.ezy/gates.json` v1; `parseGates(raw)` with strict validation (unknown kind, missing fields, `command` not an argv array of strings → error); `sha256File(path)`; `readAnchoredGates(projectRoot, baseRef)` using `git merge-base` and `git show <sha>:.ezy/gates.json` through `execFileSync` with `shell: false`; `runGate(gate, root)` returning `{ id, kind, path, passed, reason, origin: "ezy-executed" }`.
2. A small shared runner for argv commands (timeout 300 s, 1 MiB output cap, `shell: false`). Reuse the installer's bounds code if it can be shared without changing its behavior; otherwise write a small new one and say why in the PR.
3. `apps/cli`: `ezy approve test <path> --command "<cmd>"` (split `<cmd>` on spaces into argv; reject shell metacharacters `| & ; $ > < \``), `ezy approve file <path>`, `ezy approve brief [<path>]`, `ezy approve list`, `ezy approve remove <id>`. Ids: `<kind>:<path>`. Writing `.ezy/gates.json` prints the path and reminds: "commit this file to make the gate count".
4. `ezy verify`: new `--base <ref>` flag. With `--run`, run anchored gates; add results to the record as `gates: [...]` and as checks; a failed gate → FAIL with `Approved gate broken: <id> (<path>)`. Without `--run` and with anchored gates → UNCERTAIN `Gates not run`. Branch changed `.ezy/gates.json` → note in the record.

**Tests (minimum):**
- `parseGates` rejects each invalid shape.
- File gate: unchanged → pass; edited → FAIL with the reason text.
- Test gate: command exits 0 → pass; exits 1 → FAIL; timeout → FAIL.
- **Anchor:** a temp git repo where `main` has a gate and the branch deletes it from `.ezy/gates.json` → the gate still runs.
- No base / no gates file → no gate step, no failure.
- Anchored gates without `--run` → UNCERTAIN.
- CLI: `approve file`, `list`, `remove` round trip; shell metacharacters rejected with exit 2.

**Docs:** `docs/MVP-SPECIFICATION.md` (new command, new flag, exit codes), `docs/architecture/SECURITY-MODEL.md` (gates run only with `--run`, argv only, bounds, anchor), `skills/ezy/SKILL.md` (one short paragraph: what a gate is; never edit `.ezy/gates.json`), `docs/ROADMAP.md` status.

## Step 5: Done-when checks (decision A3)

**Build:**
1. `packages/core/src/brief-types.ts`: `BriefRequirement.check?: { command: string[]; timeoutSec?: number }`. `brief.ts`: validate limits from A3; add the field to the printed schema and instructions in `formatBriefInstructions`, with one example.
2. `ezy verify --run`: run each requirement's `check` with the shared runner; map pass/fail to that requirement as `ezy-executed`.
3. Zero-test detection for vitest, jest, `node --test` and pytest output (one small pure function, table-tested).
4. Approved-brief rule from A3, using the `brief` gate from Step 2.

**Tests (minimum):** valid and invalid `check` shapes; passing check proves the requirement (full PASS, not manual); failing check → FAIL; zero-test output → FAIL `ran no tests`; brief changed after approval → FAIL `Approved brief changed`; checks present but no brief gate → UNCERTAIN `Brief not approved`.

**Docs:** MVP spec, SECURITY-MODEL, `skills/ezy/SKILL.md` (agent writes `check` commands; Ez approves the brief with `ezy approve brief` before work starts), ROADMAP. In the decision file, change A1's "Slice 2 (not shipped)" sentence to point at A3 as shipped.

## Step 6: Prompt Master + Grill Me in intake (decision C1, issue #88)

**Read first:** decision C and C1, `packages/core/src/brief.ts` (`parseBrief`, `formatBriefInstructions`), `packages/core/src/brief-types.ts` (`BuildProductProfile`), `apps/cli/src/index.ts` (`next`, `plan`), `skills/ezy/SKILL.md`.

**Build exactly what C1 says:** the sharpen-first rules (Prompt Master) go into the brief instructions (`formatBriefInstructions`) and `skills/ezy/SKILL.md`, with the credit line and the rule that the original request is kept word for word; `ezy next` and `ezy plan` stop with the clarify output when the brief has a blocking open question; the grilling procedure goes into `skills/ezy/SKILL.md` with its credit line; the brief instructions tell the agent when a question is blocking.

**Tests (minimum):** the printed brief instructions contain the four sharpen-first rules and the keep-the-original rule; a brief with one blocking question → clarify output lists it numbered, no handoff, exit 2; a non-blocking question → normal handoff; a decision answered by the person → state `specified`; "you choose" → state `delegated` with rationale; more than 10 open questions → invalid brief (existing limit).

**Docs:** MVP spec (new stop and exit code), `skills/ezy/SKILL.md`, ROADMAP. **PR title:** `feat(next): sharpen the request and stop to ask when the brief has blocking questions`. Body: `Closes #88` only if every acceptance item in #88 is covered; otherwise `Refs #88` and list what is left.

## Step 7: Strict handoff (decision E)

**Read first:** `packages/core/src/handoff.ts`, `packages/core/src/format.ts`, `packages/core/src/plan.ts`, the golden fixtures in `packages/core/src/golden/`, and `skills/ezy/SKILL.md`.

**Build:** the prompt order and texts in E exactly. SETTLED comes from `productProfile.decisions` with state `specified` or `delegated` (filled by Step 6's grilling). DONE WHEN from required requirements and their `check`. DO NOT CHANGE from anchored gates (Step 2 reader). Remove the "Optional (only if needed)" list from the prompt (it stays in the full non-prompt report). The workflow owner always appears under SKILLS. `skills/ezy/SKILL.md`: add the required final verify step and rule 3 ("stop and tell the person"), and keep the file under its current length budget by tightening wording elsewhere.

**Tests (minimum):** section order; RULES and FINISH always present; no contradiction (contractor in workflow ⇒ listed under SKILLS); no "Optional" in prompt-only output; DO NOT CHANGE lists anchored gates; golden fixtures updated and reviewed line by line (explain every golden change in the PR body).

**Issues:** the PR body references #156 (agent did not use the recommended skill) and #74 (handoff size); report the prompt's size before and after in tokens (count with the same method `ezy verify` uses) but do not close #74 unless the prompt is smaller.

**Breaking:** the prompt text changes, so the title has `!`. Say in Before/Now what an agent sees differently.

## Step 8: Opt-in hooks (decision F)

**Before any code:**
1. Read Claude Code's official hooks documentation (docs.claude.com / docs.anthropic.com, Claude Code → Hooks). Record: the stop and subagent-stop hook names, the JSON the hook receives on stdin, which exit code makes Claude Code continue working and where stderr goes, and the `.claude/settings.json` shape.
2. Write those facts, with the doc URL and the date, into decision F in a docs-only commit on this branch.
3. If the docs do not support "keep working on failure", stop and report. Do not invent behavior.

**Build:** `ezy hooks install|uninstall|status`, `ezy verify --hook` mode, git `pre-push` hook, JSON merge with backup, exactly as F says. Install asks for yes unless `--yes`.

**Tests (minimum):** install into an empty project; install into a project with existing `.claude/settings.json` and an existing `pre-push` (both preserved); uninstall removes only Ezy's entries; `--hook` exit code on PASS, FAIL and UNCERTAIN; status reports both hooks.

**Docs:** MVP spec, SECURITY-MODEL (hooks run local commands; opt-in), `skills/ezy/SKILL.md`, ROADMAP.

## Step 9: Rules sync (decision G)

**Build:** `ezy rules sync` per G. Markers exactly `<!-- ezy:begin -->` and `<!-- ezy:end -->`.

**Tests (minimum):** create block; update block in place; text outside markers byte-identical; idempotent (two runs, same bytes); `CLAUDE.md` updated only if it exists; asks before creating `AGENTS.md`.

**Docs:** MVP spec, `skills/ezy/SKILL.md`, ROADMAP (mark A2, A3, C1, E, F, G shipped).

---

## Step 10: `ezy update` updates the CLI that is running (issue #157)

**Read first:** the update command and `detectEzyUpdateMode()` in `apps/cli/src/`, and their tests.

**Build:** decide the update mode from the resolved path of the running CLI first (global npm install, project dependency, or Make It Ezy workspace build); use the working directory only as supporting evidence. Do not remove workspace detection.

**Tests (minimum):** the four cases in #157 (global from home, global from inside the repo, local dependency, workspace build), with the path resolution injected so no real install runs.

**Docs:** MVP spec. **PR title:** `fix(update): update the installation that is actually running`. Body: `Closes #157`.

## Step 11: Remote search scoring (issue #154, Pilot 1 task 4)

**Build:** in `packages/core/src/search-remote.ts`, when a skills.sh hit has a `description`, score and show that description; otherwise keep the current `"<name> from <source>"` text. No fabricated metadata in scoring.

**Tests (minimum):** T4-A, T4-B and T4-C from `docs/runbooks/BENCHMARK-PILOT-PROTOCOL.md` (mocked `fetch`, no network), plus one test that a relevant description ranks above an unrelated one.

**PR title:** `fix(search): score remote skills by their real description`. Body: `Closes #154`.

## Step 12: Tell the user how to reach PASS (Pilot 1 task 1, updated for A3)

**Build:** when `ezy verify` ends UNCERTAIN because a required criterion has no proof, the output says how to prove it: add a `check` command to that requirement and approve the brief (A3), or give `--evidence <file>` with `requirementIds` and `origin: person-checked`.

**Tests / docs:** T1-A to T1-C from the protocol, with the hint text above. **PR title:** `fix(verify): say how to prove a requirement when the result is UNCERTAIN`.

## Step 13: `plan` shows every "Not needed" reason (Pilot 1 task 2)

**Build:** `formatPlan` in `packages/core/src/format.ts` prints every `notNeeded` entry, not only `low relevance:` lines.

**Tests:** T2-A to T2-C from the protocol. **PR title:** `fix(plan): show every reason in the Not needed list`.

## Step 14: `verify export` skips stray files (Pilot 1 task 3)

**Build:** a `.json` in the verification folder that is not a run record prints a warning naming the file and is skipped; export still writes the valid records and exits 0 (also with zero valid records).

**Tests / docs:** T3-A to T3-D from the protocol. **PR title:** `fix(verify): skip stray files in verify export instead of failing`.

## Step 15: Adapter conformance test (Pilot 1 task 5)

**Build:** a test that reads the CLI help's command list and the commands named in `skills/ezy/SKILL.md`, and fails when either side has one the other lacks. Fix the adapter in the same PR if it fails today.

**Tests:** T5-A to T5-C from the protocol (show T5-C's failure once in the PR body, then revert). **PR title:** `test(adapter): fail when the ezy skill and the CLI list different commands`.

## Step 16: One selection path (issue #155)

**This step starts with an audit, not a rewrite.**
1. Write a short table in the PR body: every place that selects or routes a skill or contractor (`recommend.ts`, `select.ts`, `contractors.ts`, `capability-provision.ts`, the catalog), what each decides, and one concrete input where two of them disagree. Prove each disagreement with a test.
2. If there is no proven disagreement, the PR only documents the boundary in `docs/architecture/ARCHITECTURE.md` and closes #155.
3. If there is, consolidate only the proven overlap, keep every "why selected / why not" reason, and keep current CLI output unless a test shows it was wrong.

**Stop and report** if consolidation would change what `ezy next` recommends for any golden fixture. **PR title:** `refactor(select): one source of truth for skill and contractor selection`. Body: `Closes #155`.

## Step 17: Pilot 2 kit (issues #73, #74, #156)

**Read first:** `docs/runbooks/BENCHMARK-PILOT-PROTOCOL.md`, section "Pilot 2". It owns the design; build exactly that. **Do not run the pilot**: Ez runs it.

**Build:**
1. `benchmarks/pilot-2/app/`: the fixture app the protocol describes, with its own unit tests passing and `AGENTS.md` for arm A. Plain TypeScript, the repo's existing test runner, no new dependencies, no network.
2. `benchmarks/pilot-2/hidden/T1.test.ts` … `T5.test.ts`: one per task, each **failing on the base app** (show this in the PR body), each testing only what its task text and the T3 answer sheet say.
3. `benchmarks/pilot-2/score.mjs <run-folder> <task>`: copies the hidden tests into the run folder, runs them, writes `score-T<n>.json` with this task's result and every earlier task's result (the broken-approvals count). Exit 0 always; the JSON is the result.
4. `benchmarks/pilot-2/prepare.mjs <arm> <repeat>`: makes the temp run folder (copy, `git init`, one commit), and for arm B prints the exact `ezy` setup commands. It runs nothing in a host agent.
5. `benchmarks/pilot-2/README.md`: the per-run checklist (prepare, session per task, answer sheet, fix loop, score, token count), short.
6. Fill in the hidden-test commit line in the protocol.
7. The fixture and hidden tests must not run in the repo's own `pnpm test`. Today `vitest.config.ts` only includes `packages/`, `apps/` and `tests/`, so `benchmarks/` is already outside; keep it that way and say so in the PR.

**Tests:** a small test for `score.mjs` on a fake run folder (one passing, one failing hidden test, one earlier-task regression counted).

**PR title:** `test(bench): add the Pilot 2 kit: fixture app, hidden tests, scorer`. Body: `Refs #73, #74, #156` (they close only after the pilot runs).

## Step 18: Close-out (docs)

Delete `docs/runbooks/RUNBOOK-GATES-AND-HANDOFF.md` and its ROADMAP row; record it in `docs/archive/README.md`; update `docs/ROADMAP.md` "Current state" to list what shipped. **PR title:** `docs: close out the gates and handoff runbook`.

## 3. Stop and report (do not push on) when

- A decision row for the current step is not Accepted.
- The decision text and the code disagree in a way the text does not settle.
- `pnpm check:ci` stays red after three honest fix attempts.
- A step seems to need a new dependency, a network call, deleting user data, or changing a public contract not named in the decision.
- The Claude Code docs (Step 8) do not match decision F.
- Anything would change `VISION.md` beyond Step 1.

**In this unattended session, "stop" means stop that step, not the whole session:**
1. Leave the step's PR open as a **draft** and **do not merge it** into `staging`. Write the blocker at the top of its body.
2. Skip every step that depends on it (table below), and say so in the final report.
3. Continue with the next step that does not depend on it, from the latest `staging`.

| Step | Depends on |
|---|---|
| 2, 3, 10, 11, 13, 14, 16, 17 | nothing in this runbook (only on the branch below them) |
| 4 | 1 |
| 5 | 4 |
| 6 | 1 |
| 7 | 4, 5, 6 |
| 8, 9 | 7 |
| 12 | 5 |
| 15 | 7 |
| 18 | the staging PR merged into `main` (Ez does this one later) |

**A blocked step never stops the independent ones.** Steps 2, 3, 10, 11, 13, 14, 16 and 17 must each be attempted even if an earlier step is blocked. There is no rule that steps run only in table order.

Stop the **whole** session only if `pnpm check:ci` is red on `origin/staging` itself, or GitHub access fails.

**Report format** (AGENTS.md §6): WHAT CHANGED / WHY / FILES / TESTS RUN (with the real `pnpm check:ci` result) / DOCS UPDATED / KNOWN LIMITATIONS / NEXT ACTION. For a PR: number, URL, branch, commit, title, Before/Now.

## 3a. End of the session: the staging PR

When steps 2–17 are done (merged into `staging`, or left as blocked drafts):

1. Open one PR from `staging` into `main`. Title: `feat(verify)!: golden gates, done-when checks, strict handoff, hooks and fixes (runbook steps 2–17)`. In the body, list every step: its PR number, merged or blocked, and one line on what it changed; then the blocked steps and why; then "Merge with **Create a merge commit**, not squash, so each step's commit stays in the changelog."
2. Do not merge it. Ez reviews and merges it.
3. Write the final report: the same list, plus anything Ez must decide.

## 4. Not in this session

Do not start, design or stub any of these, even if they look related: the curated skill kit and its catalog fields, the skill fence (`.agents/skills` linking), ECC, the router, the UI, Home Node, running Pilot 2 (Step 17 only builds its kit), the token-reduction work in #74 beyond what Step 7 reports, repo compatibility checks (#80), and the release gate (#156) beyond what Steps 7 and 8 do. They need their own decisions.

## 5. After Step 9 (Ez, by hand)

On one real project: make a fix you like, `ezy approve test ...`, commit; run `ezy hooks install`; ask an agent to change something nearby. Expected: if it breaks the approved test, Ezy says FAIL and the agent keeps fixing instead of saying "done". Report what happened in a new issue. That is the first receipt.

---

## Appendix A: `VISION.md` (copy verbatim, without the outer fence)

~~~~markdown
# Make It Ezy — Vision

> **Tell Ezy what you want. It figures out what you need.**

**Owner-protected.** Agents may not remove, reword or reorder this file without Ez's explicit approval. CI fails any PR that changes it unless the PR carries the `owner-approved` label, which only the owner adds. This file replaces `docs/architecture/FUTURE-ECOSYSTEM.md` as the one owner of product direction.

## North star

**General by design, specific by launch.** Coding first; other domains one at a time.

Ezy gives every AI agent one shared brain (Ez's decisions, standards and approved outputs), loads the minimum set of skills each task needs from Ez's curated kit with no overlaps or conflicts, never lets an agent re-break what Ez already approved, and proves every skill and feature with receipts (tokens, cost, pass/fail).

**Goal:** great output at lower token cost, across all of Ez's projects.

**Ezy decides; the host agent executes.** Ezy is the control layer: what to load, who does the work, with which model, under what rules, and whether the result passed. The host agent (Claude Code, Codex, Cursor, OpenCode, local models) does the thinking and the work.

## Principles

1. **Prove one small thing before building the next.** No feature grows until the previous one has a receipt.
2. **Receipts over claims.** A feature or skill is "working" only when a with/without comparison on a real task shows a better result or a lower cost. "It runs" and "the output looks right" are not enough.
3. **Approved outputs become gates.** When Ez approves an output, it becomes a test that no agent may break again. Each mistake is paid for once.
4. **Agent-written evidence is a claim, not proof.** Only checks that Ezy runs itself, or that Ez confirms, can prove a result.
5. **Minimum skills per task.** Load only what the task needs; each skill has a clear job; never stack duplicates (two question-askers) or conflicts (compress-output with humanize-output).
6. **Compose before building.** Reuse a mature capability before rebuilding it: USE, ADAPT, WRAP, REPLACE, DEFER, and BUILD only when a real gap remains.
7. **Local-first and private.** Projects, brain, keys and history stay on Ez's machines. Each user brings their own API keys.
8. **External content is untrusted.** Skills, repositories, catalogs and research are data until inspected. Discovery is not trust, installation or execution.

## The vision, piece by piece

**Now** = shipped or being hardened. **Next** = approved to build, in order. **Later** = direction only; may not be built until the owner moves it to Next.

| Piece | Status |
|---|---|
| CLI: `brief` → `next` → `verify`, with gated installs and honest verification (check origins) | **Now** |
| Golden gates: `ezy approve` turns an approved test, file or brief into a gate; `ezy verify` runs every gate itself | **Next (1)** |
| Done-when checks: each brief requirement carries a command that `ezy verify` runs itself | **Next (2)** |
| Intake: Ezy sharpens the request (adapted Prompt Master) and, when the idea is loose, asks first (adapted Grill Me); the answers become settled decisions the orchestrator does not ask again | **Next (3)** |
| Strict handoff: task, settled answers, done-when, do-not-change, skills per stage, rules, finish with `ezy verify` | **Next (4)** |
| Automatic verify: opt-in hooks run `ezy verify` when the agent stops or pushes | **Next (5)** |
| Rules for subagents: Ezy writes its rules and gates into `AGENTS.md` so every agent and subagent sees them | **Next (6)** |
| Orchestrator as a black box: Ezy picks one workflow owner (Superpowers by default), gives it the rules, and checks the output; it does not run the steps inside | **Next (7)** |
| Curated skill kit with receipts: pinned skills, when each loads, conflict rules, a fence so only picked skills are visible, a with/without receipt per skill | **Later (needs its own decision)** |
| Shared brain across agents: decisions, standards, approved outputs, task state, in plain repo files every agent reads | **Later** |
| Thin router: an OpenAI-compatible local endpoint that sends read-only and grunt work to a local model and anything that changes the repository to the primary model; deterministic rules | **Later** |
| Sub-agents in sub-sessions: use the orchestrator's own (Superpowers subagent-driven development, worktrees); Ezy only passes the rules and verifies | **Later** |
| Ezy UI: one app (Rust/Tauri, Windows `.exe` first, macOS `.dmg`), simple setup wizard (detect agents and models, paste a key, Test, pick Free / Balanced / Best) | **Later** |
| Home Ezy Node: the PC workstation runs agents and models persistently; the phone works as a remote control (start tasks, watch agents, approve steps) | **Later** |
| Other domains, one at a time (research, writing, design, maker/CAD and more). Each needs its own golden cases before it ships | **Later** |
| Shared learning across users: only privacy-safe outcome signals, never private context; needs its own decision and consent model | **Later** |

The flow Ezy owns:

```text
/ezy <outcome> → Ezy intake (asks only if the idea is loose) → skill search → strict handoff
→ orchestrator does the work (black box) → ezy verify (gates + done-when, run by Ezy) → PASS or FAIL
```

## Evolution order

Grow under real pressure, not a schedule:

```text
Useful coding workflow → golden gates + verify → strict handoff + hooks
→ curated kit with receipts → shared brain → thin router → Ezy UI → Home Ezy Node → more domains
```

The order is directional; the owner can change it.

## How a feature earns its place

1. State the problem in one sentence and how it will be measured.
2. Build the smallest slice.
3. Compare the same real task with and without it, judged by golden gates, not by a model grading itself.
4. Keep it if the receipt shows a better result or a lower cost. Otherwise remove it; git keeps history.

## Must not / must protect

**Must not:** add a feature without a receipt; build Later items early; make one host, agent or provider the permanent center; rebuild mature capabilities without reason; let audits, research or old plans silently become requirements; let a docs cleanup delete product direction.

**Must protect the ability to:** work with any host agent; route between cloud and local models; add domains; run self-hosted; keep everything private and local-first.

## Reference projects

Studied for ideas, not dependencies: T3 Code and Paseo (agent control UI, sub-agent handoff), OmniRoute and FreeLLMAPI (provider routing and fallback), Linger (local personal agent, Home Node), ArtCraft launcher (signed, checksummed installs), Ponytail (skills that ship their own benchmark).

## Long-term architecture

Moved word for word from `docs/architecture/FUTURE-ECOSYSTEM.md` (deleted in runbook step 1) so no direction is lost. Where this part and the sections above differ, the sections above are newer and win; nothing here is current work unless the table above says Now or Next.

### Destination

Ezy grows from today's coding-focused decision, context, capability-discovery and handoff tool into a **composable AI control and orchestration platform**, eventually running as a self-hosted **Home Ezy Node**. The timeline is open-ended.

The user describes an outcome in plain language. Ezy recovers context, identifies the domain and capabilities, discovers and evaluates reusable skills and tools, plans, routes work to suitable agents and models, verifies, and preserves project state for the next session.

```text
Outcome → context → intent + requirements → capability discovery → evaluation
→ composition → plan → agent / model / provider selection → execution
→ verification → project state update → next-session recovery
```

### Composition principle

**Do not rebuild a capability merely because Ezy needs to use it.** Ask first: *can Ezy safely and usefully compose this existing capability?*

For skills, context/ECC systems, RAG, MCP tools, evaluators, agent harnesses, providers and routers, prefer to discover → inspect (quality, interface, license, trust, compatibility, maintenance) → evaluate fit → integrate, wrap or reference → keep replaceable.

Classify every candidate:

| Verdict | Meaning |
|---|---|
| USE | Adopt as is; interface, license, trust and fit are good |
| ADAPT | Modify or wrap the concept for Ezy |
| WRAP | Keep the external implementation behind an Ezy boundary |
| REPLACE | Use another implementation |
| DEFER | Study now, integrate when execution needs it |
| BUILD | Only when a real gap remains after the above — never the default |

Integration candidates are not dependencies. A catalog entry is not a trusted runtime dependency.

### Conceptual layers

1. **Domains** — coding first, never coding-only: research, data, design, docs, finance, legal, property. A domain defines the work and its constraints, not which agent runs it. Expand only when the core can support it cleanly.
2. **Skills and capabilities** — Ezy's own, trusted external sources, project-local, organization, community. Discover, evaluate, version, select, compose.
3. **Context, evidence, retrieval** — Project Brain, repository evidence, documents, indexed knowledge, RAG, context engineering, session history. Replaceable integrations, not hard-coded assumptions. Project Brain separates current objective, phase, decisions, constraints, active and completed work, gaps, and history; it must never turn stale notes into current instructions.
4. **Agents** — execution workers: Claude Code, Codex, Cursor, OpenCode, Qwen Code, local agents. Ezy coordinates them without coupling to one host.
5. **Models and providers** — execution resources, not the product: cloud, local, self-hosted, fallback.
6. **Tools and MCP** — MCP servers, APIs, GitHub, filesystem, databases, browsers, home services. Tool needs become part of task composition.
7. **Orchestration** — goal → intent → context → capability selection → composition → plan → agent selection → provider routing → execution → verification → state update. Multiple agents, parallel work, reviewers, retries and fallback are future capabilities.

### Integrations

Rules for any integration:

1. The core decision layer stays host-agnostic.
2. Each integration has one defined responsibility and adapts to Ezy's contracts.
3. A future integration is not approved work until it is on the roadmap.
4. External skills and integrations are untrusted until evaluated ([SECURITY-MODEL](./docs/architecture/SECURITY-MODEL.md)).
5. Prefer a few integrations proven end-to-end over broad compatibility. Do not build adapters for every host at once: stabilize the core, prove one or two hosts, extract the adapter boundary, then add hosts on demand.
6. Claim compatibility only after testing against a real install.

| Area | Targets |
|---|---|
| Host agents | Codex, Claude Code (high); Cursor, OpenCode, Qwen Code (medium) |
| Project systems | Git and filesystem (current); GitHub (high); other Git hosts (later) |
| Capability sources | local skill dirs, GitHub-hosted skills, compatible registries, project-local |
| Verification | test runners, linters/typecheckers, builds, browser checks, CI status, host-agent summaries |

Maturity path: candidate → accepted target → contract defined → adapter implemented → verified → maintained. Nothing is "supported" because a design or adapter type exists.

Ezy sits **above** package managers: it decides what is needed; npm/pnpm, Git, MCP, runtime installers and OS tools install and run. Builder skills used to develop Ezy (Superpowers, Ponytail, Graphify) are never required by the product.

### Reference studies

Study references, not dependencies or clone targets. The question for each is: what is already solved, what should Ezy reuse, and where must Ezy be better or deliberately different?

- **Linger** (`simplexai-labs/linger`) — local personal-agent reference for the Home Ezy Node side: local inference, hardware-aware model selection, runtime adapters (Claude Code, Codex, Pi), persistent wiki/memory, computer and browser use, background jobs, agent teams, model scheduling, BYOK, self-hosted mode. Ezy stays a **composition/control layer first**, with explicit Domain / Capability / Skill / Agent / Runtime / Provider / Execution boundaries, evidence-backed evaluation, trust gates, and current-vs-historical state semantics. Open study items: architecture and runtime boundaries, PolyStrata, memory (Hindsight), computer use (Cua), scheduling, adapters, licensing/NOTICE obligations, and which parts are reusable.
- **T3-style control** — reference for the unified cockpit: multi-agent session control, task and workspace organization, agent state and results in one place.
- **OmniRoute-style routing** — reference for the Ezy Router: provider abstraction, routing, fallback, cloud/local/hybrid, task fit and availability, provider details behind a replaceable boundary.

### Unified UI and control plane

One Make It Ezy UI as the user's AI cockpit, instead of hand-stitching separate agent apps:

```text
Make It Ezy UI (agents · tasks · workspace · context · skills · results)
      ↓
Ezy Control Plane (capability / agent orchestration)
      ↓
Ezy Router
      ↓
Cloud / Local / Hybrid providers
      ↓
Execution + verification
```

Agent control and provider routing are one control-plane vision, not separate applications.

### Provider and model routing (FUTURE)

The Router picks a provider/model per task and applies explicit fallback when one is unavailable, unsuitable or exhausted, weighing task fit, quality, availability, cost and latency. Quotas, subscription limits and billing state are not always observable; routing must degrade safely when metadata is missing.

First local shape, kept from the earlier local-routing design:

- A **thin, client-agnostic local router** with an OpenAI-compatible endpoint (for example `127.0.0.1:11435/v1`) in front of Ollama (`127.0.0.1:11434/v1`). Any compatible client — Claude Code, Codex, Cursor, Qwen Code, OpenCode, Hermes, OpenClaw — points at it.
- It changes only the requested `model`; messages, system prompts, tools, tool calls, streaming, context and response shape pass through unchanged.
- Two configurable roles, never hard-coded: a **primary** model (currently `qwen3.8:27b`) for code generation, analysis, debugging, refactoring, review, architecture and tool use; a **small** model for read-only work (read, explain, summarize, search, simple facts).
- **Deterministic V1 policy:** clearly read-only → small; development or reasoning → primary; **anything that may change the repository → always primary**; ambiguous → primary. No classifier LLM in V1 (latency, resources, another failure point).
- Configuration by environment, for example `PRIMARY_MODEL`, `SMALL_MODEL`, `OLLAMA_BASE_URL`, `ROUTER_PORT`.
- It must stay a router, not another agent runtime.

### Shared evidence and self-improvement

Lifecycle contracts and local helpers exist in `packages/core/src/lifecycle*.ts` (`aggregateEvidence`, improvement proposals), but they are boundary contracts, not a CLI pipeline; only `evaluateOutcome` is used, by `ezy verify`. A shared-learning service needs an explicit product decision and a privacy and consent model first.

- **Share evidence about outcomes, never private context.** Project Brain, files, repositories, conversations, preferences and local agent config stay local. Only structured, privacy-safe outcome signals (task class, capability, agent/model, verification method, result) may be aggregated.
- **Policy:** observe → aggregate → evaluate → propose → validate → approve → deploy. Never observe → rewrite Ezy. Improvements (ranking, routing, heuristics, verification, model choice) are evidence-backed and reversible.
- Sample size is not causality; compare like with like.
- Local Ezy holds Project Brain, skill cache, trust registry, history and preferences. Shared learning holds only approved aggregates and must never become a gateway into another user's Home AI.
- Skill security stays separate from performance learning. Reuse a trust result while the content hash is unchanged; rescan on change; static scans are the cheap baseline; a scanner update does not trigger an LLM rescan of everything.

### Home Ezy Node

A persistent, self-hosted node combining local AI (models, embeddings, RAG), cloud AI (providers, APIs, agents) and tools (MCP, home services, data) behind Make It Ezy, with persistent state, memory, projects, jobs and workflows. The user keeps control while still using cloud intelligence when it is the best option.

### Evolution rule

Grow under real pressure, not a speculative schedule:

```text
Useful coding workflow → better capability composition → agent control
→ multi-agent execution → provider routing / fallback → persistent retrieval and memory
→ cloud + local hybrid → Home Ezy Node → home AI ecosystem
```

The order is directional; an accepted decision can change it.

### Must not / must protect

**Must not:** rebuild mature capabilities without reason; make one host or one provider the permanent center; turn every idea into current infrastructure; build a marketplace before composition is useful; let research or history silently become requirements; sacrifice today's product to speculative architecture.

**Must protect the ability to:** integrate external skills, context/ECC, RAG, MCP and tools; support multiple hosts, providers and domains; route between cloud and local; compose capabilities into workflows; run self-hosted.

### Final principle

Ezy does not need to build the AI ecosystem. It needs to make the ecosystem **discoverable, composable, controllable and useful as a whole**. Build what is missing, reuse what exists, connect them.

**Build today's useful product. Preserve tomorrow's architecture. The current product is the first piece.**
~~~~

## Appendix B: decision text to append to `docs/decisions/DECISION-VERIFY-AND-BRIEF.md` (copy verbatim, without the outer fence)

~~~~markdown
## A2. Golden gates (amends A)

An output Ez approved becomes a gate that no agent may break again. Each mistake is paid for once.

**Command:** `ezy approve`

| Form | Gate kind | What Ezy records | What `ezy verify --run` checks |
|---|---|---|---|
| `ezy approve test <path> --command "<argv>"` | `test` | path, command as an argv array | runs the command itself; exit 0 = pass |
| `ezy approve file <path>` | `file` | path, sha256 of the content | sha256 of the working-tree file is unchanged |
| `ezy approve brief [<path>]` (default `.ezy/brief.json`) | `brief` | path, sha256 | sha256 unchanged (see A3) |
| `ezy approve list` | none | none | prints the gates |
| `ezy approve remove <id>` | none | removes one gate from the file | none |

Rules:

- Gates live in `.ezy/gates.json` (schema `version: 1`, list of `{ id, kind, path, sha256?, command?, approvedAt, approvedBy, note? }`). `approvedBy` comes from `git config user.name`. The file is meant to be committed.
- **Anchor:** `ezy verify` reads gates from the **base branch**, not the working copy: `git show <merge-base(HEAD, <base>)>:.ezy/gates.json`, where `<base>` is `--base <ref>`, else `origin/main`, else `main`. An agent that edits or commits `.ezy/gates.json` on its branch cannot remove a gate. If the branch changes `.ezy/gates.json`, the record notes it and the base version is used.
- No base, or no `.ezy/gates.json` at the base: the gate step is skipped, and the record says "no anchored gates". It does not fail.
- Gates run only with `--run` (same rule as scripts today). Without `--run`, anchored gates that did not run make the result `UNCERTAIN` ("Gates not run").
- A broken gate gives **FAIL**, reason `Approved gate broken: <id> (<path>)`. Gate checks are `ezy-executed`.
- `command` is an argv array, run with `spawn` and `shell: false`, cwd = project root, timeout 300 s, output capped at 1 MiB (same bounds as the installer). A timeout is a fail.
- `test` gates should be preferred: they protect behavior and still allow refactors. `file` gates are for configs, copy and anything that must not change at all.

## A3. Done-when checks (implements A1 slice 2)

- `BriefRequirement` gets an optional `check: { command: string[]; timeoutSec?: number }` (argv array, max 20 items, each ≤ 200 chars; `timeoutSec` 1–1800, default 300).
- `ezy verify --run` runs every `check` itself, with the same spawn rules as A2. A passing run is an `ezy-executed` check mapped to that requirement; a failing run is FAIL.
- **Zero-test check:** if a check's output reports zero tests run (vitest, jest, node:test, pytest patterns), the check fails with `ran no tests`.
- **Approved brief:** if the base has a `brief` gate for the brief file and the current brief's sha256 differs, the result is FAIL, `Approved brief changed`. If a brief has `check` fields but no `brief` gate, the result can be at most `UNCERTAIN` with `Brief not approved: run ezy approve brief`. This stops an agent from writing its own easy checks.

## C1. Prompt Master + Grill Me in intake (implements C for #88)

When a request is too vague to build without guessing, Ezy's intake asks the person before any capability is chosen. The questions are asked by the host agent, following Ezy's procedure; Ezy makes no LLM call.

- **Sharpen first (Prompt Master rules):** before deciding what is blocking, the agent rewrites the request into one outcome line for the brief, following rules adapted from `nidhinjs/prompt-master` (MIT, commit `49b3a72469b1e7287d66387004ccfcca90e5968a`; the skill file credits it):
  1. Keep every detail the person gave (names, numbers, limits, "do not" items).
  2. Drop filler and repetition; every word must carry meaning.
  3. Add nothing the person did not say or the repository does not show. Anything assumed goes to `productProfile.assumptions`, never into the outcome line.
  4. Keep the person's own terms; do not rename things.
  The original request is kept word for word (its first 200 characters if longer, the brief's string limit) in the brief's research as `{ kind: "project", finding: "<original request>", source: "person" }`, so the rewrite can always be checked against it.
- **Trigger:** the brief's `productProfile.openQuestions` has at least one question with `blocking: true`. A question is blocking only when its answer would change the product, the architecture, the capability choice, the plan or the acceptance criteria (section C). The brief instructions say so.
- **Stop:** `ezy next` and `ezy plan` with such a brief print a "Clarify first" section with the blocking questions, numbered, and no handoff. Exit code 2 (the brief is not ready yet), same as other input that must be fixed before planning.
- **Procedure** (in `skills/ezy/SKILL.md`, adapted from the `grilling` skill in `mattpocock/skills`, MIT, commit `1fffdf0c54d934d4cde43044cdf7477ec5284dfd`; the skill file credits it):
  1. Look in the repository first; never ask what the code or the brief already answers.
  2. Ask in rounds. Each round asks every question whose prerequisites are already answered, numbered, each with a recommended answer.
  3. Wait for the answers before the next round. At most 3 rounds and 10 questions in total.
  4. The person may answer "you choose": the agent picks, and records why and what else it considered.
- **After the answers:** the agent updates the brief. Answered questions leave `openQuestions`. A decision the person gave gets state `specified`; one the person delegated gets state `delegated` with `rationale` and `alternatives`. Then it runs `ezy next` again.
- **Downstream:** decisions in state `specified` or `delegated` appear under SETTLED in the strict handoff (E), marked "do not ask again", so the orchestrator does not ask the same things.
- **Not in C1:** Prompt Master or Grill Me as installed skills (Ezy carries their adapted rules; Grill Me's upstream file also sets `disable-model-invocation: true`, so an agent cannot start it), and any extra question when nothing is blocking.

## E. Strict handoff

`ezy next --prompt-only` prints the prompt in this fixed order. Each section is omitted only when it would be empty, except RULES and FINISH, which always print.

```text
TASK            the outcome, one line
SETTLED         productProfile decisions in state specified or delegated, with values; "do not ask again"
DONE WHEN       each required requirement: label, then its check command, or "(no check: manual)"
DO NOT CHANGE   each anchored gate: path and kind
SKILLS          only these: the workflow owner first (with its own process), then recommended skills; no "optional" list
WORKFLOW        stages in order; each stage names the skill to use, the input, the output and the gate to move on
CONTEXT         project summary and research findings
RULES           1. Use exactly the skills listed, at the stage listed. No others.
                2. Do not swap, skip or add a skill because you prefer another.
                3. If a listed skill does not fit, stop and tell the person why. Do not continue with your own choice.
                4. Do not change anything in DO NOT CHANGE.
                5. When you hand work to a subagent, copy DO NOT CHANGE and RULES into its instructions.
                6. Done means `ezy verify --run` printed PASS. Never say "done" yourself.
FINISH          run `ezy verify "<outcome>" --brief <path> --run`; on FAIL, fix what it names and run it again
```

- The current contradiction (a contractor in the workflow while the skills list says "none recommended yet") is removed: the workflow owner is always listed under SKILLS.
- `skills/ezy/SKILL.md` gets a required final step: run `ezy verify --run`, fix on FAIL, never report done before PASS.

## F. Opt-in hooks

`ezy hooks install` / `ezy hooks uninstall` / `ezy hooks status`. Nothing is installed without the person's yes (or `--yes`).

- **Claude Code:** a `Stop` hook in the project's `.claude/settings.json` that runs `ezy verify --run --hook`. In `--hook` mode Ezy prints only the failing reasons to stderr and exits with the code that tells Claude Code to keep working. The exact hook names, input and exit-code meaning must be confirmed from Claude Code's official documentation and written into this section before any code is written. If a subagent-stop hook exists, it runs only the gate checks (fast path).
- **Git:** a `pre-push` hook that runs `ezy verify --run` and blocks the push on FAIL.
- Install merges into existing settings and hooks, keeps a backup, never overwrites, and `uninstall` removes only what Ezy added.

## G. Rules for every agent and subagent

`ezy rules sync` writes a block between `<!-- ezy:begin -->` and `<!-- ezy:end -->` in the project's `AGENTS.md` (and `CLAUDE.md` if it exists): the RULES list from E and the anchored gates. It never changes text outside the markers, is idempotent, and creates `AGENTS.md` only with the person's yes. Subagents that never see the handoff still read these files.
~~~~
