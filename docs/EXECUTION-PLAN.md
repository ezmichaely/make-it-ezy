# Make It Ezy — Current Work Queue

> **Current work queue, not a product roadmap.** Phase/status authority: `docs/ROADMAP.md`.
> Shipped behavior: `docs/MVP-SPECIFICATION.md`. Historical task log: `docs/archive/EXECUTION-HISTORY.md`.
> Audit evidence: `docs/audits/FULL-REPOSITORY-AUDIT-DEEPSEEK-V4-1-FLASH-FREE-2026-11-27.md` (diagnostic only).

## Purpose

State the current work state and the rules for doing work. This file does **not** redefine the
roadmap or shipped behavior and is not a graveyard of completed tasks.

## Current work state

**As of 2026-11-29: there are no active execution tasks.** Tasks 001–023 and later merged tasks
are complete; their log is preserved in `docs/archive/EXECUTION-HISTORY.md` and git history.

Next work must come from an explicit user instruction, an accepted decision, an approved
roadmap item, or an explicitly approved work plan. Do not infer next work from old plans, audits,
conversations, branch names, or unchecked boxes.

## Source-of-truth relationship

- `AGENTS.md` — agent operating rules.
- `docs/ROADMAP.md` — product roadmap and phase order.
- `docs/MVP-SPECIFICATION.md` — shipped behavior.
- `docs/EXECUTION-PLAN.md` — current work queue (this file).
- Canonical audit: `docs/audits/FULL-REPOSITORY-AUDIT-DEEPSEEK-V4-1-FLASH-FREE-2026-11-27.md` — diagnostic evidence only.
- Historical audits: `docs/archive/audits/` — evidence only.
- Historical task log: `docs/archive/EXECUTION-HISTORY.md`.

The work queue does **not** redefine the product roadmap. Phase 8 remains the product roadmap's
current phase until that authority is deliberately reconciled.

## Execution rules

1. Read `AGENTS.md` first.
2. Work on one task at a time; do not combine tasks unless explicitly inseparable.
3. Inspect current implementation before changing it.
4. Stay inside the task's file boundary; do not refactor unrelated code.
5. Do not implement future architecture because it appears in an audit or plan.
6. Run the task's validation before declaring it complete.
7. If validation fails for an unrelated pre-existing reason, stop and report it.
8. Do not start the next task until the current task has passed review/validation.
9. Update this file's "Current work state" when work is genuinely added/completed.

## Later, deliberately not queued

These remain decision/evidence-gated and are **not** authorized by appearing here:

- `--json` contract
- unified requirement model
- planner/selector consolidation
- `ezy verify` / lifecycle wiring
- Web UI
- deeper capability discovery
- second contractor
- host proofs / continuity expansion
- agent control
- provider routing
- RAG/vector memory
- MCP integration
- local-model routing
- Linger integration
- contractor registry
- trusted auto-install / trust scores
- telemetry/shared evidence
- LLM inside Ezy
- Home Ezy Node
- broader domain expansion

Do not create implementation tasks for these until their prerequisites and decision gates are
satisfied. See `docs/ROADMAP.md` "Deliberately not current" and the canonical audit §5.

## Completion rule

A task is complete only when:

- its acceptance criteria pass;
- its stated validation has actually been run;
- no unrelated changes were introduced;
- documentation is synchronized when required;
- the next task is still valid after inspecting the resulting state.

For repository changes, also follow `docs/AGENT-WORKFLOW.md` (branch, `pnpm check:ci`,
`.ezy/workflow-completed.json`, PR, no merge). This file does not replace that workflow.
EOF
echo done