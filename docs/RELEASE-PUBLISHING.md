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

`apps/cli` is the release-driving public package: Release Please tracks only `apps/cli`, and its release is the single source of the version. The root workspace package and `packages/core` stay private/internal and are version-synchronized with the CLI release through the `extra-files` entries in `release-please-config.json` (`/package.json` and `/packages/core/package.json`), which Release Please updates in the same Release PR. Only `apps/cli` is published.

The root package and `@make-it-ezy/core` are not separate Release Please components, and their versions must not be bumped by hand; the Release Please PR performs the bump for all three `package.json` files together. Release Please only prepares a release from commits that touch `apps/cli/`, so docs/workflow-only changes do not create a public CLI release.