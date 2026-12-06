# Decisions

This directory contains **accepted, durable product and architecture decisions**.

A decision is not a brainstorm, audit, research note, implementation plan, or conversation transcript.

## Decision format

A durable decision should state:

- decision;
- context/problem;
- options considered;
- chosen direction;
- trade-offs;
- consequences;
- explicit non-goals;
- date/status.

Keep it concise. Do not copy conversations here.

## Current decisions

| Decision | Status |
|---|---|
| `DECISION-SINGLE-PACKAGE-DISTRIBUTION.md` | Accepted; matches shipped distribution |
| `DECISION-AGENT-BOOTSTRAP.md` | Accepted; thin host adapters (Claude/Cursor/Codex/Qwen/OpenCode); no new master document |
| `DECISION-SHARED-MEMORY-3C.md` | Accepted direction; implementation details remain separate |
| `DECISION-WINDOWS-SUPPORT.md` | Accepted; focused Windows install-spawn CI verification added; full Windows support not claimed |
| `DECISION-OPTIONAL-SKILL-SOURCES.md` | Accepted; provider-agnostic, optional skill discovery (Issue #50) |
| `DECISION-VERIFY-REQUIREMENT-EVIDENCE.md` | Accepted (R6 approved; R7 minimal implementation) |
| `DECISION-IMPROVEMENT-PROPOSALS-GOLDEN-VALIDATION.md` | Proposed (R11); decision-gated, no autonomous self-improvement |
| `DECISION-PROMPT-MASTER-GRILL-ME.md` | Accepted for minimal implementation (R12, explicit user approval; R13 same PR by explicit exemption) |
| `DECISION-RESUME-RETRY-HANDLING.md` | Accepted for minimal implementation (R14; explicit approval, PR #116) |
| `DECISION-ENGINEERING-ORCHESTRATOR.md` | Proposed (R15 design; no implementation) |
| `DECISION-CAPABILITY-CATALOG-V1-SCHEMA.md` | Accepted for R17 implementation (R16 schema approved; R17 same PR #119 by explicit exemption) |
| `DECISION-CAPABILITY-TRUST-PROVENANCE.md` | Proposed (R18 design/policy; no enforcement code) |
| `DECISION-CAPABILITY-DISCOVERY-MANIFEST-PROVISIONING.md` | Proposed (R20 design-only; no implementation) |
| `DECISION-SECURITY-REVIEWER-INSTALL.md` | Proposed (R25 decision packet; no install; explicit human approval required) |
| Agent documentation/source-of-truth workflow | Accepted by repository operating policy in `AGENTS.md` + `docs/AGENT-WORKFLOW.md` |

## Precedence

The authoritative source-of-truth hierarchy is [`AGENTS.md`](../../AGENTS.md) §2. **This directory does not define a second ordering.**

Scoped notes:

- The hierarchy in `AGENTS.md` §2 is authoritative; this directory does not re-order it.
- Accepted decisions outrank `docs/ROADMAP.md`, `docs/MVP-SPECIFICATION.md`, architecture, implementation/tests, handoff, specs/plans, and evidence, but do not override explicit user instruction or `AGENTS.md`.
- Current phase: `docs/ROADMAP.md` is authoritative.
- Shipped behavior: `docs/MVP-SPECIFICATION.md`; current behavior is finally verified against implementation/tests.
- Agent workflow: `AGENTS.md` + `docs/AGENT-WORKFLOW.md` are authoritative.
- `docs/STATUS.md` = current state; `docs/PRODUCT-DIRECTION.md` = product direction; handoff = context, not current authority.
- Specs/plans and audits/research/history are lower precedence evidence, not work orders.
- When guidance conflicts, do not create a second competing source. Resolve the conflict in the existing authority.