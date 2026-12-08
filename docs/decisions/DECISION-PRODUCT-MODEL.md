# Decision: Product model (broker, brain, self-enhancement)

**Status: PROPOSAL, not accepted.** It records the owner's product vision as discussed in #158 and after it (2026-12-08), so later agents do not have to guess it from the code. Nothing here is approved work and nothing here overrides `AGENTS.md`, the accepted decisions or `ROADMAP.md`. Section G lists exactly what would change if it were accepted.

| Part | Status |
|---|---|
| A. Product model | Proposal |
| B. Who does what | Proposal |
| C. The brain | Proposal: option 1 now, with a seam for options 2 and 3 |
| D. Skill scouting and value filter | Proposal, on probation until Pilot 2 shows it helps |
| E. Verify → self-enhancement loop | Proposal; data-only, human-approved, built last |
| F. Catching missed needs | Open hypothesis from #158; tested in Pilot 2 |

## Context

#158 asked what Ezy is for. Four model reviews agreed that today's pre-agent pipeline makes decisions with a keyword matcher that understands tasks worse than the host agent does, and that `ezy verify` can return PASS from agent-written evidence. The owner's intended product is broader than today's code. This file states that intent and the constraints the discussion found.

The four reviewers' closing position ([#158 tally](https://github.com/ezmichaely/make-it-ezy/issues/158#issuecomment-7533920765)): the host understands the task and checks its own need list; Ezy governs and provisions; the host executes; Ezy verifies. That is a **leading hypothesis, not accepted product truth**: the accepted decisions still say Ezy selects, and nothing changes until benchmark results exist and the owner accepts a decision.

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
| 3. Split the work (A, B, C) and self-check | Host model | Semantic decomposition needs a model. The host writes structured needs, then checks them against the raw request, the repo and the skills already loaded, as an explicit checked list rather than "remember to check". Ezy records the result. Whether anything more is needed to catch missed needs is section F. |
| 4. Find capabilities | Ezy finds and vets; the host chooses | Ezy searches installed skills, the curated catalog and the market, filters them by value (section D, on probation) and admissibility (trust, hash, compatibility), and gives the host a compact index. The host picks by meaning. |
| 5. Workflow for related parts | Host model, from Ezy's vetted options | A contractor workflow only when the parts depend on each other and the measured benefit justifies its extra tokens. |
| 6. Handoff | Ezy | Short and plain: spec, chosen skills, constraints, checks. Delivered through host hooks or MCP only where a host supports that; elsewhere the handoff is advisory and Ezy says so. Today `ezy install` needs approval and the host loads the skill itself; Ezy does not inject into every host. |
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

It should rank down generic advice. The value filter is **on probation**: it is Ezy judging a skill's usefulness, which is semantic work, so it stays only if Pilot 2 shows it beats the host choosing from the unfiltered admissible list. Whether Ezy-chosen skills improve outcomes is Pilot 2's question (`docs/runbooks/BENCHMARK-PILOT-PROTOCOL.md`). Pilot 2 should add one arm for this proposal: host + grill + Ezy-chosen value-add skills injected.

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

## F. Catching missed needs

Section B trusts the host's need list, and that list can be incomplete. Example from #158: "Fix the race condition in our Stripe webhook processing" reaches Ezy as `payments + webhook` and loses concurrency and idempotency. Perfect vetting of an incomplete list still provisions the wrong things.

The question is not "should Ezy think?" but **what is the cheapest layer that reliably prevents missed needs?** Four layers, cheapest first:

| Layer | What it adds |
|---|---|
| B1 | Host need list only |
| B1-self | Host checks its own list against the request (stage 3) |
| B2-det | Ezy deterministic scan of the request; may only **add** needs, never drop, rename or re-plan |
| B2-llm | Ezy semantic gap check, same add-only rule; needs its own decision for privacy, cost and trust before any LLM call |

**Survival rule (pre-registered):** a layer stays only if, against the cheapest layer below it, it catches real missed needs on at least 2 tasks, causes no more false-positive installs than real catches, makes no task worse and improves at least one (or catches a safety need), and reports its token, time and maintenance cost. B2-llm must beat both B1-self and B2-det. Too few tasks means inconclusive, not failed. Missed needs are counted against a capability list per task, written before the runs by someone who is not one of the arms. Safety and productivity are scored separately.

If B1-self wins, Ezy does no reasoning about the task at all. This test belongs in Pilot 2.

## G. What acceptance would change

Conflicts are listed here rather than silently resolved:

- `AGENTS.md` §4 and `README.md`: "Ezy decides; the host agent executes" would become roughly "Ezy clarifies, vets, hands off and verifies; the host reasons and executes."
- `DECISION-ORCHESTRATOR.md` A: "a thin, deterministic router" would become a host-brained composition. Deterministic parts stay deterministic: vetting, provisioning and verification.
- `DECISION-CAPABILITY-SYSTEM.md`: add the value filter and market scouting to source and catalog rules.
- `DECISION-VERIFY-AND-BRIEF.md`: per-criterion check commands that Ezy runs, and evidence provenance.
- `ROADMAP.md`: no phase change until benchmark results exist.

## Build order (if accepted)

1. Honest verify (P0) and the grill (#88). Both are useful whatever the benchmarks show.
2. Pilot 1 results, then Pilot 2 with the arm from section D and the section F layers.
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
- **Proof.** If Pilot 2 shows that Ezy-chosen skills do not improve outcomes, sections B4, B5 and D fall, and Ezy shrinks to intake, vetting and verify. If B1-self matches the best section F layer, Ezy-side gap checks are deleted.
