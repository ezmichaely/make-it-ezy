# Decision: Capability Discovery, Project Manifest, and Runtime Provisioning (R20)

**Date:** 2026-12-04  
**Status:** Proposed (R20 design-only; **high scope risk**; **explicit approval required before any implementation**)

## Decision

Define a **minimal, local-first discovery + project manifest + provisioning design** for Ezy. R20 is **design only**: no runtime manifest implementation, no auto-provisioning, no marketplace, no package-manager rewrite.

Ezy should discover/select existing capabilities, record project-scoped decisions in a small manifest, and provision/activate only explicitly approved capabilities when implementation is later approved.

## Context / problem

Issue #87 asks Ezy to move from coding-skill routing toward a **capability composer**: understand what a project needs, select existing capabilities, record build/runtime requirements, and activate the right capabilities for the execution environment. The risk is building a giant agent/framework/marketplace instead of a small deterministic control layer.

## Current state audit (relevant shipped/building blocks)

| Building block | Current state | R20 implication |
|---|---|---|
| R12/R13 brief + profile + stages | Structured brief/profile/stages exist (`.ezy/brief.json`) | Discovery input should consume resolved profile/requirements; do not invent architecture before clarification. |
| R16/R17 capability catalog schema + loader/query | Local JSON catalog schema/loader/query exists | Catalog is the metadata index; manifest/provisioning must reference catalog entries, not duplicate them. |
| R18 trust/provenance policy | Trust tiers/provenance rules defined (no enforcement-only slice beyond R19 routing gate) | Manifest selection/provisioning must carry trust/provenance and default-deny unknown. |
| R19 contractor routing | Minimal deterministic routing (Superpowers/deep-research), trust-gated | Runtime resolution may choose contractors/capabilities, but keep one active workflow owner at a time. |
| Curated skill discovery | `catalog/skills/` + `loadCuratedSkills()` + local/remote skill discovery | Existing skill discovery remains; R20 composes it, not replaces it. |
| Ezy boundary | Ezy decides/routes; host agent executes | Provisioning may prepare/record approved actions; host/user approval remains required. |

## Proposed minimal model

### A. Inputs (discovery)

Discovery uses, in order:
1. **Resolved intent/profile** (R12): specified/detected/inferred/delegated/unresolved.
2. **Project inspection** (existing analyze/project summary/brain signals).
3. **Task requirements/stages** (brief/R13).
4. **Capability catalog** (R16/R17) + existing skill discovery sources.
5. **Execution context** (local machine/CI/remote; available tools/providers/permissions) — declarative in V1.

No XLSX/runtime spreadsheet scan. Research workbook/XLSX remains curation source only.

### B. Project manifest (proposed, local)

Proposed file: `.ezy/capabilities.json` (name provisional; final path decided at implementation).

```json
{
  "version": 1,
  "project": { "name": "...", "root": ".", "profileRef": ".ezy/brief.json" },
  "executionProfile": {
    "kind": "local",
    "os": "darwin",
    "tools": ["node", "pnpm"],
    "providers": [],
    "constraints": []
  },
  "required": [
    {
      "capabilityId": "contractor:superpowers",
      "scope": "build",
      "reason": "feature task requires coding workflow",
      "status": "selected",
      "trustTier": "approved-community",
      "source": "obra/superpowers"
    }
  ],
  "optional": [],
  "bindings": {
    "contractors": ["contractor:superpowers"],
    "tools": [],
    "providers": []
  }
}
```

**Manifest rules:**
- Project-scoped, small, human-readable JSON.
- Records *selected/bound* capabilities, not the whole catalog.
- Stores references/IDs + minimal provenance/trust/status; no full skill instructions.
- Distinguishes **build-time** vs **runtime** scope.
- Unknown trust/provenance may be recorded as `unresolved`/`blocked`, never auto-approved.

### C. Capability status (provisioning state)

Minimal states:
- `discovered` — candidate found.
- `selected` — chosen for project/task.
- `approved` — human explicitly approved install/activation.
- `available` — already present/usable.
- `blocked` — trust/compatibility/permission/availability prevents use.
- `rejected` — explicitly not used.

Provisioning action types (later implementation): `none`, `link-local`, `install-skill`, `enable-tool`, `configure-provider`, `manual`.  
V1 implementation should support only `none` and `manual`/`link-local` style recording unless explicitly expanded.

### D. Runtime-aware resolution

Resolution picks best candidate by:
1. task/profile requirement match,
2. compatibility with execution profile,
3. availability,
4. trust/provenance (R18),
5. context/cost,
6. evidence/verification status.

A capability may resolve differently by environment (local Mac vs CI vs cloud) but the manifest records the chosen binding for that project/context.

### E. Flow

```text
user request
  -> brief/profile (R12/R13)
  -> project/environment inspection
  -> catalog/discovery lookup (R16/R17 + existing skill discovery)
  -> trust/compatibility/availability filter (R18)
  -> select minimum capabilities/contractor (R19+)
  -> write/update manifest (proposed)
  -> host approval for any install/activation
  -> execute -> verify -> evidence
```

## Boundaries / non-goals

- **No implementation in R20.**
- No marketplace/package manager/registry service.
- No XLSX runtime dependency.
- No auto-install/auto-provision/auto-execute.
- No global hard-binding of contractor to capability.
- No full environment probing that leaks secrets.
- No UI work (Phase 10).

## Implementation phases (after explicit approval)

1. **R20a (design accepted):** finalize manifest schema + status enum + file location.
2. **R20b (minimal code):** read/write manifest + record selected capabilities from existing plan output (no install/provision actions).
3. **R20c (minimal code):** execution-profile snapshot (local, non-sensitive) + compatibility filter.
4. **R20d (decision-gated):** explicit provisioning actions for approved local/linkable capabilities only.

Each phase needs its own approval/scope check.

## Risks

- Scope explosion into package manager/runtime orchestrator.
- Stale manifest vs actual environment.
- Trust laundering through “available” but unreviewed sources.
- Over-coupling to vendor-specific runtimes.

## Verification for future implementation

- Manifest records only selected/required capabilities, not whole catalog.
- Unknown/unapproved capability cannot be provisioned.
- Existing `plan/next` behavior remains backward compatible.
- Deterministic tests for manifest read/write/validation.

## Approval gate

R20 is **design only**. No manifest/provisioning implementation without explicit approval.
