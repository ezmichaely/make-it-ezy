# Decision: Agent/session bootstrap

Date: 2026-11-29
Status: Accepted

## Decision

Bootstrap is handled by thin host-specific adapter files that point to the canonical `AGENTS.md` + `docs/AGENT-WORKFLOW.md`. There is no new master document and no duplicated product truth.

- Claude Code: `CLAUDE.md` with `@AGENTS.md` and `@docs/AGENT-WORKFLOW.md` imports
- Cursor: `.cursor/rules/make-it-ezy.mdc` with `alwaysApply: true`, plus native `AGENTS.md`
- Codex: native `AGENTS.md` discovery (instruction chain; `AGENTS.override.md` can override; size-limited)
- Qwen Code: native `AGENTS.md` discovery; no duplicated `QWEN.md`; `.qwen/rules` optional only when needed
- OpenCode: native `AGENTS.md` discovery; `CLAUDE.md` fallback only when no `AGENTS.md`; `instructions` optional; no duplicated adapter

Hosts that cannot guarantee automatic bootstrap are documented as best-effort; adapters remain the strongest practical fallback. Reaching canonical rules is not proof of compliance; CI (`pnpm check:ci` gates) and human review are the checks. (A machine-readable workflow-completion artifact existed until 2026-12-08 and was removed by owner decision.)

## Rationale

Hosts differ in instruction discovery. Ezy cannot force a host to load instructions; it can only provide the canonical source and thin adapters.

## Non-goals

- No universal guarantee of automatic startup.
- No duplication of `AGENTS.md` contents.
- No new abstraction layer.
