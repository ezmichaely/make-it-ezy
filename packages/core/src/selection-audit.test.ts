import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { recommendSkills } from "./recommend.js";
import { planOutcome } from "./plan.js";

function repoWithPaymentSkills(): string {
  const root = mkdtempSync(join(tmpdir(), "ezy-selection-audit-"));
  writeFileSync(join(root, "package.json"), JSON.stringify({ name: "x" }));
  for (const name of ["payments", "payments2", "payments3"]) {
    const dir = join(root, ".agents", "skills", name);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "SKILL.md"), `---\nname: ${name}\ndescription: Payments checkout billing stripe\n---\n`, "utf8");
  }
  return root;
}

describe("Step 16 selection audit evidence", () => {
  it("documents recommend shortlist vs plan minimum disagreement without rewriting selection", async () => {
    const root = repoWithPaymentSkills();
    const rec = await recommendSkills("payments", { cwd: root, localOnly: true });
    const plan = await planOutcome("payments", { cwd: root, localOnly: true });

    const recNames = rec.recommended.map((i) => i.hit.name);
    const planNames = plan.recommended.map((i) => i.hit.name);

    expect(recNames).toContain("payments");
    expect(recNames).toContain("payments2");
    expect(recNames).toContain("payments3");
    expect(planNames).toEqual(["payments"]);
    expect(planNames).not.toContain("payments2");
    expect(planNames).not.toContain("payments3");
    // Reasons remain present on both sides; no consolidation attempted.
    expect(rec.recommended.every((i) => i.reason.length > 0)).toBe(true);
    expect(plan.recommended.every((i) => i.reason.length > 0)).toBe(true);
  });
});
