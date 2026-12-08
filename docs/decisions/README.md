# Decisions

Durable product and architecture decisions. Not brainstorms, audits, research, plans or transcripts. Precedence is defined only in [`AGENTS.md`](../../AGENTS.md) §2.

| File | Covers | Status |
|---|---|---|
| [`DECISION-CAPABILITY-SYSTEM.md`](./DECISION-CAPABILITY-SYSTEM.md) | Skill sources, catalog V1, trust and provenance, manifest and provisioning, security-reviewer installs | Accepted; parts shipped (see file) |
| [`DECISION-VERIFY-AND-BRIEF.md`](./DECISION-VERIFY-AND-BRIEF.md) | Requirement evidence, retry metadata, clarification and build profile, Git as shared memory | Accepted; `--clarify` not shipped |
| [`DECISION-PLATFORM-AND-RELEASE.md`](./DECISION-PLATFORM-AND-RELEASE.md) | Agent bootstrap adapters, Windows, single-package distribution | Accepted, shipped |
| [`DECISION-ORCHESTRATOR.md`](./DECISION-ORCHESTRATOR.md) | Capability routing design, improvement proposals | Design accepted; minimal slice is approved next work |
| [`DECISION-PRODUCT-MODEL.md`](./DECISION-PRODUCT-MODEL.md) | Product model after #158: broker/master-builder roles, who owns each stage, the brain, skill value filter, catching missed needs, verify → self-enhancement loop | **Proposal, not accepted** |

## Writing a decision

Add to the matching file when the topic fits; create a new file only for a new area. State the decision, context, options, choice, trade-offs, consequences, non-goals, and date/status. Keep it short; mark each part's status honestly (shipped, approved, design only). Superseded text is deleted and listed in [`docs/archive/README.md`](../archive/README.md).
