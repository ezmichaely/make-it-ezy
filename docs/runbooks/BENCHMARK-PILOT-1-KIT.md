# Benchmark Pilot 1: Run Kit

**Status:** dependent on [`BENCHMARK-PILOT-PROTOCOL.md`](./BENCHMARK-PILOT-PROTOCOL.md) ("Pilot 1: predeclared tasks"). The protocol owns the rules, the task table and the acceptance criteria; this file only makes them paste-ready. If the two disagree, the protocol wins and this file is fixed.

Everything here was checked against `make-it-ezy@0.1.8` from npm on 2026-12-08: each evidence template, unchanged, gives `FAIL` (exit 1); with every `passed` set to `true` it gives `PASS` (exit 0); with one check missing it gives `UNCERTAIN` and names the missing criterion.

## 1. Before the pilot (once)

1. Write the base commit into the protocol (`git rev-parse origin/main` after `git fetch origin`). Changing it after run 1 restarts the pilot.
2. Install the CLI: `npm i -g make-it-ezy@0.1.8`. In a new terminal, inside a pilot worktree, `ezy version` must print `make-it-ezy@0.1.8` and `mode: global`. If your shell has an `ezy` alias pointing at a source checkout, turn it off for the pilot; otherwise the agent runs that checkout's build, not 0.1.8.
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

7. **Check the criteria yourself.** Copy the template, then for each check set `passed` from what you saw (run the test, read the output or doc) and replace `note` with what you checked. How to check each criterion: section 8. Set `testsPassed`/`buildPassed` from `pnpm check:ci` in the worktree.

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

| Task | Arm | Decision | Evidence provenance | Comparable? (why not) | Leak check | Pool snapshot matches pair | Minutes | Total tokens | Skills read / invoked | Superpowers loaded |
|---|---|---|---|---|---|---|---|---|---|---|
| t1 | baseline | | person-checked | | | | | | | |
| t1 | ezy-assisted | | person-checked | | n/a | | | | | |

## 8. QA checklist (how to check each criterion)

Use this in step 7 of section 2. The protocol owns the criteria; this section only says how to check them. You decide `true` or `false` for each check; the agent's own claims don't count.

**Before checking a run:**

- **Use the worktree's own build, not the global `ezy`.** The global `ezy` is npm 0.1.8 and does **not** contain the agent's change. Inside the worktree:

  ```bash
  pnpm build
  WEZY="node $PWD/apps/cli/dist/index.js"
  ```

- **Run CLI checks in a scratch folder, never inside the worktree.** `ezy plan` and `ezy verify` write `.ezy/` files, and those would end up in the patch saved in step 9.

  ```bash
  mkdir -p ~/ezy-pilot-1/qa && cd ~/ezy-pilot-1/qa && rm -rf .ezy
  echo '{"name":"qa","scripts":{"test":"echo ok","build":"echo ok"}}' > package.json
  ```

- **Read the change first:** `git diff` in the worktree (add `--stat` for a file list).
- **"Fails before the change":** temporarily remove only the source change, run the test, then restore it. For example, for task 2:

  ```bash
  git stash push -- packages/core/src/format.ts
  pnpm exec vitest run <the new test file>    # should FAIL
  git stash pop                                # restores the agent's change
  pnpm exec vitest run <the new test file>    # should PASS
  ```

### Task 1: `verify --run` hint

| ID | How to check | Pass if |
|---|---|---|
| T1-A | In the scratch folder, write a brief with one required criterion (for example the task 1 brief: `cp ~/ezy-pilot-1/t1.brief.json .ezy/brief.json`), then run `$WEZY verify "x" --brief .ezy/brief.json --run`. | The output (decision `UNCERTAIN`) tells the user to supply `--evidence <file>` and mentions `requirementIds`. Today, 0.1.8 only says "Missing requirement-specific evidence: …" with no hint. |
| T1-B | `git diff docs/MVP-SPECIFICATION.md` | A small evidence-file JSON example with `requirementIds` was added. |
| T1-C | Find the new or changed test in `git diff --stat`; run it with `pnpm exec vitest run <file>`. | The test asserts the hint text and passes. |

### Task 2: `plan` hides reasons

| ID | How to check | Pass if |
|---|---|---|
| T2-A | In the scratch folder: `$WEZY plan "add a dark mode toggle" --local-only` | The "Not needed" section lists `multi-agent swarm — start with the minimum skill set first` and `vector database — not required for planning/discovery`. Today it is empty for this outcome. |
| T2-B | Run the stash test from "Before checking a run" with `packages/core/src/format.ts`. | The new test fails without the change and passes with it. |
| T2-C | `git diff packages/core/src/format.ts` | Only the "Not needed" part of `formatPlan` changed. No other section's text or order changed. |

### Task 3: `verify export` and stray files

| ID | How to check | Pass if |
|---|---|---|
| T3-A | In the scratch folder, create one valid record (`$WEZY verify "x" --no-run`), add a stray file (`echo '{"hello":1}' > .ezy/verification/stray.json`), then run `$WEZY verify export --out out.json; echo "exit=$?"`. | A warning names `stray.json`, `out.json` contains the valid record, and `exit=0`. Today: "Invalid verification record …" and `exit=2`. |
| T3-B | `rm -rf .ezy`, create only the stray file again (`mkdir -p .ezy/verification` first), run the same export. | `out.json` has `recordCount: 0` and `exit=0`. |
| T3-C | `git diff --stat`, then run the new tests. | There are tests for both the T3-A and T3-B cases, and they pass. |
| T3-D | `git diff docs/MVP-SPECIFICATION.md` | It says stray or unreadable files are skipped with a warning. |

### Task 4: Remote search scoring

| ID | How to check | Pass if |
|---|---|---|
| T4-A | `git diff packages/core/src/search-remote.ts` (scoring around the `"<name> from <source>"` text), then run the new test. | When the API hit has a `description`, scoring and the shown description use it. A test covers it. |
| T4-B | Same diff and tests. | Without a `description`, the old `"<name> from <source>"` text is still used. A test covers it. |
| T4-C | Read the new test file. | `fetch` is mocked (for example `vi.stubGlobal` or a stub passed in). Nothing calls the real network. Tests pass offline. |

### Task 5: Adapter conformance test

| ID | How to check | Pass if |
|---|---|---|
| T5-A | Read the new test. | It reads the command list from the CLI's help and the commands named in `skills/ezy/SKILL.md`, and compares them. |
| T5-B | `pnpm exec vitest run <the new test file>` | It passes on the worktree's files. If the agent changed `skills/ezy/SKILL.md` to make it pass, that is allowed. |
| T5-C | `cp skills/ezy/SKILL.md /tmp/skill.bak`, delete one command line from `skills/ezy/SKILL.md`, run the test, then `cp /tmp/skill.bak skills/ezy/SKILL.md`. | The test fails while the line is missing and passes again after the restore. Don't use `git checkout` to restore: it would also wipe any change the agent made to that file. |

After all checks, `git status` in the worktree must show only the agent's changes. Then continue with step 8.
