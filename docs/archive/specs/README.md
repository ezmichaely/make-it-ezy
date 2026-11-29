# Archived specs — index

> **Status:** historical design specifications. The behavior they describe is now represented by
> current docs and code. Not authority, not a work order.

These are the approved Phase 2–8 designs. They are kept because they explain *why* the shipped
behavior looks the way it does. They are **not** a description of current behavior — read
`docs/MVP-SPECIFICATION.md` and the implementation for that.

## Index

| Spec | Status at archive | Phase | What it designed |
|---|---|---|---|
| [`2026-11-05-phase2-recommend-design.md`](./superpowers/2026-11-05-phase2-recommend-design.md) | approved | 2 | `ezy recommend` — discover-only shortlist bucketed into Recommended / Optional / Not needed. No install. |
| [`2026-11-05-phase3-plan-design.md`](./superpowers/2026-11-05-phase3-plan-design.md) | approved | 3 | `ezy plan` — outcome → capabilities → minimum skill shortlist, still discover-only. |
| [`2026-11-05-phase4-install-design.md`](./superpowers/2026-11-05-phase4-install-design.md) | approved | 4 | `ezy install` — gated skill install with an explicit confirm step. |
| [`2026-11-05-phase4-agent-skill-design.md`](./superpowers/2026-11-05-phase4-agent-skill-design.md) | approved | 4 | `skills/ezy/SKILL.md` — adapter #1 (approach A), a markdown wrapper around the CLI. |
| [`2026-11-05-phase4-handoff-design.md`](./superpowers/2026-11-05-phase4-handoff-design.md) | approved | 4 | `ezy next` — checklist plus paste-ready host-agent prompt. |
| [`2026-11-05-phase5-project-capability-planner-design.md`](./superpowers/2026-11-05-phase5-project-capability-planner-design.md) | approved | 5 | Project-aware `plan` / `next` (approach A: evolve `planOutcome` in place). |
| [`2026-11-06-phase6-agent-brief-design.md`](./superpowers/2026-11-06-phase6-agent-brief-design.md) | shipped | 6 | Agent Brief + decision quality — requirement coverage, explained minimum set. |
| [`2026-11-06-phase6-project-brain-design.md`](./superpowers/2026-11-06-phase6-project-brain-design.md) | superseded | 6 | Early Project Brain design (silent cache refreshed by `plan` / `next`). Superseded by the Phase 7 hybrid design; kept for history. |
| [`2026-11-17-phase7-project-brain-design.md`](./superpowers/2026-11-17-phase7-project-brain-design.md) | shipped | 7 | `.ezy/brain.json` hybrid B — machine slice in the CLI, optional agent slice via `ezy brain enrich`. |
| [`2026-11-18-phase8-launch-design.md`](./superpowers/2026-11-18-phase8-launch-design.md) | superseded | 8 | Early launch design that chose publishing CLI and core as two public packages. Shipped distribution is one `make-it-ezy` package with core bundled; kept for history. |
| [`2026-11-18-broker-orchestrated-skills-design.md`](./superpowers/2026-11-18-broker-orchestrated-skills-design.md) | approved; first slice landed | 8 | Broker-directed skills design. Shipped first slice is in `docs/MVP-SPECIFICATION.md` and `packages/core/src/contractors.ts`; kept for history. |
| [`2026-11-28-builder-graphify-cli-install-design.md`](./superpowers/2026-11-28-builder-graphify-cli-install-design.md) | implemented (builder-only) | — | Best-effort `graphify` CLI install for contributors. Implemented in `scripts/ensure-graphify.mjs`. |

## Reading rule

Use these to understand a past design decision. Do not treat any status line in them as current.

Historical files below may contain stale paths or line numbers. If a historical path disagrees
with the current tree, current authority and the current tree win.
