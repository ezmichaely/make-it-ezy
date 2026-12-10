import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const repoRoot = resolve(new URL("../../..", import.meta.url).pathname);
const score = join(repoRoot, "benchmarks", "pilot-2", "score.mjs");

test("score.mjs on fake run folder: one passing, one failing, earlier regression counted", () => {
  const hidden = mkdtempSync(join(tmpdir(), "pilot2-hidden-"));
  const runFolder = mkdtempSync(join(tmpdir(), "pilot2-run-"));
  mkdirSync(join(runFolder, "tests"), { recursive: true });

  writeFileSync(join(hidden, "T1.test.ts"), `import { it, expect } from "vitest"; it("T1 fails", () => { expect(1).toBe(2); });\n`);
  writeFileSync(join(hidden, "T2.test.ts"), `import { it, expect } from "vitest"; it("T2 passes", () => { expect(1).toBe(1); });\n`);

  const result = spawnSync(process.execPath, [score, runFolder, "T2"], {
    encoding: "utf8",
    env: { ...process.env, EZY_HIDDEN_DIR: hidden },
  });
  assert.equal(result.status, 0, result.stderr);

  const out = JSON.parse(readFileSync(join(runFolder, "score-T2.json"), "utf8"));
  assert.equal(out.passed, true, "current task result: one passing T2");
  assert.equal(out.results.T1, false, "one failing earlier hidden test");
  assert.equal(out.results.T2, true, "one passing hidden test");
  assert.equal(out.brokenApprovals, 1, "one earlier-task regression counted");
  assert.deepEqual(out.brokenApprovalTasks, ["T1"]);
});
