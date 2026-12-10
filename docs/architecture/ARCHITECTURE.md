# Architecture: how Make It Ezy works

**Phase and status:** [`docs/ROADMAP.md`](../ROADMAP.md). **Shipped CLI behavior:** [`docs/MVP-SPECIFICATION.md`](../MVP-SPECIFICATION.md). **Security:** [`SECURITY-MODEL.md`](./SECURITY-MODEL.md). **Agent rules:** [`AGENTS.md`](../../AGENTS.md).

## One sentence

**Ezy decides what capabilities and workflow a coding outcome needs; the host agent does the work.**

## Flow

```text
1. User describes an outcome.
2. Optional: the host agent researches and writes .ezy/brief.json (ezy brief prints the schema).
3. Ezy analyzes the project and derives requirements.
4. Ezy discovers local, curated and remote candidates.
5. Ezy selects a minimum useful set (and may route to a contractor workflow).
6. If the brief has blocking open questions, Ezy prints "Clarify first" and stops; otherwise it prints a strict handoff: TASK, SETTLED, DONE WHEN, DO NOT CHANGE, SKILLS, WORKFLOW (input, output, gate per stage), CONTEXT, RULES, FINISH.
7. The user approves any installation (ezy install, gated).
8. The host agent reads the selected skills and does the work.
9. ezy verify --run runs the done-when checks and the approved gates (read from the base branch) and records PASS | FAIL | UNCERTAIN. Opt-in hooks run it when the agent stops or pushes.
```

Planner path: `analyze → requirements → search → select → plan → handoff`.

## Division of responsibility

| Responsibility | Ezy | Host agent |
|---|---:|---:|
| Understand outcome, inspect project | ✓ | ✓ |
| Candidate discovery and selection | ✓ | — |
| Contractor/workflow routing | ✓ | follows it |
| External skill installation | gates and previews | approves |
| Skill execution, coding, research | — | ✓ |
| Capability manifest / provisioning plan | plan only (`ezy capability plan`); never executes | acts on it |
| Outcome verification | runs done-when checks and approved gates with `--run` (`ezy verify`); opt-in hooks | still verifies |
| Approved work (golden gates) | records with `ezy approve`; reads from the base branch only | must not change them |

Ezy never executes external skill instructions. `ezy verify` runs the project's own test/build scripts only with `--run` (or an interactive yes), never repairs anything, and does not replace host verification.

## Runtime layout

```text
apps/cli  (ezy command, argument parsing, output)
   ↓
packages/core  (bundled into the CLI package)
   ├─ detection / project root
   ├─ requirements and brief validation
   ├─ discovery: local .agents/skills, curated catalog/, GitHub, skills.sh (optional)
   ├─ selection and contractor routing
   ├─ planning, handoff, workflow stages
   ├─ install (gated, pinned installer, env allowlist)
   ├─ inspect, capability catalog/policy/provision (plan only)
   ├─ Project Brain (.ezy/brain.json)
   └─ verify (evaluateOutcome)
skills/ezy   end-user host-agent adapter
catalog/     curated local skill pool + capabilities.v1.json (bundled with the package)
```

`packages/core/src/lifecycle.ts` holds boundary contracts for intent intake, skill evaluation, composition, outcome evaluation, evidence aggregation and improvement proposals. Only `evaluateOutcome` is used, by `ezy verify`; the other five are test-only and **do not control** the CLI pipeline. Wiring any of them in needs an accepted decision first.

## Discovery sources

```text
SKILL.md (Agent Skills format)
        ↓
source-agnostic model (SkillHit)
        ↓
local .agents/skills · curated catalog/ · GitHub (direct SKILL.md, token-gated code search) · skills.sh (optional)
        ↓
ranking / selection
```

- Local and curated discovery are first-class and offline; `--local-only` uses only them.
- skills.sh is optional (missing credentials map to `authentication_required`); GitHub direct discovery works without credentials for public repos.
- Remote failures are non-fatal; `ezy doctor` shows source health. Remote results are cached for 7 days in `.ezy/search-cache.json`.

## Contractors and workflow

A contractor is an external workflow that owns a whole task. Built-ins: **Superpowers** (feature, bugfix, refactor, greenfield, ui-change) and **deep-research** (research tasks). Routing needs a brief task type and respects each contractor's trust tier. `ezy next` prints ordered stages: contractor → selected skills → custom uncovered steps. A contractor counts as available when it is installed whole in the project or its skills are provided by the host agent (declared in `EZY_HOST_SKILLS` or found in the global skill folders); see `docs/MVP-SPECIFICATION.md` (Broker workflow).

This does **not** mean Superpowers is mandatory, that Ezy executes it, or that the contractor catalog is complete.

## Selection paths

Each path below has one job. They differ on purpose; do not merge them (audited for #155, 2026-12-11).

| Path | Code | Decides | Used by |
|---|---|---|---|
| Shortlist | `recommend.ts` | Up to 3 strong matches for a free-text query, plus Optional and Not needed. A browse aid, not a plan. | `ezy recommend`, the `ezy install` picker |
| Minimum set | `select.ts` via `plan.ts` | The fewest skills that cover every required requirement, with why-selected, excluded and uncovered reasons. | `ezy plan`, `ezy next` (the handoff) |
| Contractor | `contractors.ts` | Which built-in workflow owns the task, by task type and trust. | `ezy plan`, `ezy next` |
| Provisioning | `capability-provision.ts` | What a manifest ref may do; trust and review come only from the bundled catalog. | `ezy capability plan` |

So the same query can show three skills in `ezy recommend` and one in `ezy plan`: the shortlist lists every strong match, the plan keeps only what a requirement needs. `selection-audit.test.ts` pins this. Only the minimum set reaches the agent.

## Capability model

Do not collapse everything into "agent".

| Concept | Meaning | Status |
|---|---|---|
| Capability | A task that must be done | Requirements from the brief, heuristic fallback otherwise |
| Skill | Reusable `SKILL.md` knowledge and scripts | Discovery + gated install |
| Tool | Software that acts (CLI, MCP) | Catalog metadata only |
| Workflow / contractor | Ordered process | Superpowers, deep-research (optional) |
| Runtime | Claude Code, Codex, Cursor, … | Adapter: `skills/ezy` |
| Model provider | Anthropic, OpenAI, Ollama, … | User-owned; never Ezy-mandated |

**Minimum useful composition:** choose the smallest set of skills, tools and workflow that can achieve the outcome, and explain inclusions and exclusions. Same-name skills from different sources collapse to one pick.

## Trust boundary

External skills, skill metadata, briefs, repository content and generated research are untrusted input. Discovery is not endorsement; recommendation is not installation; installation is not execution; popularity is not safety; a lifecycle type is not proof that behavior exists. Details: [`SECURITY-MODEL.md`](./SECURITY-MODEL.md).

## Principles

1. Ezy decides; the host agent executes.
2. External skills are untrusted until inspected and approved.
3. Local-first where the implementation guarantees it.
4. No runtime dependencies, hosted services, telemetry, or LLM calls without an explicit decision.
5. Contractors and providers stay replaceable integrations.
6. Research artifacts never become runtime dependencies.
7. Keep the core small; expand only for a real product requirement.

## Two layers

| Layer | Purpose |
|---|---|
| Build layer | Aids for building Ezy itself: builder skills, Graphify, Superpowers, Ponytail |
| Product layer | The end-user CLI and the `skills/ezy` adapter |

Build-layer tools are not product runtime dependencies. Long-term direction: [`VISION.md`](../../VISION.md).
