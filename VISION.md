# Make It Ezy — Vision

> **Tell Ezy what you want. It figures out what you need.**

**Owner-protected.** Agents may not remove, reword or reorder this file without Ez's explicit approval. CI fails any PR that changes it unless the PR carries the `owner-approved` label, which only the owner adds. This file replaces `docs/architecture/FUTURE-ECOSYSTEM.md` as the one owner of product direction.

## North star

**General by design, specific by launch.** Coding first; other domains one at a time.

Ezy gives every AI agent one shared brain (Ez's decisions, standards and approved outputs), loads the minimum set of skills each task needs from Ez's curated kit with no overlaps or conflicts, never lets an agent re-break what Ez already approved, and proves every skill and feature with receipts (tokens, cost, pass/fail).

**Goal:** great output at lower token cost, across all of Ez's projects.

**Ezy decides; the host agent executes.** Ezy is the control layer: what to load, who does the work, with which model, under what rules, and whether the result passed. The host agent (Claude Code, Codex, Cursor, OpenCode, local models) does the thinking and the work.

## Principles

1. **Prove one small thing before building the next.** No feature grows until the previous one has a receipt.
2. **Receipts over claims.** A feature or skill is "working" only when a with/without comparison on a real task shows a better result or a lower cost. "It runs" and "the output looks right" are not enough.
3. **Approved outputs become gates.** When Ez approves an output, it becomes a test that no agent may break again. Each mistake is paid for once.
4. **Agent-written evidence is a claim, not proof.** Only checks that Ezy runs itself, or that Ez confirms, can prove a result.
5. **Minimum skills per task.** Load only what the task needs; each skill has a clear job; never stack duplicates (two question-askers) or conflicts (compress-output with humanize-output).
6. **Compose before building.** Reuse a mature capability before rebuilding it: USE, ADAPT, WRAP, REPLACE, DEFER, and BUILD only when a real gap remains.
7. **Local-first and private.** Projects, brain, keys and history stay on Ez's machines. Each user brings their own API keys.
8. **External content is untrusted.** Skills, repositories, catalogs and research are data until inspected. Discovery is not trust, installation or execution.

## The vision, piece by piece

**Now** = shipped or being hardened. **Next** = approved to build, in order. **Later** = direction only; may not be built until the owner moves it to Next.

| Piece | Status |
|---|---|
| CLI: `brief` → `next` → `verify`, with gated installs and honest verification (check origins) | **Now** |
| Golden gates: `ezy approve` turns an approved test, file or brief into a gate; `ezy verify` runs every gate itself | **Now** (0.2.0) |
| Done-when checks: each brief requirement carries a command that `ezy verify` runs itself | **Now** (0.2.0) |
| Intake: Ezy sharpens the request (adapted Prompt Master) and, when the idea is loose, asks first (adapted Grill Me); the answers become settled decisions the orchestrator does not ask again | **Now** (0.2.0) |
| Strict handoff: task, settled answers, done-when, do-not-change, skills per stage, rules, finish with `ezy verify` | **Now** (0.2.0) |
| Automatic verify: opt-in hooks run `ezy verify` when the agent stops or pushes | **Now** (0.2.0) |
| Rules for subagents: Ezy writes its rules and gates into `AGENTS.md` so every agent and subagent sees them | **Now** (0.2.0) |
| Orchestrator as a black box: Ezy picks one workflow owner (Superpowers by default), gives it the rules, and checks the output; it does not run the steps inside | **Now** (0.2.0) |
| Curated skill kit with receipts: pinned skills, when each loads, conflict rules, a fence so only picked skills are visible, a with/without receipt per skill | **Next (1): receipt first.** Pilot 2 (#73) must show the 0.2.0 flow works; then the kit needs its own decision |
| Shared brain across agents: decisions, standards, approved outputs, task state, in plain repo files every agent reads | **Later** |
| Thin router: an OpenAI-compatible local endpoint that sends read-only and grunt work to a local model and anything that changes the repository to the primary model; deterministic rules | **Later** |
| Sub-agents in sub-sessions: use the orchestrator's own (Superpowers subagent-driven development, worktrees); Ezy only passes the rules and verifies | **Later** |
| Ezy UI: one app (Rust/Tauri, Windows `.exe` first, macOS `.dmg`), simple setup wizard (detect agents and models, paste a key, Test, pick Free / Balanced / Best) | **Later** |
| Home Ezy Node: the PC workstation runs agents and models persistently; the phone works as a remote control (start tasks, watch agents, approve steps) | **Later** |
| Other domains, one at a time (research, writing, design, maker/CAD and more). Each needs its own golden cases before it ships | **Later** |
| Shared learning across users: only privacy-safe outcome signals, never private context; needs its own decision and consent model | **Later** |

The flow Ezy owns:

```text
/ezy <outcome> → Ezy intake (asks only if the idea is loose) → skill search → strict handoff
→ orchestrator does the work (black box) → ezy verify (gates + done-when, run by Ezy) → PASS or FAIL
```

## Evolution order

Grow under real pressure, not a schedule:

```text
Useful coding workflow → golden gates + verify → strict handoff + hooks
→ curated kit with receipts → shared brain → thin router → Ezy UI → Home Ezy Node → more domains
```

The order is directional; the owner can change it.

## How a feature earns its place

1. State the problem in one sentence and how it will be measured.
2. Build the smallest slice.
3. Compare the same real task with and without it, judged by golden gates, not by a model grading itself.
4. Keep it if the receipt shows a better result or a lower cost. Otherwise remove it; git keeps history.

## Must not / must protect

**Must not:** add a feature without a receipt; build Later items early; make one host, agent or provider the permanent center; rebuild mature capabilities without reason; let audits, research or old plans silently become requirements; let a docs cleanup delete product direction.

**Must protect the ability to:** work with any host agent; route between cloud and local models; add domains; run self-hosted; keep everything private and local-first.

## Reference projects

Studied for ideas, not dependencies or clone targets. For each: what is already solved, what Ezy should reuse, and where Ezy must be better or deliberately different. Repositories and licenses checked on 2026-12-10.

- **T3 Code** ([pingdotgg/t3code](https://github.com/pingdotgg/t3code), MIT). Runs the coding agents already set up on your machine (Claude Code, Codex, OpenCode and others) behind one fast interface on desktop, web and phone. Uses your own subscriptions, switches models mid-thread, gives each thread its own worktree, and commits or opens a pull request with one button. **Reference for** the unified cockpit: multi-agent session control, task and workspace organization, agent state and results in one place, approving steps from the phone.
- **Paseo** ([getpaseo/paseo](https://github.com/getpaseo/paseo), Apache-2.0 apart from third-party parts). A self-hosted workspace for running many agents in parallel, each in its own worktree; agents can start and talk to other agents across providers. Diffs, pull requests and terminals in split panes, voice control, apps for iOS, Android, desktop, web and CLI, no telemetry. **Reference for** sub-agent handoff, parallel worktrees, and a UI that can be personalized.
- **OmniRoute** ([diegosouzapw/OmniRoute](https://github.com/diegosouzapw/OmniRoute), MIT). A gateway that puts many providers' free tiers, your own paid keys and custom OpenAI- or Anthropic-compatible endpoints behind one `/v1` API, choosing a route per request and falling back when one fails. **Reference for** the Ezy Router: provider abstraction, routing, fallback, cloud, local or hybrid, task fit and availability, provider details behind a replaceable boundary. Ezy's setup must be far simpler than its dashboard.
- **FreeLLMAPI** ([tashfeenahmed/freellmapi](https://github.com/tashfeenahmed/freellmapi), MIT). Collects the free tiers of dozens of providers behind one OpenAI-compatible `/v1` API, stores keys encrypted, and routes each request to an available model with fallback. **Reference for** the same routing and fallback idea in a smaller package. Free tiers carry privacy and terms-of-service risk for code that is not yours; Ezy keeps "each user brings their own keys" (principle 7).
- **Linger** ([simplexai-labs/linger](https://github.com/simplexai-labs/linger), a modified Apache license; read it before reusing anything). A local personal agent for everyday Macs and PCs: large models on modest GPUs through its PolyStrata engine, memory, proactive tasks, data kept on the device. **Reference for** the Home Ezy Node side: local inference, hardware-aware model selection, runtime adapters (Claude Code, Codex, Pi), persistent wiki/memory, computer and browser use, background jobs, agent teams, model scheduling, BYOK, self-hosted mode. Ezy stays a **composition/control layer first**, with explicit Domain / Capability / Skill / Agent / Runtime / Provider / Execution boundaries, evidence-backed evaluation, trust gates, and current-vs-historical state semantics. Open study items: architecture and runtime boundaries, PolyStrata, memory (Hindsight), computer use (Cua), scheduling, adapters, licensing/NOTICE obligations, and which parts are reusable.
- **ArtCraft** ([storytold/artcraft](https://github.com/storytold/artcraft), MIT or Apache-2.0). A desktop IDE for AI image and video creation, written in Rust, that installs as one app; its CI builds and code-signs the macOS release. **Reference for** packaging the Ezy UI: one installer, code signing, a first run that just works.
- **Ponytail** ([DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail), MIT). A coding skill that pushes the agent to the simplest solution (is it needed, is it already in the codebase or the standard library, what is the minimal version), with review, audit and debt commands, and a published benchmark of its own. **Reference for** skills that ship their own receipts; also a candidate for the curated kit.

## Long-term architecture

Moved word for word from `docs/architecture/FUTURE-ECOSYSTEM.md` (deleted in runbook step 1) so no direction is lost. Where this part and the sections above differ, the sections above are newer and win; nothing here is current work unless the table above says Now or Next.

### Destination

Ezy grows from today's coding-focused decision, context, capability-discovery and handoff tool into a **composable AI control and orchestration platform**, eventually running as a self-hosted **Home Ezy Node**. The timeline is open-ended.

The user describes an outcome in plain language. Ezy recovers context, identifies the domain and capabilities, discovers and evaluates reusable skills and tools, plans, routes work to suitable agents and models, verifies, and preserves project state for the next session.

```text
Outcome → context → intent + requirements → capability discovery → evaluation
→ composition → plan → agent / model / provider selection → execution
→ verification → project state update → next-session recovery
```

### Composition principle

**Do not rebuild a capability merely because Ezy needs to use it.** Ask first: *can Ezy safely and usefully compose this existing capability?*

For skills, context/ECC systems, RAG, MCP tools, evaluators, agent harnesses, providers and routers, prefer to discover → inspect (quality, interface, license, trust, compatibility, maintenance) → evaluate fit → integrate, wrap or reference → keep replaceable.

Classify every candidate:

| Verdict | Meaning |
|---|---|
| USE | Adopt as is; interface, license, trust and fit are good |
| ADAPT | Modify or wrap the concept for Ezy |
| WRAP | Keep the external implementation behind an Ezy boundary |
| REPLACE | Use another implementation |
| DEFER | Study now, integrate when execution needs it |
| BUILD | Only when a real gap remains after the above — never the default |

Integration candidates are not dependencies. A catalog entry is not a trusted runtime dependency.

### Conceptual layers

1. **Domains** — coding first, never coding-only: research, data, design, docs, finance, legal, property. A domain defines the work and its constraints, not which agent runs it. Expand only when the core can support it cleanly.
2. **Skills and capabilities** — Ezy's own, trusted external sources, project-local, organization, community. Discover, evaluate, version, select, compose.
3. **Context, evidence, retrieval** — Project Brain, repository evidence, documents, indexed knowledge, RAG, context engineering, session history. Replaceable integrations, not hard-coded assumptions. Project Brain separates current objective, phase, decisions, constraints, active and completed work, gaps, and history; it must never turn stale notes into current instructions.
4. **Agents** — execution workers: Claude Code, Codex, Cursor, OpenCode, Qwen Code, local agents. Ezy coordinates them without coupling to one host.
5. **Models and providers** — execution resources, not the product: cloud, local, self-hosted, fallback.
6. **Tools and MCP** — MCP servers, APIs, GitHub, filesystem, databases, browsers, home services. Tool needs become part of task composition.
7. **Orchestration** — goal → intent → context → capability selection → composition → plan → agent selection → provider routing → execution → verification → state update. Multiple agents, parallel work, reviewers, retries and fallback are future capabilities.

### Integrations

Rules for any integration:

1. The core decision layer stays host-agnostic.
2. Each integration has one defined responsibility and adapts to Ezy's contracts.
3. A future integration is not approved work until it is on the roadmap.
4. External skills and integrations are untrusted until evaluated ([SECURITY-MODEL](./docs/architecture/SECURITY-MODEL.md)).
5. Prefer a few integrations proven end-to-end over broad compatibility. Do not build adapters for every host at once: stabilize the core, prove one or two hosts, extract the adapter boundary, then add hosts on demand.
6. Claim compatibility only after testing against a real install.

| Area | Targets |
|---|---|
| Host agents | Codex, Claude Code (high); Cursor, OpenCode, Qwen Code (medium) |
| Project systems | Git and filesystem (current); GitHub (high); other Git hosts (later) |
| Capability sources | local skill dirs, GitHub-hosted skills, compatible registries, project-local |
| Verification | test runners, linters/typecheckers, builds, browser checks, CI status, host-agent summaries |

Maturity path: candidate → accepted target → contract defined → adapter implemented → verified → maintained. Nothing is "supported" because a design or adapter type exists.

Ezy sits **above** package managers: it decides what is needed; npm/pnpm, Git, MCP, runtime installers and OS tools install and run. Builder skills used to develop Ezy (Superpowers, Ponytail, Graphify) are never required by the product.

### Reference studies

Merged into **Reference projects** above (owner decision, 2026-12-10): each project now has its repository link, license, description and what Ezy takes from it. Nothing from this section was dropped.

### Unified UI and control plane

One Make It Ezy UI as the user's AI cockpit, instead of hand-stitching separate agent apps:

```text
Make It Ezy UI (agents · tasks · workspace · context · skills · results)
      ↓
Ezy Control Plane (capability / agent orchestration)
      ↓
Ezy Router
      ↓
Cloud / Local / Hybrid providers
      ↓
Execution + verification
```

Agent control and provider routing are one control-plane vision, not separate applications.

### Provider and model routing (FUTURE)

The Router picks a provider/model per task and applies explicit fallback when one is unavailable, unsuitable or exhausted, weighing task fit, quality, availability, cost and latency. Quotas, subscription limits and billing state are not always observable; routing must degrade safely when metadata is missing.

First local shape, kept from the earlier local-routing design:

- A **thin, client-agnostic local router** with an OpenAI-compatible endpoint (for example `127.0.0.1:11435/v1`) in front of Ollama (`127.0.0.1:11434/v1`). Any compatible client — Claude Code, Codex, Cursor, Qwen Code, OpenCode, Hermes, OpenClaw — points at it.
- It changes only the requested `model`; messages, system prompts, tools, tool calls, streaming, context and response shape pass through unchanged.
- Two configurable roles, never hard-coded: a **primary** model (currently `qwen3.8:27b`) for code generation, analysis, debugging, refactoring, review, architecture and tool use; a **small** model for read-only work (read, explain, summarize, search, simple facts).
- **Deterministic V1 policy:** clearly read-only → small; development or reasoning → primary; **anything that may change the repository → always primary**; ambiguous → primary. No classifier LLM in V1 (latency, resources, another failure point).
- Configuration by environment, for example `PRIMARY_MODEL`, `SMALL_MODEL`, `OLLAMA_BASE_URL`, `ROUTER_PORT`.
- It must stay a router, not another agent runtime.

### Shared evidence and self-improvement

Lifecycle contracts and local helpers exist in `packages/core/src/lifecycle*.ts` (`aggregateEvidence`, improvement proposals), but they are boundary contracts, not a CLI pipeline; only `evaluateOutcome` is used, by `ezy verify`. A shared-learning service needs an explicit product decision and a privacy and consent model first.

- **Share evidence about outcomes, never private context.** Project Brain, files, repositories, conversations, preferences and local agent config stay local. Only structured, privacy-safe outcome signals (task class, capability, agent/model, verification method, result) may be aggregated.
- **Policy:** observe → aggregate → evaluate → propose → validate → approve → deploy. Never observe → rewrite Ezy. Improvements (ranking, routing, heuristics, verification, model choice) are evidence-backed and reversible.
- Sample size is not causality; compare like with like.
- Local Ezy holds Project Brain, skill cache, trust registry, history and preferences. Shared learning holds only approved aggregates and must never become a gateway into another user's Home AI.
- Skill security stays separate from performance learning. Reuse a trust result while the content hash is unchanged; rescan on change; static scans are the cheap baseline; a scanner update does not trigger an LLM rescan of everything.

### Home Ezy Node

A persistent, self-hosted node combining local AI (models, embeddings, RAG), cloud AI (providers, APIs, agents) and tools (MCP, home services, data) behind Make It Ezy, with persistent state, memory, projects, jobs and workflows. The user keeps control while still using cloud intelligence when it is the best option.

### Evolution rule

Grow under real pressure, not a speculative schedule:

```text
Useful coding workflow → better capability composition → agent control
→ multi-agent execution → provider routing / fallback → persistent retrieval and memory
→ cloud + local hybrid → Home Ezy Node → home AI ecosystem
```

The order is directional; an accepted decision can change it.

### Must not / must protect

**Must not:** rebuild mature capabilities without reason; make one host or one provider the permanent center; turn every idea into current infrastructure; build a marketplace before composition is useful; let research or history silently become requirements; sacrifice today's product to speculative architecture.

**Must protect the ability to:** integrate external skills, context/ECC, RAG, MCP and tools; support multiple hosts, providers and domains; route between cloud and local; compose capabilities into workflows; run self-hosted.

### Final principle

Ezy does not need to build the AI ecosystem. It needs to make the ecosystem **discoverable, composable, controllable and useful as a whole**. Build what is missing, reuse what exists, connect them.

**Build today's useful product. Preserve tomorrow's architecture. The current product is the first piece.**
