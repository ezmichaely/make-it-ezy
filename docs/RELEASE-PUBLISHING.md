# Release Publishing

Publishing is integrated into the Release Please workflow (`.github/workflows/release-please.yml`). A normal merge to `main` does not publish by itself; publishing happens only when Release Please creates a new root release.

## Normal release flow

1. Normal PR merges to `main`.
2. Release Please (`.github/workflows/release-please.yml`) opens/updates a Release PR.
3. Maintainer merges the Release PR.
4. Release Please creates the version, tag, and GitHub Release.
5. In the same workflow run, the `publish` job runs only when a release was created. It checks out that exact tag, builds, packs, verifies that the CLI version matches the release tag, then publishes to npm and GitHub Packages.

GitHub intentionally does not start a separate workflow for `release: published` when the release is created with the built-in `GITHUB_TOKEN`. Integrating publishing into the Release Please workflow avoids that missing trigger.

## Manual recovery of an existing release

The workflow also supports `workflow_dispatch` for recovering an already-created release without creating another release.

Use it when a release exists, such as `v0.1.7`, but its package was never published.

Manual recovery:
- runs the `publish-existing` job only
- does not run Release Please
- does not create a new release, tag, or version bump
- checks out the exact supplied tag
- builds, packs, smoke-tests, and verifies that `apps/cli/package.json` is `make-it-ezy` and its version exactly matches the supplied tag without the `v`
- publishes `make-it-ezy@<version>` to npm using `NPM_TOKEN`
- publishes `@ezmichaely/make-it-ezy@<version>` to GitHub Packages using the automatic `GITHUB_TOKEN`

### Exact `v0.1.7` recovery case

To recover `v0.1.7`:

1. Open GitHub Actions and select the `release-please` workflow.
2. Choose **Run workflow**.
3. Enter `v0.1.7` as `release_tag`.
4. Run it.

The workflow will publish the exact `v0.1.7` package to both registries. It will not create another release or change any version.

## Manual retry

If an automatic publish fails, rerun the failed `publish` job from the same Release Please Actions run. The job is gated on the release created in that same run, so it can retry without creating another release.

Do not create a second release just to retry publishing.

## Required configuration

- Repository secret `NPM_TOKEN`: npm automation token with publish rights for `make-it-ezy` (or configure npm trusted publishing/OIDC and remove the token).
- `GITHUB_TOKEN` is provided automatically; the workflow needs `packages: write` for GitHub Packages (declared on the publish jobs).
- Package metadata: `apps/cli/package.json` name `make-it-ezy`, version must match the release tag.
- GitHub Packages publishes under the scoped name `@ezmichaely/make-it-ezy`.

## Version consistency

Make It Ezy is one product/release stream. Release Please is configured with a single root-level component (`.`), so meaningful Conventional Commits from any relevant part of the repository (core, CLI, catalog, workflow, docs/architecture, etc.) contribute to the single root `CHANGELOG.md` and the single `vX.Y.Z` release. The root workspace package is the release-driving version file; `apps/cli/package.json` and `packages/core/package.json` are synchronized through the `extra-files` entries in `release-please-config.json`. Only `apps/cli` is published.

The root package and `@make-it-ezy/core` are not separate Release Please components, and their versions must not be bumped by hand; the Release Please PR performs the bump for all three `package.json` files together. Trivial/internal changes remain filtered by normal Conventional Commit / Release Please behavior, so not every file modification produces a release entry.
