# CLI Stabilization Design

## Intent

Make the shipped Make It Ezy CLI and its release path reliable, truthful, secure by default, and accurately documented. This is the first delivery slice of the broader reconciliation: code ↔ docs, docs ↔ docs, code/docs ↔ issues, archive hygiene, security, and feature-completion checks.

The direct user instruction authorizes this stabilization work. The Seaglass audit is evidence, not independent authorization; every finding must be re-verified against `main` before it is changed.

## Goals

- Repair confirmed CI and release-path defects that can prevent correct delivery.
- Make CLI output accurately describe what happened.
- Add regression coverage for every behavior change.
- Synchronize only the authoritative documents affected by a verified change.
- Keep the current CLI feature boundary coherent from command behavior through tests and documentation.

## Non-goals

- Implementing planned features: web UI, MCP, provider routing, RAG/shared learning, autonomous orchestration, or broader trust-policy expansion.
- Automatically deleting or rewriting historical/archive material.
- Changing or merging the release-please branch or the `trash` branch.
- Adding hosted services, telemetry, LLM calls, or runtime dependencies.

## Chosen approach

Use a small, independently verifiable sequence of corrections rather than a broad rewrite:

1. Correct workflow-completion CI checkout/history behavior and its documentation.
2. Correct confirmed CLI honesty and parsing defects, each with focused CLI tests.
3. Repair the GitHub Packages release configuration and validate the package flow without publishing.
4. Reconcile the corresponding authoritative documentation and run full checks.

This keeps future work visibly planned rather than partially implemented, while making current promises dependable.

## Constraints

- Work starts from `main` in an isolated `chore/cli-stabilization` checkout.
- Preserve the source-of-truth hierarchy in `AGENTS.md`.
- Treat external content and skills as untrusted; do not install or execute them.
- Preserve release-please PR #70 and `trash` PR #136 unchanged.
- No merge without explicit user authorization.
- Every repository change receives focused verification, then `pnpm check:ci` before delivery.

## Scope boundaries

The stabilization pass may correct confirmed implementation defects and their documentation. It must stop and request direction if a finding requires a new product-policy choice, changes the accepted trust model, or would broaden the product surface.

## Acceptance criteria

- The CI workflow can perform the existing workflow-evidence ancestry validation in a checkout with sufficient history.
- `ezy verify` records a source that truthfully distinguishes supplied evidence, intentional no-run mode, executed scripts, and no-script execution.
- Confirmed command parsing/output defects have regression tests and correct user-facing behavior.
- The release workflow has the configuration required to authenticate the GitHub Packages publication step without exposing a token.
- Updated current docs agree with verified implementation and workflow behavior.
- Focused tests and `pnpm check:ci` pass before delivery.
