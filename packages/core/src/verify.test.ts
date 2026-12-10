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
        checks: [{ id: "acceptance", passed: true, requirementIds: ["req-1"], origin: "ezy-executed" }],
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
        checks: [{ id: "c1", passed: true, requirementIds: ["req-1"], origin: "ezy-executed" }],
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
          { id: "c1", passed: true, requirementIds: ["req-1"], origin: "ezy-executed" },
          { id: "c2", passed: true, requirementIds: ["req-2"], origin: "ezy-executed" },
        ],
      },
    });
    expect(full.decision).toBe("PASS");
  });

  describe("check origin (#163)", () => {
    const twoReqs = [
      { id: "req-1", label: "First", required: true },
      { id: "req-2", label: "Second", required: true },
    ];
    const run = (checks: NonNullable<Parameters<typeof evaluateVerification>[0]["verification"]["checks"]>, reqs = requirements) =>
      evaluateVerification({
        originalIntent: "Add ezy verify",
        requirements: reqs,
        unmetRequirements: [],
        verification: { execution: "completed", checks },
      });

    it("treats a mapped check without origin as agent-claimed: UNCERTAIN, naming the criterion", () => {
      const result = run([{ id: "trust-me", passed: true, requirementIds: ["req-1"] }]);
      expect(result.decision).toBe("UNCERTAIN");
      expect(result.manual).toBeUndefined();
      expect(result.reasons.join(" ")).toMatch(/Claim-only evidence for: Outcome is proven/);
    });

    it("never lets model-graded checks prove a criterion", () => {
      const result = run([{ id: "graded", passed: true, requirementIds: ["req-1"], origin: "model-graded" }]);
      expect(result.decision).toBe("UNCERTAIN");
      expect(result.reasons.join(" ")).toMatch(/Claim-only evidence for: Outcome is proven/);
    });

    it("does not let one forged agent-claimed check cover every criterion", () => {
      const result = run([{ id: "everything", passed: true, requirementIds: ["req-1", "req-2"], origin: "agent-claimed" }], twoReqs);
      expect(result.decision).toBe("UNCERTAIN");
      expect(result.reasons.join(" ")).toMatch(/Claim-only evidence for: First/);
      expect(result.reasons.join(" ")).toMatch(/Claim-only evidence for: Second/);
    });

    it("with mixed origins, names only the criterion that rests on a claim", () => {
      const result = run(
        [
          { id: "c1", passed: true, requirementIds: ["req-1"], origin: "ezy-executed" },
          { id: "c2", passed: true, requirementIds: ["req-2"], origin: "agent-claimed" },
        ],
        twoReqs,
      );
      expect(result.decision).toBe("UNCERTAIN");
      expect(result.reasons.join(" ")).toMatch(/Claim-only evidence for: Second/);
      expect(result.reasons.join(" ")).not.toMatch(/Claim-only evidence for: First/);
    });

    it("gives a labelled manual PASS when a criterion rests on person-checked evidence", () => {
      const result = run(
        [
          { id: "c1", passed: true, requirementIds: ["req-1"], origin: "ezy-executed" },
          { id: "c2", passed: true, requirementIds: ["req-2"], origin: "person-checked" },
        ],
        twoReqs,
      );
      expect(result.decision).toBe("PASS");
      expect(result.manual).toBe(true);
      expect(result.reasons[0]).toMatch(/^Manual PASS/);
      expect(result.reasons.join(" ")).toMatch(/Person-checked: Second/);
      expect(result.reasons.join(" ")).not.toMatch(/Person-checked: First/);
    });

    it("gives a plain PASS when every criterion has an ezy-executed check", () => {
      const result = run([{ id: "c1", passed: true, requirementIds: ["req-1"], origin: "ezy-executed" }]);
      expect(result.decision).toBe("PASS");
      expect(result.manual).toBeUndefined();
    });

    it("keeps FAIL as conservative as before, whatever the origin", () => {
      expect(run([{ id: "c1", passed: false, requirementIds: ["req-1"], origin: "ezy-executed" }]).decision).toBe("FAIL");
      expect(run([{ id: "c1", passed: false, requirementIds: ["req-1"] }]).decision).toBe("FAIL");
    });
  });
});
