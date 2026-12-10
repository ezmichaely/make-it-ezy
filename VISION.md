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
| Golden gates: `ezy approve` turns an approved test, file or brief into a gate; `ezy verify` runs every gate itself | **Next (1)** |
| Done-when checks: each brief requirement carries a command that `ezy verify` runs itself | **Next (2)** |
| Intake: Ezy sharpens the request (adapted Prompt Master) and, when the idea is loose, asks first (adapted Grill Me); the answers become settled decisions the orchestrator does not ask again | **Next (3)** |
| Strict handoff: task, settled answers, done-when, do-not-change, skills per stage, rules, finish with `ezy verify` | **Next (4)** |
| Automatic verify: opt-in hooks run `ezy verify` when the agent stops or pushes | **Next (5)** |
| Rules for subagents: Ezy writes its rules and gates into `AGENTS.md` so every agent and subagent sees them | **Next (6)** |
| Orchestrator as a black box: Ezy picks one workflow owner (Superpowers by default), gives it the rules, and checks the output; it does not run the steps inside | **Next (7)** |
| Curated skill kit with receipts: pinned skills, when each loads, conflict rules, a fence so only picked skills are visible, a with/without receipt per skill | **Later (needs its own decision)** |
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

## Reference studies

Study references, not dependencies or clone targets. The question for each is: what is already solved, what should Ezy reuse, and where must Ezy be better or deliberately different?

- **Linger** (`simplexai-labs/linger`) — local personal-agent reference for the Home Ezy Node side: local inference, hardware-aware model selection, runtime adapters (Claude Code, Codex, Pi), persistent wiki/memory, computer and browser use, background jobs, agent teams, model scheduling, BYOK, self-hosted mode. Ezy stays a **composition/control layer first**, with explicit Domain / Capability / Skill / Agent / Runtime / Provider / Execution boundaries, evidence-backed evaluation, trust gates, and current-vs-historical state semantics. Open study items: architecture and runtime boundaries, PolyStrata, memory (Hindsight), computer use (Cua), scheduling, adapters, licensing/NOTICE obligations, and which parts are reusable.
- **T3-style control** — reference for the unified cockpit: multi-agent session control, task and workspace organization, agent state and results in one place.
- **OmniRoute-style routing** — reference for the Ezy Router: provider abstraction, routing, fallback, cloud/local/hybrid, task fit and availability, provider details behind a replaceable boundary.
