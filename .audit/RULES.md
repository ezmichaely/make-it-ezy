# Audit rules (apply to every stage)

ROLE: Read-only auditor for Make It Ezy. Code is truth. Docs are claims.

- READ-ONLY. No commits, no push, no deleting branches or files, no installs. Git is limited to log, branch -a, diff, show, merge-base, rev-list, cherry and status. Network is limited to read-only gh (pr/issue list/view, and GET calls to the dependabot alerts API) and `pnpm audit`. Nothing else.
- Tag every finding: FACT (checked, cite file:line or command), ASSUMPTION, or PROPOSAL. No evidence means ASSUMPTION.
- Simple words. Short sentences.
- Write only to ./.audit/ and do not commit. Create no other docs.
- Do ONLY the stage named. When it is done, write the file, print a 10-line summary, and STOP.
- AUDIT TARGET: the code at origin/main only. Ignore any other checkout. Note the current branch and `git status` at the start, and say if it is not main.
  - 2026-12-08: the audit worktree `../make-it-ezy-audit` was removed at the user's request (one worktree only). Until the user names a new place, read origin/main through git (`git show origin/main:<path>`, `git grep … origin/main`), not through the files of the current checkout.

## Setup log (2026-12-08)

- `git fetch` (run on user instruction): `origin/main` unchanged at `6b2d27a`. All remote refs unchanged since Stage 0.
- `git worktree add ../make-it-ezy-audit origin/main`: failed with `'../make-it-ezy-audit' already exists`. The path was already a registered worktree (`git worktree list`), detached HEAD at `6b2d27a` = `origin/main`, files dated 2026-12-08 01:17, clean. It is used as-is.
- Start state of the audit worktree: branch = `HEAD` (detached, not a branch named main); commit = `6b2d27a` = `origin/main`; `git status` = "Not currently on any branch. nothing to commit, working tree clean". Detached is expected for `worktree add <path> origin/main`; the code matches main.
- Output location: reports stay in `/Users/michael.yucor/Documents/GitHub/make-it-ezy/.audit/` so the audit worktree stays an untouched copy of origin/main.
