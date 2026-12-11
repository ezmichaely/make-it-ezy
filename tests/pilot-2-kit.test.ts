import { copyFileSync, cpSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync, type SpawnSyncReturns } from "node:child_process";
import { expect, it } from "vitest";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const pilotRoot = join(repoRoot, "benchmarks", "pilot-2");
const vitestMjs = join(repoRoot, "node_modules", "vitest", "vitest.mjs");

function runHiddenTestOnUntouchedBase(task: string): SpawnSyncReturns<string> {
  const runFolder = mkdtempSync(join(tmpdir(), `pilot2-base-${task}-`));
  cpSync(join(pilotRoot, "app"), runFolder, { recursive: true });
  mkdirSync(join(runFolder, "tests"), { recursive: true });
  copyFileSync(join(pilotRoot, "hidden", `${task}.test.ts`), join(runFolder, "tests", `${task}.test.ts`));
  return spawnSync(process.execPath, [vitestMjs, "run", `tests/${task}.test.ts`, "--root", runFolder], {
    cwd: repoRoot,
    encoding: "utf8",
  });
}

function output(result: SpawnSyncReturns<string>): string {
  return `${result.stdout}\n${result.stderr}`;
}

it.each(["T1", "T2", "T3", "T4", "T5"])("%s hidden test fails on the untouched base app", (task) => {
  const result = runHiddenTestOnUntouchedBase(task);
  expect(result.error, output(result)).toBeUndefined();
  expect(result.signal, output(result)).toBeNull();
  expect(typeof result.status, output(result)).toBe("number");
  expect(result.status, output(result)).not.toBe(0);
});

it("prints OpenCode hook setup for arm B", () => {
  const tmpRoot = mkdtempSync(join(tmpdir(), "pilot2-prepare-"));
  const result = spawnSync(process.execPath, [join(pilotRoot, "prepare.mjs"), "B", "1"], {
    cwd: repoRoot,
    env: { ...process.env, TMPDIR: tmpRoot },
    encoding: "utf8",
  });
  expect(result.error, output(result)).toBeUndefined();
  expect(result.status, output(result)).toBe(0);
  expect(output(result)).toContain("ezy hooks install --yes --host opencode");
});
