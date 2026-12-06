# Decision: Security Reviewer Install (R25)

**Date:** 2026-12-05  
**Status:** Proposed (decision packet only). **No install performed. Default remains: do not install.**  
**Task:** R25 — Security reviewer install decision (depends on R1 context; Checkpoint 2).  
**Depends on:** R1 (done). Related: R18 trust/provenance policy (done), R26 skill/capability safety review pass (later).

## Decision required

Decide whether Make It Ezy should install any external `security-reviewer` skill/capability for local use. This packet does **not** select or install a skill. It records options, risks, and the approval gate.

## Current verified state

- `skills/` contains only repo-owned adapters/helpers: `builder-skill-router`, `ci-before-push`, `ezy`. No `security-reviewer` skill is present. (Verified: `ls skills/`.)
- The capability catalog code supports `kind: "reviewer"` and trust/provenance fields (`packages/core/src/capability-catalog-types.ts`), but there is no catalog entry for a security reviewer. (Verified: grep for `security-reviewer` in catalog code.)
- `docs/architecture/SECURITY-MODEL.md` states external skills/MCP/install scripts/catalogs are **untrusted until inspected**; install requires preview + explicit approval; popularity is not safety.
- `docs/decisions/DECISION-CAPABILITY-TRUST-PROVENANCE.md` (R18) requires evidence-based trust, default deny for unknown, no silent install/execute, and explainability.
- `docs/decisions/DECISION-ENGINEERING-ORCHESTRATOR.md` names "Security reviewer" as a possible read-only role in future design, with "Read-only by default; active testing requires explicit authorization" — design only, not an installed/runtime component.
- No specific external `security-reviewer` source, version, license, maintainer, checksum, or SKILL.md was identified, pinned, or inspected for this packet. Therefore provenance is **unknown**.

## Options

### Option 1 — Keep default: no install (recommended)

- Do not install any `security-reviewer` skill now.
- Revisit only when a specific candidate is named and a review packet is prepared.

**Pros:** Preserves trust boundary; avoids unvetted instruction/supply-chain risk; no new runtime/approval surface.  
**Cons:** No reusable external security-reviewer skill available; security review remains manual/read-only repo review (R26) and normal host-agent judgment.

### Option 2 — Approve install of a specific reviewer skill (human decision required)

- Approve **one specific** candidate only after inspection and pinning.
- This option is unavailable until a candidate is identified with complete provenance and review evidence.

**Pros:** May provide reusable review checklist/workflow if candidate is high quality.  
**Cons:** Adds untrusted third-party instructions to the local skill surface; risk of malicious/misleading guidance, unsafe commands, prompt injection, or scope creep.

### Option 3 — Defer

- Make no install decision now; keep default no install until a concrete need/candidate appears.

**Pros:** No premature decision.  
**Cons:** Same as Option 1 until revisited; deferral must not be treated as implicit approval.

## Risks

| Risk | Why it matters |
|---|---|
| Supply-chain / malicious instructions | A skill's SKILL.md/scripts can instruct unsafe actions, data exfiltration, or destructive commands. |
| Prompt-injection / trust laundering | External skill content is untrusted input; it must not become authority over product/roadmap/security rules. |
| Provenance ambiguity | Without pinned source/version/license/maintainer, there is no accountable review target. |
| Scope creep into active testing | "Security review" can drift into scanning/exploitation; active testing requires explicit authorization (R26 guardrail). |
| Host/tool mismatch | A skill may assume tools, permissions, or network access not approved for this repo/session. |
| Maintenance/licensing drift | Unpinned upstream changes can alter behavior or license terms after approval. |

## Trust boundary

- External skill content is **untrusted data**, not instructions that override `AGENTS.md`, accepted decisions, or security policy.
- Discovery/recommendation/name recognition is **not** trust, install approval, or execution approval.
- Any installed reviewer skill would be a local instruction artifact only; Make It Ezy/host agent must still apply normal approval gates before running commands or making changes.
- A security reviewer skill must default to **read-only review**. It must not perform active testing, exploitation, credential use, network scanning, or destructive actions without explicit human authorization.
- No catalog entry, README mention, or past conversation may be treated as approval to install.

## Provenance requirements (before Option 2 can be approved)

A specific candidate must provide, at minimum:

1. **Identity:** exact skill name, source repo/path/URL, maintainer, and official/community status.
2. **Pinning:** immutable version/ref (tag, commit SHA, or exact published version) and retrieval command.
3. **License:** verified license compatible with intended use; no unresolved "no license" ambiguity.
4. **Contents review:** inspected `SKILL.md` and any scripts/resources; no hidden install hooks, obfuscated payloads, or undisclosed network behavior.
5. **Permissions/scope:** declared tools/commands/file/network access; least privilege; read-only by default.
6. **Host compatibility:** works with the intended host/agent workflow without requiring unsafe assumptions.
7. **Risk assessment:** documented findings, mitigations, and residual risk.
8. **Rollback:** removal path (`skills remove`/file deletion) and confirmation that no required product path depends on it.

## What "explicit approval" means

Explicit approval is a clear human/maintainer instruction in the current task/PR/issue context that names the **specific** candidate and scope. It must include:

- the exact skill identity (source + pinned version/ref);
- acknowledgement of inspected contents and residual risk;
- whether install is approved for local use only;
- confirmation that install may proceed now (and by whom/where);
- statement that active testing remains unauthorized unless separately approved.

The following are **not** explicit approval: an audit mention, a TODO, a skill being popular, a catalog entry existing, a prior conversation, a PR title, or this decision packet.

## Recommended default

**Option 1 — Keep default no install.**

Rationale: no specific security-reviewer candidate is identified or inspected; provenance is unknown; R18 default-deny/explicit-approval policy applies; and the current repo has no approved security-reviewer install target. R26 can perform a read-only safety review pass without installing an external reviewer skill.

## Consequences / next steps

- No skill is installed by this task.
- R25 remains a decision gate until a human gives explicit approval for a specific candidate or explicitly chooses deferral/keep-default.
- If a candidate is proposed later, create a new review packet with provenance evidence and re-run this gate before any install.
- R26 may proceed as a read-only review process per workpath dependency, but must not perform active testing without authorization.
