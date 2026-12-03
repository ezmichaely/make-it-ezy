import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { planOutcome } from "./plan.js";

describe("lifecycle boundary (R10 bounded wiring)", () => {
  it("planOutcome does not produce lifecycle outcome decisions", async () => {
    const report = await planOutcome("add a small button", { cwd: process.cwd(), localOnly: true });
    expect(report).not.toHaveProperty("decision");
    expect(report).not.toHaveProperty("nextAction");
    expect(report).toHaveProperty("recommended");
    expect(report).toHaveProperty("notes");
  });

  it("planner module does not import lifecycle outcome evaluation", () => {
    const src = readFileSync(new URL("./plan.ts", import.meta.url), "utf8");
    expect(src).not.toMatch(/evaluateOutcome|evaluateVerification|lifecycle/);
  });
});
