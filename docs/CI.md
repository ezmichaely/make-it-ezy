# CI & free review gates

No paid CodeRabbit required. The repo is public, so GitHub Actions and CodeQL are free. The CodeQL job has a guard that skips it if the repo is ever made private again (code scanning on private repos needs GitHub Advanced Security).

All workflows pin third-party actions to full commit SHAs (version in a trailing comment), and `ci.yml` runs with read-only `contents` permission. `.github/dependabot.yml` opens weekly grouped updates for those action pins.

## On every PR / push to `main`

| Gate | Tool | What it catches |
|---|---|---|
| Lint | ESLint + `typescript-eslint` strictTypeChecked | Style, unsafe types, common bugs |
| Types | `tsc --noEmit` (strict already on) | Type errors |
| Tests | Vitest | Regressions |
| Build | `pnpm build` | Broken compile |
| Packaged artifact smoke (CI `check` job) | `pnpm pack` + global install + smoke commands | Broken published artifact/layout |
| Deps | `pnpm audit --prod --audit-level=high` | Known vulnerable production packages |
| Security/quality | **CodeQL** (`security-and-quality`) | Injection, XSS-class issues, quality smells |
| Windows | `windows-install-spawn` job: `npx` spawn smoke, then runs the built CLI (`--help`, `doctor --skip-remote`, `plan ... --local-only`) | Windows-only spawn and path bugs |

## Local

```bash
pnpm install
pnpm check:ci       # build → lint → typecheck → test → prod audit
pnpm check          # build → lint → typecheck → test
```

`pnpm check:ci` is the local command mirror for the main code-quality checks, but CI also runs the packaged-artifact smoke step inside `check`, the Windows job, and CodeQL.

Required checks on `main` (repository ruleset "only merge via PR") are the two `check` matrix jobs (Node 20 and 22). Renaming the `check` job or its matrix breaks the ruleset; update both together.

Before push/PR, follow root [`AGENTS.md`](../AGENTS.md) and [`skills/ci-before-push/SKILL.md`](../skills/ci-before-push/SKILL.md) (a tracked repo skill; `.agents/skills`, `.claude/skills`, and `.cursor/skills` link to it after `pnpm skills:install`).

## PR workflow

1. One task per branch off latest `main`; run `pnpm check:ci`; review diff; push task branch
2. Open PR targeting `main` (GitHub fills `.github/PULL_REQUEST_TEMPLATE.md`) — CI + CodeQL must pass; agents create PRs for genuinely completed tasks and report PR details
3. Stop and wait for user review/merge; agents do not merge unless explicitly authorized; never push normal task work directly to `main`
4. Enable **Settings → General → Automatically delete head branches** so merged branches disappear (ask a maintainer if you can’t toggle it)

## Releases & changelog

On every push to `main`, [release-please](https://github.com/googleapis/release-please) (`.github/workflows/release-please.yml`) opens/updates a single release PR for the product (root component `.`):

- package: `make-it-ezy`
- install: `npm install --global make-it-ezy`
- executable: `ezy`
- npm package version: `make-it-ezy@X.Y.Z`; git tag: `vX.Y.Z` (`include-component-in-tag: false`)
- changelog: `CHANGELOG.md` (root product changelog; single changelog — do not keep `apps/cli/CHANGELOG.md`)
- version lockstep: root + `apps/cli/package.json` + `packages/core/package.json` + `.release-please-manifest.json`

Release Please is responsible for the version bump, changelog, tag, and GitHub Release. Users can update an installed `make-it-ezy` with `ezy update` (`npm i -g make-it-ezy@latest` for global, project package-manager update for local, explicit approval; no silent third-party skills); `ezy version` / `ezy --v` prints `make-it-ezy@<version>`.

Publishing to npm and GitHub Packages is automated in the same `release-please.yml` workflow: the `publish` job runs only when release-please creates a release (`release_created == true`). It checks out the release tag, builds, packs, verifies package name/version against the tag, smoke-tests the tarball, publishes to npm (when `NPM_TOKEN` is configured), configures GitHub Packages auth, and publishes `@ezmichaely/make-it-ezy` to GitHub Packages. Publish steps skip when the exact version is already published, making reruns safer. See `docs/RELEASE-PUBLISHING.md`.

The root workspace remains private. `packages/core` is an internal private workspace package and is bundled into the published CLI, so users do not install it separately.

## Not included (paid / optional)

- CodeRabbit / Copilot PR narrative review (trial or paid on some plans)
- Cursor Bugbot (Cursor subscription)
