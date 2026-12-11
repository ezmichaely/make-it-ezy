# CI and releases

The repo is public, so GitHub Actions and CodeQL are free; no paid review bot is needed. The CodeQL job skips itself if the repo is ever made private (code scanning there needs GitHub Advanced Security).

All workflows pin third-party actions to full commit SHAs (version in a trailing comment), and `ci.yml` runs with read-only `contents` permission. `.github/dependabot.yml` opens weekly grouped updates for those pins.

## Gates on every PR and push to `main`

| Gate | Tool | Catches |
|---|---|---|
| Lint | ESLint + `typescript-eslint` strictTypeChecked | Style, unsafe types, common bugs |
| Types | `tsc --noEmit` (strict), source and test files (`tsconfig.test.json`) | Type errors |
| Tests | Vitest | Regressions |
| Build | `pnpm build` | Broken compile |
| Packaged smoke (`check` job) | `pnpm pack` + global install + smoke commands | Broken published artifact or layout |
| Deps | `pnpm audit --prod --audit-level=high` | Known vulnerable production packages |
| Security/quality | CodeQL (`security-and-quality`) | Injection-class issues, quality smells |
| Windows | `windows-install-spawn`: `npx` spawn smoke, then the built CLI (`--help`, `doctor --skip-remote`, `plan … --local-only`) | Windows-only spawn and path bugs |
| PR title | `pr-title.yml`: Conventional Commit title, no internal task codes; sets changelog labels | Release notes that say nothing to users |

A separate `owner-approval` workflow (`.github/workflows/owner-approval.yml`) fails the PR if protected files change (`VISION.md`, `AGENTS.md`, or any file under `docs/decisions/`) and the PR does not have the `owner-approved` label.

Locally, `pnpm check:ci` (build → lint → typecheck → test → prod audit) mirrors the code-quality gates; CI adds the packaged smoke, the Windows job and CodeQL. Run it before every push ([`skills/ci-before-push/SKILL.md`](../skills/ci-before-push/SKILL.md)).

Required checks on `main` (ruleset "only merge via PR") are the two `check` matrix jobs (Node 20 and 22). Renaming the job or its matrix breaks the ruleset; change both together. The PR workflow itself is in [`AGENTS.md`](../AGENTS.md) §6.

## Releases

One product, one release stream. On every push to `main`, [release-please](https://github.com/googleapis/release-please) (`.github/workflows/release-please.yml`, single root component `.`) opens or updates one release PR:

- package `make-it-ezy`, executable `ezy`, install `npm install --global make-it-ezy`;
- tag `vX.Y.Z` (`include-component-in-tag: false`), one root `CHANGELOG.md`;
- versions move in lockstep: root, `apps/cli/package.json`, `packages/core/package.json` (via `extra-files`) and `.release-please-manifest.json`. Never bump them by hand.

Only `apps/cli` is published. The root workspace is private, and `packages/core` is bundled into the CLI (`dist/core/`), not published.

### Changelog

Release notes are built from **merged PR titles**, not commits (`"changelog-type": "github"` in `release-please-config.json`), so merge commits and review-fix commits never show up as duplicates. The same notes go into the release PR, `CHANGELOG.md` and the GitHub Release.

- The `PR title` workflow (`.github/workflows/pr-title.yml`) fails a PR whose title is not a Conventional Commit or contains an internal task code such as `R12`, and sets labels from the title: `feat` → `enhancement`, `fix`/`perf`/`revert` → `bug`, `(security)` scope → `security`, `!` → `breaking`, everything else (`docs`, `chore`, `ci`, `test`, `refactor`, `build`, `style`) → `skip-changelog`. It runs no repository code. Dependabot and release-please PRs are skipped.
- `.github/release.yml` groups the notes: Breaking changes, Security, Features, Fixes, Dependencies, Other; `skip-changelog` PRs are left out.
- The `polish release notes` job in `release-please.yml` runs `scripts/format-release-notes.mjs` after release-please on every push to `main`. It removes author and URL tails ("by @user in …") and GitHub boilerplate, turns `fix(scope): text` into `**scope:** text ([#N](…))`, and links the version header to the compare view. It runs on the release PR body, its `CHANGELOG.md` (through the contents API, no checkout with a write token) and, after a release, the GitHub Release. Sections up to 0.1.7 were rewritten by hand in the same style.
- To fix a line before release, edit the PR title (the label follows); release-please regenerates the release PR on the next push to `main`.
- The version bump still comes from commit messages (`feat` → minor, `fix` → patch, pre-1.0 rules apply); the Breaking section is display only.

### Publishing

1. A maintainer merges the release PR.
2. release-please creates the version, tag and GitHub Release.
3. In the same run, the `publish` job runs only if `release_created == true`: it checks out the tag, builds, packs, checks name and version against the tag, smoke-tests the tarball, publishes to npm (needs `NPM_TOKEN`), then to GitHub Packages as `@ezmichaely/make-it-ezy`.

Publishing lives in the same workflow because a release created with `GITHUB_TOKEN` does not trigger a separate `release: published` workflow. Each publish step skips a version that is already published, so if a registry fails, **rerun the failed `publish` job**; never create a second release to retry. A rerun uses the workflow file from the release commit, so if the failure was a bug in the workflow itself, merge the fix and then run the workflow by hand (Actions → release-please → Run workflow) with the existing tag, e.g. `v0.1.8`: that skips release-please and the notes job and runs only `publish` for that tag. Do not publish from a local machine unless the workflow is disabled.

Configuration:

- `NPM_TOKEN`: npm automation token with publish rights. npm trusted publishing (OIDC) is not configured; switching needs `id-token: write` on the job and the token removed.
- `GITHUB_TOKEN` is automatic; the `publish` job declares `packages: write`.

### Maintainer checklist

- [ ] Release PR reviewed (version, changelog); `pnpm check:ci` green on the release commit.
- [ ] Optional local artifact check: `pnpm --filter ./apps/cli pack --dry-run` shows `LICENSE`, `README.md`, `package.json`, `dist/index.js` (bin `ezy`) and `dist/core/`, no `workspace:*` and no stray files.
- [ ] After publish: `npm view make-it-ezy version`, then a fresh `npm i -g make-it-ezy` and `ezy --help` outside the repo.

Users update with `ezy update`; `ezy version` prints `make-it-ezy@<version>`. Windows support claims stay within [`DECISION-PLATFORM-AND-RELEASE.md`](./decisions/DECISION-PLATFORM-AND-RELEASE.md).
