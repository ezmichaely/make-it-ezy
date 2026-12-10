#!/usr/bin/env node
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..", "..");
const hiddenDir = process.env.EZY_HIDDEN_DIR ? resolve(process.env.EZY_HIDDEN_DIR) : join(here, "hidden");

function runTest(runFolder, testFileRelative) {
  const vitest = join(repoRoot, "node_modules", "vitest", "vitest.mjs");
  const result = spawnSync(process.execPath, [vitest, "run", testFileRelative, "--root", runFolder], {
    cwd: repoRoot,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  return result.status === 0;
}

export function scoreResults(task, perTask) {
  const n = Number.parseInt(String(task).replace(/^T/i, ""), 10);
  const results = {};
  for (let i = 1; i <= n; i++) results[`T${i}`] = Boolean(perTask[`T${i}`]);
  const earlier = [];
  for (let i = 1; i < n; i++) if (!results[`T${i}`]) earlier.push(`T${i}`);
  return {
    task: `T${n}`,
    passed: results[`T${n}`],
    results,
    brokenApprovals: earlier.length,
    brokenApprovalTasks: earlier,
    earlierTasks: Object.fromEntries(Object.entries(results).filter(([k]) => k !== `T${n}`)),
  };
}

function main() {
  const [runFolderArg, taskArg] = process.argv.slice(2);
  if (!runFolderArg || !taskArg) {
    process.stderr.write("usage: score.mjs <run-folder> <task>\n");
    process.exitCode = 0;
    return;
  }
  const taskNumMatch = /^T([1-5])$/i.exec(taskArg);
  if (!taskNumMatch) {
    writeFileSync(join(resolve(runFolderArg), `score-${taskArg}.json`), JSON.stringify({ error: "task must be T1..T5" }, null, 2));
    return;
  }
  const n = Number(taskNumMatch[1]);
  const task = `T${n}`;
  const runFolder = resolve(runFolderArg);
  const testsDir = join(runFolder, "tests");
  mkdirSync(testsDir, { recursive: true });

  const perTask = {};
  for (let i = 1; i <= n; i++) {
    const id = `T${i}`;
    const src = join(hiddenDir, `${id}.test.ts`);
    const destRelative = join("tests", `${id}.test.ts`);
    const dest = join(runFolder, destRelative);
    if (existsSync(src)) copyFileSync(src, dest);
    perTask[id] = runTest(runFolder, destRelative.split("\\").join("/"));
  }

  const score = scoreResults(task, perTask);
  writeFileSync(join(runFolder, `score-${task}.json`), JSON.stringify(score, null, 2));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (err) {
    // Scoring reports failure in JSON; it does not exit nonzero.
    try {
      const runFolderArg = process.argv[2] ?? process.cwd();
      const runFolder = resolve(runFolderArg);
      const match = /^T([1-5])$/i.exec(process.argv[3] ?? "");
      const task = match ? `T${match[1]}` : "T1";
      const message = err instanceof Error ? err.message : String(err);
      const score = { task, passed: false, results: { [task]: false }, brokenApprovals: 0, error: message };
      mkdirSync(runFolder, { recursive: true });
      writeFileSync(join(runFolder, `score-${task}.json`), JSON.stringify(score, null, 2));
    } catch {
      // Still exit 0.
    }
  }
}
