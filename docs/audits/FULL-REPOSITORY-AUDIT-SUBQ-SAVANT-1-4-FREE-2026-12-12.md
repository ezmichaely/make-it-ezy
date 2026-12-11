# Full repository audit

**Date:** 2026-12-12
**Model:** SubQ Savant 1.4 Free (`opencode/subq-savant-1.4-free`)
**Commit scanned:** `c7a097d` (main = origin/main, 0.2.1; PR #216 and #217 are merged in this checkout)
**Scope:** entire repository — CLI (`apps/cli`), core (`packages/core`), scripts, skills, benchmarks, docs.
**Status:** diagnostic evidence only. **Not a work order.** Nothing here is approved work until the owner records it in `docs/ROADMAP.md` or `docs/decisions/`.

## How to read this

- **Severity:** **high** = a shipped safety contract can be bypassed or a trust boundary is broken; **medium** = real wrong behavior, a broken edge case, or a doc promise the code does not keep; **low** = drift, hardening gap, or a UX/performance wart.
- **Classification:** **FACT** = verified by reading the cited code/docs *and* reproducing where a repro is possible; **PROPOSAL** = a suggested change, not current behavior.
- Finding IDs: `H*` high, `M*` medium, `L*` low, `N*` informational.
- Every finding lists `file:line` evidence, why it matters, and the smallest fix.

## Baseline

`pnpm check:ci` on this commit (run 2026-12-12): build ✓, lint ✓, typecheck (source + tests) ✓, **555/555 tests in 51 files ✓** in ~31 s, `pnpm audit --prod --audit-level=high` ✓. Clean working tree apart from one untracked `.ezy/brief.json` (left untouched). No code was changed by this audit.

## Summary

- **CI is green and the core trust design mostly holds**: installer env allowlist and pinned installer, bundled-catalog-only trust, base-branch-anchored gates, `shell: false` for gate/check commands, strict evidence parsing with `ezy-executed` rejected from files, sanitization of brief/brain/catalog/manifest text.
- **25 findings: 1 high, 7 medium, 17 low**, plus 3 informational notes.
- The high finding is a **known open issue** (#211): an unusable base ref silently switches approved-gate enforcement off, and I reproduced a PASS where a broken approved gate exists. It also affects the SubagentStop fast path, which is not covered by #211's title.
- The medium findings are one crash that breaks the hook exit contract, symlink write-through in the adapter, the 1 MiB output cap behaving as a kill mislabelled "timed out", a zero-test detector false positive, inconsistent `.ezy` path resolution, exit-code drift, and the self-declarable `person-checked` origin (tracked as #212).
- **Test quality is good overall** (black-box CLI tests with real git/temp fixtures, real child-process doubles, golden cases). The gaps are specific: no test covers any of the reproduced bugs below, which is itself evidence of where a test is missing.
- **Bloat** concentrates in `apps/cli/src/index.ts` (2197 lines, 10 command handlers) and dead output-capping code in `gates.ts`.

---

## High severity

### H1. An unreadable or mistyped base ref silently disables approved gates (verify and the SubagentStop fast path) — FACT, reproduced

- Code: `packages/core/src/gates.ts:131-137` returns notes `No base ref found (no origin/main or main).` / `Could not determine merge-base.`; `gates.ts:148-155` turns a bad ref into `Could not read anchored gates: Command failed: git merge-base …`.
  In `apps/cli/src/index.ts:1207-1227` those notes are only pushed into `gateNotes`; the only note that changes the decision is `forceGatesNotRun` (`index.ts:1251`), which matches the literal `"Gates not run"` set only when `anchored.gatesFile` exists (`index.ts:1213-1221`). `index.ts:1507-1519` (`runGatesOnlyHook`) ignores `anchored.note` entirely.
- Repro (scratch git repo, approved `file:secret.txt` gate committed on `main`, gate broken on the branch, person-checked evidence):

  | Invocation | Exit | Result |
  |---|---:|---|
  | `ezy verify … --run --base main` | 1 | FAIL — `Approved gate broken: file:secret.txt` |
  | `ezy verify … --run --base typo` | 0 | **PASS (manual)** — gate never ran |
  | `ezy verify --hook --gates-only --run --base main` | 2 | blocks |
  | `ezy verify --hook --gates-only --run --base typo` | 0 | **silently passes**, empty stderr |

- Why it matters: "an output Ez approved becomes a gate that no agent may break again" is the product's core safety promise. A one-character typo, an unrelated-history ref, or a repo whose default branch is not `main` turns enforcement off with no visible failure; only the run record's `gateNotes` shows it. `docs/MVP-SPECIFICATION.md:281` says a failed gate fails verification. The no-base half is accepted behavior in decision A2 (`docs/decisions/DECISION-VERIFY-AND-BRIEF.md:88`), but a *user-supplied invalid* `--base` is not covered by it (owner-verified in the previous audit; open issue **#211** covers the `--base` half).
- Smallest fix: treat every anchor note except `No .ezy/gates.json at base.` as "gates did not run" → `UNCERTAIN` (and exit 2 in hook mode); make `runGatesOnlyHook` propagate the same note as exit 2. Add a regression test with `--base <nonexistent>`.

---

## Medium severity

### M1. `ezy verify` crashes with a stack trace (exit 1) when a brief gate exists but the brief file is gone; breaks the hook contract `0|2` — FACT, reproduced

- Code: `apps/cli/src/index.ts:1363-1365` calls `sha256File(currentBriefFilePath)` whenever a matching `brief` gate exists; `packages/core/src/gates.ts:41-44` throws on a missing file. The error escapes to the entrypoint catch (`index.ts:2188-2196`) → exit 1.
- Repro: repo on `main` with `.ezy/brief.json` + `ezy approve brief` committed; on a branch delete the brief; `printf '{}' | ezy verify --hook --run` → **exit 1**, `ENOENT … .ezy/brief.json` stack on stderr, no stdout.
- Why it matters: `docs/MVP-SPECIFICATION.md:263` says hook mode exits only 0 or 2, and `apps/cli/src/cli.test.ts:1107-1130` pins that contract. Claude Code treats any other exit as a non-blocking error, so a deleted/moved brief silently disables the Stop check instead of telling the agent to fix it. The existing contract test covers an invalid-JSON brief but not a missing file behind a gate.
- Smallest fix: check `existsSync` before hashing (missing brief with a gate → `FAIL` `Approved brief missing`) and map unexpected hook-mode errors to exit 2 with a one-line reason. Add the missing case to the contract test.

### M2. Writes into the project follow symlinks planted in repo content (adapter reproduced; hooks, brain, gates share the pattern) — FACT (adapter), code-confirmed (rest)

- Code: `apps/cli/src/adapter.ts:58` refuses only a symlinked *directory*; `adapter.ts:72` writes `SKILL.md` with `writeFileSync`, which follows a symlinked *file*.
- Repro: project with `.claude/skills/ezy/SKILL.md` → symlink to an outside `victim.txt`; `installAdapter(...)` → `victim.txt` is overwritten with the adapter content (action `updated`, backup kept under `.ezy/backups/`).
- Same write-through pattern: `.claude/settings.json` (`apps/cli/src/hooks.ts:189-196`), `.ezy/brain.json` (`packages/core/src/brain.ts:252-258`), `.ezy/gates.json` (`apps/cli/src/index.ts:842-849`), `.ezy/verification/` (`index.ts:1463-1465`).
- Why it matters: a cloned repository is untrusted input; a committed symlink can make a normal `ezy adapter install` / `ezy plan` destroy a file outside the repo. The adapter's own comment says a linked folder "belongs to someone else" — the file case escapes that intent.
- Smallest fix: `lstat` every write target (and the parent chain for new files) and refuse symlinks, or write to a temp file and `rename` into place.

### M3. The 1 MiB output cap is a `spawnSync` maxBuffer kill, misreported as a timeout, so large passing checks fail — FACT, reproduced

- Code: `packages/core/src/gates.ts:190-224` uses `spawnSync` with no `maxBuffer`, then appends to `CappedOutput` after the process already ended (`gates.ts:202-206`) — the cap can never engage. Node's default maxBuffer (1 MiB per stream) kills the child with SIGTERM, and `gates.ts:209` maps `result.signal === "SIGTERM"` to `timed out after 300s`.
- Repro: `runGate` with a command that writes 2 MiB to stdout and exits 0 → `{ passed: false, reason: "timed out after 300s" }` (same for stderr). Applies equally to requirement `check` commands (`apps/cli/src/index.ts:1267-1289` via `runArgv`).
- Why it matters: a verbose but passing test run is marked FAIL with a false reason, sending the agent to fix a timeout that never happened. `docs/MVP-SPECIFICATION.md:214` promises an output cap, not a failure.
- Smallest fix: distinguish `result.error.code === "ENOBUFS"` from `ETIMEDOUT` and report "output exceeded 1 MiB"; ideally stream with `spawn` and keep the real cap. Delete `CappedOutput` if `spawnSync` stays.

### M4. `detectRanNoTests` false-positives on `Ran 10 tests` / `10 tests passed`; a legitimate passing check becomes FAIL `ran no tests` — FACT, reproduced

- Code: `packages/core/src/gates.ts:243` — `/0 tests\b/i` has no leading boundary, so it matches the `0 tests` inside `10 tests`, `20 tests`, … . `gates.ts:232-246` has the same shape in other entries.
- Repro: `detectRanNoTests("Ran 10 tests in 0.1s")` → `true`; `"Ran 9 tests in 0.1s"` → `false`. Python `unittest` prints exactly `Ran N tests in …s`. `ezy verify --run` then fails the requirement check (`index.ts:1274-1277`).
- Why it matters: a correct check fails for a common test-runner format. `packages/core/src/gates.test.ts:112-141` has no `Ran N tests` case, which is why this survived.
- Smallest fix: anchor the pattern (`\b0 tests\b`) and add the Python `unittest` lines to the table.

### M5. Default `.ezy` paths resolve inconsistently from cwd vs project root; `ezy approve brief` checks one file and reads another — FACT, reproduced

- Code: `apps/cli/src/index.ts:903` checks `join(projectRoot, ".ezy", "brief.json")`, then `index.ts:907` resolves `.ezy/brief.json` against **cwd**. From a subdirectory with the brief at the project root: `File not found: .ezy/brief.json` (exit 2), although the file it just checked exists.
- Same inconsistency: `ezy capability plan` resolves its default manifest from cwd (`index.ts:551`) while the catalog uses `projectRoot` (`index.ts:571`); `verify` (`index.ts:1191`), `brain`, `install`, `rules`, `hooks` and `adapter` use the project root.
- Why it matters: running from a subdirectory is normal; the approval command can target the wrong brief (a subdirectory's own `.ezy/brief.json`) or fail confusingly.
- Smallest fix: resolve default `.ezy` paths against `projectRoot` everywhere; keep explicit user-supplied paths cwd-relative.

### M6. Exit-code contract drift: spec says unknown command = 1, invalid flag = 2; the CLI mixes both — FACT, reproduced

- Spec: `docs/MVP-SPECIFICATION.md:34`.
- Reproduced on the built CLI:

  | Invocation | Exit | Spec |
  |---|---:|---:|
  | `ezy approve foo` / `ezy hooks foo` / `ezy adapter foo` / `ezy rules foo` | 2 (`index.ts:958, 1595, 1538, 609`) | 1 |
  | `ezy capability foo` / `ezy brain foo` | 1 (`index.ts:513, 2063`) | 1 |
  | `ezy compare a b --foo` | 1 (`index.ts:1843-1845`) | 2 |
  | `ezy --bogus` | 1 (`index.ts:2173-2174`) | 2 (arguably 1) |

- Why it matters: scripts, hooks and agents branch on exit codes; sibling subcommands behave differently for the same mistake.
- Smallest fix: one dispatch-level contract plus a table-driven test (already listed as an idea in `docs/ROADMAP.md:86`), or change the spec to the taxonomy the CLI actually implements.

### M7. `person-checked` is self-declarable in an evidence file, so agent-written evidence yields a manual PASS (tracked as #212; spec-intended today) — FACT, reproduced / PROPOSAL

- Code: `apps/cli/src/index.ts:1696-1710` accepts `origin: "person-checked"` from any evidence file; `packages/core/src/lifecycle.ts:185-193, 217-231` turns it into `PASS`, `manual: true`. Reproduced: a hand-written evidence file with one `person-checked` mapped check → `PASS manual: true`.
- Why it matters: the point of decision A1 was to stop agent-written evidence from passing; nothing authenticates that a person wrote `person-checked` except an instruction in `skills/ezy/SKILL.md:70`. Open issue **#212** proposes rejecting self-declared person-checked evidence. The current behavior is what the spec says (`docs/MVP-SPECIFICATION.md:211-212`), so this is a residual trust gap and a decision, not a code-vs-doc bug.
- Smallest fix (needs a decision): require a separate person approval (e.g. `ezy approve evidence <path>` or a TTY prompt) before `person-checked` counts.

---

## Low severity

- **L1.** `findProjectRoot` returns the home folder when started there: `packages/core/src/find-project-root.ts:38` skips home only when it is *above* the start, and `:40-42` matches `~/.agents/skills`. Reproduced: `findProjectRoot(homedir()) === homedir()` on this machine. `docs/architecture/SECURITY-MODEL.md:53` says installs never land in `~/.agents/skills` by accident, and `ezy install`/`ezy plan` from `~` write there and into `~/.ezy`. Fix: treat `start === home` like the home boundary (or do not match the workspace-skills marker at home).
- **L2.** FINISH line escapes the outcome but not the brief path: `packages/core/src/handoff.ts:375-381`. Reproduced with `--brief ".ezy/my brief.json"` → `--brief .ezy/my brief.json` in the prompt, which parses as a different command. `docs/MVP-SPECIFICATION.md:161` shows the same unquoted `<path>`. Fix: quote/escape the path.
- **L3.** `ezy approve file|brief` uses a string-prefix test for "inside the project": `apps/cli/src/index.ts:886, 909`. Reproduced: approving `/tmp/proj-other/f.txt` in `/tmp/proj` stores `file:other/f.txt` (wrong path, computed against a sibling directory). Fix: use `relative()` and reject `..`.
- **L4.** Search-cache hits keep unsanitized `path`, `url`, `sourceKind` (and any other field): `packages/core/src/search-cache.ts:40-63` sanitizes only `name`, `source`, `description`. Reproduced: a cache entry with `path: "../../evil\u001b[31m"` and an OSC-8 sequence in `url` loads unchanged; `formatSearch` prints `url`/`sourceKind` (`packages/core/src/format.ts:92-101`) and handoff uses curated `path`. `docs/MVP-SPECIFICATION.md:50` says cached "names, sources and descriptions" are sanitized, so the doc is accurate but the surface is wider than the doc implies. Fix: sanitize/validate every string field of a cached hit.
- **L5.** `ezy rules sync` hides unreadable gates and over-reports: `apps/cli/src/rules-sync.ts:27-35` catches every error and prints `(no anchored gates)`; `apps/cli/src/index.ts:624` prints `commit this file to make rules/gates count` even when `updatedFiles` is empty (user declined creation). Also `rules-sync.ts:41` says always-on skills apply to every **task**, while the handoff and decision H say every **stage** (`packages/core/src/handoff.ts:300`, `docs/decisions/DECISION-VERIFY-AND-BRIEF.md:210`). Fix: propagate an unreadable-gates note, print the hint only when files were written, align the wording.
- **L6.** Empty `=` values are silently accepted for `--condition=`, `--retry-of=`, `--retry-reason=` (`apps/cli/src/index.ts:1064-1093`) while sibling flags (`--session-id=`, `--evidence=`, `--base=`, `--brief=`) reject them. Spec says a missing flag value is exit 2. Fix: validate empties the same way.
- **L7.** `plan`/`next` swallow single-dash unknown flags into the outcome: `apps/cli/src/index.ts:2094` filters only `--` tokens, so `ezy plan "fix bug" -z --local-only` exits 0 with outcome `fix bug -z`. `docs/MVP-SPECIFICATION.md:34` promises unknown flags are rejected. Fix: reject `/^-\w/` tokens or support `--`.
- **L8.** `ezy install` prints `Searching skills.sh and GitHub…` before argument validation and even when an explicit `--source` makes lookup unnecessary: `apps/cli/src/index.ts:411` runs before `resolveInstallTarget` (`:412`). A bare `ezy install` (usage error) claims it will search. Fix: call `noteOnline` only when a lookup will actually happen.
- **L9.** The installer timeout kills only the direct child: `packages/core/src/install.ts:371-375` calls `child.kill()` once and resolves immediately; there is no process-group kill (npx spawns children), no SIGKILL escalation, and on Windows the shell's grandchildren survive. `docs/MVP-SPECIFICATION.md:45` says the installer is stopped after 5 minutes. Fix: detached process group + group kill on POSIX, `taskkill /T` on Windows, SIGKILL fallback.
- **L10.** `planOutcome` runs one full search per requirement, sequentially: `packages/core/src/plan.ts:123-129`; each `searchSkills` rescans `.agents/skills` and the catalog (`packages/core/src/search.ts:125-127`) and makes up to two remote calls. A 10-requirement brief = 10 directory scans + up to 20 HTTP calls (the search cache is only a failure fallback, `search.ts:147-153`). Fix: dedupe queries and reuse one loaded skill snapshot; consider an in-process cache for successful remote results too.
- **L11.** GitHub repo discovery fetches each `SKILL.md` serially with an 8 s timeout each: `packages/core/src/github-skill-source.ts:241-245` (via `requestRaw`, `:107-151`). Ten hits can take ~80 s. Fix: bounded concurrency (e.g. 4) and a total deadline.
- **L12.** Remote bodies are unbounded: `await res.text()` (`github-skill-source.ts:144`) and `await res.json()` (`packages/core/src/search-remote.ts:89`) buffer whatever the server sends. A hostile or broken endpoint can exhaust memory. Fix: cap by `content-length` and streamed read.
- **L13.** An invalid `agent` slice in `brain.json` is silently dropped at load (`packages/core/src/brain.ts:204-207`) and then lost on the next machine write (`brain.ts:261-276`), with no warning. `docs/MVP-SPECIFICATION.md:121-126` treats the agent slice as host-maintained content. Fix: warn and preserve the raw agent object, or refuse to rewrite.
- **L14.** Writes that are not atomic and can lose concurrent updates: `.ezy/brain.json` (`brain.ts:252-258`), `.ezy/search-cache.json` (`packages/core/src/search-cache.ts:148-156`, read-modify-write in `search.ts:136-158`) and `.claude/settings.json` (`apps/cli/src/hooks.ts:189-196`). Two parallel `ezy plan` runs (or a hook plus a plan) can drop the other's `lastPlan`/agent slice. Fix: temp file + `rename`; re-read before merge where the update is read-modify-write.
- **L15.** The OpenCode plugin template spawns `"ezy"` without a shell on win32 (`apps/cli/src/opencode-plugin.ts:43` inside the generated source), where `ezy` is a `.cmd` shim, so it silently does nothing; its 10-minute timeout (`:29`) is also shorter than verify's possible 15-minute script run (`apps/cli/src/index.ts:744`). Fix: resolve the Windows shim and align the timeout.
- **L16.** The arrow picker clears a fixed `choices.length + 2` lines (`apps/cli/src/select.ts:34-39`) and renders labels that can wrap (`:24-32`), leaving stale lines in narrow terminals. Fix: truncate labels to the terminal width or count rendered lines.
- **L17.** Docs contradicted by code (each verified by reading both sides):
  - `docs/decisions/DECISION-VERIFY-AND-BRIEF.md:18` says decision H is "built, not released", but #206 shipped in 0.2.0 (`CHANGELOG.md:38`); `docs/decisions/README.md:8` also omits H from the shipped list.
  - `docs/decisions/DECISION-ORCHESTRATOR.md:7` and `docs/decisions/README.md:10` call the orchestrator slice "approved next work in ROADMAP (#93)"; ROADMAP has no #93 row and issue #93 is CLOSED.
  - `docs/ROADMAP.md:20` says the whole shipped list "shipped in 0.2.0", but brief (0.1.4), brain (0.1.5) and verify/capability plan (0.1.8) are older (`CHANGELOG.md:51-70`), and the list omits adapter install and always-on skills from 0.2.0.
  - `docs/MVP-SPECIFICATION.md:41` says `rules sync` asks first; with an existing `AGENTS.md` it writes without asking (`apps/cli/src/rules-sync.ts:84-91`). `:159` promises a stop-and-ask `DO NOT CHANGE` warning when gates cannot be read, but `No base ref found` drops the section (`packages/core/src/handoff.ts:130-139`). `:261` says the run record is still written for `--gates-only`, but `apps/cli/src/index.ts:1150-1155` returns before the record code (`:1414-1465`). `:263` says hook mode exits only 0/2 (see M1).
  - `README.md:103` duplicates phase status (AGENTS.md:78 says ROADMAP is the only owner); `README.md:111` calls `pnpm check:ci` "everything CI runs" while `docs/CI.md:23` correctly says CI adds the packaged smoke, Windows job and CodeQL.
  - `skills/ezy/SKILL.md:62` says "refresh/enrich only `agent`"; `ezy brain refresh` rewrites the machine slice (`packages/core/src/brain.ts:377-396`, `docs/MVP-SPECIFICATION.md:124`).
  - `docs/archive/README.md:67` says "none since 2026-12-11", but an audit was active in `docs/audits/`.

---

## Informational

- **N1. Context vs checkout:** the task context says PR #216/#217 are open; in this checkout they are merged (`c7a097d`, `52bdfdc`) and release PR #218 (0.2.2) is open. This audit covers the merged 0.2.1 state.
- **N2. `graphify-out/graph.json` is 1.4 MB committed** (report 28 KB). AGENTS.md requires committing both, so this is owner policy; noting the clone-size cost only.
- **N3. `apps/cli/scripts/prepare-package.mjs:64-87` rewrites `@make-it-ezy/core` imports in a fixed file list** (`dist/index.js`, `dist/rules-sync.js`). A new CLI module importing core would ship a package with a bare specifier; the packaged smoke test in CI would catch it, but the build itself would not. PROPOSAL: fail the build if any other file under `dist/` still references the bare specifier.

---

## Test quality (555 tests, 51 files)

**Real behavior, not self-testing.** The CLI suite (`apps/cli/src/cli.test.ts`) spawns the real CLI through `tsx` against real temp fixtures and git repos and asserts exits/stdout/stderr/records; core suites use real temp directories, real git repos and fake child processes that exercise timeout/cap paths (`packages/core/src/install.test.ts:288-357`); `golden.test.ts` pins selection against fixture projects; `tests/pilot-2-kit.test.ts` asserts each hidden test *fails* on the untouched base app.

**Meta-tests exist but guard real invariants:** `lifecycle-boundary.test.ts:21-24` reads `plan.ts` source to prove the lifecycle is not wired in; `adapter-conformance.test.ts` ties HELP to `skills/ezy/SKILL.md`; `bootstrap-adapters.test.ts` checks host bootstrap files. These are appropriate structural guards.

**Gaps where a test would have caught a reproduced bug:**
- no `--base <bad ref>` case (H1); the only `--base` uses are valid `main` (`cli.test.ts:1255-1298`);
- no `Ran 10 tests` case in `detectRanNoTests` (`gates.test.ts:112-141`) (M4);
- no `>1 MiB` output case for gates/checks (M3);
- the hook contract test (`cli.test.ts:1107-1130`) covers an invalid-JSON brief but not a missing brief behind a `brief` gate (M1);
- `search-cache.test.ts:22-34` checks only `name`/`description`, not `path`/`url` (L4);
- `capability-provision.ts` has no unit test file; it is covered only through one CLI integration test (`cli.test.ts:971`), and `host-skills.ts` has no direct test (availability is exercised indirectly);
- `select.ts` (TTY picker/confirm) has no tests; low risk, but it is the only CLI module without one.

---

## Verified consistent (checked, no finding)

- **Installer trust path:** skill name and `owner/repo` validation, pinned `skills@1.9.1`, env allowlist (`install.test.ts:262-286`), 5-minute timeout wiring, 1 MiB stream caps, post-install `SKILL.md`/whole-unit checks, and `runInstall` re-deriving the command instead of trusting the preview (`install.ts:469-473`).
- **Capability trust:** trust/review only from the bundled catalog; a project/`--catalog` entry reusing a bundled id with a different source is treated as not bundled (`capability-provision.ts:226-235`); dispositions are pinned by `capability-policy.test.ts`.
- **Evidence origin rules:** `ezy-executed` rejected from evidence files, unknown origins rejected, strict unknown-field validation (`index.ts:1639-1743`); manual PASS is labelled and never conflated in `ezy compare`.
- **Gates:** merge-base anchoring, branch-edit notes, `shell: false`, `Approved gate broken` → FAIL, `Gates not run` → UNCERTAIN when the gates file is readable.
- **Sanitization:** brief strings, brain machine+agent slices, capability manifest/catalog text and search-cache `name`/`source`/`description` are cleaned on load.
- **Distribution:** self-contained package (core bundled, adapter and catalog copied, import rewrite), lockstep versions 0.2.1, release-please single stream, CI job set matches `docs/CI.md`.
- **Docs hygiene:** no TODO/FIXME in source, no skipped/focused tests, no broken relative links in tracked docs (the only match, `docs/CI.md:43` `[#N](…)`, is an illustrative example).

## Limits of this audit

- Read-based review plus targeted live probes of the built CLI and core modules (base-ref bypass, hook crash, symlink write, output kill, zero-test detector, subdirectory paths, exit codes, home-root detection, cache sanitization, FINISH quoting, approve prefix). No fuzzing, no real remote-endpoint testing, no Windows run, no long-running concurrency stress (L14 is reasoned from code, not reproduced under load).
- `docs/skill-scan/` is a local, gitignored research workspace and was not audited. The `.audit/` local files were not treated as repository content.
- Findings marked code-confirmed were not all reproduced with a live probe; each cites both sides.
