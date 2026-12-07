# Catalog

This directory holds two related but different catalog layers.

## 1) Curated skill content (`catalog/skills/`)

- **Purpose:** curated skill packages Ezy can discover/recommend.
- **Shape:** `catalog/skills/<skill-name>/SKILL.md`
- **Loader:** `packages/core/src/load-curated-skills.ts` (`loadCuratedSkills`)
- **Source kind:** `curated` (not the same as repo-owned `skills/` and not the same as installed local `.agents/skills/`)

`skills/` at repo root remains the source of truth for repo-owned Make It Ezy skills (`ezy`, `ci-before-push`, `builder-skill-router`).

## 2) Capability metadata index (`catalog/capabilities.v1.json`)

- **Purpose:** small machine-readable capability/contractor/tool metadata index (R16/R17).
- **Shape:** JSON (`version: 1`, `entries: [...]`) per `docs/decisions/DECISION-CAPABILITY-CATALOG-V1-SCHEMA.md`
- **Loader:** `packages/core/src/capability-catalog.ts` (`loadCapabilityCatalog` / `queryCapabilityCatalog`)
- **Lookup order:** `--catalog <file>`, else the project's own `catalog/capabilities.v1.json`, else the copy bundled with the installed make-it-ezy package. A catalog that fails to load prints a warning to stderr.
- **Note:** metadata index only; no full skill instructions. The default CLI planning/handoff path can surface advisory catalog matches, and `ezy capability plan` reads it for planning; it is not a marketplace or a complete catalog.

Do not treat catalog metadata as trust/approval by itself; follow `docs/decisions/DECISION-CAPABILITY-TRUST-PROVENANCE.md`.
