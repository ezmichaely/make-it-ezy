# Decision: Capability system

Covers the capability catalog, skill sources, trust and provenance, the project manifest, provisioning, and external security reviewers. Merged on 2026-12-08 from five earlier decisions (R16, R18, R20, R25, issue #50); originals are recoverable via [`docs/archive/README.md`](../archive/README.md).

| Part | Status |
|---|---|
| A. Skill sources | Accepted, shipped |
| B. Catalog V1 schema | Accepted, shipped (R16 schema, R17 loader/query) |
| C. Trust and provenance | Accepted; enforced for contractor routing and `ezy install` |
| D. Manifest and provisioning | Manifest read/write/validate shipped (R20a/b); plan-only provisioning planner in core (R20c/d); no CLI wiring, no execution |
| E. Security reviewer install | Default: do not install |

## A. Skill sources (provider-agnostic, optional)

- Discovery runs pluggable `SkillSource` providers (`packages/core/src/skill-source.ts`): local `.agents/skills`, the bundled `catalog/`, skills.sh, GitHub. No single remote source is required.
- Source states: `available | authentication_required | rate_limited | unavailable | error`. Failures degrade to these states; `remoteError` is set only when no source succeeds.
- skills.sh uses `VERCEL_OIDC_TOKEN` if present. GitHub supports `owner/repo` or URL lookups without credentials and code search with `GITHUB_TOKEN`/`GH_TOKEN`.
- `.ezy/search-cache.json` is a fallback only when a source fails; entries expire after 7 days (future-dated entries are ignored) and are sanitized. `--local-only` reads and writes no cache.
- Non-goals: no new registry, no credential-less free-text remote search, no scraping, no automatic install or execution.

## B. Catalog V1 schema

A small, local, machine-readable index for picking a ranked handful of capabilities without loading the ecosystem into context. Not a marketplace, package manager or hosted service.

- File: `catalog/capabilities.v1.json`. Lookup order: `--catalog`, the project's copy, then the copy bundled with the package. A catalog that fails to load prints a warning to stderr.
- Types live in `packages/core/src/capability-catalog-types.ts`. `kind`: `skill | contractor | reviewer | workflow | tool | mcp | model-provider | runtime`.
- **Required:** `id` (namespaced, e.g. `skill:obra/superpowers`), `name`, `description` (≤ 240 chars, never full instructions), `kind`, `source`, `domains`, `capabilities`, `triggers`, `trustTier`, `contextCost` (`low | medium | high | unknown`).
- **Optional:** `maintainer`, `official`, `license`, `version`, `updatedAt`, `taskTypes`, `hosts`, `requires`, `install` (`none | skills-cli | manual | builtin`), `ownsWorkflow`, `reviewState`, `securityNotes`, `tokenCostEstimate`, `expectedOutputs`, `verificationStatus`, `freshness`.
- Unknown is explicit (`unknown` or omitted), never guessed as trusted. Full skill text stays in the source and loads only when selected.
- Deferred until justified: dependency graphs, signed attestations, usage aggregates, pricing/model-routing fields, embeddings, per-host compatibility matrices, localized docs.

## C. Trust and provenance

Trust is evidence, not popularity. Stars, installs and `official: true` are discovery signals, never trust.

| `trustTier` | Meaning | Default |
|---|---|---|
| `builtin` | Shipped or vendored by Make It Ezy | Routable; no external install |
| `verified-vendor` | Official source with verified provenance and review evidence | Recommendable; install still gated |
| `approved-community` | Reviewed and approved by maintainers | Recommendable; install needs approval |
| `local` | User or project-owned | Usable when present; review like local code |
| `unknown` | Not enough evidence | **Never auto-routed, installed or executed**; shown only labelled as unverified |

Rules:

- Default deny for `unknown` and `reviewState: rejected`. Enforced by `isContractorTrustRoutable` (`packages/core/src/contractors.ts`): non-builtin contractors must also be `reviewed` or `approved`.
- `ezy install` treats a source as reviewed only when the **bundled** catalog marks it `reviewed`/`approved` (a project's own catalog is never trusted for this); otherwise `--yes` needs `--allow-unreviewed`. Matching is by `source`, so every skill from a reviewed source repository passes.
- No silent install or execution; the gates in [SECURITY-MODEL](../architecture/SECURITY-MODEL.md) apply.
- Output should explain trust tier, review state, provenance, and why a capability was picked or skipped.
- Stale or missing update metadata lowers confidence; age never raises a tier.
- Provenance fields worth recording: `source`, `maintainer`, `official`, `license`, `version`, `updatedAt`, `freshness`, `reviewState` (`unreviewed | reviewed | approved | rejected`), `verificationStatus` (`unknown | self-reported | tested | verified`), `securityNotes` (no secrets).

## D. Project manifest and provisioning

Ezy composes existing capabilities and records project decisions in a small manifest; it is not a package manager or runtime orchestrator.

- File `.ezy/capabilities.json`, schema `version: 1`. Each entry is a reference (capability id, `scope: build | runtime`, reason, status, trust and source), never copied skill bodies, and never the whole catalog.
- Status: `discovered | selected | approved | available | blocked | rejected`. Unknown or unapproved entries may be recorded as `blocked`, never provisioned.
- Shipped in core: `parseCapabilityManifest`, `validateCapabilityManifest`, `loadCapabilityManifest`, `saveCapabilityManifest`, and `buildCapabilityProvisionPlan` (approval-gate evaluation plus a **plan-only** action list). No CLI command uses them yet.
- Action types for later: `none`, `link-local`, `install-skill`, `enable-tool`, `configure-provider`, `manual`. Anything beyond planning needs a new explicit approval.
- Resolution order when choosing a binding: requirement match → compatibility with the execution profile → availability → trust → context cost → verification evidence. One workflow owner at a time.
- Flow: brief/profile → project and environment inspection → catalog and discovery → trust/compatibility filter → minimum selection → manifest → host approval for any install → execute → verify.
- Non-goals: no auto-install/provision/execute, no marketplace, no XLSX runtime input, no secret-leaking environment probes, no UI.

## E. External security-reviewer skills

No external `security-reviewer` skill is installed or approved. Security review stays a read-only process ([SECURITY-MODEL](../architecture/SECURITY-MODEL.md), "Safety review pass").

A specific candidate can be approved only with, at minimum: exact identity and source; an immutable pin (tag, SHA or version); a verified license; inspected `SKILL.md` and scripts (no hidden hooks, obfuscation or undisclosed network use); declared permissions, read-only by default; host compatibility; a written risk assessment; and a removal path.

Explicit approval means a maintainer instruction in the current task that names the pinned candidate, acknowledges residual risk, scopes the install, and says active testing stays unauthorized. An audit mention, TODO, popularity, catalog entry, past conversation or PR title is not approval.
