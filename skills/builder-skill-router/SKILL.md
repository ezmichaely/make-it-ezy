---
name: builder-skill-router
description: >
  Route Make It Ezy development work to the right builder skills, and pick
  review by risk. Use when building, fixing, reviewing, planning, or
  documenting changes in the make-it-ezy repo and you need to decide which
  builder/dev skills to apply (superpowers, ponytail, graphify, ezy,
  ci-before-push, verification, code review). Dev aid only — not a product
  runtime dependency.
---

# Builder Skill Router (Make It Ezy dev)

Use this skill to pick the **minimum useful builder skills**, and the **minimum review that still gives evidence**, for work *inside the make-it-ezy repository*. This is a development aid, not Ezy product runtime behavior.

Principle (from #93, applied to building Ezy only): choose the smallest skill set and the least review machinery that reach high-confidence evidence. Never load every skill or every reviewer "just in case".

## Boundary

- **Product/runtime behavior** belongs in `packages/core`, `apps/cli`, `docs/*` authority files, and tests. Do not turn builder-skill routing into shipped Ezy behavior. (The product does not get its own orchestrator: see `VISION.md` and closed #93.)
- **Builder skills** help you build Ezy; they do not change product intent, roadmap decisions, or AGENTS rules.
- If a builder skill conflicts with AGENTS/docs authority, follow AGENTS/docs authority.
- Use only skills that are actually linked in `.agents/skills/` (pinned in `skills-lock.json`, plus the repo-owned `ezy`, `ci-before-push` and this router). If a skill below is not linked, say so and continue without it; never invent or imitate a missing skill.

## Start first

Before any repo work, follow the `AGENTS.md` start sequence. Then use this router.

## 1. Workflow skills

Superpowers is the workflow owner. Follow its process; this table only adds what fits the task.

| If the task is... | Use | Why / notes |
|---|---|---|
| Any build/change/planning work | `using-superpowers` | Skill-first discipline before implementation. |
| Bug, test failure, unexpected behavior | `systematic-debugging` | Reproduce and investigate before fixing. |
| New feature or behavior change | `brainstorming` (only if the design is unclear) + `test-driven-development` | Clarify intent; failing test before code. |
| Multi-step change worth a written plan | `writing-plans`, then `executing-plans` | Skip for one-file fixes. |
| Keep the change small, avoid bloat | `ponytail` | YAGNI: is it needed, is it already in the codebase, what is the minimal version. |
| Cross-package "what calls X" questions | `graphify` (check freshness per `AGENTS.md` §8) | Evidence, not authority. |
| Isolation from other work | `using-git-worktrees` | Only when isolation is actually needed. |
| Independent parts that can run in parallel | `dispatching-parallel-agents` or `subagent-driven-development` | Only when the parts really do not touch the same files. |
| Writing or changing a skill | `writing-skills` | Including this router and `skills/ezy`. |
| Before claiming done/fixed/passing | `verification-before-completion` | Run the real commands; read their output. |
| Before push/PR/update PR | `ci-before-push` | `pnpm check:ci`; never push red. |
| Finishing a branch | `finishing-a-development-branch` | Follow the PR rules in `AGENTS.md` §6 too. |
| Received review feedback | `receiving-code-review` | Verify each point before changing code. |
| Ezy product adapter behavior | `skills/ezy/SKILL.md` | Repo-owned product skill; user-facing behavior. |

## 2. Review by risk

Pick the **one** row that matches the highest risk in the change. Do not stack reviewers.

| The change... | Review | Notes |
|---|---|---|
| Docs only, typo, test-only, or a one-file fix with a regression test | **None beyond verification** | `verification-before-completion` + `ci-before-push` is enough. |
| Changes CLI behavior or a public contract (`apps/cli`, `packages/core` exports, `.ezy/*.json` shapes) | `requesting-code-review` | Self-review against the diff, the decision text and the MVP spec. |
| Simplicity is the question (new abstraction, new file, new flag) | `ponytail-review` | Instead of, not in addition to, the row above when simplicity is the main risk. |
| Touches trust or safety: install, catalog review state, sanitizing untrusted text, gates, hooks, `rules sync`, anything that runs commands or writes outside `.ezy/` | **Security pass (read-only)** | Walk the change against `docs/architecture/SECURITY-MODEL.md`: what new input is trusted, what new command runs, what new file is written, can an agent or a cloned repo forge it. Read and reason only; run no attack, exploit or network test unless the owner says so in chat. |
| Architecture or boundary change (new module boundary, new command family, a decision in `docs/decisions/`), or more than ~400 changed lines of code | **Fresh-context review** | A subagent that has not seen the work reviews the diff with `requesting-code-review` and gets only: the task, the decision text, the diff. The author does not grade their own work. |
| UI (not in Ezy today) | `web-design-guidelines` | For the future Ezy UI only. |

**Evidence rule for every review:** a finding needs a file and line, a failing command, or a quoted spec line. Without one it is a question, not a defect. Say which. Fix real findings; answer the rest.

## Minimum set rule

- Default coding slice: `using-superpowers` + the task row(s) above + one review row + `verification-before-completion` + `ci-before-push`.
- Docs-only slice: `verification-before-completion` + `ci-before-push`. No review.
- Do not load or install unrelated builder skills "just in case". Token-saving styles (for example caveman, #199) are not pinned and are not part of this router until measured.

## Ezy-dev specific checks

- Read `docs/ROADMAP.md`, `docs/MVP-SPECIFICATION.md` and `docs/architecture/ARCHITECTURE.md` as required by `AGENTS.md`.
- Keep `Ezy decides. The host agent executes.` intact.
- One task = one branch and one PR; do not mix unrelated work.
- After repo changes: `pnpm check:ci`, then push and open the PR when the task is complete.

## Output

When using this router, state briefly (this is the `BUILDER SKILLS:` line in `AGENTS.md` §1):

- Task type
- Selected builder skills (minimum set) and the review row
- Skipped skills and why, including any skill that is not linked
