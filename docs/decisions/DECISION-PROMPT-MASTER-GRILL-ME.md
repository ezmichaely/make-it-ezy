# Decision: Prompt Master + Grill Me clarification flow (R12)

**Date:** 2026-12-03  
**Status:** Accepted for minimal implementation (R12; explicit user approval to implement in PR #115; R13 included in same PR by explicit user exemption)

## Decision

Adopt a compact **Prompt Master + Grill Me** intake/clarification layer before capability resolution for tasks where missing product/build decisions would materially change the outcome. Produce an implementation-independent **Build/Product Profile** that downstream planning can consume. Do not implement code in R12.

## Context / problem

Issue #88: Ezy can currently plan from a brief or heuristic requirements, but it does not have a clear, bounded clarification flow for underspecified product/build requests (e.g., "Build me a website"). Blind defaults risk wrong architecture, wrong contractor/capability selection, and unnecessary churn. Clarification must stay compact and respect existing project constraints.

## Chosen direction

### 1. Prompt Master (intent structuring)

- Normalize the user's request into actionable intent.
- Preserve known decisions and existing project context.
- Do not ask the user to repeat information already available.

### 2. Grill Me (targeted clarification gate)

- Ask only when missing information would materially change product, architecture, capability selection, execution plan, or acceptance criteria.
- Prefer a small number of high-value questions; never a mandatory questionnaire.
- Allow explicit delegation: user may say "You choose" / "Ezy decides" for a decision.
- Distinguish **user-specified**, **detected**, **inferred**, **delegated**, and **unresolved** decisions.

### 3. Existing project awareness

- Inspect repository/project context before asking technical questions.
- Treat existing architecture as a constraint unless the task is explicitly a migration/change.

### 4. Build/Product Profile (implementation-independent)

Minimal fields (proposed, R12 design; refine in implementation):

```ts
type DecisionState = "specified" | "detected" | "inferred" | "delegated" | "unresolved";

type BuildProductProfile = {
  intent: string;
  projectMode: "greenfield" | "existing" | "unknown";
  decisions: Array<{
    id: string;            // e.g. framework, runtime, deployment, database
    value: string | null;
    state: DecisionState;
    rationale?: string;
    alternatives?: string[];
  }>;
  assumptions: string[];
  openQuestions: Array<{ id: string; question: string; blocking: boolean }>;
};
```

The profile is consumed by capability discovery/resolution; it does not execute anything.

### 5. Delegation and auditability

- Delegated decisions must record rationale and alternatives considered.
- No silent architecture choice just because a contractor/skill is available.

## Trade-offs

- More upfront structure for ambiguous requests; risk of extra turns. Mitigated by "high-value only" and delegation.
- Profile schema can grow; keep minimal and extensible.
- Detection/inference can be wrong; must be visible as inferred/detected, not hidden as fact.

## Consequences

- Future implementation (post-R12 approval) should add a compact clarification step before plan/next capability resolution when needed.
- #87 capability discovery should consume the profile rather than guessing architecture.
- #74 context/handoff optimization must keep clarification token-efficient.
- #79 multi-contractor routing receives resolved constraints.

## Explicit non-goals

- No giant conversational requirements-management system.
- No mandatory questionnaire for every task.
- No hardcoded exhaustive framework list; keep extensible.
- No automatic framework migration.
- No code implementation in R12.
- No autonomous architecture decisions without recording state/rationale.

## Verification plan (future implementation, not R12)

- At least one greenfield and one existing-repo scenario covered by tests.
- Delegated decision recorded with rationale.
- Existing detected stack not re-questioned unnecessarily.
- Clarification remains compact (bounded question count / token budget).

## Approval gate

**Product decision required before implementation.** This ADR is design/proposal only. No code in R12.
