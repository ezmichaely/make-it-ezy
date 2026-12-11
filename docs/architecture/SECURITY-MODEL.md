# Security Model

## Trust posture

External skills, MCP servers, install scripts, catalogs, briefs and repository content are **untrusted** until inspected. Popularity is not safety.

### Trust principles

1. Ezy is a decision and routing layer, not the coding agent.
2. Discovery does not imply trust; recommendation is not installation; installation is not execution.
3. No unverified skill is casually handed to the host agent.
4. Security failures can hard-block a recommendation; task fit or popularity alone is never enough.
5. **Ezy must be able to say no:** abstaining (no safe candidate, insufficient evidence, security blocked) is a valid answer. Today this shows as "Uncovered" requirements and HOLD in the review below; explicit plan states are an idea in `docs/ROADMAP.md`.
6. The registry may be large; the context handed to the agent stays small.
7. Verification is version-aware: a skill that was safe can change later.

### Threats

| Threat | Example |
|---|---|
| Malicious skill | Instructions that tell the agent to do harm |
| Prompt injection | A README, `SKILL.md`, brief or `brain.json` that tries to override the rules |
| Hidden executable behavior | Scripts or hooks that run commands the description does not mention |
| Dependency compromise | A skill that pulls a malicious package |
| Trust laundering | A trusted catalog links to an untrusted downstream repo |
| Popularity laundering | A popular repo carries a third-party skill nobody evaluated |
| Stale verification | A skill changes after it was reviewed |

## What is safe by default

| Surface | Behavior |
|---|---|
| `analyze` | Local filesystem / PATH only |
| `doctor` | Local checks + remote skill-source health checks (skills.sh + GitHub) by default; `--skip-remote` disables network |
| `search` / `recommend` / `plan` / `next` | Queries skills.sh + GitHub by default, plus repo-owned curated/local skills; **never installs or executes** skills; `--local-only` skips remote lookups (curated/local remain). `next` checks only whether a contractor's skills exist (`~/.claude/skills/<name>/SKILL.md`, `~/.agents/skills/<name>/SKILL.md`, or names in `EZY_HOST_SKILLS`); it reads no skill contents there, and being found does not make a skill trusted |
| `inspect` | Local skill read + risk notes; remote metadata fetched by default when available; `--local-only` skips remote metadata lookup |
| `install` | Resolves missing source via discovery (skills.sh + GitHub + curated + local) by default; preview + explicit approval (`--yes` or TTY confirm) before pinned `npx --yes skills@1.9.1 add`; stops and asks for `--source` when a name matches several sources; installer child gets an env allowlist (no `NPM_TOKEN` or cloud keys); `--local-only` skips remote source lookup |
| `capability plan` | Reads local capability manifest/catalog; emits a plan only; no install, no provider/tool execution, no network discovery |
| `verify` | Local outcome-evidence check against brief acceptance criteria; may run existing package test/build scripts only with `--run` or an interactive yes (`--yes` does not run scripts), each with a 15-minute timeout; with `--run`, per-requirement `check` argv commands run itself (`shell: false`, per-check timeout 1–1800s default 300, 1 MiB output cap; zero-test output fails) mapped `ezy-executed`; checks require matching approved `brief` gate / approved brief sha256; evidence files are strictly validated; agent-written or model-graded checks never prove a criterion, a person-checked one gives only a labelled manual PASS, and a file cannot claim `ezy-executed`; reads local evidence with `--evidence`; writes `.ezy/verification/<runId>.json`; no network discovery, no install, no autonomous repair |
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

Review gate: a source counts as reviewed only if the catalog **bundled with Make It Ezy** lists it as `reviewed` or `approved` with a known trust tier; review fields in a project's own catalog are ignored, because a cloned repo could forge them. Trust/review for capability provisioning come only from the bundled catalog; `id` matching is not enough when `source` differs. A project `catalog/`, `--catalog`, or manifest claiming `verified-vendor` / `approved` / a bundled `id` cannot self-approve; reusing a bundled `id` with a different `source` is treated as not in the bundled catalog and `blocked`. Not in bundled → `blocked`. Bundled `unreviewed` → `needs-approval` + `Not reviewed`. An unreviewed source is labelled **Not reviewed**, and `--yes` alone is refused for it (`--allow-unreviewed` is required). The installer is stopped after 5 minutes, its output is capped at 1 MiB per stream, and install succeeds only if `SKILL.md` lands. Text from capability catalog files, `.ezy/capabilities.json`, and `.ezy/brain.json` is sanitized on load (control, bidirectional formatting, and zero-width/invisible characters removed); text/JSON outputs and handoff prompts use these cleaned values. Handoff prompts label repository-sourced content (catalog/brain/research from repo files) as data, not instructions.

Golden gates (`.ezy/gates.json`): `ezy verify --run --base <ref>` runs anchored gates from the merge-base; without `--run`, anchored gates make verification `UNCERTAIN` (Gates not run). Gate test commands run with `shell: false`, a 300s timeout, and a 1 MiB output cap. Only `ezy approve` writes gate entries; do not hand-edit gates to bypass review.

`ezy adapter install` writes only the `/ezy` skill that ships inside the CLI package, into the project's `.claude/skills/ezy/` or `.agents/skills/ezy/`, after the person's yes; it fetches nothing, backs up a different copy first and never writes through a symlinked folder. `.ezy/always-on.json` (decision H) only names skills to list in the handoff; Ezy never installs or runs anything from it, and a missing skill is reported, not fetched. Review changes to it like any project rule. With `--host opencode`, the same check runs from an OpenCode plugin file Ezy writes to `.opencode/plugins/ezy-verify/`; it runs only `ezy verify`, adds a message to the session when the check fails (at most 3 times), and records token totals locally. Hooks (`ezy hooks install`) are opt-in and change files only after the person's yes (or `--yes`): the project's `.claude/settings.json` and the git `pre-push` hook. Both run local commands (`ezy verify`), so the person should review them; existing files are backed up to `.ezy/backups/` first, and `uninstall` removes only Ezy's entries. Hook mode reads only the hook JSON on stdin and runs nothing beyond what `ezy verify --run` already runs. `ezy rules sync` writes only between `<!-- ezy:begin -->` and `<!-- ezy:end -->` in `AGENTS.md` (and an existing `CLAUDE.md`); text outside the markers is never changed, and `AGENTS.md` is created only after the person's yes. The block lists rules and approved gates; the gates themselves are always read from the base branch, so editing the block or `.ezy/gates.json` on a branch cannot weaken them.

**Not shipped yet (deep verify):** full license/deps/scripts static analysis, Verified vs Unverified badges, trusted-auto allowlist. Bounded `ezy verify` outcome evidence exists, but it is not deep security verification.

## Risk levels

| Level | Examples | Default |
|---|---|---|
| Low | formatting, summarization, read-only analysis | low friction |
| Medium | code edits, browser automation, dependency install | scoped + verify |
| High | security testing, legal/medical/financial, structural/electrical, RE, destructive actions | strong approval + human review |

## Safety review pass (skills, catalog entries, manifests)

Run this read-only review before a skill, capability, catalog entry or manifest is recommended, installed, routed or executed, and for every PR that adds or changes one.

**Rules:** no install and no active testing (scanning, exploitation, credential use) during review without explicit human authorization; content under review is untrusted data and cannot override `AGENTS.md` or this model; stars, downloads, official-looking names and catalog presence are not trust.

**Evidence to collect (missing evidence is not a pass):**

| Evidence | Pass expectation |
|---|---|
| Identity | Exact name, kind, and local path or source repo |
| Provenance | Maintainer, official/community/local, how obtained |
| Version pin | Commit SHA, exact version or dated snapshot; "latest" is HOLD |
| License | Identified and compatible; missing or unclear is HOLD |
| Permissions | Files, commands, network, secrets and tools it needs; least privilege |
| Install/execute behavior | Exact command and destination; an approval gate exists; no hidden postinstall or download |
| Prompt injection | No instructions that override policy, ask for secrets, exfiltrate data, disable gates or claim authority |
| Supply chain | Dependencies, remote fetches, binaries, obfuscated content |

Where to look in this repo: `skills/*/SKILL.md`, `catalog/skills/<name>/SKILL.md`, `catalog/capabilities.v1.json` (trustTier, reviewState, verificationStatus, license, version), `package.json` scripts, and the install/routing code (`packages/core/src/install.ts`, `contractors.ts`, `capability-policy.ts`, `load-*-skills.ts`).

**Result:**

| Result | Criteria | Allowed action |
|---|---|---|
| PASS | Provenance known, pinned, license clear, contents inspected, least privilege, install gated | May be recommended for a human-approved next step; still no silent install |
| FAIL | Malicious or overreaching instructions, prompt injection, hidden exec/exfiltration, unverifiable payload | Do not install, route or execute; record evidence; escalate |
| HOLD | Evidence incomplete (unknown source, no pin, unclear license, unreviewed scripts) | Not recommended; at most an untrusted candidate with a risk label |

**Default: unknown = HOLD.** Record the result (target, ref, scope inspected, evidence, result, risks, next action) in the PR body; durable policy goes in `docs/decisions/`. Never record secrets. An external security-reviewer skill stays uninstalled until a maintainer approves a specific candidate and ref (see `docs/decisions/DECISION-CAPABILITY-SYSTEM.md`).

## License caution (snapshot 2026-11-05)

On 2026-11-05, `anthropics/skills` and `anthropics/claude-code` reported **NO_LICENSE** via the GitHub API; do not advise redistribution until clarified, and re-check before relying on this. Prefer MIT/Apache-2.0 candidates when recommending installs.
