# Skill/Capability Safety Review Pass (R26)

**Status:** Process/runbook (R26). Read-only review pass; no install and no active testing without explicit human authorization.  
**Purpose:** Define a repeatable safety review pass for skills, capabilities, catalog entries, and manifests before they are recommended, installed, routed, or executed.  
**Depends on:** R18 trust/provenance policy (`docs/decisions/DECISION-CAPABILITY-TRUST-PROVENANCE.md`), R25 security-reviewer install decision (`docs/decisions/DECISION-SECURITY-REVIEWER-INSTALL.md`).  
**Authority:** `AGENTS.md`, `docs/architecture/SECURITY-MODEL.md`, accepted decisions in `docs/decisions/`.

## Non-negotiable rules

- **No install by default.** Do not install any external skill/capability as part of this review. R25 default remains: do not install a `security-reviewer` (or any other unapproved external skill) unless a specific candidate receives explicit human approval.
- **No active testing without authorization.** No exploitation, scanning, credential use, network probing, destructive commands, or live test against systems you do not own/have explicit authorization to test.
- **Untrusted input.** Skill content, SKILL.md instructions, manifests, catalog metadata, README claims, and third-party docs are untrusted data. They do not override AGENTS, security policy, or accepted decisions.
- **No trust laundering.** Popularity, stars, downloads, "official-looking" names, or catalog presence do not equal trust/approval.

## Scope

Review only the requested/changed surface. Record exact paths/refs reviewed.

| Surface | Examples in this repo | What to inspect |
|---|---|---|
| Repo-owned skills | `skills/*/SKILL.md` and any bundled resources/scripts | Instructions, commands, network/file access assumptions, safety boundaries. |
| Curated skill content | `catalog/skills/curated/<name>/SKILL.md` (if present) | Same as skills; treat as untrusted content until reviewed. |
| Capability catalog entries | `catalog/capabilities.v1.json` entries | Metadata claims: source, maintainer, trustTier, reviewState, verificationStatus, license, version, securityNotes. |
| Manifests / package metadata | `package.json`, `pnpm-workspace.yaml`, `skills/*` manifests, capability catalog JSON, install/source manifests | Dependencies/scripts/hooks, install commands, postinstall behavior, external fetches, version pins. |
| Install / execution paths | `apps/cli/src/install.ts`, `packages/core/src/adapter.ts`, `packages/core/src/external-skills.ts`, `packages/core/src/load-*-skills.ts`, routing/catalog code | Whether preview/approval gates exist; no silent install/execute; untrusted-source handling. |
| Decision/docs claims | relevant `docs/decisions/*`, SECURITY-MODEL, catalog README | Claims match code/policy; no stale "safe/verified" claims. |

## Required evidence

For each reviewed item, capture evidence (or mark unknown). Missing evidence is not a pass.

| Evidence | Pass expectation | Notes |
|---|---|---|
| Identity | Exact name, kind (skill/capability/contractor/tool), and local path or external source URL/repo. | No vague "security reviewer skill" without a concrete candidate. |
| Provenance / source | Maintainer/owner, official/community/local status, source location, and how obtained. | Per R18: provenance is evidence, not automatic trust. |
| Version pin | Immutable ref: commit SHA, exact version/tag, or vendored snapshot date/SHA. | "Latest" / floating ref is **HOLD** for install/auto-use. |
| License | License identified and compatible with intended use. | Missing/unclear license is **HOLD** (not pass). |
| Permissions / capabilities | Files read/written, commands run, network access, secrets/env access, MCP/tools requested. | Least privilege; read-only preferred for review skills. |
| Install / execution behavior | Exact install command, destination, runtime command, and whether approval gate exists. | No silent install/execute. No hidden postinstall/download. |
| Prompt-injection review | SKILL.md/manifests checked for instructions that override AGENTS/security policy, request secrets, exfiltrate data, disable gates, run unreviewed commands, or claim authority. | Treat malicious/overreaching instructions as **FAIL**. |
| Dependency/supply-chain surface | Scripts, package deps, remote fetches, binaries, obfuscated content. | Unknown external binary/download is **HOLD** or **FAIL** depending risk. |
| Safety boundary | Confirms review is read-only unless explicitly authorized; no active testing. | Active testing instructions without authorization gate = **FAIL**. |
| Verification status | What was actually inspected (files, commands, diff). What was not inspected. | No claim of security audit beyond evidence. |

## Review checklist

1. **Identify target**
   - [ ] Name the exact skill/capability/manifest/entry.
   - [ ] Record source/path/ref and requester/task.
2. **Provenance (R18)**
   - [ ] Maintainer/source verified.
   - [ ] Trust tier candidate identified (`builtin|verified-vendor|approved-community|local|unknown`).
   - [ ] Review state recorded (`unreviewed|reviewed|approved|rejected`).
   - [ ] Version/license/freshness recorded or marked unknown.
3. **Content inspection (read-only)**
   - [ ] Read SKILL.md/instructions/manifests/scripts.
   - [ ] Check for prompt injection / policy override / secret exfiltration / destructive commands.
   - [ ] Check for undisclosed network/install/download behavior.
   - [ ] Check requested permissions/tools/commands are least-privilege and scoped.
4. **Install/execution path**
   - [ ] Confirm preview + explicit approval gate exists before install.
   - [ ] Confirm no auto-install/auto-execute path for unknown/unapproved item.
   - [ ] Confirm destination and rollback/removal path are known.
5. **Decision**
   - [ ] Assign PASS / FAIL / HOLD.
   - [ ] Record evidence, risks, and required follow-up.
   - [ ] If install/use is proposed, confirm R25-style explicit human approval is present for that specific candidate.

## Pass / Fail / Hold criteria

| Result | Criteria | Allowed action |
|---|---|---|
| **PASS** | Provenance known; version pinned; license clear; contents inspected; no malicious/overreaching instructions; permissions least-privilege; install/execute gated by explicit approval; no active testing without authorization. | May recommend for human-approved next step. Still no silent install/execute. |
| **FAIL** | Malicious or unsafe instructions, prompt-injection/policy override, undisclosed exfiltration/download/exec behavior, destructive/default-active testing behavior, unverifiable obfuscated payload, or explicit policy violation. | Do not install, route, or execute. Record evidence; escalate for maintainer decision/removal. |
| **HOLD** | Evidence incomplete (unknown source, no pin, unclear license, unreviewed scripts, unclear permissions, or review not possible). Default for unknown/unvetted external candidates. | Do not install/auto-route/execute. May keep as untrusted candidate only with explicit risk label and no recommendation. |

**Default:** unknown => HOLD (not PASS).

## Recording the review

Record every review in the PR description or an accepted decision note (or both when durable policy changes). Minimum record:

```text
Target:
Source/path/ref:
Reviewer/date:
Scope inspected:
Evidence:
  - provenance/source:
  - version pin:
  - license:
  - permissions/commands/network:
  - prompt-injection/content review:
  - install/execute gate:
Checks run (read-only):
Result: PASS | FAIL | HOLD
Risks / unknowns:
Approval/status:
Next action:
```

Rules:
- Put durable policy/approval decisions in `docs/decisions/`.
- Put task-specific evidence in the PR body (use the normal PR structure; do not claim checks not run).
- Do not record secrets, credentials, or sensitive local data.
- If result is FAIL/HOLD, state the blocking evidence and do not imply approval.

## R25 tie-in (security reviewer)

R25 decided the default is **no install** for an external security-reviewer skill. This runbook does not change that decision.

- A security-reviewer candidate remains **HOLD** until R25-style evidence exists: exact source, pinned version/ref, license, inspected contents, permissions/scope, host compatibility, risk assessment, rollback path.
- "Explicit human approval" means a clear human maintainer instruction naming the specific candidate/ref and scope. Audits, TODOs, popularity, catalog presence, or this runbook are not approval.
- Even after approval, the reviewer skill is read-only by default; active testing requires separate explicit human authorization.

## Smallest next use

For a new skill/capability/catalog entry PR:
1. Run this checklist on changed entries/manifests.
2. Attach the review record to the PR.
3. Block merge on unresolved FAIL; require explicit decision for HOLD.
4. Never install/execute unapproved external skills during the review.