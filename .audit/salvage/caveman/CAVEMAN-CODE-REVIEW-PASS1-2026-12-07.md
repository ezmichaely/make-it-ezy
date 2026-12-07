# Caveman Code Review (Pass 1 only)

Date: 2026-12-07  
Rule: **No docs/AGENTS/md read first.** I looked at code, tests, scripts, CI, config only.

## What this product is (from code)

- Ezy is local CLI brain helper.
- It looks at project, picks skills/capabilities, makes plan/handoff.
- Host agent does real work.
- It does **not** run a real autonomous coding engine.

## Real commands (code)

- `doctor` — check machine + project + source health
- `analyze` — read project shape
- `search` — find skills (local/curated/skills.sh/github)
- `inspect` — inspect skill + shallow risk scan
- `recommend` — shortlist skills
- `brief` — print brief instructions/schema
- `plan` — outcome -> requirements -> picks
- `next` — checklist + prompt handoff
- `install` — preview + approval + pinned `npx skills@1.9.1 add ...`
- `verify` — evidence check, PASS/FAIL/UNCERTAIN, writes run record
- `verify export` — export run records
- `compare` — compare two run records
- `capability plan` — manifest/catalog/policy/provision plan (no execution)
- `update` / `version` — self update/check version
- `brain` — show/refresh/enrich `.ezy/brain.json`

## Main flow

`analyze -> requirements -> search -> select -> plan -> handoff`

Install is gated. Verify is bounded. Capability plan is plan-only.

## Solid parts

- Clear CLI command map.
- Local-first search/merge/score/select is real.
- Input validation exists for brief/manifest/catalog/skill names/sources.
- Install is gated and installer is pinned (`skills@1.9.1`).
- Verify is honest about uncertainty (no-criteria / unmapped evidence can be UNCERTAIN).
- Tests exist across CLI and core.

## Shaky / cliffhanger parts

- `lifecycle.ts` has many contracts, but most are not wired into CLI flow (only outcome eval used through verify).
- Capability system is plan-only; no real provisioning execution.
- Contractor routing is small (Superpowers + Deep Research only).
- Recommend and plan use different heuristics; can feel inconsistent.
- Curated/catalog/capability ideas exist but are small/partly connected.
- `dist/` files are committed next to source (`apps/cli/dist`, `packages/core/dist`) -> drift risk.

## Bug / risk spots

- `verify` `--yes` also allows script run path (approval and execution coupled).
- Verify evidence JSON shape is not fully schema-validated.
- `runPackageScript` returns false on spawn error (hard to tell “failed” vs “could not run”).
- Inspect does shallow pattern scan only; not deep security audit.
- Source resolution picks first exact match; same-name sources can be ambiguous.
- Default catalog load errors are swallowed (broken catalog becomes silent).

## Security notes

- Install runs external installer (`npx skills add`) after validation/approval; third-party skill content still untrusted.
- Windows spawn paths use `shell: true` in some places (needed sometimes, but keep input strict).
- Verify can run project test/build scripts (code execution by design).
- Bootstrap scripts run `npx skills install -y` (less pinned than product install path).
- `ensure-graphify` may try pip install with `--break-system-packages` (dev convenience, risky).

## CI check (code/config only)

- `ci.yml`: build + pack smoke + lint + typecheck + test + audit + workflow:check; also separate `workflow-completion` job; windows npx spawn smoke.
- `codeql.yml`: JS/TS security/quality scan.
- `release-please.yml`: release PR + publish to npm and GitHub Packages.

CI proposals:
- Remove duplicate workflow-completion check (step + separate job).
- Re-check if workflow-evidence gate is worth the friction.
- Keep node matrix, codeql, windows smoke.
- Watch audit noise.
- Confirm you really need both npm + GitHub Packages publish.

## Make-solid-next sequence (code only)

1. Simplify CI/workflow-evidence gate.
2. Tighten verify evidence validation + run/approval behavior.
3. Harden install/search source disambiguation and messages.
4. Align recommend/plan logic or explain difference clearly.
5. Clarify capability plan-only boundary vs open issues.
6. Clean committed dist/release artifact story.
