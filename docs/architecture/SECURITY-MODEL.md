# Security Model

## Trust posture

External skills, MCP servers, install scripts, and catalogs are **untrusted** until inspected. Popularity is not safety.

## What is safe by default

| Surface | Behavior |
|---|---|
| `analyze` | Local filesystem / PATH only |
| `doctor` | Local checks + remote skill-source health checks (skills.sh + GitHub) by default; `--skip-remote` disables network |
| `search` / `recommend` / `plan` / `next` | Query skills.sh by default + read local project; **never installs or executes** skills; `--local-only` skips skills.sh lookup |
| `inspect` | Local skill read + risk notes; remote metadata fetched by default when available; `--local-only` skips remote metadata lookup |
| `install` | Resolves missing source via discovery (skills.sh + GitHub + curated + local) by default; preview + explicit approval (`--yes` or TTY confirm) before pinned `npx --yes skills@1.9.1 add`; `--local-only` skips remote source lookup |
| `verify` | Local outcome-evidence check against brief acceptance criteria; may run existing package test/build scripts only with explicit approval or `--run`/`--yes`; reads local evidence with `--evidence`; writes `.ezy/verification/<runId>.json`; no network discovery, no install, no autonomous repair |
| `update` | Checks npm for latest `make-it-ezy`; updates only with explicit approval (`--yes` or TTY confirm); `--dry-run` makes no changes; source workspace mode gives manual instructions; no silent third-party skill install |
| `version` | Reads local `make-it-ezy` package metadata; no network, no writes |
| Agent Skill `ezy` | Must ask before install; must not invent `--yes` |

## Install gate (Phase 4 — partial)

Shipped today:

1. Resolve source + destination  
2. Show preview (command, path, thin risk notes)  
3. Require explicit approval  
4. Install via pinned `npx --yes skills@1.9.1 add <source> --skill <name>` into `.agents/skills`

Trust/provenance enforcement (approved for implementation):

- `trustTier=unknown` or `reviewState=rejected` => not auto-routed or auto-installed; explicit human approval required.
- Routing/install output includes trust tier, review state, provenance, and why selected/skipped.

Security reviewer install (R25 — approved, pending specific candidate):

- Install external `security-reviewer` skill after inspection, pinning, and explicit human approval.
- Read-only by default; active testing requires explicit authorization.
- No catalog entry, README mention, or past conversation may be treated as approval to install.

**Not shipped yet (deep verify):** full license/deps/scripts static analysis, Verified vs Unverified badges, trusted-auto allowlist. Bounded `ezy verify` outcome evidence exists, but it is not deep security verification.

## Risk levels

| Level | Examples | Default |
|---|---|---|
| Low | formatting, summarization, read-only analysis | low friction |
| Medium | code edits, browser automation, dependency install | scoped + verify |
| High | security testing, legal/medical/financial, structural/electrical, RE, destructive actions | strong approval + human review |

## License caution (historical snapshot, 2026-11-05)

> Historical snapshot: verify current license status before relying on this section.

- On 2026-11-05, `anthropics/skills` and `anthropics/claude-code` reported **NO_LICENSE** via GitHub API — do not advise redistribution until clarified.
- Prefer MIT/Apache-2.0 candidates when recommending installs.
