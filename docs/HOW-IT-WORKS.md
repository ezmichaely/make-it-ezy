# How Make It Ezy Works

**Current product behavior is owned by `docs/MVP-SPECIFICATION.md`. Phase order is owned by `docs/ROADMAP.md`.**

## One sentence

**Ezy decides what capabilities/workflow a coding outcome needs; the host agent performs the work.**

## Current flow

```text
1. User describes an outcome.
2. Optional: host agent creates .ezy/brief.json with ezy brief.
3. Ezy analyzes the project and derives requirements.
4. Ezy discovers local and remote candidates.
5. Ezy selects a minimum useful set.
6. For supported coding briefs, Ezy may route to the first contractor workflow.
7. Ezy prints a structured handoff/workflow.
8. User approves any installation.
9. Host agent reads/runs selected skills and performs the work.
10. Phase 9 (current) focuses on outcome verification. `ezy verify` provides a bounded local outcome-evidence slice using `evaluateOutcome`, but it is not a full autonomous verifier; host verification remains required.
```

## Division of responsibility

| Responsibility | Ezy | Host agent |
|---|---:|---:|
| Understand outcome | ✓ | ✓ |
| Project inspection | ✓ | ✓ |
| Candidate discovery | ✓ | ✓ |
| Candidate selection | ✓ | — |
| Contractor/workflow routing | ✓ | follows it |
| External skill installation approval | gates | approves/initiates |
| Skill execution | — | ✓ |
| Coding/research | — | ✓ |
| Capability manifest / provisioning plan | R20c+d (approved slice): local manifest + policy-gated provisioning plan only; no auto-exec | ✓ via `ezy capability plan` (plan only) |
| Final outcome verification | Phase 9 current; `ezy verify` bounded local evidence slice using `evaluateOutcome`; not autonomous/full lifecycle | ✓ host still verifies today; `ezy verify` can record evidence |

Ezy is a decision/routing layer. It does not execute external skill instructions.

## What is shipped

- `brief`
- project-aware `plan`
- `next` (`--prompt-only` for compact agent output)
- `ezy update`
- `ezy version` / `ezy --v`
- `ezy verify`, `ezy verify export`, `ezy compare`
- `ezy capability plan` (plan-only)
- `doctor`, `analyze`
- `search`
- `inspect`
- `recommend`
- gated `install`
- Project Brain (`.ezy/brain.json`)
- first-slice broker workflow / contractor routing

## Lifecycle contracts

`packages/core/src/lifecycle.ts` contains exported contracts for intent intake, skill evaluation, composition, outcome evaluation, evidence aggregation, and improvement proposals.

These contracts are **not the current CLI pipeline**.

Current planning remains:

`analyze → requirements → search → select → plan → handoff`

Do not describe lifecycle contracts as a shipped autonomous lifecycle.

## Trust boundary

Treat external skills, skill metadata, briefs, repository content, and generated research as untrusted input.

- Discovery is not endorsement.
- Recommendation is not installation.
- Installation is not execution.
- Popularity is not safety.
- A lifecycle type is not proof that behavior is implemented.

## Broker workflow

The first broker slice can recommend a built-in contractor (Superpowers for supported coding brief types, deep-research for research tasks) and print ordered workflow stages.

This does **not** mean:

- Superpowers is mandatory;
- Ezy executes Superpowers;
- Ezy has a complete generalized contractor catalog;
- broader GitHub discovery is complete.

## Agent navigation

For repository work, start at [`../AGENTS.md`](../AGENTS.md), then [`AGENT-WORKFLOW.md`](./AGENT-WORKFLOW.md).