## What changed

<!-- Keep this focused. Describe the user/developer outcome, not every implementation detail. -->

-

## Before / Now

<!-- Human-facing context; machine-readable completion evidence is .ezy/workflow-completed.json, not this prose. -->

- Before:
- Now:

## Why

<!-- Link the relevant issue/task, or explain the reason for the change. -->

-

## Scope

- [ ] Product behavior
- [ ] Architecture
- [ ] Documentation / governance
- [ ] Tests
- [ ] Build / CI / tooling
- [ ] Research / evidence only

## Source of truth

<!-- What current authority justifies this change? Prefer AGENTS.md, STATUS.md, PRODUCT-DIRECTION.md, ROADMAP.md, MVP-SPECIFICATION.md, accepted decisions, or current architecture/code. Do not cite archived audits/conversations as work orders. -->

- Relevant authority:
- Decision / issue / requirement:

## Verification

- [ ] `pnpm check:ci`
- [ ] `pnpm workflow:check` (`.ezy/workflow-completed.json`; human checkbox is not proof)
- [ ] Relevant tests added/updated
- [ ] Manual smoke test completed (if applicable)
- [ ] Documentation synchronized with the document that owns the changed claim

## Safety / compatibility

- [ ] No unrelated files or behavior changed
- [ ] No new runtime dependency / hosted service / telemetry added without an explicit product decision
- [ ] No third-party skill/capability was silently installed or executed
- [ ] Breaking changes are documented below (or none)

## Product-state impact

<!-- If this changes shipped behavior, phase status, architecture, or current workflow, identify the affected current docs. If it is historical/research-only, say so. -->

- Current phase/status impact:
- Docs updated:

## Notes

<!-- Follow-ups, migration notes, screenshots, known limitations, or additional context. Delete if unnecessary. -->
