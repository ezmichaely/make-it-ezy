# Decision: Product model (broker, brain, self-enhancement)

**Status: PROPOSAL, not accepted.** It records the owner's product vision as discussed in #158 and after it (2026-12-08), so later agents do not have to guess it from the code. Nothing here is approved work and nothing here overrides `AGENTS.md`, the accepted decisions or `ROADMAP.md`. Section F lists exactly what would change if it were accepted.

| Part | Status |
|---|---|
| A. Product model | Proposal |
| B. Who does what | Proposal |
| C. The brain | Proposal: option 1 now, with a seam for options 2 and 3 |
| D. Skill scouting and value filter | Proposal; its value is tested by Pilot 2 |
| E. Verify → self-enhancement loop | Proposal; data-only, human-approved, built last |

## Context

#158 asked what Ezy is for. Four model reviews agreed that today's pre-agent pipeline makes decisions with a keyword matcher that understands tasks worse than the host agent does, and that `ezy verify` can return PASS from agent-written evidence. The owner's intended product is broader than today's code. This file states that intent and the constraints the discussion found.

## A. Product model

The owner's analogy is a broker who builds a house for a client:

- **User = client.** Asks for a job ("build me a house").
- **Host agent = master builder.** One very capable worker who can do every trade (Claude Code, Codex, Gemini CLI, …).
- **Skills = manuals and special equipment**, not extra workers. They supply local knowledge, newer knowledge, tools and standards the master builder lacks.
- **Ezy = broker, contractor's office and building inspector.** It clarifies the job, writes the contract (spec), finds and vets the right manuals and equipment, hands the job over cleanly, and inspects the result.

Ezy's claimed value is **less wrong work and less rework, with proven results**. It does not claim to use fewer tokens: the handoff is about 560–700 tokens (#130), and almost all of a task's tokens are spent by the host reading and changing code.

## B. Who does what

| Stage | Owner | How |
|---|---|---|
| 1. Intake and grill | Host model, following an Ezy procedure | If the request is vague, the host asks the user until the outcome and acceptance criteria are clear. Ezy stores a structured spec: goal, constraints, criteria, and a check command for each criterion. (#88; `DECISION-VERIFY-AND-BRIEF.md` clarification.) |
| 2. Understand the code | Ezy, deterministic | A code map such as Graphify (0 tokens, mostly extracted, not inferred). Ezy checks it is fresh before using it; it is optional and skipped for small changes. |
| 3. Split the work (A, B, C) | Host model | Semantic decomposition needs a model; Ezy records the result. |
| 4. Find capabilities | Ezy finds and vets; the host chooses | Ezy searches installed skills, the curated catalog and the market, filters them by value (section D) and admissibility (trust, hash, compatibility), and gives the host a compact index. The host picks by meaning. |
| 5. Workflow for related parts | Host model, from Ezy's vetted options | A contractor workflow only when the parts depend on each other and the measured benefit justifies its extra tokens. |
| 6. Handoff | Ezy | Short and plain: spec, chosen skills, constraints, checks. Injected through host hooks or MCP where the host allows it, so it is enforced rather than advisory. |
| 7. Execute | Host | Unchanged. |
| 8. Verify | Ezy, deterministic | Ezy runs the spec's checks itself and records their provenance. Agent-written evidence is a claim and never gives PASS on its own. |
| 9. Learn | Ezy proposes, a person approves | Section E. |

Rule of thumb: **understanding needs a model; Ezy supplies process, memory, vetting and proof.** Ezy never claims to understand a task better than the host.

## C. The brain

Every "understand" step needs an LLM. Options:

1. **Borrow the host's model.** Ezy provides procedures and tools (CLI, MCP); the host's model reasons. Free, strong, no API keys. Behaviour varies by host. MCP "sampling" (the server asking the client's model) would fit this, but host support is unverified.
2. **Own cloud model.** A cheaper model plans, the host's model executes. Could save money, not tokens. Needs keys and billing, sends user code and prompts to another provider (against local-first), and has a weaker model directing a stronger one.
3. **Local model** (for example through Ollama). Private, free and local-first; matches the Home Ezy Node direction in `FUTURE-ECOSYSTEM.md`. Small models understand tasks less well and need suitable hardware.

**Proposed:** option 1 now, behind one small "brain" seam so options 2 or 3 can be added later. Options 2 and 3 need their own decision, because `AGENTS.md` forbids LLM calls without one.

## D. Skill scouting and value filter

Hosts select among **installed** skills; they do not search the market, vet or install. That gap is Ezy's. Searching alone is not enough. Most market skills restate what the model already knows (today's curated `testing-with-vitest` is one sentence: "Use vitest for fast unit and integration tests"). Ezy should prefer skills that add something:

- scripts or tools;
- knowledge newer than the model or specific to a version;
- domain or house standards;
- project conventions.

It should rank down generic advice. Whether Ezy-chosen skills improve outcomes is Pilot 2's question (`docs/runbooks/BENCHMARK-PILOT-PROTOCOL.md`). Pilot 2 should add one arm for this proposal: host + grill + Ezy-chosen value-add skills injected.

## E. Verify → self-enhancement loop

```text
verify (Ezy-run checks, honest provenance)
  → outcome log (local): spec, skills read, pass/fail, tokens, failure reasons
  → diagnose (brain): which stage failed — intake/spec, skill choice, host, or the check itself
  → propose: e.g. rank skill X down for task type Y; add this grill question; skill Z was never read
  → a person approves
  → apply to DATA (rankings, catalog notes, grill templates), never to code
```

Preconditions, in order:

1. Honest verify (the P0 provenance change). Learning from claimed evidence learns lies.
2. An outcome log with a skill trace (the Pilot 1 kit already traces skill reads).
3. A diagnosis step that can say which stage failed. Without it, the wrong thing gets "fixed".
4. Enough samples. One local user rarely reaches the 5-sample threshold of `proposeImprovement`; shared opt-in evidence would need its own telemetry decision.

Automatic application without a person stays out of scope. This keeps `DECISION-ORCHESTRATOR.md` B ("no autonomous self-improvement") intact.

## F. What acceptance would change

Conflicts are listed here rather than silently resolved:

- `AGENTS.md` §4 and `README.md`: "Ezy decides; the host agent executes" would become roughly "Ezy clarifies, vets, hands off and verifies; the host reasons and executes."
- `DECISION-ORCHESTRATOR.md` A: "a thin, deterministic router" would become a host-brained composition. Deterministic parts stay deterministic: vetting, provisioning and verification.
- `DECISION-CAPABILITY-SYSTEM.md`: add the value filter and market scouting to source and catalog rules.
- `DECISION-VERIFY-AND-BRIEF.md`: per-criterion check commands that Ezy runs, and evidence provenance.
- `ROADMAP.md`: no phase change until benchmark results exist.

## Build order (if accepted)

1. Honest verify (P0) and the grill (#88). Both are useful whatever the benchmarks show.
2. Pilot 1 results, then Pilot 2 with the arm from section D.
3. The brain seam and moving understanding to the host (only if Pilot 2 supports the pipeline).
4. Code map, market scouting and value filter.
5. Self-enhancement loop: proposals first, approval always.

## Non-goals

- Ezy is not a coding agent and not a multi-agent runtime.
- Skills are not modelled as separate workers; multi-model "crews" are model routing, which `ROADMAP.md` keeps out of current work.
- No autonomous self-modification. No hosted telemetry without a decision.
- No claim of token savings without measurement.

## Risks

- **Platform risk.** Hosts keep absorbing planning, clarification and skill loading. Ezy's defence is being host-agnostic and verifying independently.
- **Catalog quality.** Without good, value-adding skills, the scouting step finds nothing worth using.
- **Proof.** If Pilot 2 shows that Ezy-chosen skills do not improve outcomes, sections B4, B5 and D fall, and Ezy shrinks to intake, vetting and verify.
