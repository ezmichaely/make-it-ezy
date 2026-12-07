# Release checklist

> Release checklist. Publishing to npm/GitHub Packages is automated by the `publish` job in `.github/workflows/release-please.yml` when release-please creates a release (`release_created == true`). See `docs/RELEASE-PUBLISHING.md`. A maintainer must merge the Release Please PR, and `NPM_TOKEN` must be configured for npm publishing. Do not publish manually unless that workflow is disabled.

## Preconditions

- [ ] On intended release commit; working tree clean.
- [ ] `pnpm check:ci` passes.
- [ ] Release version/changelog/tag flow reviewed (release-please PR if used).
- [ ] npm package name ownership/availability for `make-it-ezy` explicitly checked by maintainer.

## Build and inspect artifact

From repo root:

```bash
pnpm --filter ./apps/cli build
pnpm --filter ./apps/cli pack --dry-run
```

For a real tarball inspection:

```bash
tmp=$(mktemp -d)
pnpm --filter ./apps/cli pack --pack-destination "$tmp"
tarball=$(ls "$tmp"/make-it-ezy-*.tgz)
tar -tzf "$tarball" | sort
tar -xOf "$tarball" package/package.json
rm -rf "$tmp"
```

## Required checks

- [ ] Public package name is `make-it-ezy`.
- [ ] Intended executable is `ezy` (`bin.ezy` points to `./dist/index.js`).
- [ ] `LICENSE` is included in the tarball.
- [ ] Bundled runtime core is present under `dist/core/` and `dist/index.js` imports it.
- [ ] `README.md` and `package.json` are present.
- [ ] Packed metadata is acceptable: `devDependencies` should not contain `workspace:*`; pnpm pack currently rewrites to concrete version - verify.
- [ ] No unintended files/secrets in tarball.

## Install smoke (outside repo)

```bash
tmp=$(mktemp -d)
prefix=$(mktemp -d)
work=$(mktemp -d)
pnpm --filter ./apps/cli pack --pack-destination "$tmp"
tarball=$(ls "$tmp"/make-it-ezy-*.tgz)
npm install -g --prefix "$prefix" "$tarball"
PATH="$prefix/bin:$PATH" bash -lc 'cd "'"$work"'" && ezy --help && ezy plan x --local-only'
rm -rf "$tmp" "$prefix" "$work"
```

- [ ] Smoke passes outside repository.

## Publish

- [ ] Maintainer confirms npm auth, package ownership, and 2FA/publish policy (npm trusted publishing/OIDC would also need `id-token: write` re-added to the publish job).
- [ ] Release Please PR merged; `.github/workflows/release-please.yml` `publish` job runs after a release is created and publishes to npm + GitHub Packages. Do not publish manually unless that workflow is disabled.
- [ ] After publish: `npm view make-it-ezy version` and fresh global install smoke.

## Notes

- `packages/core` is internal workspace package; bundled into CLI artifact, not published separately.
- Do not claim Windows support beyond the focused CI verification documented in `docs/decisions/DECISION-WINDOWS-SUPPORT.md`.
