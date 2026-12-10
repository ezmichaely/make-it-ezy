# Roadmap

**This file owns phase order, current status, and what is deliberately not current.** Other docs link here instead of repeating it. Audits and plans never set the phase; only this file does.

## Current state (2026-12-11)

**Phase 8 — Launch and Distribution is complete. Phase 9 — Outcome Verification is current. Phase 10 — Web UI is later.**

- Scope today: coding tasks in a repository, JS/TS first, Python next. Other domains later, one at a time.
- Planning path: `analyze → requirements → search → select → plan → handoff`.
- Ezy decides what is needed; the host agent does the work.
- Shipped (details in `docs/MVP-SPECIFICATION.md`): CLI, discovery, selection, gated install and adapters, project-aware planning, `ezy brief` with validated `.ezy/brief.json`, Project Brain (`.ezy/brain.json`), `ezy next` handoff (`--prompt-only` for agents), contractor routing (Superpowers, deep-research), plan-only `ezy capability plan`, and a bounded `ezy verify` evidence slice (`PASS|FAIL|UNCERTAIN`; not autonomous verification).
- `packages/core/src/lifecycle.ts` holds boundary contracts. Only `evaluateOutcome` is used (by `ezy verify`); they do not control the CLI pipeline.
- Current audit: [`docs/audits/FULL-REPOSITORY-AUDIT-CLAUDE-OPUS-5-5-2026-12-08.md`](./audits/FULL-REPOSITORY-AUDIT-CLAUDE-OPUS-5-5-2026-12-08.md) (evidence, not a work order).

### Release coordination

- 0.1.8 is released. PR #148 (release 0.1.9) merges after the staging PR #195 reaches `main`, so 0.1.9 ships the runbook work below.

### Approved next work (owner decisions, 2026-12-08)

Each item still needs its own issue and branch; none is shipped.

| Item | Issue | Note |
|---|---|---|
| Correctness fixes still open: `brain.json` write notice, typechecked tests | to open | The rest of this list (PASS hint, remote scoring, one contractor source, selection paths, full "Not needed" list, adapter conformance test) is done in runbook steps 11–16 |
| Rest of #88: build targets beyond one framework, profile consumed by capability resolution | #88 | Clarify-first (Prompt Master + Grill Me, `specified`/`delegated` decisions, blocking questions stop `ezy next`/`ezy plan`) shipped with decision C1 (runbook step 6). The `--clarify` flag via `buildIntentIntake` still needs a lifecycle decision first |
| Engineering Orchestrator minimal slice | #93 | scope set by the same decision |
| Benchmark pilot (`docs/runbooks/BENCHMARK-PILOT-PROTOCOL.md`, protocol approved 2026-12-08, amended after #158) | #73 (+#74), #158 | Pilot 1 (overhead and outcome on Ezy-repo bugfixes) ran on 2026-12-09: no pre-registered reading (4 comparable pairs, model-graded); results in the kit, section 7. Pilot 2 (does Ezy stop rework: broken approvals, false dones, tokens per correct result) is declared in the protocol; runbook step 17 builds its kit, then Ez runs it |
| Contractor ↔ repo compatibility check | #80 | |
| Golden gates, done-when checks, Prompt Master + Grill Me in intake, strict handoff, verify hooks, rules sync, plus open issues #151, #152, #154, #155, #157, the Pilot 1 correctness fixes and the Pilot 2 kit (steps 0–18 in [`docs/runbooks/RUNBOOK-GATES-AND-HANDOFF.md`](./runbooks/RUNBOOK-GATES-AND-HANDOFF.md), owner instruction 2026-12-10) | in progress on `staging` | decisions accepted 2026-12-10 (A2, A3, C1, E, F, G); A2, A3, C1, E, F, G shipped. On `staging`, not released: steps 2–17 (16 was docs-only: the selection paths differ on purpose, see ARCHITECTURE.md) |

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
| 10 | Web UI (same core decision layer; not the long-term control cockpit) | Later |

### Future horizon (directional, not a queue)

Refine each phase only when the previous one is complete. Appearing here is not approval.

- **Phase 11 — Capability Ecosystem:** mature registry and metadata, stronger evaluation/trust state, composition beyond the first broker slice, controlled external discovery.
- **Phase 12 — Host Integration Expansion:** prove one or two hosts end-to-end (Codex, Claude Code, Cursor, OpenCode, Qwen Code…), standardize adapter boundaries, keep the core host-agnostic.
- **Phase 13 — Project Continuity:** Project Brain as a durable current-state model; reliable resume after long gaps; decisions, blockers and next actions preserved.
- **Phase 14 — Broader Domain Expansion (conditional):** only after the coding workflow is stable; one domain at a time on the same core.
- **Beyond:** agent-control/router integration, model/provider routing, Home Ezy Node, single UI + control plane. Unscheduled and decision-gated; see [`VISION.md`](../VISION.md).

## Deliberately not current

Do not pull these into current work without an explicit decision:

- autonomous Soft-C execution or trusted auto-install;
- deep trusted-auto verification;
- mandatory Superpowers or Graphify;
- a giant skill marketplace or catalog;
- hosted telemetry or a shared learning service;
- autonomous self-improvement;
- provider/model routing inside Ezy;
- `--json` on `plan`/`next`/`brief` (only when the Web UI starts);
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
