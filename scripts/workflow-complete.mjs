#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import {
  currentBranch,
  currentHeadCommit,
  validateWorkflowCompletion,
  WORKFLOW_COMPLETED_PATH,
  WORKFLOW_COMPLETED_STATUS,
  WORKFLOW_COMPLETED_VERSION,
  WORKFLOW_NAME,
  WORKFLOW_STAGES,
} from "./check-workflow-completion.mjs";

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function gitRepoRoot(startDir) {
  try {
    return execFileSync("git", ["rev-parse", "--show-toplevel"], {
      cwd: resolve(startDir),
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return resolve(startDir);
  }
}

export function completeWorkflow(options = {}) {
  const repoRoot = resolve(options.repoRoot ?? gitRepoRoot(options.repoRoot ?? process.cwd()));
  const task = typeof options.task === "string" ? options.task.trim() : "";
  if (!isNonEmptyString(task)) {
    throw new Error("task is required; pass --task <task identity> or set WORKFLOW_TASK");
  }

  const branch = (options.branch ?? currentBranch(repoRoot)).trim();
  if (!isNonEmptyString(branch) || branch === "HEAD") {
    throw new Error("branch is required; could not determine current branch");
  }
  const headCommit = (options.headCommit ?? currentHeadCommit(repoRoot)).trim();
  if (!isNonEmptyString(headCommit)) {
    throw new Error("headCommit is required; could not determine current HEAD commit");
  }

  const completedAt = new Date(options.now ?? Date.now()).toISOString();
  const artifact = {
    version: WORKFLOW_COMPLETED_VERSION,
    task,
    workflowName: WORKFLOW_NAME,
    workflow: [...WORKFLOW_STAGES],
    status: WORKFLOW_COMPLETED_STATUS,
    completedAt,
    branch,
    headCommit,
  };

  const validation = validateWorkflowCompletion(artifact, { branch, headCommit });
  if (!validation.ok) {
    throw new Error(`refusing to generate invalid workflow completion evidence: ${validation.errors.join("; ")}`);
  }

  const evidencePath = join(repoRoot, WORKFLOW_COMPLETED_PATH);
  mkdirSync(dirname(evidencePath), { recursive: true });
  writeFileSync(evidencePath, `${JSON.stringify(artifact, null, 2)}\n`, "utf8");
  return { artifact, evidencePath };
}

function parseCliArgs(argv) {
  let task;
  let repoRoot;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--task") {
      if (i + 1 >= argv.length) throw new Error("--task requires a value");
      task = argv[++i];
    } else if (arg.startsWith("--task=")) {
      task = arg.slice("--task=".length);
    } else if (arg === "--repo") {
      if (i + 1 >= argv.length) throw new Error("--repo requires a value");
      repoRoot = argv[++i];
    } else if (arg.startsWith("--repo=")) {
      repoRoot = arg.slice("--repo=".length);
    } else {
      throw new Error(`unknown argument: ${arg}`);
    }
  }

  return { task, repoRoot };
}

function isMain() {
  if (!process.argv[1]) return false;
  try {
    return import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
  } catch {
    return false;
  }
}

export function main(argv = process.argv.slice(2)) {
  try {
    const args = parseCliArgs(argv);
    const repoRoot = args.repoRoot !== undefined ? resolve(args.repoRoot) : gitRepoRoot(process.cwd());
    const task = args.task ?? process.env.WORKFLOW_TASK;
    const result = completeWorkflow({ repoRoot, task });
    process.stdout.write(`Workflow completion evidence generated: ${WORKFLOW_COMPLETED_PATH}\n`);
    process.stdout.write(`${JSON.stringify(result.artifact, null, 2)}\n`);
  } catch (error) {
    process.stderr.write(`workflow completion refused: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}

if (isMain()) {
  main();
}
