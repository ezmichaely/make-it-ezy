import { describe, expect, it } from "vitest";
import {
  BUILTIN_CONTRACTORS,
  DEEP_RESEARCH_CONTRACTOR,
  isContractorTrustRoutable,
  routeContractors,
  SUPERPOWERS_CONTRACTOR,
} from "./index.js";

describe("contractors R19", () => {
  it("routes supported coding task types to superpowers", () => {
    const routed = routeContractors("feature");
    expect(routed).toHaveLength(1);
    expect(routed[0]?.contractor.name).toBe("superpowers");
    expect(routed[0]?.reason).toContain("feature");
  });

  it("routes deep research intent to deep-research (one additional contractor)", () => {
    const routed = routeContractors("research", { outcome: "Compare Bun vs pnpm for monorepo CI speed and report tradeoffs" });
    expect(routed).toHaveLength(1);
    expect(routed[0]?.contractor).toMatchObject({ name: "deep-research", trustTier: "builtin" });
  });

  it("does not auto-route light research lookups to deep-research", () => {
    expect(routeContractors("research", { outcome: "What is the latest Node LTS version?" })).toEqual([]);
    expect(routeContractors("research")).toEqual([]);
  });

  it("does not route unsupported task types", () => {
    expect(routeContractors("unknown")).toEqual([]);
    expect(routeContractors(null)).toEqual([]);
  });

  it("enforces trust gate per R18 policy", () => {
    expect(isContractorTrustRoutable({ ...SUPERPOWERS_CONTRACTOR, trustTier: "unknown" })).toBe(false);
    expect(isContractorTrustRoutable({ ...SUPERPOWERS_CONTRACTOR, trustTier: "approved-community" })).toBe(true);
    expect(isContractorTrustRoutable(DEEP_RESEARCH_CONTRACTOR)).toBe(true);
  });

  it("requires review for non-builtin contractors and never routes rejected ones", () => {
    const base = { ...SUPERPOWERS_CONTRACTOR };
    delete base.reviewState;
    expect(isContractorTrustRoutable(base)).toBe(false);
    expect(isContractorTrustRoutable({ ...base, reviewState: "unreviewed" })).toBe(false);
    expect(isContractorTrustRoutable({ ...base, reviewState: "approved" })).toBe(true);
    expect(isContractorTrustRoutable({ ...DEEP_RESEARCH_CONTRACTOR, reviewState: "rejected" })).toBe(false);
  });

  it("keeps builtin contractor set small and deterministic", () => {
    expect(BUILTIN_CONTRACTORS.map((c) => c.name)).toEqual(["superpowers", "deep-research"]);
  });
});
