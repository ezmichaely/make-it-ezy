import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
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
};

afterEach(() => {
  for (const dir of tempDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("workflow completion evidence", () => {
  it("accepts the minimal completed artifact", () => {
    expect(validateWorkflowCompletion(validEvidence)).toEqual({ ok: true, errors: [] });
  });

  it("rejects missing, malformed, incomplete, or wrong-workflow evidence", () => {
    expect(validateWorkflowCompletion(null).ok).toBe(false);
    expect(validateWorkflowCompletion({ ...validEvidence, status: "in-progress" }).ok).toBe(false);
    expect(validateWorkflowCompletion({ ...validEvidence, workflow: [...WORKFLOW_STAGES].reverse() }).ok).toBe(false);
    expect(validateWorkflowCompletion({ ...validEvidence, workflowName: "other workflow" }).ok).toBe(false);
    expect(validateWorkflowCompletion({ ...validEvidence, completedAt: "not a date" }).ok).toBe(false);
    expect(validateWorkflowCompletion({ ...validEvidence, task: "" }).ok).toBe(false);
    expect(validateWorkflowCompletion({ ...validEvidence, branch: "" }).ok).toBe(false);
    expect(validateWorkflowCompletion({ ...validEvidence, version: 2 }).ok).toBe(false);
  });

  it("rejects branch context mismatch", () => {
    const result = validateWorkflowCompletion(validEvidence, { branch: "other-branch" });
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes("branch must match"))).toBe(true);
  });

  it("fails when the artifact is missing or invalid JSON", () => {
    const repo = makeRepo();
    expect(checkWorkflowCompletion(repo).ok).toBe(false);

    const evidenceDir = join(repo, ".ezy");
    mkdirSync(evidenceDir, { recursive: true });
    writeFileSync(join(evidenceDir, "workflow-completed.json"), "{not json", "utf8");
    expect(checkWorkflowCompletion(repo).ok).toBe(false);
  });

  it("reads the tracked artifact location", () => {
    const repo = makeRepo();
    const evidenceDir = join(repo, ".ezy");
    mkdirSync(evidenceDir, { recursive: true });
    writeFileSync(join(evidenceDir, "workflow-completed.json"), JSON.stringify(validEvidence), "utf8");
    expect(checkWorkflowCompletion(repo)).toEqual({ ok: true, errors: [] });
    expect(WORKFLOW_COMPLETED_PATH).toBe(".ezy/workflow-completed.json");
  });
});
