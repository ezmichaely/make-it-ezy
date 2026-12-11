# Roadmap

**This file owns phase order, current status, and what is deliberately not current.** Other docs link here instead of repeating it. Audits and plans never set the phase; only this file does.

## Current state (2026-12-11)

**Phase 9 — Outcome Verification is current.** Its core (golden gates, done-when checks, strict handoff, hooks, rules sync) shipped in 0.2.0; the phase closes when Pilot 2 gives a receipt. **After Phase 9, phases follow the order in [`VISION.md`](../VISION.md) ("Evolution order"):** curated skill kit with receipts is next.

### Next up

1. **Run Pilot 2 (#73).** It is the receipt for Phase 9: does the 0.2.0 flow stop broken approvals and false "done", at what token cost? Kit: `benchmarks/pilot-2/`; protocol: `docs/runbooks/BENCHMARK-PILOT-PROTOCOL.md`.
2. **With its numbers:** shorten the handoff (#74) and test the caveman reply style (#199).
3. **Decide the curated skill kit** (Phase 10): its own decision in `docs/decisions/` before any code.

Anything not on this list or in "Approved next work" below is not current work.

- Scope today: coding tasks in a repository, JS/TS first, Python next. Other domains later, one at a time.
- Planning path: `analyze → requirements → search → select → plan → handoff`.
- Ezy decides what is needed; the host agent does the work.
- Shipped (details in `docs/MVP-SPECIFICATION.md`): CLI, discovery, selection, gated install and adapters, project-aware planning, `ezy brief` with validated `.ezy/brief.json`, Project Brain (`.ezy/brain.json`), `ezy next` handoff (`--prompt-only` for agents), contractor routing (Superpowers, deep-research), plan-only `ezy capability plan`, a bounded `ezy verify` evidence slice (`PASS|FAIL|UNCERTAIN`; not autonomous verification) that runs done-when checks and approved golden gates with `--run`, `ezy approve`, clarify-first intake (Prompt Master + Grill Me), the strict handoff (TASK … FINISH, with input/output/gate per stage), opt-in `ezy hooks`, and `ezy rules sync`. These shipped in 0.2.0 (decisions A2, A3, C1, E, F, G; runbook closed 2026-12-11, see `docs/archive/README.md`).
- `packages/core/src/lifecycle.ts` holds boundary contracts. Only `evaluateOutcome` is used (by `ezy verify`); they do not control the CLI pipeline.
- Active audit (diagnostic evidence, not a work order): [`docs/audits/FULL-REPOSITORY-AUDIT-MIMO-V2-6-FLASH-2026-12-11.md`](./audits/FULL-REPOSITORY-AUDIT-MIMO-V2-6-FLASH-2026-12-11.md) — 2026-12-11, at 0.2.0. The previous one (2026-12-08, before 0.2.0) is listed in `docs/archive/README.md`.

### Release coordination

- 0.2.0 (release PR #148) ships the work merged with #195. It is 0.2.0, not 0.1.9, because it contains breaking changes.

### Approved next work (owner decisions, 2026-12-08)

Each item still needs its own issue and branch; none is shipped.

| Item | Issue | Note |
|---|---|---|
| Correctness fixes: `brain.json` write notice (documented), typechecked tests | PR (task/correctness-fixes) | The rest of this list (PASS hint, remote scoring, one contractor source, selection paths, full "Not needed" list, adapter conformance test) shipped in 0.2.0 |
| Rest of #88: build targets beyond one framework, profile consumed by capability resolution | #88 | Clarify-first (Prompt Master + Grill Me, `specified`/`delegated` decisions, blocking questions stop `ezy next`/`ezy plan`) shipped with decision C1 in 0.2.0. The `--clarify` flag via `buildIntentIntake` still needs a lifecycle decision first |
| Benchmark pilot (`docs/runbooks/BENCHMARK-PILOT-PROTOCOL.md`, protocol approved 2026-12-08, amended after #158) | #73 (+#74) | Pilot 1 (overhead and outcome on Ezy-repo bugfixes) ran on 2026-12-09: no pre-registered reading (4 comparable pairs, model-graded); same passes as baseline at 1.37× the tokens; summary in the protocol, raw records on #73. Pilot 2 (does Ezy stop rework: broken approvals, false dones, tokens per correct result) is declared in the protocol; its kit is in `benchmarks/pilot-2/` (#194); Ez runs it next |
| Contractor ↔ repo compatibility check | #80 | |
| Caveman reply style (voice only) to cut agent output tokens | #199 (+#74) | Measure with Pilot 2 before claiming savings |

## Phases

| Phase | Name | Status |
|---|---|---|
| 0 | Research | Done |
| 1 | Minimal CLI | Done |
| 2 | Discovery | Done |
| 3 | Decision engine | Done |
| 4 | Install + adapters | Done |
| 5 | Project Capability Planner (project-aware `plan`/`next`, minimum useful selection) | Done |
| 6 | Agent Brief + decision quality (`ezy brief`, validated brief, requirement-covering selection) | Done |
| 7 | Project Brain (`.ezy/brain.json`; persistent context, not an autonomous memory engine) | Done |
| 8 | Launch and Distribution (single npm package, first broker workflow slice, contractor routing, adapters) | Complete |
| 9 | Outcome Verification (clearer requirement-evidence contracts; deeper verification where justified) | **Current** |
| 10 | Curated skill kit with receipts: pinned skills, when each loads, conflict rules, a fence so only picked skills are visible, a with/without receipt per skill | **Next** (after Pilot 2; needs its own decision) |
| 11 | Shared brain across agents: decisions, standards, approved outputs, task state in plain repo files (grows from Project Brain) | Later |
| 12 | Thin router: local OpenAI-compatible endpoint; read-only and grunt work to a local model, anything that changes the repo to the primary model | Later |
| 13 | Ezy UI: one desktop app with a setup wizard | Later |
| 14 | Home Ezy Node | Later |
| 15 | Other domains, one at a time, each with its own golden cases | Later |

Phases 10–15 are [`VISION.md`](../VISION.md)'s order and descriptions; VISION owns the direction, this table owns the status. Host integrations (Codex, Cursor, OpenCode, Qwen Code…) grow inside these phases when a real task needs them, not as a phase of their own. Refine a phase only when the previous one has its receipt; appearing here is not approval.

## Deliberately not current

Do not pull these into current work without an explicit decision:

- autonomous Soft-C execution or trusted auto-install;
- deep trusted-auto verification;
- mandatory Superpowers or Graphify;
- a giant skill marketplace or catalog;
- hosted telemetry or a shared learning service;
- autonomous self-improvement;
- provider/model routing inside Ezy;
- `--json` on `plan`/`next`/`brief` (only when the Ezy UI starts, Phase 13);
- multi-domain expansion before the coding path is stable.

## Ideas (not approved)

Captured from older plans, audits and handoffs before they were removed (sources in `docs/archive/README.md`). Each needs an issue and owner approval before work starts.

- `docs:check` gate: CI fails on doc contradictions or a doc count above the cap.
- "Ezy must be able to say no": explicit plan states such as *no safe candidate*, *insufficient evidence*, *security blocked*.
- Trust artifacts: record a recomputed hash of an inspected skill and re-check it on change (version-aware trust).
- `ezy coverage`: report requirements no catalog entry covers, to decide what the catalog should contain.
- Shadowed-skill note: say which same-name skill was dropped during selection.
- Exit-code contract test (0 ok, 1 failure, 2 usage/UNCERTAIN) across all commands.
- Property-based tests for selection; record/replay tests for the skills.sh network path.

## Adding roadmap work

A roadmap item is approved only by explicit owner acceptance, recorded here or in `docs/decisions/`. An audit, plan, research document or conversation is not approval.
