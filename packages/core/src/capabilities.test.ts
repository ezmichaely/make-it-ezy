import { describe, expect, it } from "vitest";
import { extractCapabilities } from "./capabilities.js";

describe("extractCapabilities", () => {
  it("maps promotional video outcomes", () => {
    const caps = extractCapabilities("Create a promotional video");
    expect(caps).toEqual(
      expect.arrayContaining(["video scripting", "media generation", "editing / review"]),
    );
    expect(caps.length).toBeGreaterThanOrEqual(2);
    expect(caps.length).toBeLessThanOrEqual(5);
  });

  it("maps saas dashboard outcomes", () => {
    const caps = extractCapabilities("Build me a beautiful SaaS dashboard");
    expect(caps).toEqual(expect.arrayContaining(["frontend", "UI/UX", "testing"]));
  });

  it("maps structural engineering outcomes", () => {
    const caps = extractCapabilities("Act as a structural engineer on this beam");
    expect(caps.some((c) => /domain|calculation|report/i.test(c))).toBe(true);
  });

  it("falls back when lexicon misses", () => {
    const caps = extractCapabilities("xyzzy plugh fnord");
    expect(caps.length).toBeGreaterThan(0);
    expect(caps.join(" ")).toMatch(/xyzzy|plugh|fnord/);
  });

  it("returns empty for blank outcome", () => {
    expect(extractCapabilities("   ")).toEqual([]);
  });

  it.each([
    ["add stripe", "payments"],
    ["handle webhook", "webhooks"],
    ["use prisma", "database / state"],
    ["set up nextauth", "authentication"],
    ["security audit", "security review"],
    ["work offline", "offline / PWA"],
  ])("maps %s to %s", (outcome, label) => {
    expect(extractCapabilities(outcome)).toContain(label);
  });

  it("does not map event handlers to webhooks", () => {
    expect(extractCapabilities("click event handler")).not.toContain("webhooks");
  });

  it("maps 'service worker' to offline / PWA", () => {
    expect(extractCapabilities("add a service worker")).toContain("offline / PWA");
  });

  it("filters vague conversational filler from fallback capabilities", () => {
    const caps = extractCapabilities("can you please fix the bug");
    for (const bad of ["can", "you", "please", "bug", "fix"]) {
      expect(caps).not.toContain(bad);
    }
  });

  it("filters vague outcome tokens from fallback capabilities", () => {
    expect(extractCapabilities("make ezy better")).toEqual([]);
    expect(extractCapabilities("build the thing")).toEqual([]);
    expect(extractCapabilities("i want to add a feature")).toEqual([]);
  });
});
