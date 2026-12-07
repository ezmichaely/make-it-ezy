# Release Publishing

Publishing is integrated into the Release Please workflow (`.github/workflows/release-please.yml`). A normal merge to `main` does not publish by itself; publishing happens only when Release Please creates a new root release.

## Flow

1. Normal PR merges to `main`.
2. Release Please (`.github/workflows/release-please.yml`) opens/updates a Release PR.
3. Maintainer merges the Release PR.
4. Release Please creates the version, tag, and GitHub Release.
5. In the same workflow run, the `publish` job runs only when a release was created. It checks out that exact tag, builds, packs, verifies that the CLI version matches the release tag, then publishes to npm and GitHub Packages.

GitHub intentionally does not start a separate workflow for `release: published` when the release is created with the built-in `GITHUB_TOKEN`. Integrating publishing into the Release Please workflow avoids that missing trigger.

## Manual retry

If publishing fails, rerun the failed `publish` job from the GitHub Actions run for that Release Please execution. The job is gated on the release created in that same run, so it can retry without creating another release.

The publish steps check whether the exact version is already published before publishing. This makes reruns safer when one registry succeeded and another failed. Do not create a second release just to retry publishing.

## Required configuration

- Repository secret `NPM_TOKEN`: npm automation token with publish rights for `make-it-ezy` (npm trusted publishing/OIDC is not configured: the publish job has no `id-token: write`; add it back if you switch to OIDC and remove the token).
- `GITHUB_TOKEN` is provided automatically; the workflow needs `packages: write` for GitHub Packages (declared on the `publish` job) and configures the GitHub Packages npm registry before publish.
- Package metadata: `apps/cli/package.json` name `make-it-ezy`, version must match the release tag.
- GitHub Packages publishes under the scoped name `@ezmichaely/make-it-ezy`.

## Version consistency

Make It Ezy is one product/release stream. Release Please is configured with a single root-level component (`.`), so meaningful Conventional Commits from any relevant part of the repository (core, CLI, catalog, workflow, docs/architecture, etc.) contribute to the single root `CHANGELOG.md` and the single `vX.Y.Z` release. The root workspace package is the release-driving version file; `apps/cli/package.json` and `packages/core/package.json` are synchronized through the `extra-files` entries in `release-please-config.json`. Only `apps/cli` is published.

The root package and `@make-it-ezy/core` are not separate Release Please components, and their versions must not be bumped by hand; the Release Please PR performs the bump for all three `package.json` files together. Trivial/internal changes remain filtered by normal Conventional Commit / Release Please behavior, so not every file modification produces a release entry.
