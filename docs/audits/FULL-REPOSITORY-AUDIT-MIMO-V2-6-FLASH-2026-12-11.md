# Full repository audit — code vs docs, issues and bugs

**Date:** 2026-12-11
**Model:** MiMo-V2.6-Flash (via OpenCode)
**Commit scanned:** `11704b1` (main, = origin/main; 0.2.0)
**Scope:** entire repository — CLI (`apps/cli`), core (`packages/core`), docs set, GitHub issues.
**Status:** diagnostic evidence only. **Not a work order.** Nothing here is approved work until the owner records it in `docs/ROADMAP.md` or `docs/decisions/`.

## How to read this document

- Severity: **high** = a shipped doc statement is false or a safety contract is broken; **medium** = real mismatch or silent-weakening edge case; **low** = drift, edge case, cosmetic.
- Classification: **FACT** = verified by reading the cited code/doc lines (the highest-severity findings were additionally re-verified by direct re-read or by running the built CLI); **line-evidence** = produced by a focused read of the cited lines, not independently re-checked a second time.
- Finding IDs: `A*` = CLI vs `docs/MVP-SPECIFICATION.md`, `B*` = core vs spec/decisions, `C*` = docs-vs-docs consistency.

## Summary

- **CI gate is green:** `pnpm check:ci` = build ✓, lint ✓, typecheck ✓, **536/536 tests ✓**, `pnpm audit --prod` ✓ (run 2026-12-11, this commit).
- **41 findings: 1 high, 9 medium, 30 low, 1 informational. 0 broken links** across all 23 docs checked.
- The **core trust boundaries hold**: `shell: false` gates/checks, evidence-origin validation (`ezy-executed` set only by Ezy), bundled-catalog-only trust, base-branch-anchored gates, installer env allowlist, untrusted-input sanitization — all implemented as documented.
- Findings concentrate in two places: **exit-code edge cases** (A2, A3, A14-area) and **doc bookkeeping after the 0.2.0 release** (C1, C2, C4).
- One **shared root cause** behind both medium `B` findings: error notes from `readAnchoredGates` are recorded but not acted on (string-prefix matching at `index.ts:1247` and `handoff.ts:134`).
- **Post-publication verification:** the owner challenged three findings on PR #210; each was re-verified by live repro. Outcomes (B12 refuted, B8 upgraded, B1/B2 narrowed) and as-corrected counts are recorded in [§Post-publication verification](#post-publication-verification-owner-challenge-2026-12-11) at the end. Original findings are left unchanged so the report stays falsifiable.
- **6 open issues, 0 open PRs.** Issue set is consistent with the roadmap; 5 of 6 titles carry stale pre-0.2.0 version prefixes (see "GitHub issues review").

---

## High severity

### C1. Decision H is marked "built, not released" but it shipped in npm 0.2.0 — FACT (re-verified)

- Doc: `docs/decisions/DECISION-VERIFY-AND-BRIEF.md:18` — `| H. Always-on skills | Accepted (Ez, 2026-12-11); built, not released |`.
- Reality: `CHANGELOG.md:28` lists `**next:** list the owner's always-on skills in every handoff ([#206])` inside `## [0.2.0]` (2026-12-10); PR #206 (`5ff5723`) is an ancestor of release commit `71c7f8a`; npm `make-it-ezy@0.2.0` published 2026-12-10T20:27Z. The feature is live in the shipped package (`.ezy/always-on.json` handling in `packages/core/src/always-on.ts`, `handoff.ts:300`, `rules-sync.ts:39-41`).
- Corroborating drift: `docs/decisions/README.md:8` and `docs/ROADMAP.md:20` also never list H among shipped items.
- Note: the decision was accepted 2026-12-11, *after* the 0.2.0 release — which is likely how the stale status line happened; but the code shipped the day before.

---

## Medium severity

### CLI vs MVP-Spec (`A`)

#### A1. Spec's "Available commands" list omits four shipped commands — medium, line-evidence

- Doc: `docs/MVP-SPECIFICATION.md:15-32` lists 16 commands; the dispatcher also implements `approve` (`apps/cli/src/index.ts:2120`), `adapter` (`:2128`), `hooks` (`:2131`), `rules sync` (`:2143`).
- All four *are* documented later in the same file (`MVP:244, 254, 265, 274`), so only the index is wrong — but a reader of the list alone would believe they don't exist.

#### A2. `ezy compare` rejects unknown flags with exit 1, spec says 2 — medium, FACT (re-verified live)

- Doc: `docs/MVP-SPECIFICATION.md:34` — "`2` invalid flag, missing flag value, or invalid input file".
- Code: `apps/cli/src/index.ts:1824-1826` treats a stray `--foo` as a path and returns **1**. Live check: `ezy compare x.json y.json --foo` → exit **1**.
- Every other command follows the doc (`search` → 2, `brief` → 2, `update` → 2, `verify` → 2).

#### A3. Unknown/missing subcommands: exit 2 in some commands, 1 in others — medium, FACT (re-verified live)

- Doc: `docs/MVP-SPECIFICATION.md:34` — "`1` failure, **unknown command**, or missing required argument".
- Live on the built CLI at this commit:

  | Invocation | Actual exit | Doc expects |
  |---|---:|---:|
  | `ezy capability foo` | 1 (`index.ts:510-513`) | 1 ✓ |
  | `ezy brain foo` | 1 (`index.ts:2043-2046`) | 1 ✓ |
  | `ezy approve foo` | 2 (`index.ts:957-958`) | 1 ✗ |
  | `ezy hooks foo` | 2 (`index.ts:1575-1577`) | 1 ✗ |
  | `ezy adapter foo` | 2 (`index.ts:1530`) | 1 ✗ |
  | `ezy rules foo` | 2 (`index.ts:607-609`) | 1 ✗ |
  | `ezy --bogus` | 1 (`index.ts:2155`) | 2 ✗ (arguably "unknown command") |

- The behavior is both spec-contradictory and internally inconsistent. The roadmap already lists an "Exit-code contract test (0 ok, 1 failure, 2 usage/UNCERTAIN)" idea — this is the evidence for it.

### Core vs spec/decisions (`B`)

#### B1. An unresolvable `--base` silently disables gate enforcement — verify can PASS with zero gates run — medium, FACT (re-verified)

- Doc: `docs/MVP-SPECIFICATION.md:281` — "a failed gate fails verification"; `docs/decisions/DECISION-VERIFY-AND-BRIEF.md:89` — anchors that did not run make the result `UNCERTAIN`.
- Code: `packages/core/src/gates.ts:131-132` returns `{ gatesFile: null, note: "No base ref found (no origin/main or main)." }` (and `:152` `Could not read anchored gates: …` for a typo'd `--base`). In `apps/cli/src/index.ts:1207-1209` these notes are only pushed into `gateNotes`; the only note that changes the decision is `forceGatesNotRun` (`index.ts:1247`), which requires the note `"Gates not run"` — set only when `anchored.gatesFile` exists (`index.ts:1218`).
- Result: `ezy verify --run --base typo` → `anchoredGateCount = 0`, no gate runs, no `Gates not run` UNCERTAIN, decision rests on other evidence. The failure is visible only in the run record's `gateNotes`.

#### B2. Handoff drops the whole `DO NOT CHANGE` section (and its stop-and-ask warning) when the base ref can't be resolved — medium, FACT (re-verified)

- Doc: `docs/MVP-SPECIFICATION.md:159` — if the base branch's `.ezy/gates.json` cannot be read, the handoff "says so and tells the agent to stop and ask before changing any file".
- Code: `packages/core/src/handoff.ts:134` only recognizes one error prefix — `anchored.note?.startsWith("Could not read anchored gates")` — then `return []`. Notes `No base ref found (no origin/main or main).` (`gates.ts:132`), `Could not determine merge-base.` (`gates.ts:137`) fall through, `pushSection` skips empty bodies (`handoff.ts:325-328`), and the warning at `handoff.ts:356-359` never fires. (The `No .ezy/gates.json at base.` case correctly stays "missing, not an error".)
- Shared root cause with B1: gate error notes are recorded, not acted on; correctness depends on string prefixes shared between `gates.ts` and `handoff.ts`.

### Docs vs docs (`C`)

#### C2. Orchestrator decision claims "approved next work in ROADMAP.md (#93)" — ROADMAP has no #93 and the issue is closed — medium, line-evidence

- Doc: `docs/decisions/DECISION-ORCHESTRATOR.md:7` and `docs/decisions/README.md:10`; contradicted by `docs/ROADMAP.md:32-38` (no #93 row) + `docs/ROADMAP.md:15` ("Anything not on this list … is not current work"), `skills/builder-skill-router/SKILL.md:20` ("closed #93"), and GitHub: #93 CLOSED 2026-12-10.

#### C3. Two different precedence hierarchies, and the decisions README claims only one exists — medium, line-evidence

- `docs/decisions/README.md:3`: "Precedence is defined only in AGENTS.md §2." But `docs/decisions/DECISION-VERIFY-AND-BRIEF.md:158` (part D) ranks architecture **above** decisions, while `AGENTS.md:42-46` ranks accepted decisions (3) and ROADMAP (4) **above** `docs/architecture/` (6). Both cannot be true.

#### C4. ROADMAP's "These shipped in 0.2.0" over-claims for the whole shipped list — medium, line-evidence

- `docs/ROADMAP.md:20` lists ~15 shipped features then says "These shipped in 0.2.0". Per `CHANGELOG.md`, `ezy brief` shipped in 0.1.4, Project Brain in 0.1.5, `ezy verify` and `ezy capability plan` in 0.1.8. Only the tail (approve/clarify-first/strict handoff/hooks/rules sync/adapter/always-on) is 0.2.0 work — and the list *omits* items that did ship in 0.2.0 (`ezy adapter install` #204, always-on skills #206).

#### C5. Spec exit-code table vs reality (index-level) — medium, FACT (re-verified live)

- This is the doc-side of A3: `docs/MVP-SPECIFICATION.md:34` states a single taxonomy that the CLI does not follow for subcommand/flag misuse (table in A3). Separately, extra positionals are silently ignored by `update` (live: `ezy update extra-arg --yes` → 0), `version`, `doctor`, but rejected with exit 2 by `analyze` (`index.ts:1939-1943`) — undocumented either way.

---

## Low severity

### CLI vs spec (`A`)

- **A4.** `docs/MVP-SPECIFICATION.md:41` says "`hooks` and `rules sync` ask first", but `rules sync` only prompts when `AGENTS.md` is missing (`apps/cli/src/rules-sync.ts:84-90`); with an existing file it writes unconditionally. The precise rule at `MVP:269` matches the code; `MVP:41` is over-broad. — line-evidence
- **A5.** `ezy install` prints `Searching skills.sh and GitHub…` before argument validation, so a bare `ezy install` (usage error, exit 1) still claims it will search (`index.ts:411` runs before `resolveInstallTarget` at `:412`); also printed when an explicit `--source` makes lookup unnecessary. — line-evidence
- **A6.** `-y` alias accepted by `install`, `verify`, `rules sync`, `adapter`, `hooks` (`index.ts:213, 1024, 613, 1520, 1573`) but documented only for `update` (`MVP:75`). — line-evidence
- **A7.** Help aliases `ezy help`, `ezy -h`, `ezy approve --help|-h` undocumented (`index.ts:1922, 819-821`). — line-evidence
- **A8.** `EZY_SESSION_ID` env var seeds verify's `sessionId` (`index.ts:976`); spec documents `--session-id` and `EZY_BENCH_CONDITION` but not this env var. — line-evidence
- **A9.** Empty `=` values silently accepted for `--condition=`, `--retry-of=`, `--retry-reason=` (`index.ts:1064-1067, 1077-1080, 1090-1093`) instead of exit 2 "missing flag value"; sibling flags (`--session-id=`, `--evidence=`, `--base=`, `--brief=`) do error. — line-evidence
- **A10.** `plan`/`next` reject only `--`-prefixed unknown flags (`index.ts:2068`); `ezy plan "x" -z` exits 0 with outcome `"x -z"`, though `MVP:34` says unknown flags are rejected. The doc's own typo example `--local-onyl` **is** rejected. — line-evidence
- **A11.** Extra positional args ignored by `update`/`version`/`doctor` but exit 2 for `analyze` (see C5). — line-evidence
- **A12.** `ezy rules sync` prints "commit this file to make rules/gates count" even when nothing was written (user declined creating `AGENTS.md` → `updatedFiles: []`, message printed anyway) (`index.ts:622-625`, `rules-sync.ts:88`). — line-evidence
- **A14.** A broken explicit `--catalog` exits 2 (`index.ts:574-577`) while the default-path broken catalog warns and continues (`capability-catalog.ts:176-182`); `MVP:236`'s "prints a warning to stderr" reads as universal. Exit 2 is defensible as "invalid input file" — at worst ambiguous. — line-evidence
- **A15.** `ezy verify export` with a missing verification directory exits 1 (`index.ts:1766-1769`); spec only covers `recordCount: 0` → 0. — line-evidence
- **A16.** HELP's `Commands:` omits `approve` and `rules sync`, and describes `capability` as "Plan/inspect" though only `plan` exists (`index.ts:103-123, 115, 508-513`). — line-evidence

### Core vs spec/decisions (`B`)

- **B3.** Run-record field list in `MVP:216` is missing `version: 1` and `gates` (written at `index.ts:1415, 1440`) and calls the outcome field `outcome` while the code writes `decision` (via `...finalResult`, `index.ts:1442`). — line-evidence
- **B4.** Stage-1 `Input` hardcodes "TASK, SETTLED, DONE WHEN and DO NOT CHANGE above" (`handoff.ts:152`) while `MVP:159` says "the sections above" — and `SKILLS` sits above `WORKFLOW` but isn't listed. — line-evidence
- **B5.** `ezy rules sync` labels always-on skills "use in every **task**" (`rules-sync.ts:41`) while the handoff and decision H mandate "use in every **stage**" (`handoff.ts:300`, `MVP:157`, `DECISION-VERIFY-AND-BRIEF.md:210`) — the synced block diverges from the prompt subagents also read. — FACT (re-verified)
- **B6.** FINISH line escapes the outcome but not the brief path: `--brief ${verifyBriefPath}` raw and unquoted (`handoff.ts:375-381`), so `--brief "my brief.json"` yields a broken command line in the prompt. — line-evidence
- **B7.** `runGate` joins `gate.path` onto the project root with no containment check (`gates.ts:268`); an approved `gates.json` containing `../../.ssh/…` is hashed without complaint. Mitigated: gates are person-approved, git-anchored, read-only. — line-evidence
- **B8.** `detectRanNoTests` patterns (`/\btests\s+0\b/`, `/\bpass\s+0\b/`, `/0 tests\b/` — `gates.ts:232-246`) can false-positive on benign output (`tests 0 skipped`) and turn a passing check into a `ran no tests` FAIL (`index.ts:1270-1273`). — line-evidence
- **B9.** `--hook --gates-only` without `--run` exits 0 silently without running any gate (`index.ts:1154, 1499-1500`), though `MVP:261` says it "runs just the anchored gates". Installed hooks always append `--run` (`hooks.ts:11-12`), so only hand-typed invocations hit it. *(Subsumes an identical CLI-side finding.)* — line-evidence
- **B10.** `findProjectRoot` can return the home folder when the start directory **is** home: `isHomeAboveStart = current === home && current !== start` (`find-project-root.ts:38`) only skips home when it is *above* the start, and `hasWorkspaceSkillsRoot(~)` then matches `~/.agents/skills` (`:40-42`). `SECURITY-MODEL.md:53` says installs "never land in `~/.agents/skills` by accident". Walking up from a subdirectory is correctly protected. — FACT (re-verified)
- **B11.** On the `--gates-only` fast path no run record is written (`index.ts:1150-1155` returns before record logic at `:1414-1461`), while `MVP:261` says "The run record is still written" (the sentence precedes the `--gates-only` clause — at best ambiguous). — line-evidence
- **B12.** The approved-brief gate matches by string path equality on `relative(projectRoot, …)` (`index.ts:1198-1210`); a `--brief` outside the root (`../…`) or a Windows `\` separator never equals the stored gate path, degrading FAIL `Approved brief changed` into UNCERTAIN `Brief not approved`. — line-evidence
- **B13.** Search cache written non-atomically with errors swallowed (`search-cache.ts:148-155`); a torn write costs only the fallback cache (`search-cache.ts:97-99` returns empty). — line-evidence

### Docs vs docs (`C`)

- **C6.** `README.md:111` calls `pnpm check:ci` "everything CI runs"; `docs/CI.md:23` correctly says CI adds the packaged smoke, the Windows job and CodeQL (confirmed in `.github/workflows/ci.yml:43, 82`). — line-evidence
- **C7.** `AGENTS.md:78` forbids copying phase status outside ROADMAP, but `README.md:14` (badge) and `README.md:101-103` duplicate "Phase 9 is current". — line-evidence
- **C8.** Committed graph is stale under AGENTS.md's own freshness rule: `graphify-out/graph.json` last changed at `1181ea0`; since then `71c7f8a` touched `apps/cli/package.json` + `packages/core/package.json` (version bumps only — no structural change, so the graph is functionally usable; running `graphify update .` would clear the rule). — FACT (re-verified)
- **C9.** `README.md:99` claims "**Every command and flag:** docs/MVP-SPECIFICATION.md" — the spec has no dedicated section for `doctor`/`analyze`/`search`/`inspect`/`recommend`/`brief` beyond the network table (pairs with A1). — line-evidence
- **C10.** `benchmarks/pilot-2/README.md:9` lists `ezy rules sync` twice in the arm-B setup; `benchmarks/pilot-2/prepare.mjs:49-53` prints it once. — line-evidence
- **C11.** `skills/ezy/SKILL.md:62` says "refresh/enrich only `agent` in `.ezy/brain.json`"; `MVP:124` says `ezy brain refresh` rewrites the **machine** slice (only `enrich` concerns the agent slice). — line-evidence
- **C12.** `SECURITY-MODEL.md:102-104` license snapshot is dated 2026-11-05 with a "re-check before relying" instruction; not re-checked since (correctly labelled as a snapshot). — line-evidence

### Informational

- **C13.** **No broken links.** Every relative Markdown link in all 23 docs resolves (programmatic check). References to deleted docs (`RUNBOOK-GATES-AND-HANDOFF.md`, `BENCHMARK-PILOT-1-KIT.md`, the 2026-12-08 audit) appear only in `docs/archive/README.md` as recovery records or are explicitly marked deleted — correct usage. `docs/audits/` currently exists only as the destination for this report.

---

## GitHub issues review (2026-12-11)

**Open issues: 6. Open PRs: 0.** All roadmap references (#73, #74, #80, #88, #199) are open as claimed.

| Issue | State | Verdict |
|---|---|---|
| #199 caveman reply style | open | Current; correctly gated on Pilot 2 measurement. |
| #156 Release gate (handoff actually used by host agent) | open | **Content still relevant, title stale** — says "before declaring 0.1.x complete" but 0.2.0 shipped. Not referenced by ROADMAP; its core question (prove the selected skill reaches and is used by the host agent) is exactly what Pilot 2 (#73) should answer — consider linking or closing as superseded by #73/#74. |
| #88 Prompt Master + Grill Me | open | Stale "0.1.8:" prefix; ROADMAP correctly scopes the remainder (clarify-first shipped in 0.2.0; `--clarify` needs a lifecycle decision). |
| #80 Contractor ↔ repo compatibility | open | Stale "0.1.8:" prefix; matches roadmap table. |
| #74 Reduce handoff token overhead | open | Stale "0.1.8:" prefix; matches roadmap. |
| #73 Benchmark pilot | open | Stale "0.1.8:" prefix; Pilot 1 recorded, Pilot 2 kit ready (`benchmarks/pilot-2/`), roadmap says Ez runs it next. |

No issue contradicts shipped behavior; no open PR is in flight. Repo issues hygiene: 5 of 6 titles carry pre-0.2.0 version prefixes — cosmetic.

---

## Verified consistent (checked, no finding)

- **CI/docs:** `docs/CI.md` matches root scripts and all 5 workflows (job names, smoke step, Windows job, PR-title rules, owner-approval paths, release-please gating); all actions SHA-pinned; required checks match CI.md.
- **Strict handoff:** section order, exactly 6 RULES (verbatim), always-on wording + max-10 validation, contractor `Input/Output/Gate` contract, empty-section omission — all match `MVP:158-161`.
- **`rules sync` RULES are genuinely imported**, not duplicated: `rules-sync.ts:19-25` slices the live handoff prompt; RULES text exists only in `handoff.ts:240-247`.
- **Verify semantics:** origins (`ezy-executed` rejected from evidence files → exit 2), manual PASS, no-criteria → UNCERTAIN, brief sha gate, zero-test detection, check argv validation (1–20 × ≤200 chars, timeout 1–1800/300), 15-min script timeout, PASS/FAIL/UNCERTAIN exit codes, hook-mode output rules.
- **Gates:** merge-base anchoring from `--base` → `origin/main` → `main`, branch-edit detection + `gateNotes`, `Approved gate broken` → FAIL, `Gates not run` → UNCERTAIN.
- **Trust boundaries:** installer env allowlist (keeps `GITHUB_TOKEN`/`GH_TOKEN`, strips npm auth), `owner/repo` validation, pinned `skills@1.9.1`, 5-min timeout, 1 MiB caps, symlink-safe adapter writes, `shell: false` for gates/checks.
- **Sanitization:** brain machine+agent slices and `capabilities.json` strings stripped/capped on load; search-cache text sanitized; cache TTL 7 days with future-date guard.
- **Capability plan:** trust/review only from bundled catalog; id/source mismatch clears bundled entry; dispositions asserted by tests.
- **Lifecycle boundary:** only `evaluateOutcome` used by the CLI (`index.ts:39, 1341`); other five imported only by tests — matches `ARCHITECTURE.md:59`.
- **Contractor availability:** `local|host|missing`, `missingSkills`, `EZY_HOST_SKILLS`, member skills, no host-plugin-cache scan — matches `MVP:172`.
- **Docs hygiene:** version 0.2.0 consistent everywhere (packages, manifest, CHANGELOG, ROADMAP, protocol; npm latest = 0.2.0); decision letters A1–H map to merged PRs; no TODO/FIXME promises in docs; PR template matches AGENTS.md §6; `docs/audits/` correctly empty before this report.

## Limits of this audit

- Read-based comparison plus targeted live runs of the built CLI (exit codes). No fuzzing, no network-path testing (skills.sh/GitHub), no Windows run (the Windows CI job was not re-run locally).
- `docs/skill-scan/` (local, gitignored except the `.xlsx`) was not audited.
- GitHub issue #156's full body and long-running benchmark claims were read, not reproduced.
- Findings marked *line-evidence* cite exact lines from focused reads but were not double-checked by a second pass; treat re-verification as required before acting on any of them.

---

## Post-publication verification (owner challenge, 2026-12-11)

The owner commented on PR #210 with three challenges and several smaller corrections. **Each point below was re-verified by live repro against the built CLI (`dist/index.js` at `99a8cdb`) or by re-reading the cited code.** Per the review guidance ("the audit should be falsifiable — record corrections, do not rewrite findings"), the original text above is unchanged; this section records the outcomes.

### V1. B12 — **refuted** by live repro

- Owner's repro confirmed: `ezy approve brief ../b.json` (outside the project root), commit, then `ezy verify x --run --brief ../b.json` → **PASS**; edit `../b.json` and rerun → **FAIL**, reasons `Approved brief changed` + `Approved gate broken: brief:../b.json`.
- Why the finding was wrong: `ezy approve brief` stores the path **as typed** when outside the root (`index.ts:911` — `relPath = absPath.startsWith(projectRoot) ? … : briefPath` → `../b.json`), and `ezy verify` computes `relative(projectRoot, …)` which normalizes `../b.json` to the same string (`index.ts:1200-1201`). The two sides match; `runGate` uses `join()`, which resolves outside-root paths fine. On Windows both sides use native separators (code-read, not run — same as the owner's check).
- Residual (cosmetic, not a safety issue): approve stores raw input while verify normalizes, so approving with `./…` or an absolute path stores a non-normalized id/path and changes the *reason text*; the FAIL outcome is still enforced by `runGate`. No FAIL→UNCERTAIN degradation occurs.
- **Verdict: B12 refuted as written.**

### V2. B8 — **confirmed**; severity low → **medium**

- `NO_TEST_PATTERNS` contains `/0 tests\b/i` with **no leading `\b`** (`gates.ts:241`), so it matches the `0 tests` inside `10 tests`, `20 tests`, …
- Live repro on a requirement `check` (exit 0 in all three cases):

  | Check output | Result |
  |---|---|
  | `Ran 10 tests in 0.1s` | **FAIL** — `ran no tests` |
  | `Ran 11 tests in 0.1s` | PASS |
  | `Ran 9 tests in 0.1s` | PASS |

- Python `unittest` prints exactly `Ran N tests in …s`. A false FAIL on a legitimate check is medium. Fix shape (for a future issue): anchor the pattern (`\b0 tests\b`).

### V3. B1 — **split**: no-base half is accepted per decision A2; mistyped `--base` **confirmed real and serious**

- `docs/decisions/DECISION-VERIFY-AND-BRIEF.md:88` (A2): *"No base, or no `.ezy/gates.json` at the base: the gate step is skipped, and the record says 'no anchored gates'. It does not fail."* → B1's **no-base** case is accepted behavior; changing it would be a decision change, not a bug fix. B1 as written should not cite it.
- The **mistyped `--base`** half was reproduced exactly as the owner reported (broken approved `file:secret.txt` gate in the working tree + person-checked evidence):

  | Invocation | Exit | Result |
  |---|---:|---|
  | `verify … --run --base main` | 1 | FAIL — `Approved gate broken: file:secret.txt` |
  | `verify … --run --base typo` | 0 | **PASS (manual)** — gate never ran |
  | `verify --hook --gates-only --run --base main` | 2 | FAIL — gate broken |
  | `verify --hook --gates-only --run --base typo` | 0 | gates silently skipped |

- A2 covers *detection* failure ("No base"), not an invalid user-supplied `--base`: that path's note is `Could not read anchored gates: Command failed: git merge-base …`, not A2's "no anchored gates", and `forceGatesNotRun` never fires. **This remains a trust-boundary bug; the reviewer's request for a regression test is the right follow-up** (needs its own issue — an audit is not a work order).

### V4. B2 — owner's counter confirmed; finding **narrowed** to one rare case

- A bad-ref or unrelated-history `merge-base` **throws**; with stderr ignored (`gates.ts:136`, `stdio: ["ignore","pipe","ignore"]`) the error message is `Command failed: git merge-base …`, which contains none of `does not exist`/`fatal: path`/`not found` → the generic `Could not read anchored gates: …` branch runs — and `handoff.ts:134` **matches that prefix, so the warning does print.** The claim that these paths silently drop `DO NOT CHANGE` is wrong.
- `Could not determine merge-base.` (empty output with exit 0) is practically unreachable.
- **Valid residual:** `No base ref found (no origin/main or main)` (`gates.ts:132`) still falls through to `return []` and silently drops the section (reachable in a repo whose branches are not `main`/`origin/main`). B2 stands only for that case → severity **low**, and its fix is the same string-prefix brittleness note already made.

### V5. Smaller corrections — **all confirmed**

- **CI:** `check-owner-approval` is **failing** on PR #210 (AGENTS.md changed without the `owner-approved` label) — verified via `gh pr checks`. It is not a required check; all required checks pass (check matrix node 20/22, changelog title/labels, CodeQL, windows install smoke). The PR body's "CI green" should read "all required checks green; owner-approval gate pending".
- **Issue titles:** **four** of six start with `0.1.8:` (#73, #74, #80, #88); #156 contains `0.1.x` mid-title ("before declaring 0.1.x complete"). The audit's "5 of 6 titles carry pre-0.2.0 version prefixes" was imprecise: 4 prefixes + 1 mention.
- **Double counting:** C5 restates A3 (exit-code table) and A11 (extra positionals) → **40 distinct findings, not 41**.

### V6. Severity challenges recorded (not silently regraded)

- **C1 (high)** — owner and reviewer both consider a stale decision-status line governance drift, medium at most. Left as issued per the falsifiability rule; re-grade on owner call.
- **Reviewer's ranking request:** do not use "41 findings" as an acceptance criterion; rank remediation — **B1 first (with a regression test)**, then the CLI exit-code contract (A2/A3/C5 as one contract failure), then doc/governance drift.

### As-corrected tally (2026-12-11)

**40 distinct tracked findings: 1 high (C1, contested — medium per owner), 8 medium, 30 low (incl. B12 refuted, B2 narrowed), 1 informational.** Net effect of verification: −1 duplicate (C5), −1 refuted (B12), B8 low→medium, B2 medium→low. All other findings were not re-challenged and stand as issued; *line-evidence* findings remain single-read.

---

## Second adversarial pass (owner, 2026-12-11)

The owner asked for behavioral validation of five specific findings, a spot-check of A4–A16, an evidence classification across the whole audit, and corrected PR metadata. **Every challenged item was re-run live against the built CLI in a scratch harness; PR #210's title/body were updated to the corrected tally.**

### The five challenged findings — outcomes

#### B7 (gate path containment) — **confirmed, reproduced**; approval model is the real mitigation

- Repro: `ezy approve file ../outside.txt` (a path outside the project root), commit, then `ezy verify x --run` — the run record shows the gate **ran and hashed the outside file**: `file:../outside.txt … passed: false, reason: content changed (expected 5af7d2c04faf…, got 7f8b1dfc466b…)`, and `7f8b1dfc…` is the actual SHA-256 of the tampered file outside the root. `join(projectRoot, gate.path)` (`gates.ts:268`) does not contain the path.
- **Consequence is bounded:** read-only hash disclosure in the record (12-char prefixes in stderr), no content leak for `file`/`brief` gates. `test` gates run only person-approved argv with `shell: false`, cwd = project root.
- **Why the approval/read-only model is the operative mitigation (not containment):** gates are honored only from the base branch's merge-base, so an agent cannot inject a crafted `gates.json` through its own branch — reaching the base requires a person-reviewed merge, and `ezy approve file ../x` is itself an explicit person action. The boundary crossing is real; the trust decision is "what enters the base branch", exactly as designed. Severity **low stands**; no doc claims containment.

#### B10 (home-directory project detection) — **confirmed, reproduced**

- On this machine `~/.agents/skills` exists; `cd ~ && ezy version` prints **`projectRoot: /Users/michael.yucor`**. `find-project-root.ts:38` skips home only when it is *above* the start (`current === home && current !== start`), so `start == home` evaluates `hasWorkspaceSkillsRoot(home)` → matches → returns home (and the marker/`?? cwd` fallbacks land on home anyway).
- Consequence: `ezy install` from `~` writes to `~/.agents/skills` (global, all projects) and `.ezy/` artifacts into home — contradicting `SECURITY-MODEL.md:53` ("installs never land in `~/.agents/skills` by accident") and the doc-comment's own last sentence at `find-project-root.ts:26-27`. Realistic setup (terminal opened at `~`); trust impact = broader blast radius of a global install, no path escapes home. Severity **low stands**; the doc claim is the defect.

#### B9 (`--hook --gates-only` without `--run`) — **confirmed, reproduced**; both framings true

- Repro with two gates present, one broken: `--hook --gates-only` (no `--run`) → **exit 0, empty stderr**; plain `--hook` (no `--run`) → **exit 2**; `--hook --gates-only --run` → **exit 2** naming the broken gate. The silent-0 path is a genuine inconsistency (MVP:261 does not define it).
- Owner's counter also holds: the installed hook commands always append `--run` (`hooks.ts:12`), so the path is reachable only by hand-typed invocation — permissive behavior the shipped hooks never rely on. Severity **low stands**.

#### B6 (unquoted `--brief` in FINISH) — **confirmed, reproduced**

- Repro: `ezy next "do the thing" --brief ".ezy/my brief.json" --prompt-only` prints `FINISH\nrun \`ezy verify "do the thing" --brief .ezy/my brief.json --run\``. Following it literally resolves the brief to `.ezy/my` (invalid → exit 2) and appends `brief.json` to the outcome. The outcome is escaped; the path is not (`handoff.ts:375-381`).
- Note: `MVP:161` documents the FINISH command with an unquoted `<path>` too — spec and code share the flaw. Severity **low stands**.

#### C3 (precedence hierarchies) — **confirmed as a genuine conflict on one pair, not just different scopes**

- `docs/decisions/README.md:3` (read verbatim): "Precedence is defined **only** in AGENTS.md §2." — falsified by the existence of a second precedence statement.
- `DECISION-VERIFY-AND-BRIEF.md` part D (read verbatim): "Precedence: **architecture** (what Ezy is) → **decisions** (why) → roadmap …". AGENTS.md §2 ranks accepted decisions (3) **above** `docs/architecture/` (6); part D ranks architecture **above** decisions. Both are authority orderings for resolving disagreements, so the architecture↔ decisions pair is directly inverted — the narrower layer list in D (it omits MVP-SPEC and AGENTS.md) does not dissolve the inversion. Impact is not demonstrated today (no active architecture-vs-decision disagreement), which is a severity argument, not a consistency one. Severity **medium stands** as a governance defect.

### A4–A16 spot-check — **every one reproduced** (no systematic over-calling)

| # | Reproduced how | Result |
|---|---|---|
| A4 | existing `AGENTS.md`, non-TTY, no `--yes` → `ezy rules sync` | exit 0, block written, **no ask** (MVP:41 "asks first" contradicted; MVP:269 matches) |
| A5 | bare `ezy install` | `Searching skills.sh and GitHub…` **then** usage, exit 1 — no lookup happened |
| A6 | `ezy verify x -y` vs `--bogus` | `-y`: 0 unknown-flag errors; `--bogus`: 1 → alias accepted, undocumented |
| A7 | `ezy help` | exit 0 (undocumented alias) |
| A8 | `EZY_SESSION_ID=sess-abc ezy verify x --no-run` | record contains `"sessionId": "sess-abc"` |
| A9 | `--session-id=` vs `--condition=` | `--session-id requires a value` vs **silently accepted** (proceeds to record output) |
| A10 | `ezy plan "fix bug" -z --local-only` | exit 0, outcome = `fix bug -z` |
| A11 | `ezy update extra-arg --yes` (pass 1) | exit 0, extra arg ignored |
| A12 | pseudo-TTY (`script`), answered `n` to "Create AGENTS.md?" | file not created, yet **"commit this file to make rules/gates count"** printed, exit 0 |
| A14 | manifest present; `--catalog /nonexistent.json` vs broken project `catalog/capabilities.v1.json` | **exit 2** `Invalid catalog: ENOENT` vs **warning + exit 0** `Warning: ignoring broken capability catalog …` |
| A15 | `ezy verify export --dir <missing>` | exit 1, `Verification directory not found: …` |
| A16 | `ezy --help` Commands block | no `approve`/`rules` entries; `capability  Plan/inspect …` though only `plan` exists |

Verdict: the audit is **not** systematically treating implementation details as contract violations — 12/12 spot-checks held (A13 was already folded into B9).

### Evidence classification — all 40 findings

Classes: **R** = reproduced by running the built CLI this session; **C** = confirmed by direct read of both sides (code/doc/git) with the behavior following from it; **I** = line-evidence/inference only.

- **R — reproduced (24):** A2, A3, A4, A5, A6, A7, A8, A9, A10, A11, A12, A14, A15, A16, B1 (typo-`--base` half; no-base half is decision-confirmed), B6, B7, B8, B9, B10, **B11** (upgraded this pass: `--hook --gates-only --run` writes **no** run record — only the plain-hook run of the same batch produced one, resolving MVP:261's ambiguity against the doc), B12 *(reproduced as **refuted**)*, C8, C13.
- **C — confirmed by direct evidence (15):** A1, B2, B3, B4, B5, C1, C2, C3, C4, C6, C7, C9, C10, C11, C12.
- **I — line-evidence/inference (1):** **B13** (non-atomic search-cache write: `writeFileSync` + swallowed error are read-confirmed, but a torn write was not observed). This is the audit's only remaining inference-class finding. (C12's *snapshot date* is text-confirmed; the underlying license facts were never re-checked — noted, not counted.)

### New incidental found during this pass (not counted in the 40)

**B14 (low, code-confirmed + observed once):** non-hook stderr names only the **first** broken gate — `const failedGate = gateResults.find((g) => !g.passed)` (`index.ts:1363-1365`) — while the count line says `N verification checks failed`; hook mode names all (`index.ts:1507`). Observed in the B7 run: 2 gates failed, 1 named. An agent acting on stderr fixes one gate per rerun; the record has all. Fold into the exit-code/UX remediation item.

### Final tally (unchanged count, corrected metadata)

**40 distinct: 1 high (C1, contested), 8 medium, 30 low, 1 informational — 24 reproduced, 15 confirmed by read, 1 inference (B13); 1 of the 40 (B12) stands refuted.** PR #210 title and body updated from "41 findings / 9 medium" to the corrected numbers.
