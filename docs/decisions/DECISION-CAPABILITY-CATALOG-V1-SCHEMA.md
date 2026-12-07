# Decision: Capability Catalog V1 Metadata Schema (R16)

**Date:** 2026-12-03  
**Status:** Accepted for R17 implementation (R16 schema; explicit user approval; R17 implemented in same PR #119 by explicit exemption)

## Decision

Define a **smallest-useful, local-first, machine-readable Capability Catalog V1 metadata schema**. The catalog is a discovery/index layer for selecting a small ranked set of capabilities; it is **not** a marketplace, package manager, hosted service, or runtime skill bundle.

## Context / problem

Issue #94 asks for a first-class Ezy capability/skill catalog so Ezy can recommend the right capability without loading the whole ecosystem into context. R15 established the orchestrator direction: minimum required capabilities, deterministic routing, trust/provenance gates, and host-executes boundary. R16 defines only the V1 schema; R17+ handle loader/query/routing implementation.

## Audit / compatibility (current state)

| Existing surface | Relevance | Compatibility note |
|---|---|---|
| `SkillHit` (`search-types.ts`) | Current discovery result: name, source, installs, url, installCmd, localPath | Catalog entries must be able to map to/from discovery hits without forcing full skill text into context. |
| `Contractor` (`contractors.ts`) | First contractor unit (Superpowers) | Catalog should represent contractors/capability units; `ownsWorkflow`/taskTypes map cleanly. |
| `SkillEvaluationInput`/`SkillSpec` (`lifecycle-types.ts`) | Lifecycle boundary contracts (not controlling CLI) | Schema fields should be compatible with evaluation/spec concepts, but R16 does not wire lifecycle pipeline. |
| `capabilities.ts` lexicon + `select.ts` | Current requirement→skill selection | Catalog is a future index; V1 schema must not require replacing current selection path. |
| #87 manifest/provisioning (future) | Overlapping discovery/provisioning concerns | V1 schema should leave room for manifest/provisioning references; do not create parallel model. |

## V1 schema (smallest useful)

```ts
type CapabilityKind = "skill" | "contractor" | "reviewer" | "workflow" | "tool" | "mcp" | "model-provider" | "runtime";
type TrustTier = "builtin" | "verified-vendor" | "approved-community" | "local" | "unknown";
type CostClass = "low" | "medium" | "high" | "unknown";

type CapabilityCatalogEntryV1 = {
  // Identity
  id: string;                    // stable, namespaced, e.g. "skill:obra/superpowers"
  name: string;                  // human label
  description: string;           // short, <= 240 chars; no full instructions
  kind: CapabilityKind;

  // Source/provenance
  source: string;                // repo/path/url identifier
  maintainer?: string;           // vendor/org/author
  official?: boolean;            // vendor-owned/official signal, not trust by itself
  license?: string;
  version?: string;
  updatedAt?: string;            // ISO date or source timestamp

  // Discovery/routing
  domains: string[];             // e.g. ["coding", "security", "cuda"]
  capabilities: string[];        // normalized capability labels
  triggers: string[];            // deterministic search/routing terms
  taskTypes?: string[];          // optional task type hints

  // Compatibility/boundaries
  hosts?: string[];              // e.g. ["opencode", "claude-code", "codex"]
  requires?: string[];           // runtime/tool/env requirements
  install?: { kind: "none" | "skills-cli" | "manual" | "builtin"; ref?: string };
  ownsWorkflow?: boolean;         // true for contractors like Superpowers

  // Trust/safety (metadata only; enforcement later)
  trustTier: TrustTier;
  reviewState?: "unreviewed" | "reviewed" | "approved" | "rejected";
  securityNotes?: string[];      // short evidence notes; no secrets

  // Cost/context
  contextCost: CostClass;
  tokenCostEstimate?: number;    // optional rough estimate; deferred if unknown

  // Outputs/evidence
  expectedOutputs?: string[];    // e.g. ["plan", "review", "evidence"]
  verificationStatus?: "unknown" | "self-reported" | "tested" | "verified";

  // Freshness
  freshness?: "current" | "stale" | "unknown";
};
```

## Required V1 fields (minimum implementation target)

`id`, `name`, `description`, `kind`, `source`, `domains`, `capabilities`, `triggers`, `trustTier`, `contextCost`.

All other fields are optional in V1 and may be omitted when unknown. Unknown must be explicit (`unknown`/omitted), never guessed as trusted.

## Deferred fields (post-V1, only when justified)

- Full dependency graph / transitive requirements.
- Signed provenance / attestation metadata.
- Usage telemetry/benchmark aggregates.
- Pricing/model-routing metadata.
- Embedding/vector index fields.
- Full compatibility matrix per host/version.
- Manifest/provisioning execution plan (belongs with #87/R20).
- Localized descriptions and rich docs blobs.

## Storage/format guidance (for R17, not implemented here)

- Local deterministic files (JSON/JSONC/YAML) in-repo or generated local index; R17 decides exact location.
- No remote DB, no hosted marketplace, no auto-refresh that executes untrusted code.
- Catalog entries must be small; full skill instructions remain in skill sources, loaded only when selected.
- As implemented (R17, updated 2026-12-08): the catalog file is `catalog/capabilities.v1.json`. Lookup order is `--catalog`, then the project's own copy, then the copy bundled with the installed package; a catalog that fails to load prints a warning to stderr.

## Trust and safety rules

- GitHub stars/popularity are discovery signals only, never trust.
- `official=true` is provenance signal, not automatic approval.
- `unknown` trust/provenance blocks autonomous install/execution; human approval required by existing Ezy safety model.
- No silent install, no silent execution, no untrusted code fetch during normal catalog read.

## Boundaries / non-goals

- No implementation in R16.
- No marketplace, ranking service, or hosted telemetry.
- No loading all catalog entries into runtime context.
- No duplication of #87 manifest/provisioning model.
- No lifecycle pipeline takeover.

## Consequences

- R17 can implement local deterministic loader/validator/query over V1 schema.
- R18 can define trust/provenance policy and enforcement rules using `trustTier`, `reviewState`, provenance fields.
- R19 can route to multiple contractors/capabilities through catalog entries.
- R20 can extend with manifest/provisioning only by explicit approval.

## Approval gate

**Approval required before implementation (R17+).** R16 is schema/design only.
