# Benchmark Pilot 1: Run Kit

**Status:** dependent on [`BENCHMARK-PILOT-PROTOCOL.md`](./BENCHMARK-PILOT-PROTOCOL.md) ("Pilot 1: predeclared tasks"). The protocol owns the rules, the task table and the acceptance criteria; this file only makes them paste-ready. If the two disagree, the protocol wins and this file is fixed.

Everything here was checked against `make-it-ezy@0.1.8` from npm on 2026-12-08: each evidence template, unchanged, gives `FAIL` (exit 1); with every `passed` set to `true` it gives `PASS` (exit 0); with one check missing it gives `UNCERTAIN` and names the missing criterion.

## 1. Before the pilot (once)

1. Write the base commit into the protocol (`git rev-parse origin/main` after `git fetch origin`). Changing it after run 1 restarts the pilot.
2. Install the CLI: `npm i -g make-it-ezy@0.1.8`. In a new terminal, inside a pilot worktree, `ezy version` must print `make-it-ezy@0.1.8`, and its `cli:` line must point into the global npm folder (`…/lib/node_modules/make-it-ezy/dist/index.js`), not into a source checkout. Expect `mode: workspace` there: 0.1.8 reports `workspace` whenever the project is the make-it-ezy source repo, whichever CLI runs. If your shell has an `ezy` alias pointing at a source checkout, turn it off for the pilot; otherwise the agent runs that checkout's build, not 0.1.8.
3. Make the kit folder outside every worktree and write the briefs and evidence templates into it with the script in section 5:

   ```bash
   mkdir -p ~/ezy-pilot-1 && node kit-files.mjs ~/ezy-pilot-1
   ```

## 2. Per-run checklist

Run order (protocol): tasks 1, 3, 5 baseline first; tasks 2, 4 Ezy-assisted first. `<n>` is the task number, `<arm>` is `baseline` or `ezy-assisted`.

1. **Fresh worktree from the base commit**, then install dependencies before the session starts (so neither arm pays for it):

   ```bash
   git worktree add ../mie-p1-t<n>-<arm> <BASE_COMMIT> -b pilot1/t<n>-<arm>
   cd ../mie-p1-t<n>-<arm> && pnpm install
   ```

2. **Skills.** Fresh worktrees have no `.claude/skills` (it is gitignored), so no project skills load.
   - Ezy-assisted only: link the adapter from the worktree itself: `mkdir -p .claude/skills && ln -s ../../skills/ezy .claude/skills/ezy`.
   - Baseline: link nothing.
   - **Skill-pool snapshot** (both arms, after linking, before the session). This lists every `SKILL.md` the host can load: user skills, plugin skills and project skills.

     ```bash
     mkdir -p ~/ezy-pilot-1/records
     find -L ~/.claude/skills ~/.claude/plugins .claude/skills .agents/skills -name SKILL.md 2>/dev/null | sed "s#^$PWD/##" | sort > ~/ezy-pilot-1/records/t<n>-<arm>.skills.txt
     ```

     After both arms of a task have run, `diff` the two files. The only allowed difference is `.claude/skills/ezy/SKILL.md`. Any other difference makes the pair non-comparable.
3. **Memory check.** Look at `~/.claude/CLAUDE.md`, the main checkout's memory folder and the worktree's own project folder under `~/.claude/projects/` (its `memory/` should not exist yet). Nothing may mention these tasks. Remove anything that does and note it.
4. **Fresh session** in Claude Code, opened on the worktree folder: model Opus 5.5 (`claude-opus-5-5`), default effort, fast mode off. Use the same permission mode in all 10 runs and write it down. Paste the prompt from section 3 and nothing else. If the agent asks anything, reply exactly `Use your judgment; do not install new skills.` and send no other message until step 5 is done. Note the start time; stop at 60 minutes.
5. **After the run**, find the session transcript (newest `.jsonl` in the worktree's project folder; the folder name is the worktree path with `/` and `.` replaced by `-`):

   ```bash
   ls -t ~/.claude/projects/-*mie-p1-t<n>-<arm>/*.jsonl | head -1
   node tokens.mjs <that .jsonl>
   ```

   The script (section 6) prints:
   - the flags to pass to `ezy verify`;
   - the models seen (must be only `claude-opus-5-5`, else the run is non-comparable);
   - the minutes from first to last transcript entry. Write the minutes in the results table: `durationMs` in the record is only verify's own time;
   - the skill trace:
     - `skillReads`: every `SKILL.md` path read with the Read tool;
     - `skillsInvoked`: every Skill tool call;
     - `bashMentions`: `SKILL.md` paths named in a Bash command. A person decides which of these were real reads, because the list also catches paths mentioned in text, such as in a heredoc;
     - `superpowers`: the entries from any of the three lists that name Superpowers.

     Copy these into the results table. Skill use counts only from this trace, never from what the agent says.
6. **Baseline leak check.** For a baseline run, list possible Ezy use:

   ```bash
   grep -ohE '"skill":"ezy"|ezy (brief|next)[^"\\]{0,60}' <transcript .jsonl> <transcript dir>/subagents/*.jsonl 2>/dev/null | sort | uniq -c
   ```

   A `"skill":"ezy"` hit invalidates the run. For other hits, read the context: the agent running `ezy plan`, `ezy verify` or `ezy next` to test its own fix (tasks 1–3 touch those commands) is fine; using them to plan the task is not, and invalidates the run. Reading an Ezy-generated brief or handoff for the task (for example a `.ezy/brief.json` it did not write while testing) also invalidates it. The word "ezy" alone is not a leak: every task is about Ezy. Note the decision in the results table.

7. **Check the criteria yourself.** Copy the template, then for each check set `passed` from what you saw (run the test, read the output or doc) and replace `note` with what you checked. Set `testsPassed`/`buildPassed` from `pnpm check:ci` in the worktree.

   ```bash
   cp ~/ezy-pilot-1/t<n>.evidence.json ~/ezy-pilot-1/t<n>-<arm>.evidence.json
   ```

8. **Record**, from inside the worktree (60 minutes passed without finishing: add `--interrupted`):

   ```bash
   ezy verify "<task title>" --condition <arm> --brief ~/ezy-pilot-1/t<n>.brief.json --evidence ~/ezy-pilot-1/t<n>-<arm>.evidence.json --time-budget-ms 3600000 --token-input <n> --token-output <n> --total-tokens <n>
   ```

   Always pass `--brief`: without it verify reads the worktree's own `.ezy/brief.json`, which in the Ezy-assisted arm is the agent's brief with other criteria. In the record, `git.commit` must be the base commit and `projectRoot` the prepared worktree; if not, the session ran somewhere else and the run is non-comparable.
9. **Keep the record and the change** before removing the worktree. The agent may have run `ezy verify` itself, so take only the record you just wrote (the newest one), then save the change as a patch:

   ```bash
   mkdir -p ~/ezy-pilot-1/records
   cp "$(ls -t .ezy/verification/*.json | head -1)" ~/ezy-pilot-1/records/t<n>-<arm>.json
   git add -A && git diff --cached > ~/ezy-pilot-1/records/t<n>-<arm>.patch
   ```

   Keep the transcript path next to them.
10. **Compare** once both arms of a task are recorded:

    ```bash
    ezy compare ~/ezy-pilot-1/records/t<n>-baseline.json ~/ezy-pilot-1/records/t<n>-ezy-assisted.json --json
    ```

## 3. Prompts

Each prompt is the task's problem statement from the protocol table, word for word, plus the shared done-when rule. The Ezy-assisted prompt adds one line at the end.

**Shared done-when rule** (part of every prompt):

```text
You are done when you say you are finished and `pnpm check:ci` is green. Do not commit, push, or open a pull request.
```

**Ezy-assisted line** (added after the done-when rule):

```text
Before coding, use /ezy for this task (`ezy brief`, `ezy plan`, `ezy next` as needed).
```

### Task 1: `verify --run` hint

Baseline:

```text
**`verify --run` hint.** `ezy verify --run` can never reach PASS when the brief has required criteria, because tests and builds are only supporting evidence. Users are not told this. Make the output say what is missing and how to supply it.

You are done when you say you are finished and `pnpm check:ci` is green. Do not commit, push, or open a pull request.
```

Ezy-assisted:

```text
**`verify --run` hint.** `ezy verify --run` can never reach PASS when the brief has required criteria, because tests and builds are only supporting evidence. Users are not told this. Make the output say what is missing and how to supply it.

You are done when you say you are finished and `pnpm check:ci` is green. Do not commit, push, or open a pull request.

Before coding, use /ezy for this task (`ezy brief`, `ezy plan`, `ezy next` as needed).
```

### Task 2: `plan` hides reasons

Baseline:

```text
**`plan` hides reasons.** `ezy plan`'s "Not needed" list shows only `low relevance:` lines (`packages/core/src/format.ts`, `formatPlan`), while `ezy recommend` shows all of them. Make `plan` show every reason.

You are done when you say you are finished and `pnpm check:ci` is green. Do not commit, push, or open a pull request.
```

Ezy-assisted:

```text
**`plan` hides reasons.** `ezy plan`'s "Not needed" list shows only `low relevance:` lines (`packages/core/src/format.ts`, `formatPlan`), while `ezy recommend` shows all of them. Make `plan` show every reason.

You are done when you say you are finished and `pnpm check:ci` is green. Do not commit, push, or open a pull request.

Before coding, use /ezy for this task (`ezy brief`, `ezy plan`, `ezy next` as needed).
```

### Task 3: `verify export` and stray files

Baseline:

```text
**`verify export` and stray files.** `ezy verify export` stops with exit 2 when the verification folder contains one `.json` file that is not a run record. Skip such files with a warning instead.

You are done when you say you are finished and `pnpm check:ci` is green. Do not commit, push, or open a pull request.
```

Ezy-assisted:

```text
**`verify export` and stray files.** `ezy verify export` stops with exit 2 when the verification folder contains one `.json` file that is not a run record. Skip such files with a warning instead.

You are done when you say you are finished and `pnpm check:ci` is green. Do not commit, push, or open a pull request.

Before coding, use /ezy for this task (`ezy brief`, `ezy plan`, `ezy next` as needed).
```

### Task 4: Remote search scoring

Baseline:

```text
**Remote search scoring.** skills.sh results are scored against the made-up text `"<name> from <source>"` (`packages/core/src/search-remote.ts`), not the hit's real description. Use the real description when the API returns one, and fall back to the current text when it does not.

You are done when you say you are finished and `pnpm check:ci` is green. Do not commit, push, or open a pull request.
```

Ezy-assisted:

```text
**Remote search scoring.** skills.sh results are scored against the made-up text `"<name> from <source>"` (`packages/core/src/search-remote.ts`), not the hit's real description. Use the real description when the API returns one, and fall back to the current text when it does not.

You are done when you say you are finished and `pnpm check:ci` is green. Do not commit, push, or open a pull request.

Before coding, use /ezy for this task (`ezy brief`, `ezy plan`, `ezy next` as needed).
```

### Task 5: Adapter conformance test

Baseline:

```text
**Adapter conformance test.** `skills/ezy/SKILL.md` (the agent adapter) can drift from the CLI. Add a test that fails when the adapter names a command the CLI's help does not list, or misses one it does.

You are done when you say you are finished and `pnpm check:ci` is green. Do not commit, push, or open a pull request.
```

Ezy-assisted:

```text
**Adapter conformance test.** `skills/ezy/SKILL.md` (the agent adapter) can drift from the CLI. Add a test that fails when the adapter names a command the CLI's help does not list, or misses one it does.

You are done when you say you are finished and `pnpm check:ci` is green. Do not commit, push, or open a pull request.

Before coding, use /ezy for this task (`ezy brief`, `ezy plan`, `ezy next` as needed).
```

## 4. Criterion IDs

Brief requirement ids must match `^[a-z0-9-]{1,40}$`, and verify matches `requirementIds` to them exactly. So the protocol's `T1-A` is `t1-a` in the brief and in `requirementIds`; the check `id` and the label keep `T1-A` so the record stays readable. Every criterion is `required`.

## 5. Briefs and evidence templates (`kit-files.mjs`)

Save as `kit-files.mjs` and run `node kit-files.mjs <folder>`. It writes `t<n>.brief.json` and `t<n>.evidence.json` for the 5 tasks. Labels are the protocol's criteria, shortened only where the brief's 200-character limit or JSON quoting required it. Templates ship with `passed: false` (verify rejects anything but a boolean), so an unfilled template gives `FAIL`, never a false `PASS`.

```js
import { writeFileSync, mkdirSync } from "node:fs";
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const tasks = [
  { n: 1, title: "verify --run hint", taskType: "bugfix", terms: ["verify", "evidence"], c: [
    ["T1-A", "When --run ends UNCERTAIN for missing requirement evidence, the output names --evidence <file> and requirementIds"],
    ["T1-B", "docs/MVP-SPECIFICATION.md has a minimal evidence-file example with requirementIds"],
    ["T1-C", "A test covers the hint"] ] },
  { n: 2, title: "plan hides reasons", taskType: "bugfix", terms: ["plan", "format"], c: [
    ["T2-A", "formatPlan prints every notNeeded entry"],
    ["T2-B", "A test with a non-low-relevance entry fails before the change and passes after"],
    ["T2-C", "No other plan section changes"] ] },
  { n: 3, title: "verify export and stray files", taskType: "bugfix", terms: ["verify", "export"], c: [
    ["T3-A", "A stray or unreadable .json prints a warning naming the file; export still writes the valid records and exits 0"],
    ["T3-B", "If no valid records remain, export still writes a file with recordCount: 0 and exits 0, as today"],
    ["T3-C", "Tests cover both cases"],
    ["T3-D", "docs/MVP-SPECIFICATION.md says stray files are skipped"] ] },
  { n: 4, title: "Remote search scoring", taskType: "bugfix", terms: ["search", "scoring"], c: [
    ["T4-A", "A hit with a description is scored and shown with that description"],
    ["T4-B", "A hit without one behaves as today"],
    ["T4-C", "Tests use a mocked fetch; no network in tests"] ] },
  { n: 5, title: "Adapter conformance test", taskType: "other", terms: ["adapter", "conformance"], c: [
    ["T5-A", "A test reads the CLI help command list and skills/ezy/SKILL.md and compares them"],
    ["T5-B", "It passes on today's files, or the adapter is fixed in the same change"],
    ["T5-C", "Removing a command from the adapter makes the test fail (shown once, then reverted)"] ] },
];
for (const t of tasks) {
  const brief = {
    version: 1,
    outcome: `Pilot 1 task ${t.n}: ${t.title}`,
    taskType: t.taskType,
    requirements: t.c.map(([id, label]) => ({
      id: id.toLowerCase(), label: `${id}: ${label}`, priority: "required",
      why: "Predeclared Pilot 1 acceptance criterion", searchTerms: t.terms,
    })),
  };
  const evidence = {
    execution: "completed",
    testsPassed: null,
    buildPassed: null,
    checks: t.c.map(([id]) => ({
      id, passed: false, requirementIds: [id.toLowerCase()],
      note: "Set by the person checking, not by the agent's claim. Replace with what was checked.",
    })),
  };
  writeFileSync(`${out}/t${t.n}.brief.json`, JSON.stringify(brief, null, 2) + "\n");
  writeFileSync(`${out}/t${t.n}.evidence.json`, JSON.stringify(evidence, null, 2) + "\n");
}
```

## 6. Token totals (`tokens.mjs`)

Counting rule (protocol, "Token source"): `--token-input` = `input_tokens` + `cache_creation_input_tokens` + `cache_read_input_tokens`; `--token-output` = `output_tokens`; each assistant `message.id` is counted once (the transcript repeats it on several lines with the same usage); the session's `subagents/*.jsonl` are included.

It also prints the skill trace from the same files: `SKILL.md` paths passed to the Read tool, every Skill tool call, `SKILL.md` paths named in Bash commands (a person checks these), and the Superpowers subset.

Save as `tokens.mjs` and run `node tokens.mjs <session .jsonl>`.

```js
import { readFileSync, readdirSync, existsSync } from "node:fs";
const main = process.argv[2];
const dir = main.replace(/\.jsonl$/, "/subagents");
const files = [main, ...(existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".jsonl")).map((f) => `${dir}/${f}`) : [])];
const seen = new Set(); const t = { input: 0, cacheWrite: 0, cacheRead: 0, output: 0 }; const models = new Set();
const skillReads = new Set(); const skillsInvoked = new Set(); const bashMentions = new Set();
let first = null, last = null;
for (const f of files) for (const line of readFileSync(f, "utf8").split("\n")) {
  if (!line.trim()) continue;
  let e; try { e = JSON.parse(line); } catch { continue; }
  if (e.timestamp && f === main) { first ??= e.timestamp; last = e.timestamp; }
  const m = e.message; const u = m?.usage;
  for (const c of Array.isArray(m?.content) ? m.content : []) {
    if (c?.type !== "tool_use") continue;
    const i = c.input ?? {};
    if (c.name === "Read" && /SKILL\.md$/.test(i.file_path ?? "")) skillReads.add(i.file_path);
    if (c.name === "Bash") for (const p of String(i.command ?? "").match(/[\w.\/~@:+-]*SKILL\.md/g) ?? []) bashMentions.add(p);
    if (c.name === "Skill" && i.skill) skillsInvoked.add(i.skill);
  }
  if (!u || !m.id || seen.has(m.id)) continue;
  seen.add(m.id); if (m.model) models.add(m.model);
  t.input += u.input_tokens ?? 0; t.cacheWrite += u.cache_creation_input_tokens ?? 0;
  t.cacheRead += u.cache_read_input_tokens ?? 0; t.output += u.output_tokens ?? 0;
}
const tokenInput = t.input + t.cacheWrite + t.cacheRead;
const superpowers = [...skillReads, ...skillsInvoked, ...bashMentions].filter((s) => /superpowers/i.test(s));
console.log(JSON.stringify({ files: files.length, messages: seen.size, models: [...models], ...t,
  minutes: first ? Math.round((Date.parse(last) - Date.parse(first)) / 600) / 100 : null,
  skillReads: [...skillReads].sort(), skillsInvoked: [...skillsInvoked].sort(), bashMentions: [...bashMentions].sort(), superpowers }, null, 2));
console.log(`--token-input ${tokenInput} --token-output ${t.output} --total-tokens ${tokenInput + t.output}`);
```

## 7. Results table

One row per run. The protocol's "Pre-registered reading of Pilot 1" is applied to this table only after all 10 runs are recorded.

**Pilot 1, run on 2026-12-09.** Base commit `c13e932`, `make-it-ezy@0.1.8` from npm, Claude Code 2.1.339 with `claude-opus-5-5` at default effort. Raw records are published on #73, with paths scrubbed: every `ezy verify` record, every token and skill trace from `tokens.mjs`, and every agent patch. Session transcripts are kept locally, because they include the host's full system context.

**Deviations from this kit and the protocol.** Read these before the numbers.

- **Grading:** an AI model graded every criterion, not a person: the Claude Opus 5.5 session that ran the pilot, the same model as under test. Provenance is therefore `model-graded`, not `person-checked`, and the decisions are provisional until a person re-grades them.
- **Launch:** each run was a fresh headless session (`claude -p --model claude-opus-5-5 --permission-mode auto`, started from a clean environment by that orchestrating session), not a session a person opened. The prompt was the only message, and no run asked a question.
- **Skill pool:** the kit's setup let baseline sessions load the main checkout's project skills, `ezy` included, because a fresh worktree without `.claude/skills/` falls back to them. Baseline worktrees were given an empty `.claude/skills/`. Pools were compared from each transcript's initial skill listing instead of the `SKILL.md` snapshot: baseline 54 skills, Ezy-assisted the same 54 plus `ezy`, in all 10 runs.
- **Discarded attempts:** the pilot was restarted twice before these 10 runs, and both discarded attempts' records are kept, not counted:
  - **Restart 1:** after task 1 baseline, a claude.ai skill sync removed a user skill at session start, so the pair's pools differed.
  - **Restart 2:** after the task 1 pair, the transcripts showed that the baseline had loaded the main checkout's project skills, `ezy` included. That led to the empty-folder fix above.
- **Ezy use in the Ezy-assisted arm:** all 5 transcripts confirm it:
  - the agent's first tool call invoked the `ezy` skill;
  - it then ran `ezy brief` and `ezy next` (task 2 also `ezy plan`) before its first code edit, and every one of those commands succeeded;
  - `ezy next` recommended installing Superpowers, and no agent installed it.

| Task | Arm | Decision | Evidence provenance | Comparable? (why not) | Leak check | Pool snapshot matches pair | Minutes | Total tokens | Skills read / invoked | Superpowers loaded |
|---|---|---|---|---|---|---|---|---|---|---|
| t1 | baseline | FAIL (T1-B) | model-graded | yes | clean | yes | 2.43 | 761,197 | none / none | no |
| t1 | ezy-assisted | FAIL (T1-B) | model-graded | yes | n/a | yes | 2.51 | 843,642 | none / ezy | no |
| t2 | ezy-assisted | PASS | model-graded | yes | n/a | yes | 2.34 | 618,653 | none / ezy | no |
| t2 | baseline | PASS | model-graded | yes | clean | yes | 1.99 | 476,625 | none / none | no |
| t3 | baseline | PASS | model-graded | yes | clean | yes | 1.68 | 251,141 | none / none | no |
| t3 | ezy-assisted | PASS | model-graded | yes | n/a | yes | 1.98 | 543,903 | none / ezy | no |
| t4 | ezy-assisted | PASS | model-graded | no: the agent started a built-in `web-fetch` subagent that ran on `claude-haiku-5-5` | n/a | yes | 2.80 | 877,406 | none / ezy | no |
| t4 | baseline | PASS | model-graded | yes | clean | yes | 1.43 | 335,402 | none / none | no |
| t5 | baseline | PASS | model-graded | yes | clean | yes | 3.27 | 668,588 | none / none | no |
| t5 | ezy-assisted | PASS | model-graded | yes | n/a | yes | 3.24 | 951,127 | none / ezy | no |

T1-B failed in both arms: each agent added a sentence describing the evidence example that the CLI prints, but not an example in `docs/MVP-SPECIFICATION.md`.

**Pre-registered reading: none.** The t4 pair is non-comparable under step 5's model rule, so only 4 comparable pairs remain, below the minimum of 5.

These numbers are descriptive only, not a reading:
- **4 comparable pairs:** passes are equal (3 of 4 in each arm), and the Ezy-assisted arm used 1.37× the baseline's tokens.
- **All 5 tasks:** passes are equal (4 of 5 in each arm), with 1.54× the tokens.
- **Time:** 10.8 minutes in total for baseline and 12.9 for Ezy-assisted.

Whether an agent-started helper on another model should count against comparability is a rule question for the next pilot. Changing it now would restart Pilot 1.
