# Decision: Engineering orchestrator and improvement proposals

Covers capability routing (the "orchestrator", issue #93) and how evidence-driven improvements may be applied. Merged on 2026-12-08 from R15 and R11; originals are recoverable via [`docs/archive/README.md`](../archive/README.md).

| Part | Status |
|---|---|
| A. Orchestrator | Design accepted; a minimal slice is approved next work in [`ROADMAP.md`](../ROADMAP.md) (#93). Today only contractor routing (Superpowers, deep-research) ships. |
| B. Improvement proposals | Accepted default: no autonomous self-improvement; golden validation deferred |

## A. Orchestrator: a thin, deterministic router

Ezy classifies the task, selects the **minimum** set of capabilities, explains why, states the evidence it expects, and hands off. The host agent executes. It is not a multi-agent runtime, not a replacement for Superpowers, and never loads every skill by default.

Inputs: the normalized task (build profile when present), task type, repo context, risk signals, constraints, installed capabilities. Capabilities come from the catalog ([`DECISION-CAPABILITY-SYSTEM.md`](./DECISION-CAPABILITY-SYSTEM.md) B), which supersedes the registry sketch in the original R15 design.

```ts
type RoutingDecision = {
  selected: string[];                         // capability ids, minimum set
  skipped: { id: string; reason: string }[];
  requiredEvidence: string[];
  humanApprovalRequired: string[];
  rationale: string[];
};
```

Rules:

- **Minimum set.** Simple tasks get no review council or security specialist.
- **Risk-gated.** Auth, secrets, dependency or execution paths may add a read-only security review.
- **UI-gated.** UI review only when asked for or clearly needed.
- **Fresh-context review** only for major or risky changes, and only as a host-agent strategy, never Ezy-spawned agents.
- **One workflow owner.** Ezy routes *to* a contractor such as Superpowers, never through a duplicate of its workflow.
- **Trust first.** Stars are discovery signals; unknown sources are not routed (capability system C). External ecosystems (Superpowers, gstack, pr-agent and reviewdog patterns, SkillSpector) are references to inspect and pin, not to vendor.
- **Auditable.** Every decision says why each capability was selected or skipped; findings separate evidence gaps from defects.

Capability classes: implementation (may own a workflow), review, security (read-only by default; active testing needs explicit authorization), verification/evidence (`ezy verify`, bounded), specialist (selected by trigger), guardrail (simplicity and scope signals, not a runtime).

Acceptance for the slice: representative tasks route to the right minimum set; simple tasks skip review and security; security-sensitive tasks add read-only review; decisions are explainable; token, latency and quality overhead are benchmarked against the baseline ([`BENCHMARK-PILOT-PROTOCOL.md`](../runbooks/BENCHMARK-PILOT-PROTOCOL.md)).

Non-goals: no new runtime or multi-agent framework, no load-all, no automatic install or execution, no hosted registry, no lifecycle takeover of the CLI pipeline.

## B. Improvement proposals and golden validation

`packages/core/src/lifecycle.ts` exports `aggregateEvidence` and `proposeImprovement`. They draft proposals only; no command applies them.

- **No autonomous self-improvement.** Ezy never rewrites its own ranking, routing or verification from evidence.
- Any change derived from a proposal is reviewed by a human, tested and documented like any other change. The loop observe → aggregate → evaluate → propose → validate → approve → deploy is manual.
- **Golden validation is deferred.** If pursued, it must be small, versioned, reproducible and scoped to one decision (for example one ranking rule) with clear acceptance criteria, under its own approval.
- Non-goals: no auto-apply or auto-merge of proposals, no hosted telemetry or shared-learning service, no evaluation platform.
