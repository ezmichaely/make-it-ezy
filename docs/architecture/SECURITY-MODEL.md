# Security Model

## Trust posture

External skills, MCP servers, install scripts, and catalogs are **untrusted** until inspected. Popularity is not safety.

## What is safe by default

| Surface | Behavior |
|---|---|
| `analyze` | Local filesystem / PATH only |
| `doctor` | Local checks + remote skill-source health checks (skills.sh + GitHub) by default; `--skip-remote` disables network |
| `search` / `recommend` / `plan` / `next` | Queries skills.sh + GitHub by default, plus repo-owned curated/local skills; **never installs or executes** skills; `--local-only` skips remote lookups (curated/local remain) |
| `inspect` | Local skill read + risk notes; remote metadata fetched by default when available; `--local-only` skips remote metadata lookup |
| `install` | Resolves missing source via discovery (skills.sh + GitHub + curated + local) by default; preview + explicit approval (`--yes` or TTY confirm) before pinned `npx --yes skills@1.9.1 add`; stops and asks for `--source` when a name matches several sources; installer child gets an env allowlist (no `NPM_TOKEN` or cloud keys); `--local-only` skips remote source lookup |
| `capability plan` | Reads local capability manifest/catalog; emits a plan only; no install, no provider/tool execution, no network discovery |
| `verify` | Local outcome-evidence check against brief acceptance criteria; may run existing package test/build scripts only with `--run` or an interactive yes (`--yes` does not run scripts), each with a 15-minute timeout; evidence files are strictly validated; reads local evidence with `--evidence`; writes `.ezy/verification/<runId>.json`; no network discovery, no install, no autonomous repair |
| `update` | Checks npm for latest `make-it-ezy`; updates only with explicit approval (`--yes` or TTY confirm); `--dry-run` makes no changes; npm runs from the home folder so a project `.npmrc` cannot redirect it; source workspace mode gives manual instructions; no silent third-party skill install |
| `version` | Reads local `make-it-ezy` package metadata; no network, no writes |
| Agent Skill `ezy` | Must ask before install; must not invent `--yes` |

## Install gate (Phase 4 — partial)

Shipped today:

1. Resolve source + destination  
2. Show preview (command, path, thin risk notes)  
3. Require explicit approval  
4. Install via pinned `npx --yes skills@1.9.1 add <source> --skill <name>` into `.agents/skills`

Also shipped: if the skill name matches more than one source, install stops and asks for `--source owner/repo` instead of taking the first hit; the installer child process gets only an allowlisted environment (`PATH`, `HOME`, locale, temp, proxy/TLS, non-secret npm config, `GITHUB_TOKEN`/`GH_TOKEN`); project root detection stops at the git root or home folder, so installs never land in `~/.agents/skills` by accident; the search cache expires after 7 days and its text is sanitized.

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
