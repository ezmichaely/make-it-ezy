# Decision: Engineering Orchestrator meta-skill / capability routing (R15)

**Date:** 2026-12-03  
**Status:** Proposed (R15 design; **no code implementation in R15**; implementation requires later explicit approval)

## Decision

Design an **Ezy Engineering Capability / Orchestrator** as a thin, deterministic routing layer that selects the *minimum required capabilities* for a task and hands off to the host agent. It is **not** a new multi-agent runtime, not a replacement for Superpowers, and not a bundle that loads all engineering skills by default.

## Context / problem

Issue #93 asks for an orchestrator/meta-skill that routes: `task → classify → select capabilities → execute → verify → evidence → evaluate`. Ezy already has partial building blocks, but they are fragmented and mostly coding-skill oriented. The risk is duplicating Superpowers/host-agent behavior, growing a giant always-on skill bundle, or treating GitHub stars as trust.

## Audit: current Ezy capability/skill discovery and routing (2026-12-03)

| Area | Current state | Gap relevant to R15 |
|---|---|---|
| Intent/requirements | `brief` (structured) or heuristic `extractRequirements` + `extractCapabilityMatches` lexicon in `packages/core/src/capabilities.ts` | Lexicon is small/coding-centric; no explicit engineering-capability taxonomy beyond labels/search terms. |
| Discovery/search | `searchSkills` over local/remote sources; `scan-skill`/source providers; `recommend`/`inspect`/`search` CLI | Discovery is skill-centric, not capability-registry-centric. No trust/provenance model beyond basic source handling. |
| Selection | `selectCapabilities` / scoring picks skills per requirement; `plan` produces decisions/recommended/optional/notNeeded | Selects skills, not engineering capability roles (review/security/specialist/verification). No cost/context budget. |
| Contractor routing | `contractors.ts` has `SUPERPOWERS_CONTRACTOR`; `plan.ts` routes supported coding `taskType`s to Superpowers as unit | Single contractor only; no general contractor/capability registry; routing rule is hardcoded taskType match. |
| Execution boundary | `HOW-IT-WORKS.md`, `AGENTS.md`: Ezy decides, host agent executes; no external skill execution by Ezy | Correct boundary; orchestrator must preserve it. |
| Verification/evidence | `ezy verify` bounded local slice; `lifecycle.ts` has `evaluateOutcome`/evidence contracts (not controlling CLI pipeline) | Lifecycle not wired as controlling pipeline; verify evidence exists but not a full orchestrator loop. |
| Builder skills | `skills/ezy` adapter, `skills/ci-before-push`; optional local `.agents/skills` builder aids | No engineering orchestrator meta-skill in repo; must not duplicate Superpowers. |

**Conclusion:** Ezy has discovery/selection/contractor-routing seeds. R15 should define a *minimal capability registry + deterministic router* that composes these seeds without replacing them.

## Chosen direction

### 1. Keep Ezy as router, host as executor

- Ezy classifies task, selects minimum capabilities, emits explainable routing decision and evidence expectations.
- Host agent executes tools/code/skills. Superpowers may remain a contractor for supported coding workflows; Ezy routes *to* it, not *through* a duplicate workflow.

### 2. Minimal capability registry (design target)

A compact local registry entry (future schema; R16+ refines):

```ts
type CapabilityKind = "implementation" | "review" | "security" | "verification" | "specialist" | "guardrail";

type CapabilityEntry = {
  id: string;                    // stable, e.g. impl.superpowers
  kind: CapabilityKind;
  purpose: string;
  triggers: string[];            // deterministic task signals
  taskTypes?: string[];
  cost: "low" | "medium" | "high";
  contextImpact: "low" | "medium" | "high";
  trust: "builtin" | "local" | "approved-external" | "unknown";
  source?: string;               // e.g. obra/superpowers
  ownsWorkflow: boolean;
  requiresHumanApprovalForInstall: boolean;
  expectedOutputs: string[];     // plan/review/evidence/etc.
};
```

Registry must be local/deterministic/readable. No marketplace DB, no hosted service.

### 3. Deterministic routing first

Routing inputs: normalized task (from R12 profile when present), task type, repo context, risk signals, constraints, existing installed capabilities.

Routing output (explainable):

```ts
type RoutingDecision = {
  selected: string[];            // capability ids, minimum set
  skipped: Array<{ id: string; reason: string }>;
  requiredEvidence: string[];
  humanApprovalRequired: string[];
  rationale: string[];
};
```

Rules:
- **Minimum set.** Simple tasks do not invoke review council/security specialists.
- **Risk-gated.** Security-sensitive/auth/secret/dependency-execution paths can trigger read-only security review capability.
- **UI-gated.** UI tasks can trigger UI/UX review capability only when requested or clearly needed.
- **Fresh-context review** only for major/risky changes, and only as host-agent review strategy, not Ezy-spawned uncontrolled agents.
- **No default load-all.** Capabilities are selected, not preloaded.

### 4. Capability classes

| Class | Role | Examples (reference only) | Boundary |
|---|---|---|---|
| Implementation | Produce/change code/docs | Superpowers | May own internal workflow; Ezy routes to unit |
| Review | Independent critique/evidence | PR review patterns | Fresh context where useful; evidence required |
| Security | Read-only risk review | SkillSpector patterns, security-reviewer decision | Read-only by default; active testing requires explicit authorization |
| Verification/evidence | Prove outcome | `ezy verify`, evaluateOutcome contracts | Bounded, local, no false confidence |
| Specialist | Domain-specific (UI, docs, data) | UI/UX reviewer patterns | Selected only by trigger |
| Guardrail | Simplicity/scope/safety | Ponytail/YAGNI signals | Cross-cutting constraint, not heavy runtime |

### 5. Trust and external ecosystems

- GitHub stars/adoption are **discovery signals only**, never trust or install approval.
- Established ecosystems (Superpowers, gstack, agent-skills, pr-agent/reviewdog patterns, SkillSpector) are **reference inputs**; do not blindly vendor, copy, or auto-install.
- Unknown/small repos: pattern mining only, no default dependency.
- External skill install/execution remains gated by existing Ezy security model and human approval.

### 6. Evidence and lifecycle compatibility

- High-confidence findings require evidence; distinguish evidence gaps from defects.
- Routing decisions must be auditable (why selected/skipped).
- Compatible with future `verify → evidence → evaluate` lifecycle, but R15 does not make lifecycle contracts the controlling CLI pipeline.

## Trade-offs

- Deterministic rules may miss nuanced cases; acceptable for V1, improve with measured evidence.
- A registry adds maintenance; keep minimal and local.
- Fresh-context review can improve quality but adds cost/latency; gate by task risk.
- External ecosystem references can drift; pin/inspect before adoption.

## Consequences

- R16 can define the minimal registry schema/ADR from this design.
- R17 can implement local deterministic loader/storage (no DB/service).
- R18 must define trust/provenance before external contractor expansion.
- R19 can add multi-contractor routing beyond Superpowers on stable contract.
- Any future meta-skill file should be a thin router/spec, not a copied bundle of third-party skill instructions.

## Explicit non-goals

- No code implementation in R15.
- No new multi-agent framework/runtime.
- No loading all skills/reviewers by default.
- No automatic install/execution of external skills.
- No autonomous self-improvement or self-modification.
- No hosted telemetry/marketplace DB.
- No duplication of Superpowers internal workflow or host-agent execution responsibilities.

## Verification plan (future implementation)

- Representative tasks route to correct minimum capabilities.
- Simple tasks avoid review council/security review.
- Security-sensitive tasks trigger read-only security review capability.
- UI tasks trigger UI/UX review only when appropriate.
- Major architecture changes can trigger fresh-context review.
- Routing decisions are explainable/auditable.
- Benchmark token/context overhead, latency, outcome quality, and verification quality against baseline.

## Approval gate

R15 is **design only**. No implementation, no new runtime behavior, no external skill installs. Later slices (R16+) require their own approval/gates per workpath.
