import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";
import { planOutcome } from "./plan.js";

describe("lifecycle boundary (R10 bounded wiring)", () => {
  it("planOutcome does not produce lifecycle outcome decisions", async () => {
    const cwd = mkdtempSync(join(tmpdir(), "ezy-lifecycle-boundary-"));
    try {
      const report = await planOutcome("add a small button", { cwd, localOnly: true });
      expect(report).not.toHaveProperty("decision");
      expect(report).not.toHaveProperty("nextAction");
      expect(report).toHaveProperty("recommended");
      expect(report).toHaveProperty("notes");
    } finally {
      rmSync(cwd, { recursive: true, force: true });
    }
  });

  it("planner module does not import lifecycle outcome evaluation", () => {
    const src = readFileSync(new URL("./plan.ts", import.meta.url), "utf8");
    expect(src).not.toMatch(/evaluateOutcome|evaluateVerification|lifecycle/);
  });
});
