---
name: ezy
description: >
  Make It Ezy — discover, gated-install, and apply the minimum useful skills for
  an outcome, then KEEP BUILDING in the current project. Use when the user says
  /ezy, "make it ezy", "use ezy", or describes an outcome like "build me…",
  "improve…", "add…" and wants skill discovery before coding. Writes a researched
  brief first, then plans from it. Do not stop after the CLI prints a handoff prompt.
---

# Make It Ezy (agent adapter)

You are running **Make It Ezy** inside this session. The CLI finds skills; **you** implement the outcome. Ending the turn after only showing CLI output is a failure.

**Scope:** Ezy is built for **coding tasks in a repo** today. For non-code outcomes, still run the flow, but expect *Uncovered* requirements and handle them directly. Other CLI help commands: `ezy doctor`, `ezy analyze`, `ezy search`, `ezy recommend`, `ezy compare`, `ezy capability`.

## Resolve the CLI

Prefer, in order:

1. `ezy` on `PATH`
2. `node "$MAKE_IT_EZY_ROOT/apps/cli/dist/index.js"` when `MAKE_IT_EZY_ROOT` is set
3. Ask the user for their Make It Ezy checkout path; then use  
   `node <that-path>/apps/cli/dist/index.js`

If the binary/dist is missing, run `pnpm build` inside the Make It Ezy repo and retry. Do not skip the CLI.

Always run commands with **cwd = the project the user wants changed** (not the Make It Ezy repo, unless that *is* the project).

## Grill me (intake)

If `.ezy/brief.json` (or the brief about to be written) has `productProfile.openQuestions` with `blocking: true`, sharpen first. **Sharpen first (Prompt Master):** rewrite one outcome line; keep every detail; drop filler; add nothing unsaid; keep the person's own terms; keep original request verbatim (first 200 chars) in `research` as `{kind: project, finding, source: person}`. Credit: adapted from Prompt Master (`nidhinjs/prompt-master`, MIT, commit `49b3a72469b1e7287d66387004ccfcca90e5968a`). Ask only when the answer would change the product, architecture, capability choice, plan or acceptance criteria.

**Procedure** (adapted from Grilling in `mattpocock/skills`, MIT, commit `1fffdf0c54d934d4cde43044cdf7477ec5284dfd`; credit it):

1. Look in the repository first; never ask what the code or brief already answers.
2. Ask in rounds. Each round asks every question whose prerequisites are already answered, numbered, each with a recommended answer.
3. Wait for answers before the next round. At most 3 rounds and 10 questions in total.
4. The person may answer "you choose": pick, and record why and what else it considered.

After answers: answered questions leave `openQuestions`; person-given decisions → `specified`; "you choose" → `delegated` with `rationale` + `alternatives`. Then re-run `ezy next`. `ezy next`/`ezy plan` print `Clarify first` numbered blocking questions and no handoff, exit 2, until none remain.

## Procedure

1. **Clarify the outcome** in one short phrase if the user was vague.
2. **Brief:** run `ezy brief "<outcome>"` (or the `node …/dist/index.js brief "…"` form). It prints the project summary, research instructions, the brief schema, and the next command. Research the outcome as instructed (classify the research type; research only what the decision needs; prefer primary sources and record each `source`; list exclusions with reasons), then write `.ezy/brief.json`. Trivial outcomes may skip this step; planning then falls back to heuristics and says so. The printed schema includes hard limits (max 200 chars per string, max 10 list items, etc.); if `ezy next`/`plan` reports `Invalid brief` and exits `2`, trim/correct `.ezy/brief.json` to those printed limits and re-run — Ezy does not auto-truncate or repair invalid briefs.
3. **Handoff:**  
   `ezy next "<outcome>" --brief .ezy/brief.json --prompt-only`  
   If your host already lists skills you can invoke (for example Superpowers' `brainstorming`, `writing-plans`, `test-driven-development`), pass their names so Ezy does not ask you to install them: `EZY_HOST_SKILLS="brainstorming,writing-plans,test-driven-development" ezy next …`. Only list skills your host really offers.  
   (omit `--brief` if you skipped the brief; `--prompt-only` prints only basis, requirements, checklist and the prompt — drop it if you need the full report). Use network unless the user asked for `--local-only`. If it exits 2, fix the brief at the reported paths and re-run.  
   Planning is **project-aware** (uses the current project + outcome + brief; prefers a minimum skill set).
4. **Show** Requirements / Skills / **Workflow** (if present) / Checklist briefly to the user (all are in the prompt-only output).
5. **Install (gated):** If the checklist lists `ezy install …`, ask for approval, then run those install commands (include `--source` when the checklist provides it; add `--brief .ezy/brief.json` only to `ezy install --plan …` commands, if you used a brief). Do **not** pass `--yes` unless the user already approved non-interactive install. If install prints **Not reviewed**, tell the user; pass `--allow-unreviewed` only after they explicitly accept installing an unreviewed skill.
6. **Re-run** `ezy next "<outcome>" [--brief .ezy/brief.json] --prompt-only` (brief only if used) after installs if skills were missing before.
7. **Execute the Prompt / Workflow:**  
   - If the handoff includes a **Workflow** section, run stages **in order** (contractor → recommended skills → custom uncovered steps).  
   - For a **contractor** stage (e.g. Superpowers), follow that skill set’s **own** process — do not replace it with ad-hoc steps. If the stage says it is **provided by your host agent**, invoke its listed skills through your host's skill tool (do not install); otherwise load them from `.agents/skills/`. Do not skip a contractor stage silently: if you do not use it, say which stage and why.  
   - For each **skill** stage, read `SKILL.md` under `.agents/skills/<name>/` and follow it.  
   - For **custom** stages, perform the described work directly (temporary instructions — not new catalog skills).  
   - Implement the outcome in this project; prefer verified/low-risk; if a listed skill does not fit, stop and tell the person why. Do not continue with your own choice; do not invent skills.
8. **Final verify + anti-stop:** After execution, run `ezy verify --run`, fix on FAIL, and never report done before PASS. Continue; never report “CLI only printed a handoff.”
9. **Project brain (optional):** after verify or re-entry run `ezy brain`; refresh/enrich only `agent` in `.ezy/brain.json`; no secrets. Graphify only if installed + cross-package. Brain does **not** replace `brief.json`.

## Empty / new folders

Proceed even if there is no `package.json`. Skills install into cwd `.agents/skills/`. Optionally note that adding a minimal `package.json` helps project detection — do not block on it.

## Trust

Popularity ≠ safety. External skills are untrusted until inspected. Offer `ezy inspect <name>` when risk is unclear. The brief is your output; Ezy validates its shape but does not verify your findings — cite sources. This skill does **not** claim deep verification. For bounded local outcome evidence, `ezy verify "<outcome>" [--brief .ezy/brief.json] [--evidence <path>] [--run|--no-run]` can check brief acceptance criteria and write `.ezy/verification/<runId>.json`; it is not deep verification. Only `--run` runs the project's test/build scripts (`--yes` does not). Checks you write in an evidence file are `agent-claimed`: they never prove a criterion, so do not report them as PASS. Only a person may mark a check `"origin": "person-checked"` (a labelled manual PASS); never set it yourself, and never write `ezy-executed`. `ezy update [--yes] [--dry-run]` updates `make-it-ezy` itself only with explicit approval (no silent third-party skill install). `ezy version` / `ezy --v` prints the installed `make-it-ezy` package version and provenance (mode, CLI path, project root when available). Gates: `ezy approve ...` writes `.ezy/gates.json` (commit it). `ezy verify --run --base <ref>` runs anchored gates from the merge-base; broken gates fail verification. Do not edit `.ezy/gates.json` by hand except through `ezy approve`. Agent writes `check` commands for requirements; Ez approves the brief with `ezy approve brief` before work starts. `ezy rules sync` writes RULES + DO NOT CHANGE into `AGENTS.md` + existing `CLAUDE.md` markers; don't edit inside `<!-- ezy:begin -->`/`<!-- ezy:end -->`. Skills marked "always on, set by the owner" in the handoff apply in every stage; use them like any listed skill, and never edit `.ezy/always-on.json` yourself. To add this skill to another project, `ezy adapter install` (asks first; `--target agents` for `.agents/skills`). In OpenCode (`ezy hooks install --host opencode`), a failed check arrives as a message instead; treat it the same way. If the project uses `ezy hooks install`, Claude Code's Stop hook runs `ezy verify --hook --run` when you stop: if it reports FAIL or UNCERTAIN, fix what it names; do not argue with it or edit gates.

## Examples

```text
User: /ezy build me a profile page
→ brief "build me a profile page" → research, write .ezy/brief.json → next … --brief .ezy/brief.json → approve installs → read SKILL.md paths → build the page here
```

```text
User: use make it ezy to improve onboarding in this repo
→ same procedure with outcome "improve onboarding"
```
