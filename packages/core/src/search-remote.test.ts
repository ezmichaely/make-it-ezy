import { describe, expect, it } from "vitest";
import { searchSkillsSh } from "./search-remote.js";

function fetchJson(data: unknown[]): typeof fetch {
  return async () => new Response(JSON.stringify({ data }), { status: 200, headers: { "Content-Type": "application/json" } });
}

describe("searchSkillsSh remote scoring (Step 11 recovery / T4)", () => {
  it("T4-A: a hit with a description is scored and shown with that description (mocked fetch; no network)", async () => {
    const res = await searchSkillsSh("payments", {
      fetchImpl: fetchJson([{ id: "1", source: "acme/payments", slug: "checkout", name: "checkout", description: "Payments checkout billing for Stripe", installs: 0 }]),
    });
    expect(res.error).toBeNull();
    expect(res.hits[0]?.description).toBe("Payments checkout billing for Stripe");
  });

  it("T4-B: a hit without one behaves as today (name from source; catalog hit description fallback)", async () => {
    const res = await searchSkillsSh("checkout", { fetchImpl: fetchJson([{ source: "acme/repo", slug: "checkout" }]) });
    expect(res.error).toBeNull();
    expect(res.hits[0]?.description).toBe("Catalog hit from acme/repo");
  });

  it("T4-C + relevant ranks above unrelated when real descriptions are present", async () => {
    const res = await searchSkillsSh("payments checkout", {
      fetchImpl: fetchJson([
        { source: "a", slug: "unrelated", description: "Game changelog and colors", installs: 0 },
        { source: "a", slug: "payments", description: "Payments checkout billing discounts shipping", installs: 0 },
      ]),
    });
    expect(res.error).toBeNull();
    expect(res.hits[0]?.name).toBe("payments");
    expect(res.hits[0]?.description).toContain("Payments checkout");
  });
});
