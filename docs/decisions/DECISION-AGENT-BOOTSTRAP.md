# Decision: Agent/session bootstrap

Date: 2026-11-29
Status: Accepted

## Decision

Bootstrap is handled by thin host-specific adapter files that point to the canonical `AGENTS.md` + `docs/AGENT-WORKFLOW.md`. There is no new master document and no duplicated product truth.

- Claude Code: `CLAUDE.md`
- Cursor: `.cursor/rules/make-it-ezy.mdc`
- Codex / Qwen Code: native `AGENTS.md` discovery

Hosts that cannot guarantee automatic bootstrap are documented as best-effort; adapters remain the strongest practical fallback.

## Rationale

Hosts differ in instruction discovery. Ezy cannot force a host to load instructions; it can only provide the canonical source and thin adapters.

## Non-goals

- No universal guarantee of automatic startup.
- No duplication of `AGENTS.md` contents.
- No new abstraction layer.
