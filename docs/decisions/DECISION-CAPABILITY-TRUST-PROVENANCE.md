# Decision: Capability Trust and Provenance Model (R18)

**Date:** 2026-12-03 (original) / 2026-12-06 (implementation approved)  
**Status:** Accepted — approved for implementation

## Decision

Define a minimal **trust/provenance policy** for capability/contractor catalog entries and skill sources, with **enforcement code**. Trust is evidence-based metadata, not popularity. **Stars/adoption are discovery signals only.** Unsafe, unverified, or unknown sources must not be auto-routed/installed/executed; they may be surfaced only with explicit risk labeling and human approval gates. Implementation is approved; enforcement code should be added to `packages/core` and consumed by routing and install paths.

## Context / problem

Issue #85 asks for trust/safety metadata before routing contractors and skill sources. R16/R17 add a local catalog schema and loader; without a trust model, the catalog could launder untrusted sources. Current `SECURITY-MODEL.md` states external skills/MCP/install scripts/catalogs are untrusted until inspected.

## Policy

### 1. Trust tiers (V1, aligns with R16 schema)

| `trustTier` | Meaning | Default routing/install behavior |
|---|---|---|
| `builtin` | Shipped/maintained by Make It Ezy or explicitly vendored in-repo | Eligible for deterministic routing; no external install. |
| `verified-vendor` | Official/vendor-owned source with verified provenance and review evidence | Eligible for recommendation; install/execution still requires normal approval gates. |
| `approved-community` | Community source reviewed and explicitly approved by maintainers/project policy | Eligible for recommendation; install/execution requires explicit approval. |
| `local` | Local project/user-owned skill/capability | Eligible when present; treat as local code (review before trust). |
| `unknown` | No sufficient provenance/review evidence | **Not auto-routed.** May appear only as "unverified/risky" with explicit warning; never auto-installed/executed. |

### 2. Provenance signals (metadata, not automatic trust)

Capture when known:
- `source` (repo/path/url), `maintainer`, `official`, `license`, `version`, `updatedAt`, `freshness`.
- `reviewState`: `unreviewed | reviewed | approved | rejected`.
- `verificationStatus`: `unknown | self-reported | tested | verified`.
- `securityNotes`: short evidence notes (no secrets).

Signals are evidence, not verdicts. `official=true` does **not** equal `verified-vendor`. Popularity/stars do **not** equal trust.

### 3. Routing rules (enforced in code)

- **Default deny for unknown.** `trustTier=unknown` or `reviewState=rejected` => no automatic selection/routing/install.
- **No silent install/execute.** All external capability install/execute requires existing explicit approval gates.
- **Explainability.** Routing/recommendation output should include trust tier, review state, provenance, and why selected/skipped.
- **Unverified visibility.** If shown, label clearly as unverified/risky; do not present as recommended default.
- **Freshness caution.** `stale` or missing update metadata reduces confidence; do not upgrade trust tier because of age alone.

### 4. Minimum metadata fields for R16/R17 catalog

Required now by schema: `trustTier`, `contextCost`.  
Recommended when available: `source`, `maintainer`, `official`, `license`, `version`, `updatedAt`, `reviewState`, `verificationStatus`, `securityNotes`, `freshness`.

## Explicit non-goals

- No auto-approval based on stars, downloads, or social proof.
- No hosted trust service or marketplace reputation system.
- No silent install/execution of unknown capabilities.

## Consequences

- Add trust/provenance enforcement code to `packages/core` routing and install paths.
- R19 multi-contractor routing must check trust/provenance before recommending/routing.
- R20 discovery/manifest/provisioning must preserve trust gates.
- R26 security review pass can audit policy compliance.

## Approval gate

Implementation approved by explicit user decision (2026-12-06). Proceed to code.