# R24 Handoff/Context Overhead Evidence (Pilot)

**Status:** Evidence captured (small local pilot). **No optimization implemented.**  
**Date:** 2026-12-05  
**Branch/commit:** `work/r24-evidence-pilot` @ `a4075fc615fb71a7ce5501b2a06964a8cedb29a5` (R21 token/time-budget verify fields present)  
**Related:** `docs/0.1.8-EXECUTION-WORKPATH.md` (R24, #74), R23 protocol spirit (`docs/runbooks/BENCHMARK-PILOT-PROTOCOL.md` on PR #124, not merged into this base).

## Objective

Collect minimal real evidence about handoff/context overhead before any R24 optimization. This report measures local CLI output sizes as overhead proxies; it does **not** claim token savings and does **not** change CLI behavior.

## Method (real, local)

- Ran real local commands from this worktree after `pnpm install --frozen-lockfile` and `pnpm build`.
- Commands used `--local-only` for plan/next (no remote discovery); brief was local.
- Measured stdout bytes, chars, lines, words with Python (`len(...encode('utf-8'))`, `len(...)`, line/word counts).
- Approx tokens are a **heuristic estimate only**: `round(chars/4)`. Not a tokenizer count. No API token usage was claimed.
- Small sample: 3 representative coding-task goals x relevant command shapes (9 measured outputs total). No baseline-vs-Ezy A/B benchmark run was performed (R23 protocol not approved/merged; this is R24 pre-optimization evidence only).

## Real measurements

| Case | Goal (representative) | Exit | Duration ms | Bytes | Chars | Lines | Words | Approx tokens (chars/4, estimate) |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| `brief --json` | add a --dry-run flag to ezy install | 0 | 196 | 3027 | 3027 | 71 | 403 | 757 |
| `plan --local-only --json` | add a --dry-run flag to ezy install | 0 | 187 | 1337 | 1306 | 45 | 197 | 326 |
| `next --local-only --json` | add a --dry-run flag to ezy install | 0 | 196 | 2308 | 2245 | 62 | 364 | 561 |
| `brief` (human) | add a --dry-run flag to ezy install | 0 | 243 | 3027 | 3027 | 71 | 403 | 757 |
| `plan --local-only` (human) | add a --dry-run flag to ezy install | 0 | 195 | 1337 | 1306 | 45 | 197 | 326 |
| `next --local-only` (human) | add a --dry-run flag to ezy install | 0 | 194 | 2308 | 2245 | 62 | 364 | 561 |
| `next --local-only --json` | fix missing error handling in ezy update | 0 | 234 | 2882 | 2798 | 67 | 437 | 700 |
| `brief --json` | fix missing error handling in ezy update | 0 | 192 | 3042 | 3042 | 71 | 403 | 760 |
| `next --local-only --json` | add support for python projects in detect-frameworks | 0 | 200 | 2926 | 2845 | 64 | 425 | 711 |
| `plan --local-only --json` | add support for python projects in detect-frameworks | 0 | 199 | 1457 | 1421 | 43 | 202 | 355 |

Notes:
- In these runs, `--json` produced the same human-readable text as default output for brief/plan/next (identical byte/char counts observed). This is an observation only; no fix attempted.
- `--local-only` means no remote skill sources queried; outputs show "Local-only mode" note and no remote skill matches.
- No local skills were detected (`Local skills: 0`), so handoff used uncovered/custom workflow path.

## Handoff (`ezy next`) section-size hotspot (real output)

Measured on `next --local-only --json` for "add a --dry-run flag to ezy install" (2245 chars total):

| Section | Chars | Lines | Share of total (chars) |
|---|---:|---:|---:|
| Prompt (embedded code block) | 815 | 20 | 36.3% |
| Notes | 533 | 9 | 23.7% |
| Workflow | 279 | 3 | 12.4% |
| header/basis | 130 | 5 | 5.8% |
| Excluded | 126 | 3 | 5.6% |
| Checklist | 126 | 3 | 5.6% |
| Uncovered | 110 | 3 | 4.9% |
| Catalog (advisory) | 77 | 2 | 3.4% |
| Requirements | 25 | 3 | 1.1% |
| Skills | 14 | 2 | 0.6% |

Hotspots observed:
- **Duplication:** Workflow/Uncovered/Skills/Outcome are repeated in the human sections and again inside the embedded Prompt block. The Prompt block alone is ~36% of output.
- **Notes verbosity:** Notes includes 7 lines (533 chars, ~24%) including static policy lines repeated every run (handoff only, suggest-then-go, local-only mode, brain cache updated).
- **Low-signal lines for uncovered/custom path:** "Skills (none)" / "Use these skills..." with `(none recommended yet)` / "no matching skills found" appear when there are no skills.

## Real verify record (R21 verify fields present)

A real local `ezy verify` run was recorded on this branch (not a handoff-overhead benchmark; used to confirm verify record capture works on this base):

- Command: `node apps/cli/dist/index.js verify "ezy next emits a local handoff for a representative install-flag task" --run "node apps/cli/dist/index.js next \"add a --dry-run flag to ezy install\" --local-only --json" --yes`
- Run ID: `89c06250-27ce-4ba1-b726-f90f4b09aa0a`
- Decision: `UNCERTAIN` (no acceptance criteria recorded; evidence cannot prove requested outcome)
- Duration: `30084 ms` (includes verify-run tests/build scripts on this machine)
- Source: `existing-tests-and-build`
- Tests passed: true; Build passed: true
- Token usage fields: present but null (`inputTokens/outputTokens/totalTokens/costUsd = null`) — no token counts claimed.
- Record path: `.ezy/verification/89c06250-27ce-4ba1-b726-f90f4b09aa0a.json` (local, gitignored).

## Limits / honesty

- Small sample (3 goals, local-only, no remote skill matches, no real skill-selection path measured).
- No tokenizer-based token counts; chars/4 is only a rough estimate.
- No Ezy-vs-baseline quality comparison performed.
- No before/after optimization measurement (this is the "before/evidence" step).
- The measured "next" output is the current handoff format on this R21-based branch; later merged slices may change it.
- `--json` parity observation is limited to these commands on this branch.

## Recommendation (evidence-based, smallest safe first)

Do **not** implement optimization in this PR. Evidence supports a follow-up small slice only if approved:

1. **Deduplicate next handoff (highest confidence, smallest safe):** when emitting human next output, avoid repeating the same uncovered/workflow/skills details in both the section list and the embedded Prompt block. Keep the Prompt block as canonical for paste-to-agent; keep short human summary sections. Expected saving: roughly 20-35% chars on uncovered-path handoffs (estimate from Prompt/Workflow/Uncovered overlap), but must be measured before/after.
2. **Compact static Notes for local-only/no-skill cases (lower risk):** collapse repeated static notes into one line or omit notes that are already obvious from flags/context (`--local-only`, "no skills installed") while preserving safety-relevant notes. Expected saving: up to ~24% on this sample, but requires care not to remove safety/discovery signals.

Do not remove: outcome, basis, uncovered requirements, safety/execution boundary notes that prevent silent install/execution, or the prompt itself. Any follow-up must include before/after measurements on the same commands and confirm no outcome-quality regression.
