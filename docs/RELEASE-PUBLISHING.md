# Release Publishing

Automated publishing is triggered only by a published GitHub Release (see `.github/workflows/publish.yml`). Normal PRs/merges to `main` do not publish.

## Flow

1. Normal PR merges to `main`.
2. Release Please (`.github/workflows/release-please.yml`) opens/updates a Release PR.
3. Maintainer merges the Release PR.
4. Release Please creates the version, tag, and GitHub Release.
5. The `Publish` workflow runs on `release: published`, builds, packs, verifies version/tag match, then publishes to npm and GitHub Packages.

## Required configuration

- Repository secret `NPM_TOKEN`: npm automation token with publish rights for `make-it-ezy` (or configure npm trusted publishing/OIDC and remove the token).
- `GITHUB_TOKEN` is provided automatically; the workflow needs `packages: write` (declared in the workflow).
- Package metadata: `apps/cli/package.json` name `make-it-ezy`, version must match the release tag.
- GitHub Packages publishes under the scoped name `@ezmichaely/make-it-ezy`.

## Version consistency

Make It Ezy is one product/release stream. Release Please is configured with a single root-level component (`.`), so meaningful Conventional Commits from any relevant part of the repository (core, CLI, catalog, workflow, docs/architecture, etc.) contribute to the single root `CHANGELOG.md` and the single `vX.Y.Z` release. The root workspace package is the release-driving version file; `apps/cli/package.json` and `packages/core/package.json` are synchronized through the `extra-files` entries in `release-please-config.json`. Only `apps/cli` is published.

The root package and `@make-it-ezy/core` are not separate Release Please components, and their versions must not be bumped by hand; the Release Please PR performs the bump for all three `package.json` files together. Trivial/internal changes remain filtered by normal Conventional Commit / Release Please behavior, so not every file modification produces a release entry.