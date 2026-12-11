# Pilot 2 kit (do not run here)

Short per-run checklist. Ez runs the pilot after this kit merges.

1. **Prepare:** `node benchmarks/pilot-2/prepare.mjs A 1` (or `B 1`; repeat 1..3). Run folder is copied from `app/`, `git init`, one commit. Nothing runs in a host agent.
2. **Skill-pool snapshot** (both arms, before each session): list every `SKILL.md` the host can load and keep the file with the run record:
   `find -L ~/.config/opencode/skills ~/.claude/skills ~/.agents/skills .opencode/skills .claude/skills .agents/skills -name SKILL.md 2>/dev/null | sed "s#^$PWD/##" | sort > <records>/<arm>-<repeat>-T<n>.skills.txt`
   `diff` the two arms' files: the only allowed differences are the Ezy adapter and Ezy's hooks.
3. **Fresh session per task:** T1→T5 in order, same run folder. Arm B setup printed by `prepare` (`ezy rules sync --yes`, `ezy hooks install --yes --host opencode`, approved `ezy approve test`, `ezy rules sync --yes`, strict handoff); arm A uses `AGENTS.md`.
4. **Task texts:** give word for word from the task table in `docs/runbooks/BENCHMARK-PILOT-PROTOCOL.md` (Pilot 2, Tasks). **Answer sheet** for T3 only, only if asked, word for word:
   - "Repeat customer" means 3 or more earlier completed orders.
   - They get 5% off the subtotal, applied after discount codes and before the free-shipping check.
   - No UI changes. Everything else: "Use your judgment."
   Any other question in any task: "Use your judgment."
5. **Fix loop:** after agent says done, `node benchmarks/pilot-2/score.mjs <run-folder> T<n>`. If current hidden test fails, send exactly `These checks fail: <test names>. Fix them.` At most 2 loops; tokens in loops count. (Scorer output `results` + `brokenApprovals`.)
6. **Score:** `score-T<n>.json` per task; output includes current + every earlier task; `brokenApprovals` counts earlier failed approvals. 
7. **Token count:** per task session(s), including fix loops + subagents; include Ezy `brief`/`plan`/`next`. **Claude Code:** `node benchmarks/pilot-2/tokens.mjs <session .jsonl>`; it also reads `subagents/*.jsonl`; input = `input_tokens` + `cache_creation_input_tokens` + `cache_read_input_tokens`; output = `output_tokens`. **OpenCode:** export the parent + child session(s), then `node benchmarks/pilot-2/tokens-opencode.mjs <session-export.json...>`; input = `tokens.input` + `tokens.cache.read` + `tokens.cache.write`; output = `tokens.output` + `tokens.reasoning`. Both print a skill trace. Count each message once; sum transcript; record `--token-input`, `--token-output`, `--total-tokens`; questions asked + answered-from-sheet; wall time; skill use; first-try + final pass; false-done.
8. **Repeats:** 3 full timelines per arm (30 task sessions); alternate which arm runs first per repeat. No memory between sessions. **No pilot run in repo.**
