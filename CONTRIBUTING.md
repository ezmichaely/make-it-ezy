# Contributing

AI assistants (Codex, Cursor, Claude Code): read [`AGENTS.md`](./AGENTS.md) first. It owns the workflow, branch/PR rules and the doc-sync table.

## Develop

```bash
pnpm install
pnpm skills:install   # link builder skills (see below)
pnpm check            # build + lint + typecheck + test
pnpm check:ci         # check + prod audit (run before push/PR)
pnpm test:watch
pnpm dev:ezy analyze
```

## Pull requests

1. One task per branch from latest `main`; never push to `main`.
2. Run `pnpm check:ci`, review the diff, commit, push the task branch.
3. Open a PR to `main` using the template (Before/Now, verification, known limitations).
4. Wait for **CI** and **CodeQL** ([`docs/CI.md`](./docs/CI.md)).
5. A maintainer merges. Agents never merge unless explicitly told to.

## Principles

1. Prefer thin, tested slices; simplify before adding complexity.
2. Evidence over speculation in detectors.
3. External skills and tools are untrusted until inspected.
4. Never invent repository URLs; mark unknowns `UNRESOLVED`.
5. Add or update Vitest coverage when changing detection, install, handoff or CLI behavior.

## Dogfooding: build Ezy with Ezy

Owner decision (Ez, 2026-12-11): work on this repository goes through Ezy's own flow, so every task is also a test of Ezy.

**Always on** (`.ezy/always-on.json`, set by Ez; decision H): `using-superpowers` (workflow owner), `karpathy-guidelines` (how to work: state assumptions, simplest code, surgical diff, verifiable goals) and `ponytail` (keep it small). They are pinned in `skills-lock.json`. Do not edit `.ezy/always-on.json` unless Ez asks.

**Per task:**

1. **Brief.** `ezy brief "<task>"`; the agent writes `.ezy/brief.json`. Every required requirement gets a `check`, usually `["pnpm", "check:ci"]` plus a focused test command.
2. **Ez approves on `main`.** Ez reviews the brief, runs `ezy approve brief`, and commits `.ezy/brief.json` and `.ezy/gates.json` to `main`. An approval counts only from the base branch (decision A3), and agents never push to `main`, so this step is always Ez's.
3. **Work.** Task branch from that `main`. `ezy next "<task>" --brief .ezy/brief.json --prompt-only`, then follow the prompt (the always-on skills are listed in it).
4. **Verify with the released CLI**, not the code being changed: `npx --yes -p make-it-ezy@latest ezy verify "<task>" --brief .ezy/brief.json --run`. It must say PASS before the PR. The judge is never the build under test.
5. **Receipt.** Count the session's tokens with `node benchmarks/pilot-2/tokens.mjs <session .jsonl>` and put the tokens and the verify decision in the PR body.
6. **Protect it.** After merge, Ez may `ezy approve test <path> --command "<cmd>"` for behavior that must not break again, and commit `.ezy/gates.json` to `main`.

These receipts are working notes, not Pilot 2 (which uses its own fixture app and protocol).

## Builder skills (development only)

Builder skills help develop Ezy; the product never requires them. Vendored payloads are **not** committed: [`skills-lock.json`](./skills-lock.json) pins each one (source, path, hash). Repo-owned skills live in [`skills/`](./skills/) (`ezy` is the shipped product adapter; `ci-before-push` and `builder-skill-router` are dev aids).

Payloads install once per machine into `~/.local/share/make-it-ezy-builder-skills/.agents/skills/` (override with `BUILDER_SKILLS_HOME`). Each clone only links to it: `.agents/skills/` holds symlinks to the global skills plus the repo-owned ones, and `.cursor/skills` and `.claude/skills` point at `.agents/skills` (all gitignored).

`pnpm skills:install` bootstraps the global home if needed, links this repo, then best-effort installs the `graphify` CLI (`uv tool`, `pipx` or `pip install graphifyy`, never `--break-system-packages`). The graphify step is non-fatal and not part of `check:ci`.

| Task | Command |
|---|---|
| Force-refresh the global store | `pnpm skills:global` |
| Link this repo only | `node scripts/link-builder-skills.mjs` |
| Ensure the `graphify` CLI only | `pnpm skills:graphify` |
| Drop local symlinks (keep global) | `pnpm skills:clean`, then `pnpm skills:install` |
| Add or upgrade a vendored skill | `npx skills add <owner/repo>`, then `pnpm skills:global` and `pnpm skills:install` |

The link and clean scripts only remove symlinks; a real folder at `.agents/skills`, `.claude/skills` or `.cursor/skills` is kept with a warning. `skills:global` compares the repo lock with the global lock, so lock changes trigger a reinstall. Never edit files in the global home or under `.agents/skills/` by hand.
