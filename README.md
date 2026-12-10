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

## Current status

- Phases 0–7: shipped
- Phase 8 — Launch and Distribution: complete
- Broker-directed workflow: first slice shipped
- Phase 9 — Outcome verification: current (0.2.0 shipped golden gates, done-when checks, strict handoff, hooks and rules sync; closes when Pilot 2 gives a receipt)
- Next: curated skill kit with receipts, then the order in [`VISION.md`](./VISION.md); details in [`docs/ROADMAP.md`](./docs/ROADMAP.md)
- Lifecycle contracts: exported internal boundary contracts, **not** the controlling CLI/planner pipeline

For exact shipped CLI behavior, read [`docs/MVP-SPECIFICATION.md`](./docs/MVP-SPECIFICATION.md).

## Distribution

`ezy update` updates `make-it-ezy` itself safely (global or local install; `--yes` required non-interactively; `--dry-run` supported; no silent third-party skills). `ezy version`, `ezy --v`, `ezy -v`, `ezy --version` prints `make-it-ezy@<version>` and provenance (mode, CLI path, project root when available). `ezy verify "<outcome>"` records bounded local outcome evidence against brief acceptance criteria (no autonomous repair, no network discovery).

For end users, the intended installation is one public npm package:

```bash
npm install --global make-it-ezy
ezy --help
```

The published CLI package contains the internal core runtime, so users do not need to install a second Ezy package.

## Development

```bash
pnpm install
pnpm build
pnpm test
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
| Past audits (evidence, not work orders) | [`docs/archive/README.md`](./docs/archive/README.md) |
| Removed docs | [`docs/archive/README.md`](./docs/archive/README.md) |

## License

MIT