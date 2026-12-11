#!/usr/bin/env node
import { cpSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const here = dirname(fileURLToPath(import.meta.url));
const appSource = join(here, "app");

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, stdio: "ignore" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} ${args.join(" ")} failed`);
}

function shellQuote(s) {
  return `'${s.replace(/'/g, "'\\''")}'`;
}

function main() {
  const [arm, repeatRaw] = process.argv.slice(2);
  if (arm !== "A" && arm !== "B") {
    process.stderr.write("usage: prepare.mjs <arm A|B> <repeat>\n");
    process.exitCode = 0;
    return;
  }
  const repeat = Number(repeatRaw ?? "1");
  if (!Number.isInteger(repeat) || repeat < 1) throw new Error("repeat must be a positive integer");

  const runFolder = mkdtempSync(join(tmpdir(), `ezy-pilot2-${arm.toLowerCase()}-${String(repeat)}-`));
  // mkdtempSync created the dir; copy into it after removing nothing. `cpSync` into existing dir copies contents when `recursive`.
  cpSync(appSource, runFolder, { recursive: true });

  run("git", ["init"], runFolder);
  run("git", ["config", "user.email", "pilot@example.invalid"], runFolder);
  run("git", ["config", "user.name", "Pilot"], runFolder);
  run("git", ["add", "."], runFolder);
  run("git", ["commit", "-m", "initial pilot fixture"], runFolder);

  console.log(`RUN_FOLDER=${runFolder}`);
  console.log(`arm=${arm}`);
  console.log(`repeat=${repeat}`);

  if (arm === "B") {
    const q = shellQuote(runFolder);
    console.log("\n# arm B setup (printed only; run nothing in a host agent automatically)");
    console.log(`cd ${q}`);
    console.log("ezy rules sync --yes");
    console.log("ezy hooks install --yes --host opencode");
    console.log("# Register approved tests as gates as each task's approved test is added, e.g.:");
    console.log('ezy approve test tests/approved/T1.test.ts --command "npm test -- tests/approved/T1.test.ts"');
    console.log("# Then start a fresh session per task with strict handoff from `ezy next`.");
  } else {
    console.log("\n# arm A setup");
    console.log(`cd ${shellQuote(runFolder)}`);
    console.log("# No Ezy; approved tests live in tests/approved/; AGENTS.md says not to break them.");
  }
}

mkdirSync(tmpdir(), { recursive: true });
main();
