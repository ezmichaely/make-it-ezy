:robot: I have created a release *beep* *boop*
---


## 0.1.8 (2026-12-07)

<!-- Release notes generated using configuration in .github/release.yml at main -->

## What's Changed
### ⚠️ Breaking changes
* fix(security)!: strict verify evidence, allowlisted installer env, no install-source guessing by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/139
* fix(security)!: require --allow-unreviewed for unreviewed installs and harden installer input by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/142
### Features
* feat(cli): add ezy update and ezy version by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/92
* feat(verify): add ezy verify to check an outcome against the brief's acceptance criteria by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/91
* feat(verify): map evidence checks to acceptance criteria with requirementIds by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/110
* feat(verify): record git commit and --condition in verify run records by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/111
* feat(cli): add ezy compare to diff two verify runs by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/112
* feat(brief): add a build profile and task stages to briefs by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/115
* feat(verify): record retries with --retry-of, --retry-reason and --interrupted by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/116
* feat(catalog): add a local capability catalog with trust-gated contractor routing by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/119
* feat(core): read, write and validate the project capability manifest by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/122
* feat(cli): add ezy capability plan, a plan-only approval gate for the manifest by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/131
* feat(verify): record time budget and token usage in verify runs by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/123
* feat(verify): add ezy verify export for run metrics by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/127
### Fixes
* fix(release): publish to npm and GitHub Packages automatically when a release is created by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/69
* fix(verify): PASS now requires evidence for each required acceptance criterion by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/96
* fix(verify): record who and what produced each verify run by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/97
* fix(plan): ignore CLI command words when deriving requirements without a brief by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/98
* fix(cli): show install mode and path in ezy version to diagnose stale builds by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/102
* fix(plan): drop vague filler words from requirements derived without a brief by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/108
* fix(plan): show catalog matches as advice and route deep-research only for research tasks by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/121
* fix: more reliable contractor routing, search result merging and verify/install handling by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/126
* fix(cli): tighter input checks in update, compare and verify by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/129
* fix(verify): skip unreadable files in verify export and tighten provisioning checks by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/134
* fix(verify): stricter verification handling and consistent CLI help by @ezmichaely in https://github.com/ezmichaely/make-it-ezy/pull/138
### Dependencies
* chore(deps): bump the actions group across 1 directory with 4 updates by @dependabot[bot] in https://github.com/ezmichaely/make-it-ezy/pull/140


**Full Changelog**: https://github.com/ezmichaely/make-it-ezy/compare/v0.1.7...v0.1.8

---
This PR was generated with [Release Please](https://github.com/googleapis/release-please). See [documentation](https://github.com/googleapis/release-please#release-please).
