# CI & free review gates

No paid CodeRabbit required. Public GitHub Actions + CodeQL are free for this repo.

## On every PR / push to `main`

| Gate | Tool | What it catches |
|---|---|---|
| Lint | ESLint + `typescript-eslint` strictTypeChecked | Style, unsafe types, common bugs |
| Types | `tsc --noEmit` (strict already on) | Type errors |
| Tests | Vitest | Regressions |
| Build | `pnpm build` | Broken compile |
| Deps | `pnpm audit --prod --audit-level=high` | Known vulnerable packages |
| Security/quality | **CodeQL** (`security-and-quality`) | Injection, XSS-class issues, quality smells |
| Workflow completion | `pnpm workflow:check`; generate first with `pnpm workflow:complete --task "<task identity>"` | `.ezy/workflow-completed.json` exists, is valid JSON, has `version: 1`, `status: "completed"`, `workflowName`, ordered `workflow`, `task`, `branch`, `completedAt`, and matching branch context; CI does not generate artifact |

## Local

```bash
pnpm install
pnpm check:ci       # build → lint → typecheck → test → audit → workflow completion evidence
pnpm check          # build → lint → typecheck → test
```

Before push/PR, follow root [`AGENTS.md`](../AGENTS.md) and [`skills/ci-before-push/SKILL.md`](../skills/ci-before-push/SKILL.md) (a tracked repo skill; `.agents/skills`, `.claude/skills`, and `.cursor/skills` link to it after `pnpm skills:install`).

## PR workflow

1. One task per branch off latest `main`; run `pnpm workflow:complete --task "<task identity>"` after workflow completion; run `pnpm check:ci`; review diff; commit generated `.ezy/workflow-completed.json`; push task branch
2. Open PR targeting `main` (GitHub fills `.github/PULL_REQUEST_TEMPLATE.md`) — CI + CodeQL + workflow completion evidence must pass; agents create PRs for genuinely completed tasks and report PR details
3. Stop and wait for user review/merge; agents do not merge unless explicitly authorized; never push normal task work directly to `main`
4. Enable **Settings → General → Automatically delete head branches** so merged branches disappear (ask a maintainer if you can’t toggle it)

## Releases & changelog

On every push to `main`, [release-please](https://github.com/googleapis/release-please) opens/updates a single release PR for the product (root component `.`):

- package: `make-it-ezy`
- install: `npm install --global make-it-ezy`
- executable: `ezy`
- npm package version: `make-it-ezy@X.Y.Z`; git tag: `vX.Y.Z` (`include-component-in-tag: false`)
- changelog: `CHANGELOG.md` (root product changelog; single changelog — do not keep `apps/cli/CHANGELOG.md`)
- version lockstep: root + `apps/cli/package.json` + `packages/core/package.json` + `.release-please-manifest.json`

Release Please is responsible for the version bump, changelog, tag, and GitHub Release. Users can update an installed `make-it-ezy` with `ezy update` (`npm i -g make-it-ezy@latest` for global, project package-manager update for local, explicit approval; no silent third-party skills); `ezy version` / `ezy --v` prints `make-it-ezy@<version>`. Publishing to npm and GitHub Packages is **automated** by `.github/workflows/publish.yml` on `release: published` (build, pack, version/tag check, `npm publish`, GitHub Packages `@ezmichaely/make-it-ezy`); it requires the `NPM_TOKEN` secret and a maintainer merging the Release PR. See `docs/RELEASE-PUBLISHING.md`.

The root workspace remains private. `packages/core` is an internal private workspace package and is bundled into the published CLI, so users do not install it separately.

Workflow completion evidence (`.ezy/workflow-completed.json`) is branch-exempt on `main`/`master`/`HEAD`/`dependabot/*`/`release-please*`; see `scripts/check-workflow-completion.mjs`.

## Not included (paid / optional)

- CodeRabbit / Copilot PR narrative review (trial or paid on some plans)
- Cursor Bugbot (Cursor subscription)
