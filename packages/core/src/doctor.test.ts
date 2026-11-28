import { describe, expect, it, vi } from "vitest";
import { runDoctor } from "./doctor.js";
import type { SkillSource, SourceResult } from "./skill-source.js";

function makeSource(name: string, state: SourceResult["state"]): SkillSource {
  return {
    name,
    discover: async () => ({ source: name, state, hits: [], error: state === "available" ? null : "boom" }),
  };
}

describe("runDoctor", () => {
  it("reports source health from injected sources", async () => {
    const report = await runDoctor({
      skipRemote: false,
      sources: [makeSource("skills.sh", "authentication_required"), makeSource("github", "available")],
      fetchImpl: vi.fn() as unknown as typeof fetch,
    });
    const sh = report.checks.find((c) => c.id === "source-skills.sh");
    const gh = report.checks.find((c) => c.id === "source-github");
    expect(sh?.detail).toContain("authentication_required");
    expect(gh?.detail).toContain("available");
  });

  it("does not fail when remote source unavailable", async () => {
    const report = await runDoctor({
      skipRemote: false,
      sources: [makeSource("skills.sh", "unavailable")],
    });
    expect(report.ok).toBe(true);
  });

  it("skips remote when skipRemote", async () => {
    const report = await runDoctor({ skipRemote: true });
    expect(report.checks.some((c) => c.id.startsWith("source-"))).toBe(false);
  });
});
