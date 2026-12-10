<p align="center">
  <img src="make-it-ezy.png" width="280" alt="Make It Ezy">
</p>

<h1 align="center">Make It Ezy</h1>

<p align="center">
  <em>Tell Ezy what you want. It figures out what you need.</em><br>
  <sub>Starting with coding tasks in your repo.</sub>
</p>

<p align="center">
  <img src="https://img.shields.io/github/license/ezmichaely/make-it-ezy?style=flat-square&color=111111" alt="MIT license">
  <img src="https://img.shields.io/badge/status-phase%209%20current-111111?style=flat-square" alt="Phase 9 current">
  <img src="https://img.shields.io/badge/node-%3E%3D20-111111?style=flat-square" alt="Node 20+">
</p>

---

> **Tell Ezy what you want. It figures out what you need.**

Make It Ezy is a local-first capability and context decision layer for coding tasks. It understands the requested outcome and project, discovers candidate capabilities, selects a minimum useful set, and prepares a handoff for the host agent.

**Ezy decides. The host agent executes.**

Ezy is not itself a coding agent, a generic multi-agent runtime, or a skills marketplace.

## For AI agents working in this repository

**Start with [`AGENTS.md`](./AGENTS.md). Do not infer current work from this README.**

Required workflow:

`AGENTS.md` → `docs/ROADMAP.md` → current product docs → accepted decisions → implementation/tests.

## Current scope

**Today:** coding tasks in a repository, JS/TS first and Python next.

**Later:** other domains, one at a time.

## How it works

```text
User outcome
    ↓
Make It Ezy
    ├─ understand project
    ├─ sharpen the request; ask first when a decision is missing
    ├─ derive requirements and their done-when checks
    ├─ discover capabilities
    ├─ select a minimum useful set
    └─ prepare a strict handoff (skills, stages, do-not-change, rules)
              ↓
        Host agent
              ↓
          executes
              ↓
Make It Ezy verifies (ezy verify --run): done-when checks + approved gates
```

The host agent remains responsible for research, implementation, and execution. Ezy does not silently install or execute third-party skills.

Work you approve stays approved: `ezy approve` records golden gates in `.ezy/gates.json`, and `ezy verify --run` fails if a later change breaks one. Opt-in extras: `ezy hooks install` makes Claude Code and `git push` run the check automatically, and `ezy rules sync` writes the rules into `AGENTS.md` so subagents follow them too. Details: [`docs/MVP-SPECIFICATION.md`](./docs/MVP-SPECIFICATION.md).

## Quick start

Install once (Node.js 20 or later):

```bash
npm install --global make-it-ezy
ezy --help
```

Then, in your project:

```bash
ezy brief "add a login page"            # prints instructions; your agent researches and writes .ezy/brief.json
ezy approve brief                       # lock the brief you agree with
git add .ezy && git commit -m "approve brief"
                                        # approvals count only once committed: Ezy reads them from your base branch,
                                        # so an agent on a work branch cannot change them
ezy next "add a login page" --brief .ezy/brief.json --prompt-only
                                        # a strict prompt for your agent, or "Clarify first" if a decision is missing
# ...your agent does the work...
ezy verify "add a login page" --brief .ezy/brief.json --run
                                        # ends with: ezy verify: PASS / FAIL / UNCERTAIN, the reasons,
                                        # and the record path; checks are ones Ezy runs itself
ezy approve file <path>                 # or: ezy approve test <path> --command "<cmd>"
git add .ezy && git commit -m "approve"  # from now on, a change that breaks it makes verify FAIL
```

Optional: `ezy hooks install` (Claude Code and `git push` run `ezy verify` for you) and `ezy rules sync` (subagents get the same rules through `AGENTS.md`). Both ask first.

**Using it from your agent (`/ezy`):** run `ezy adapter install` in your project (it adds `.claude/skills/ezy/`; use `--target agents` for `.agents/skills/ezy/`). Then type `/ezy <what you want>` in your agent, and it runs the steps above.

**Skills for every task:** list them in `.ezy/always-on.json`, e.g. `{"version": 1, "skills": ["using-superpowers", "karpathy-guidelines", "ponytail"]}`. `ezy next` then includes them in every handoff.

Keep it current with `ezy update` (asks first; `--dry-run` to preview). `ezy version` prints the installed version. Every command and flag: [`docs/MVP-SPECIFICATION.md`](./docs/MVP-SPECIFICATION.md).

## Current status

Phase 9 (outcome verification) is current: 0.2.0 shipped golden gates, done-when checks, the strict handoff, hooks and rules sync. Next comes the curated skill kit, following [`VISION.md`](./VISION.md). Exact status and next work: [`docs/ROADMAP.md`](./docs/ROADMAP.md).

## Development

```bash
pnpm install
pnpm build
pnpm test
pnpm check:ci     # everything CI runs; must pass before a push
```

For builder-skill setup, read [`CONTRIBUTING.md`](./CONTRIBUTING.md#builder-skills-development-only).

For Ezy dogfooding:

```bash
pnpm ezy brief "<outcome>"
pnpm ezy plan "<outcome>" --local-only
pnpm ezy next "<outcome>" --local-only
```

## Documentation map

| Need | Read |
|---|---|
| Agent rules and workflow | [`AGENTS.md`](./AGENTS.md) |
| Current phase, state and next work | [`docs/ROADMAP.md`](./docs/ROADMAP.md) |
| Shipped CLI behavior | [`docs/MVP-SPECIFICATION.md`](./docs/MVP-SPECIFICATION.md) |
| How it works | [`docs/architecture/ARCHITECTURE.md`](./docs/architecture/ARCHITECTURE.md) |
| Security and trust | [`docs/architecture/SECURITY-MODEL.md`](./docs/architecture/SECURITY-MODEL.md) |
| Long-term direction | [`VISION.md`](./VISION.md) |
| Accepted decisions | [`docs/decisions/`](./docs/decisions/) |
| CI and releases | [`docs/CI.md`](./docs/CI.md) |
| Contributing and builder skills | [`CONTRIBUTING.md`](./CONTRIBUTING.md) |
| Removed docs and past audits (history, not work orders) | [`docs/archive/README.md`](./docs/archive/README.md) |

## License

MIT