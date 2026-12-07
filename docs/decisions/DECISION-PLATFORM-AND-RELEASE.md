# Decision: Platform, bootstrap and distribution

Covers agent bootstrap adapters, Windows support, and single-package distribution. Merged on 2026-12-08 from three earlier decisions; originals are recoverable via [`docs/archive/README.md`](../archive/README.md). Release mechanics live in [`docs/CI.md`](../CI.md).

| Part | Status |
|---|---|
| A. Agent bootstrap | Accepted, shipped |
| B. Windows | Accepted: focused CI verification; full Windows support not claimed |
| C. Single package | Accepted, shipped |

## A. Agent bootstrap

`AGENTS.md` is the one canonical operating guide. Hosts reach it through thin adapters; no adapter repeats its content.

| Host | Mechanism |
|---|---|
| Claude Code | `CLAUDE.md` imports `@AGENTS.md` |
| Cursor | `.cursor/rules/make-it-ezy.mdc` (`alwaysApply: true`) plus native `AGENTS.md` |
| Codex, Qwen Code, OpenCode | Native `AGENTS.md` discovery; no duplicate `QWEN.md` or adapter |

Ezy cannot force a host to load instructions, so automatic bootstrap is best-effort. Loading the rules is not proof of following them; `pnpm check:ci` and human review are the checks. (A machine-readable workflow-completion artifact existed until 2026-12-08 and was removed by owner decision.)

## B. Windows

- The skills installer spawns `npx`, a `.cmd` shim on Windows, so `runSpawn` sets `shell: true` only when `process.platform === "win32"`. The command is fixed and the skill name/source are validated first.
- CI job `windows-install-spawn` (`windows-latest`) checks the `npx` spawn, then runs the built CLI: `--help`, `doctor --skip-remote`, `plan "…" --local-only`. `doctor` and the curated-skill loader use Windows-safe spawning and paths.
- Linux CI stays the primary gate. Claims of Windows support stay limited to these verified paths; broader claims need broader evidence. Making the Windows job a required check is planned (owner decision, STAY-FIXED step).

## C. Single public package

- One public npm package, `make-it-ezy` (`apps/cli`), installing the `ezy` executable: `npm install --global make-it-ezy`.
- `@make-it-ezy/core` (`packages/core`) is `private: true`. The CLI build (`apps/cli/scripts/prepare-package.mjs`) copies compiled core into `dist/core/` and rewrites imports to it.
- Chosen over publishing two packages (version coordination in dependency order) and over clone-only distribution (no global install).
- Trade-offs: a larger package; core cannot be consumed alone from npm; the build owns a bundling step.
- Publishing core separately would be a new decision, not an implementation detail.
