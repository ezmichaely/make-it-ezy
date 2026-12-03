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

  it("routes research task type to deep-research (one additional contractor)", () => {
    const routed = routeContractors("research");
    expect(routed).toHaveLength(1);
    expect(routed[0]?.contractor).toMatchObject({ name: "deep-research", trustTier: "builtin" });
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

  it("keeps builtin contractor set small and deterministic", () => {
    expect(BUILTIN_CONTRACTORS.map((c) => c.name)).toEqual(["superpowers", "deep-research"]);
  });
});
