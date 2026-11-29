# Re-analysis summary — 2026-11-05 (historical snapshot)

> **Historical evidence only.** Status claims below reflect 2026-11-05. Current phase/status: `docs/ROADMAP.md` (Phase 8) and `docs/STATUS.md`.

## Verdict

Historical: Phase 0 research live-verified; Phase 1 CLI done. Later phases (2–8) shipped. Do not read status lines as current.

## Repo vs master handoff

| Handoff ask | Status |
|---|---|
| Research docs (3) | Updated with live GitHub data |
| Architecture docs (4) + roadmap + MVP | Rewritten to Layer A/B + current truth |
| TypeScript / pnpm / CLI-first | Done |
| `ezy help/doctor/analyze` + tests | Done (18/18) |
| Use Superpowers / Agent Skills to build | Installed (52 skills in `.agents/skills`) |
| Graphify / Ponytail | Installed + used |
| Phase 2+ product features | Not started (correct) |

## Critical live findings

1. **GSD is archived** → IGNORE for planning.
2. **Anthropic Skills + Claude Code report NO_LICENSE** → redistribution caution.
3. **skills.sh / Vercel Skills** remain the Phase 2 INTEGRATE path.
4. **Superpowers / Ponytail** = Layer A only; not product runtime deps.
5. **LangGraph / CrewAI** = STUDY / IGNORE for core.

## Graphify

- Corpus: 38 files · ~10.9k words  
- Graph: **278 nodes · 389 edges · 23 communities**  
- Outputs: `graphify-out/graph.html`, `GRAPH_REPORT.md`, `graph.json`

## Recommended next move

Implement Phase 2 slice only:

```text
ezy search "<query>"
→ local skills-lock + .agents/skills
→ (then) skills.sh / Vercel Skills metadata
→ inspect/compare/recommend
→ never auto-install
```
