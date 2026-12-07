# Shared Evidence & Self-Improvement

## Purpose

Define how Make It Ezy can learn from real usage on a single device (Home Ezy Node) without mixing or exposing private project context across users.

This document extends the existing evidence-driven self-improvement direction. Local self-improvement is **approved for implementation** — opt-in, human-gated, local-only. It does **not** make user conversations, repositories, Project Brains, or private files part of a shared knowledge pool, and no data leaves the device.

## Implementation status

Privacy-safe lifecycle **contracts and local helpers** are implemented in:
- `packages/core/src/lifecycle-types.ts`
- `packages/core/src/lifecycle.ts`
- `packages/core/src/lifecycle.test.ts`

They provide exported contracts for structured outcome evidence, local aggregation (`aggregateEvidence`), and reversible improvement proposals (`proposeImprovement`). They are **boundary contracts, not a controlling CLI/planner pipeline**. `ezy verify` uses `evaluateOutcome` for a bounded outcome slice; no CLI command currently uses the full lifecycle as a controlling pipeline. R10 adds explicit boundary guard tests asserting planner modules do not call lifecycle outcome evaluation.

Local self-improvement is approved: improvement proposals and evidence aggregation run **locally only**, **opt-in**, **human-gated**, with **no network transfer** and **no hosted telemetry**. Changes require human review before applying.

A future shared-learning service remains out of scope until there is an explicit product decision and privacy/consent model.

## Core Principle

**Learn from local outcomes, not private user context.**

Each Ezy installation keeps its own private context:

- Project Brain
- files and repositories
- conversations
- preferences
- local agent configuration
- private execution details

Only privacy-safe, structured outcome signals may contribute to local improvement proposals. No data leaves the device. No hosted telemetry. No shared learning service.

## Learning Loop

```
Task
  ↓
Plan
  ↓
Capability / skill selection
  ↓
Execution
  ↓
Verification
  ↓
Outcome
  ↓
Structured evidence (local)
  ↓
Aggregate evidence (local)
  ↓
Evaluate
  ↓
Improvement proposal
  ↓
Controlled validation (human review)
  ↓
Approved improvement (local only)
```

Ezy must not treat a single successful or failed task as proof that a capability is better or worse.

## Evidence Events

A local evidence event should contain the minimum information needed to evaluate performance.

Example:

```json
{
  "taskClass": "typescript_refactor",
  "capabilities": ["code-analysis", "testing"],
  "skills": ["skill-x"],
  "agent": "claude-code",
  "outcome": "success",
  "verification": {
    "testsPassed": true,
    "buildPassed": true
  },
  "durationMs": 84200
}
```

The event should **not** contain source code, private conversation content, repository contents, credentials, Project Brain data, or other user-specific material. No data leaves the device.

## Two Different Registries

Security and performance are separate concerns.

### Local Skill Trust Registry

Answers:

> Is this exact skill artifact acceptable under the current security policy?

Identity should include the artifact/content hash, not only the skill name.

Example fields:

- skill identity
- source
- version/commit
- content hash
- SkillSpector version
- scan mode
- policy version
- risk/result
- trust status

A skill update creates a new artifact identity and requires re-evaluation.

### Local Skill Performance Registry

Answers:

> How well does this capability perform for a particular class of task?

Useful signals include:

- task class
- capability
- skill
- agent/model
- verified outcome
- failure rate
- success rate
- sample size
- confidence
- evaluation version

A skill can therefore be **safe but ineffective**, or **safe and high-performing**.

## Privacy Boundary

The architecture preserves a hard boundary:

```
User private context ─┐
   files, repos,     │
   conversations,    │
   preferences       │
                     │  X ──> no shared user context
User local evidence ─┘

Local improvement proposals stay on-device. No shared learning service.
```

Local improvement should be derived from structured evidence rather than copying private context into a global Project Brain.

## Self-Improvement Policy

Ezy uses local self-improvement:

**Observe → Aggregate → Evaluate → Propose → Validate → Approve → Deploy**

not:

**Observe → Automatically rewrite Ezy**

Improvement proposals may change:

- skill ranking
- capability routing
- planning heuristics
- verification strategies
- model selection
- workflow recommendations

Changes should be evidence-backed, reversible, opt-in, human-gated, and local-only. No hosted telemetry. No network transfer. No autonomous self-modification without human review.

## Dogfooding (single device)

With local self-improvement, one Ezy installation can accumulate evidence about its own capability performance.

For example:

```
User → Skill X → verified success
User → Skill X → verified success
User → Skill X → failure
User → Skill X → verified success
```

This becomes a local aggregate signal, not access to any other user's private work.

A larger sample can increase confidence, but sample size alone does not prove causality. Task class, agent/model, environment, and verification method must be considered when comparing outcomes.

## Local vs Shared Ezy

### Local Ezy

Contains private:

- Project Brain
- local skill cache
- local trust registry
- local execution history
- local preferences
- local improvement proposals

### Shared Ezy Learning

**Not implemented.** Cross-device shared learning remains out of scope. No hosted telemetry. No shared learning service. No data leaves the device.

A user's Home AI remains private. Shared learning must never become an implicit gateway into another user's Home AI, files, models, or Project Brain.

## Security and Trust

Skill security should remain independent from performance learning.

Recommended flow:

```
Find candidate
  ↓
Check local trust record
  ↓
Content hash unchanged?
  ├─ Yes → reuse valid result
  └─ No  → scan again
  ↓
SkillSpector static scan
  ↓
Optional deeper semantic analysis
  ↓
Trust decision
  ↓
Install / reject / review (human approval required)
```

A scanner update should not automatically trigger an expensive LLM rescan of every registered skill. Existing results can become stale and be revalidated lazily or by priority. Static checks should remain the cheap baseline.

## Important Non-Goals

This design does **not** require:

- sharing user conversations
- sharing private repositories
- sharing Project Brain contents
- training a global model directly on private user data
- rescanning every skill with an LLM whenever SkillSpector changes
- making the user's Home AI publicly accessible
- automatically modifying Ezy's own code from raw user activity
- cross-device shared learning or hosted telemetry

## Future Direction

Local self-improvement is approved for the Home Ezy Node: opt-in, human-gated, local-only.

Cross-device shared learning remains out of scope until there is an explicit product decision and privacy/consent model.

```
Local improvement loop:

Many local runs on one device
        ↓
verified task outcomes (local)
        ↓
privacy-safe evidence (local)
        ↓
aggregate evaluation (local)
        ↓
better routing / skills / workflows (local)
        ↓
better outcomes
        ↓
more evidence
```

The value comes from verified local experience, while each user's private context remains isolated.
