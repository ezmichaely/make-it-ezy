#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const WORKFLOW_COMPLETED_VERSION = 1;
export const WORKFLOW_COMPLETED_PATH = ".ezy/workflow-completed.json";
export const WORKFLOW_NAME = "AGENTS.md + docs/AGENT-WORKFLOW.md";
export const WORKFLOW_COMPLETED_STATUS = "completed";
export const WORKFLOW_STAGES = Object.freeze([
  "READ",
  "VERIFY",
  "CLASSIFY",
  "PLAN",
  "CHANGE",
  "TEST",
  "SYNC_DOCS",
  "VERIFY_AGAIN",
]);

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function sameStages(actual, expected) {
  return Array.isArray(actual) && actual.length === expected.length && expected.every((stage, i) => actual[i] === stage);
}

export function validateWorkflowCompletion(raw, context = {}) {
  const errors = [];

  if (!isRecord(raw)) {
    return { ok: false, errors: ["workflow completion evidence must be a JSON object"] };
  }

  if (raw.version !== WORKFLOW_COMPLETED_VERSION) {
    errors.push(`version must be ${WORKFLOW_COMPLETED_VERSION}`);
  }
  if (!isNonEmptyString(raw.task)) {
    errors.push("task must be a non-empty string");
  }
  if (raw.workflowName !== WORKFLOW_NAME) {
    errors.push(`workflowName must be "${WORKFLOW_NAME}"`);
  }
  if (!sameStages(raw.workflow, WORKFLOW_STAGES)) {
    errors.push(`workflow must be ${JSON.stringify(WORKFLOW_STAGES)}`);
  }
  if (raw.status !== WORKFLOW_COMPLETED_STATUS) {
    errors.push(`status must be "${WORKFLOW_COMPLETED_STATUS}"`);
  }
  if (!isNonEmptyString(raw.completedAt)) {
    errors.push("completedAt must be a non-empty ISO-8601 timestamp");
  } else if (Number.isNaN(Date.parse(raw.completedAt))) {
    errors.push("completedAt must be a valid timestamp");
  }
  if (!isNonEmptyString(raw.branch)) {
    errors.push("branch must be a non-empty string");
  } else if (
    context.branch &&
    context.branch !== "HEAD" &&
    context.branch !== "main" &&
    context.branch !== "master" &&
    !context.branch.startsWith("dependabot/") &&
    !context.branch.startsWith("release-please") &&
    raw.branch !== context.branch
  ) {
    errors.push(`branch must match current branch "${context.branch}"`);
  }

  if (!isNonEmptyString(raw.headCommit)) {
    errors.push("headCommit must be a non-empty string");
  } else if (context.headCommit && raw.headCommit !== context.headCommit) {
    const allowed = typeof context.headCommitAncestor === "function"
      ? context.headCommitAncestor(raw.headCommit, context.headCommit)
      : false;
    if (!allowed) {
      errors.push(`headCommit must match current HEAD "${context.headCommit}" (or be an ancestor on integration branches)`);
    }
  }

  return { ok: errors.length === 0, errors };
}

function gitBranch(repoRoot) {
  try {
    return execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], {
      cwd: repoRoot,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "";
  }
}

function gitHeadCommit(repoRoot) {
  try {
    return execFileSync("git", ["rev-parse", "HEAD"], {
      cwd: repoRoot,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "";
  }
}

export function currentBranch(repoRoot) {
  return process.env.GITHUB_HEAD_REF || process.env.GITHUB_REF_NAME || gitBranch(repoRoot);
}

export function currentHeadCommit(repoRoot) {
  return process.env.GITHUB_SHA || gitHeadCommit(repoRoot);
}

function shouldEnforceHeadCommit(branch) {
  // Enforce HEAD match on integration contexts where stale evidence can slip through.
  // Skip on feature PR branches to avoid self-referential commit-hash deadlock.
  return !branch || branch === "HEAD" || branch === "main" || branch === "master";
}

function gitIsAncestor(repoRoot, maybeAncestor, head) {
  try {
    execFileSync("git", ["merge-base", "--is-ancestor", maybeAncestor, head], {
      cwd: repoRoot,
      stdio: ["ignore", "ignore", "ignore"],
    });
    return true;
  } catch {
    return false;
  }
}

export function checkWorkflowCompletion(repoRoot = process.cwd(), context = {}) {
  const root = resolve(repoRoot);
  const evidencePath = join(root, WORKFLOW_COMPLETED_PATH);
  let raw;

  try {
    raw = JSON.parse(readFileSync(evidencePath, "utf8"));
  } catch (error) {
    return {
      ok: false,
      errors: [
        `${WORKFLOW_COMPLETED_PATH} is required and must contain valid JSON: ${error instanceof Error ? error.message : String(error)}`,
      ],
    };
  }

  return validateWorkflowCompletion(raw, context);
}

function isMain() {
  if (!process.argv[1]) return false;
  try {
    return import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
  } catch {
    return false;
  }
}

export async function main() {
  const repoRoot = resolve(process.argv[2] ?? process.cwd());
  const branch = currentBranch(repoRoot);
  const context = { branch };
  if (shouldEnforceHeadCommit(branch)) {
    const headCommit = currentHeadCommit(repoRoot);
    if (headCommit) {
      context.headCommit = headCommit;
      context.headCommitAncestor = (ancestor, head) => gitIsAncestor(repoRoot, ancestor, head);
    }
  }
  const result = checkWorkflowCompletion(repoRoot, context);
  if (!result.ok) {
    for (const error of result.errors) process.stderr.write(`workflow completion check failed: ${error}\n`);
    process.exitCode = 1;
    return;
  }
  process.stdout.write(`Workflow completion evidence valid: ${WORKFLOW_COMPLETED_PATH}\n`);
}

if (isMain()) {
  await main();
}
