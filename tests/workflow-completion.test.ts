import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  checkWorkflowCompletion,
  WORKFLOW_COMPLETED_PATH,
  WORKFLOW_NAME,
  WORKFLOW_STAGES,
  validateWorkflowCompletion,
} from "../scripts/check-workflow-completion.mjs";
import { completeWorkflow } from "../scripts/workflow-complete.mjs";

const tempDirs: string[] = [];

function makeRepo() {
  const dir = mkdtempSync(join(tmpdir(), "ezy-workflow-"));
  tempDirs.push(dir);
  return dir;
}

const validEvidence = {
  version: 1,
  task: "Fix Ezy Bootstrap + Workflow Enforcement",
  workflowName: WORKFLOW_NAME,
  workflow: [...WORKFLOW_STAGES],
  status: "completed",
  completedAt: "2026-11-29T00:00:00.000Z",
  branch: "task/fix-ezy-bootstrap-workflow-enforcement",
  headCommit: "0123456789abcdef0123456789abcdef01234567",
};

afterEach(() => {
  for (const dir of tempDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("workflow completion evidence", () => {
  it("accepts the minimal completed artifact", () => {
    expect(validateWorkflowCompletion(validEvidence)).toEqual({ ok: true, errors: [] });
  });

  it("rejects missing task", () => {
    expect(validateWorkflowCompletion({ ...validEvidence, task: "" }).ok).toBe(false);
  });

  it("rejects missing branch", () => {
    expect(validateWorkflowCompletion({ ...validEvidence, branch: "" }).ok).toBe(false);
  });

  it("rejects invalid workflow", () => {
    expect(validateWorkflowCompletion({ ...validEvidence, workflow: [...WORKFLOW_STAGES].reverse() }).ok).toBe(false);
    expect(validateWorkflowCompletion({ ...validEvidence, workflowName: "other workflow" }).ok).toBe(false);
    expect(validateWorkflowCompletion({ ...validEvidence, workflow: [...WORKFLOW_STAGES, "EXTRA"] }).ok).toBe(false);
  });

  it("rejects invalid status", () => {
    expect(validateWorkflowCompletion({ ...validEvidence, status: "in-progress" }).ok).toBe(false);
    expect(validateWorkflowCompletion({ ...validEvidence, status: "PASS" }).ok).toBe(false);
  });

  it("rejects invalid timestamp", () => {
    expect(validateWorkflowCompletion({ ...validEvidence, completedAt: "not a date" }).ok).toBe(false);
    expect(validateWorkflowCompletion({ ...validEvidence, completedAt: "" }).ok).toBe(false);
  });

  it("rejects branch mismatch when branch context is available", () => {
    const result = validateWorkflowCompletion(validEvidence, { branch: "other-branch" });
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes("branch must match"))).toBe(true);
  });

  it("rejects missing headCommit", () => {
    expect(validateWorkflowCompletion({ ...validEvidence, headCommit: "" }).ok).toBe(false);
    expect(validateWorkflowCompletion({ ...validEvidence, headCommit: undefined }).ok).toBe(false);
  });

  it("rejects headCommit mismatch when head commit context is provided", () => {
    const result = validateWorkflowCompletion(validEvidence, {
      branch: validEvidence.branch,
      headCommit: "ffffffffffffffffffffffffffffffffffffffff",
      headCommitAncestor: () => false,
    });
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes("headCommit must match"))).toBe(true);
  });

  it("accepts headCommit when it is an ancestor of current HEAD (integration deadlock-safe)", () => {
    const result = validateWorkflowCompletion(validEvidence, {
      branch: "main",
      headCommit: "1111111111111111111111111111111111111111",
      headCommitAncestor: () => true,
    });
    expect(result.ok).toBe(true);
  });

  it("accepts matching headCommit when head commit context is provided", () => {
    const result = validateWorkflowCompletion(validEvidence, {
      branch: validEvidence.branch,
      headCommit: validEvidence.headCommit,
    });
    expect(result).toEqual({ ok: true, errors: [] });
  });
  it("accepts inherited evidence on integration and bot branches", () => {
    for (const branch of ["main", "master", "HEAD", "dependabot/npm_and_yarn/foo", "release-please--branches--main--components--make-it-ezy"]) {
      const result = validateWorkflowCompletion(validEvidence, { branch });
      expect(result.ok).toBe(true);
    }
  });

  it("rejects missing, malformed, or wrong-version evidence", () => {
    expect(validateWorkflowCompletion(null).ok).toBe(false);
    expect(validateWorkflowCompletion({ ...validEvidence, version: 2 }).ok).toBe(false);

    const repo = makeRepo();
    expect(checkWorkflowCompletion(repo).ok).toBe(false);
    const evidenceDir = join(repo, ".ezy");
    mkdirSync(evidenceDir, { recursive: true });
    writeFileSync(join(evidenceDir, "workflow-completed.json"), "{not json", "utf8");
    expect(checkWorkflowCompletion(repo).ok).toBe(false);
  });

  it("completion helper generates expected artifact and passes validation", () => {
    const repo = makeRepo();
    const evidenceDir = join(repo, ".ezy");
    mkdirSync(evidenceDir, { recursive: true });
    writeFileSync(join(evidenceDir, "brain.json"), JSON.stringify({ version: 1, lastPlan: { outcome: "keep" } }), "utf8");
    writeFileSync(join(evidenceDir, "brief.json"), JSON.stringify({ keep: true }), "utf8");

    const result = completeWorkflow({
      repoRoot: repo,
      task: "Fix Ezy Bootstrap + Workflow Enforcement",
      branch: "task/fix-ezy-bootstrap-workflow-enforcement",
      headCommit: "0123456789abcdef0123456789abcdef01234567",
      now: Date.parse("2026-11-29T00:00:00.000Z"),
    });

    expect(result.evidencePath).toBe(join(repo, WORKFLOW_COMPLETED_PATH));
    expect(existsSync(result.evidencePath)).toBe(true);
    expect(JSON.parse(readFileSync(result.evidencePath, "utf8"))).toEqual(result.artifact);
    expect(result.artifact).toEqual({
      version: 1,
      task: "Fix Ezy Bootstrap + Workflow Enforcement",
      workflowName: WORKFLOW_NAME,
      workflow: [...WORKFLOW_STAGES],
      status: "completed",
      completedAt: "2026-11-29T00:00:00.000Z",
      branch: "task/fix-ezy-bootstrap-workflow-enforcement",
      headCommit: "0123456789abcdef0123456789abcdef01234567",
    });
    expect(checkWorkflowCompletion(repo, { branch: result.artifact.branch, headCommit: result.artifact.headCommit })).toEqual({ ok: true, errors: [] });
    expect(readFileSync(join(evidenceDir, "brain.json"), "utf8")).toContain("keep");
    expect(readFileSync(join(evidenceDir, "brief.json"), "utf8")).toContain("keep");
  });

  it("completion helper refuses missing or invalid required context", () => {
    const repo = makeRepo();
    expect(() => completeWorkflow({ repoRoot: repo, task: "", branch: "task/example", headCommit: "abc" })).toThrow(/task is required/);
    expect(() => completeWorkflow({ repoRoot: repo, task: "example", branch: "", headCommit: "abc" })).toThrow(/branch is required/);
    expect(() => completeWorkflow({ repoRoot: repo, task: "example", branch: "HEAD", headCommit: "abc" })).toThrow(/branch is required/);
    expect(() => completeWorkflow({ repoRoot: repo, task: "example", branch: "task/example", headCommit: "" })).toThrow(/headCommit is required/);
  });

  it("existing repository behavior remains unaffected when artifact is valid", () => {
    const repo = makeRepo();
    completeWorkflow({ repoRoot: repo, task: "example", branch: "task/example", headCommit: "abc123" });
    expect(checkWorkflowCompletion(repo, { branch: "task/example" }).ok).toBe(true);
    expect(checkWorkflowCompletion(repo, { branch: "other" }).ok).toBe(false);
  });
});
