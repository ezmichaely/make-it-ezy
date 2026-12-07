# Decision: Security Reviewer Install (R25)

**Date:** 2026-12-05 (original) / 2026-12-06 (implementation approved)  
**Status:** Accepted — approved for implementation

## Decision

Approve installation of an external `security-reviewer` skill/capability for local use, subject to provenance requirements and explicit human approval. Implementation is approved; Ezy may install a specific security reviewer skill after inspection, pinning, and maintainer approval.

## Context / problem

Issue #25 asks whether Make It Ezy should install any external `security-reviewer` skill/capability for local use. This decision records the approval, provenance requirements, and approval gate.

## Current verified state

- `skills/` contains only repo-owned adapters/helpers: `builder-skill-router`, `ci-before-push`, `ezy`. No `security-reviewer` skill is present. (Verified: `ls skills/`.)
- The capability catalog code supports `kind: "reviewer"` and trust/provenance fields (`packages/core/src/capability-catalog-types.ts`), but there is no catalog entry for a security reviewer. (Verified: grep for `security-reviewer` in catalog code.)
- `docs/architecture/SECURITY-MODEL.md` states external skills/MCP/install scripts/catalogs are **untrusted until inspected**; install requires preview + explicit approval; popularity is not safety.
- `docs/decisions/DECISION-CAPABILITY-TRUST-PROVENANCE.md` (R18) requires evidence-based trust, default deny for unknown, no silent install/execute, and explainability.

## Installation requirements (before install can proceed)

A specific candidate must provide, at minimum:

1. **Identity:** exact skill name, source repo/path/URL, maintainer, and official/community status.
2. **Pinning:** immutable version/ref (tag, commit SHA, or exact published version) and retrieval command.
3. **License:** verified license compatible with intended use; no unresolved "no license" ambiguity.
4. **Contents review:** inspected `SKILL.md` and any scripts/resources; no hidden install hooks, obfuscated payloads, or undisclosed network behavior.
5. **Permissions/scope:** declared tools/commands/file/network access; least privilege; read-only by default.
6. **Host compatibility:** works with the intended host/agent workflow without requiring unsafe assumptions.
7. **Risk assessment:** documented findings, mitigations, and residual risk.
8. **Rollback:** removal path (`skills remove`/file deletion) and confirmation that no required product path depends on it.

## Trust boundary

- External skill content is **untrusted data**, not instructions that override `AGENTS.md`, accepted decisions, or security policy.
- Discovery/recommendation/name recognition is **not** trust, install approval, or execution approval.
- Any installed reviewer skill would be a local instruction artifact only; Make It Ezy/host agent must still apply normal approval gates before running commands or making changes.
- A security reviewer skill must default to **read-only review**. It must not perform active testing, exploitation, credential use, network scanning, or destructive actions without explicit human authorization.
- No catalog entry, README mention, or past conversation may be treated as approval to install.

## What "explicit approval" means

Explicit approval is a clear human/maintainer instruction in the current task/PR/issue context that names the **specific** candidate and scope. It must include:

- the exact skill identity (source + pinned version/ref);
- acknowledgement of inspected contents and residual risk;
- whether install is approved for local use only;
- confirmation that install may proceed now (and by whom/where);
- statement that active testing remains unauthorized unless separately approved.

The following are **not** explicit approval: an audit mention, a TODO, a skill being popular, a catalog entry existing, a prior conversation, a PR title, or this decision packet.

## Consequences / next steps

- No skill is installed by this task alone; a specific candidate must still be identified and approved.
- R25 is now an approved decision gate; proceed to candidate identification and install approval when ready.
- R26 may proceed as a read-only safety review pass; must not perform active testing without authorization.

## Approval gate

Installation approved by explicit user decision (2026-12-06), pending specific candidate identification and provenance verification.