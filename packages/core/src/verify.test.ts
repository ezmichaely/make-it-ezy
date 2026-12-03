import { describe, expect, it } from "vitest";
import { evaluateVerification } from "./verify.js";

const requirements = [{ id: "req-1", label: "Outcome is proven", required: true }];

describe("evaluateVerification", () => {
  it("returns PASS only when requirements are satisfied and verification evidence exists", () => {
    const result = evaluateVerification({
      originalIntent: "Add ezy verify",
      requirements,
      unmetRequirements: [],
      verification: {
        execution: "completed",
        testsPassed: true,
        buildPassed: true,
        checks: [{ id: "acceptance", passed: true, requirementIds: ["req-1"] }],
        artifactProduced: false,
      },
    });

    expect(result.decision).toBe("PASS");
    expect(result.nextAction).toBe("deliver");
    expect(result.reasons.join(" ")).toMatch(/supporting verification evidence/i);
  });

  it("returns FAIL when tests or builds fail", () => {
    const result = evaluateVerification({
      originalIntent: "Add ezy verify",
      requirements,
      unmetRequirements: [],
      verification: {
        execution: "completed",
        testsPassed: false,
        buildPassed: true,
      },
    });

    expect(result.decision).toBe("FAIL");
    expect(result.nextAction).toBe("iterate");
    expect(result.reasons.join(" ")).toMatch(/tests failed/i);
  });

  it("returns FAIL when a required requirement is unmet", () => {
    const result = evaluateVerification({
      originalIntent: "Add ezy verify",
      requirements,
      unmetRequirements: ["req-1"],
      verification: {
        execution: "completed",
        testsPassed: true,
        buildPassed: true,
      },
    });

    expect(result.decision).toBe("FAIL");
    expect(result.unmetRequirements).toEqual(["req-1"]);
  });

  it("returns UNCERTAIN when evidence is insufficient", () => {
    const result = evaluateVerification({
      originalIntent: "Add ezy verify",
      requirements,
      unmetRequirements: [],
      verification: {
        execution: "completed",
      },
    });

    expect(result.decision).toBe("UNCERTAIN");
    expect(result.nextAction).toBe("escalate");
  });

  it("returns UNCERTAIN when no acceptance criteria are recorded", () => {
    const result = evaluateVerification({
      originalIntent: "Add ezy verify",
      requirements: [],
      unmetRequirements: [],
      verification: {
        execution: "completed",
        testsPassed: true,
        buildPassed: true,
      },
    });

    expect(result.decision).toBe("UNCERTAIN");
    expect(result.reasons.join(" ")).toMatch(/no acceptance criteria/i);
  });

  it("returns UNCERTAIN when tests/build pass but no requirement-specific evidence exists", () => {
    const result = evaluateVerification({
      originalIntent: "Add ezy verify",
      requirements,
      unmetRequirements: [],
      verification: {
        execution: "completed",
        testsPassed: true,
        buildPassed: true,
      },
    });

    expect(result.decision).toBe("UNCERTAIN");
    expect(result.nextAction).toBe("escalate");
    expect(result.reasons.join(" ")).toMatch(/requirement-specific verified evidence/i);
  });

  it("returns UNCERTAIN when a passing check is unmapped to required criteria", () => {
    const result = evaluateVerification({
      originalIntent: "Add ezy verify",
      requirements,
      unmetRequirements: [],
      verification: {
        execution: "completed",
        testsPassed: true,
        buildPassed: true,
        checks: [{ id: "generic", passed: true }],
      },
    });

    expect(result.decision).toBe("UNCERTAIN");
    expect(result.reasons.join(" ")).toMatch(/requirement-specific verified evidence/i);
  });

  it("requires mapped passing evidence for every required criterion", () => {
    const twoReqs = [
      { id: "req-1", label: "First", required: true },
      { id: "req-2", label: "Second", required: true },
    ];
    const partial = evaluateVerification({
      originalIntent: "Add ezy verify",
      requirements: twoReqs,
      unmetRequirements: [],
      verification: {
        execution: "completed",
        testsPassed: true,
        buildPassed: true,
        checks: [{ id: "c1", passed: true, requirementIds: ["req-1"] }],
      },
    });
    expect(partial.decision).toBe("UNCERTAIN");
    expect(partial.reasons.join(" ")).toMatch(/Second/);

    const full = evaluateVerification({
      originalIntent: "Add ezy verify",
      requirements: twoReqs,
      unmetRequirements: [],
      verification: {
        execution: "completed",
        checks: [
          { id: "c1", passed: true, requirementIds: ["req-1"] },
          { id: "c2", passed: true, requirementIds: ["req-2"] },
        ],
      },
    });
    expect(full.decision).toBe("PASS");
  });
});
