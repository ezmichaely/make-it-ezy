---
name: builder-skill-router
description: >
  Route Make It Ezy development work to the right builder skills. Use when
  building, fixing, reviewing, planning, or documenting changes in the
  make-it-ezy repo and you need to decide which builder/dev skills to apply
  (superpowers, ponytail, caveman, EGM-lite, ezy, ci-before-push, graphify,
  verification). Dev aid only — not a product runtime dependency.
---

# Builder Skill Router (Make It Ezy dev)

Use this skill to pick the **minimum useful builder skills** for work *inside the make-it-ezy repository*. This is a development aid, not Ezy product runtime behavior.

## Boundary

- **Product/runtime behavior** belongs in `packages/core`, `apps/cli`, `docs/*` authority files, and tests. Do not turn builder-skill routing into shipped Ezy behavior.
- **Builder skills** help you build Ezy; they do not change product intent, roadmap decisions, or AGENTS rules.
- If a builder skill conflicts with AGENTS/docs authority, follow AGENTS/docs authority.

## Start first

Before any repo work, follow `AGENTS.md` mandatory start sequence. Then use this router.

## Routing table

| If the task is... | Use | Why / notes |
|---|---|---|
| Any creative/build/change/planning work | `using-superpowers` (if available) | Skill-first discipline before implementation. |
| Bug, test failure, unexpected behavior | `systematic-debugging` | Reproduce/investigate before fixing. |
| New feature/behavior change | `brainstorming` (if design unclear) + `test-driven-development` | Clarify intent; tests before implementation where practical. |
| Smallest safe code change, avoid bloat | `ponytail` | YAGNI/smallest complete slice. |
| Repo/codebase understanding, cross-file search | `caveman-explore` or `graphify` (if installed/refreshed) | Use graphify for structural/cross-package questions; explore for read-only localization. |
| Token/output compression in responses/reviews | `caveman` / `caveman-review` | Only when requested/useful; keep technical facts. |
| High-overbuild feature work | `lean-build` / `egm-lite` if present | Keep scope tight and evidence-based. |
| Code review request | `requesting-code-review` or `caveman-review` / `ponytail-review` as appropriate | Pick one review style; don’t stack redundant reviewers. |
| Received review feedback | `receiving-code-review` | Verify before implementing. |
| Before claiming done/fixed/passing | `verification-before-completion` | Run real verification commands. |
| Before push/PR/update PR | `ci-before-push` | Run `pnpm check:ci`; do not push red. |
| Ezy product adapter behavior | `skills/ezy/SKILL.md` | Repo-owned product skill; user-facing behavior. |
| Git worktree isolation needed | `using-git-worktrees` | Only when isolation is actually needed. |
| Finishing branch/merge/PR decision | `finishing-a-development-branch` | Follow repo PR/push rules in AGENTS too. |

## Minimum set rule

Pick the **smallest set** that covers the task:
- Default coding slice: `using-superpowers` + task-specific skill + `verification-before-completion` + `ci-before-push` (before push).
- Docs-only slice: `using-superpowers` (if useful) + `verification-before-completion`/relevant checks + `ci-before-push` before push.
- Do not load/install unrelated builder skills “just in case”.

## Ezy-dev specific checks

- Read `docs/STATUS.md`, `docs/ROADMAP.md`, `docs/MVP-SPECIFICATION.md`, `docs/HOW-IT-WORKS.md` as required by AGENTS.
- Keep `Ezy decides. The host agent executes.` intact.
- One R#/task = one PR/branch as applicable; do not mix unrelated work.
- After repo changes: `pnpm workflow:complete --task "..."`, then `pnpm check:ci`, then push/create PR when task is complete.

## Output

When using this router, state briefly:
- Task type
- Selected builder skills (minimum set)
- Skipped skills and why
