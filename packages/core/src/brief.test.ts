import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { formatBriefInstructions, loadBrief, parseBrief, sanitizeText } from "./brief.js";

function validBrief(): Record<string, unknown> {
  return {
    version: 1,
    outcome: "Accept Stripe payments in checkout",
    taskType: "feature",
    requirements: [
      {
        id: "payments",
        label: "Stripe payments",
        priority: "required",
        why: "Users must pay by card",
        searchTerms: ["stripe", "payments"],
      },
    ],
    exclusions: [{ label: "Subscriptions", why: "Out of scope" }],
    research: [{ kind: "web", finding: "Stripe Checkout is hosted", source: "https://stripe.com/docs" }],
  };
}

function errorsOf(raw: unknown): string[] {
  const r = parseBrief(raw);
  if (r.ok) throw new Error("expected failure");
  return r.errors;
}

describe("parseBrief", () => {
  it("accepts a valid brief and preserves fields", () => {
    const r = parseBrief(validBrief());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.brief.research[0]?.source).toBe("https://stripe.com/docs");
    expect(r.brief.exclusions).toHaveLength(1);
  });

  it("defaults exclusions, research and source", () => {
    const b = validBrief();
    delete b.exclusions;
    b.research = [{ kind: "web", finding: "x" }];
    const r = parseBrief(b);
    expect(r.ok && r.brief.exclusions).toEqual([]);
    expect(r.ok && r.brief.research[0]?.source).toBeNull();
  });

  it("reports missing requirements", () => {
    const b = validBrief();
    delete b.requirements;
    expect(errorsOf(b).some((e) => e.includes("requirements:"))).toBe(true);
  });

  it("rejects more than 10 requirements", () => {
    const b = validBrief();
    const req = (b.requirements as Record<string, unknown>[])[0]!;
    b.requirements = Array.from({ length: 11 }, (_, i) => ({ ...req, id: `r-${String(i)}` }));
    expect(errorsOf(b)).toContain("requirements: at most 10");
  });

  it("accepts valid check and missing check", () => {
    const b = validBrief();
    const r1 = parseBrief(b);
    expect(r1.ok).toBe(true);
    if (!r1.ok) return;
    expect(r1.brief.requirements[0]?.check).toBeUndefined();

    (b.requirements as Record<string, unknown>[])[0]!.check = {
      command: ["pnpm", "vitest", "run", "tests/login.test.ts"],
    };
    const r2 = parseBrief(b);
    expect(r2.ok).toBe(true);
    if (!r2.ok) return;
    expect(r2.brief.requirements[0]?.check?.command).toEqual(["pnpm", "vitest", "run", "tests/login.test.ts"]);
    expect(r2.brief.requirements[0]?.check?.timeoutSec).toBe(300);
  });

  it("rejects invalid check shapes", () => {
    const b1 = validBrief();
    const req1 = (b1.requirements as Record<string, unknown>[])[0]!;
    req1.check = "bad";
    expect(errorsOf(b1)).toContain("requirements[0].check: must be an object");

    const b2 = validBrief();
    const req2 = (b2.requirements as Record<string, unknown>[])[0]!;
    req2.check = { command: "not-array" };
    expect(errorsOf(b2)).toContain("requirements[0].check.command: must be an array");

    const b3 = validBrief();
    const req3 = (b3.requirements as Record<string, unknown>[])[0]!;
    req3.check = { command: [] };
    expect(errorsOf(b3)).toContain("requirements[0].check.command: must have 1 to 20 items");

    const b4 = validBrief();
    const req4 = (b4.requirements as Record<string, unknown>[])[0]!;
    req4.check = { command: Array.from({ length: 21 }, (_, i) => `cmd${i}`) };
    expect(errorsOf(b4)).toContain("requirements[0].check.command: must have 1 to 20 items");

    const b5 = validBrief();
    const req5 = (b5.requirements as Record<string, unknown>[])[0]!;
    req5.check = { command: ["ok", "x".repeat(201)] };
    expect(errorsOf(b5).some((e) => e.includes("at most 200 characters"))).toBe(true);

    const b6 = validBrief();
    const req6 = (b6.requirements as Record<string, unknown>[])[0]!;
    req6.check = { command: ["ok"], timeoutSec: 0 };
    expect(errorsOf(b6)).toContain("requirements[0].check.timeoutSec: must be an integer between 1 and 1800");

    const b7 = validBrief();
    const req7 = (b7.requirements as Record<string, unknown>[])[0]!;
    req7.check = { command: ["ok"], timeoutSec: 1801 };
    expect(errorsOf(b7)).toContain("requirements[0].check.timeoutSec: must be an integer between 1 and 1800");

    const b8 = validBrief();
    const req8 = (b8.requirements as Record<string, unknown>[])[0]!;
    req8.check = { command: ["ok"], timeoutSec: 1.5 };
    expect(errorsOf(b8)).toContain("requirements[0].check.timeoutSec: must be an integer between 1 and 1800");
  });

  it("rejects bad ids", () => {
    const b = validBrief();
    ((b.requirements as Record<string, unknown>[])[0]!).id = "Payments";
    expect(errorsOf(b)).toContain("requirements[0].id: must match ^[a-z0-9-]{1,40}$");
  });

  it("rejects duplicate ids", () => {
    const b = validBrief();
    const req = (b.requirements as Record<string, unknown>[])[0];
    b.requirements = [req, { ...req }];
    expect(errorsOf(b)).toContain('requirements[1].id: duplicate "payments"');
  });

  it("rejects a 201-char label", () => {
    const b = validBrief();
    ((b.requirements as Record<string, unknown>[])[0]!).label = "a".repeat(201);
    expect(errorsOf(b)).toContain("requirements[0].label: at most 200 characters");
  });

  it("names allowed taskType values", () => {
    const b = validBrief();
    b.taskType = "epic";
    const e = errorsOf(b).find((x) => x.startsWith("taskType:"));
    expect(e).toContain("ui-change");
  });

  it("rejects version 2", () => {
    const b = validBrief();
    b.version = 2;
    expect(errorsOf(b)).toContain("version: must be 1");
  });

  it("collects multiple errors", () => {
    const b = validBrief();
    b.version = 2;
    b.taskType = "epic";
    expect(errorsOf(b).length).toBeGreaterThanOrEqual(2);
  });

  it("notes unknown top-level keys", () => {
    const b = validBrief();
    b.extra = 1;
    const r = parseBrief(b);
    expect(r.ok && r.notes).toContain('ignored unknown field "extra"');
  });

  it("sanitizes unknown field names in notes", () => {
    const b = validBrief();
    b["\u202Eev\u001bil" + "x".repeat(60)] = 1;
    const r = parseBrief(b);
    const note = r.ok ? (r.notes[0] ?? "") : "";
    expect(note).toContain("ignored unknown field");
    expect(note).not.toContain("\u202E");
    expect(note).not.toContain("\u001b");
    expect(note).toContain("\u2026");
  });

  it("sanitizes strings", () => {
    const b = validBrief();
    b.research = [{ kind: "web", finding: "\u202Eevil\u200B", source: null }];
    const r = parseBrief(b);
    expect(r.ok && r.brief.research[0]?.finding).toBe("evil");
  });

  it("allows all-stopword search terms", () => {
    const b = validBrief();
    ((b.requirements as Record<string, unknown>[])[0]!).searchTerms = ["add", "new"];
    expect(parseBrief(b).ok).toBe(true);
  });

  it("rejects non-object input", () => {
    expect(errorsOf(null)).toEqual(["$: must be an object"]);
  });

  it("accepts optional productProfile and stages (R12/R13)", () => {
    const b = validBrief();
    b.productProfile = {
      intent: "Build a website",
      projectMode: "greenfield",
      decisions: [{ id: "framework", value: null, state: "delegated", rationale: "User delegated" }],
      assumptions: ["Static site is enough"],
      openQuestions: [{ id: "deploy", question: "Where to deploy?", blocking: false }],
    };
    b.stages = [
      { id: "s1", title: "Clarify", objective: "Resolve profile", dependsOn: [], checkpoint: "profile approved" },
      { id: "s2", title: "Build", objective: "Implement", dependsOn: ["s1"], checkpoint: "tests pass" },
    ];
    const r = parseBrief(b);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.brief.productProfile?.projectMode).toBe("greenfield");
    expect(r.brief.productProfile?.decisions[0]?.state).toBe("delegated");
    expect(r.brief.stages).toHaveLength(2);
    expect(r.brief.stages?.[1]?.dependsOn).toEqual(["s1"]);
  });
});

describe("sanitizeText", () => {
  it("replaces controls with spaces and trims", () => {
    expect(sanitizeText(" a\nb\tc\u0085d ")).toBe("a b c d");
  });

  it("strips soft hyphen, ALM, word joiners and line/paragraph separators", () => {
    expect(sanitizeText("a\u061Cb\u00ADc\u2060d\u2064e\u2028f\u2029g")).toBe("abcdefg");
  });
});

describe("loadBrief", () => {
  const dir = mkdtempSync(join(tmpdir(), "brief-"));

  it("loads a BOM + CRLF file", () => {
    const p = join(dir, "ok.json");
    writeFileSync(p, "\uFEFF" + JSON.stringify(validBrief(), null, 2).replace(/\n/g, "\r\n"));
    expect(loadBrief(p).ok).toBe(true);
  });

  it("reports unreadable files", () => {
    const r = loadBrief(join(dir, "nope.json"));
    expect(!r.ok && r.errors[0]).toMatch(/cannot read file$/);
  });

  it("reports invalid JSON", () => {
    const p = join(dir, "bad.json");
    writeFileSync(p, "{bad json");
    const r = loadBrief(p);
    expect(!r.ok && r.errors[0]).toContain("invalid JSON");
  });

  it("sanitizes terminal escapes from parse errors and paths", () => {
    const p = join(dir, "esc\u001b]0;PATH\u0007.json");
    writeFileSync(p, "X\u001b]0;PWNED\u0007\u001b[31mRED");
    const r = loadBrief(p);
    expect(r.ok).toBe(false);
    const joined = r.ok ? "" : r.errors.join("\n");
    expect(joined).not.toContain("\u001b");
    expect(joined).not.toContain("\u0007");
    expect(joined).toContain("invalid JSON");
  });
});

describe("formatBriefInstructions", () => {
  it("includes instructions, schema and next command", () => {
    const out = formatBriefInstructions("add stripe", {
      projectRoot: "/p",
      packageName: "p",
      language: "TypeScript",
      frameworks: [],
      localSkills: Array.from({ length: 10 }, (_, i) => `skill-${i}`),
    });
    expect(out).toContain(".ezy/brief.json");
    expect(out).toContain("singular and plural");
    expect(out).toContain("searchTerms");
    expect(out).toContain("at most 200");
    expect(out).toContain("at most 10");
    expect(out).toContain("requirements");
    expect(out).toContain("exclusions");
    expect(out).toContain("research");
    expect(out).toContain("primary sources");
    expect(out).toContain('ezy next "add stripe" --brief .ezy/brief.json');
    expect(out).toContain("skill-7");
    expect(out).not.toContain("skill-8");
  });
});

describe("formatBriefInstructions escaping", () => {
  it("escapes shell metacharacters in the next command", () => {
    const out = formatBriefInstructions('say "hi" $HOME `x`', {
      projectRoot: null,
      packageName: null,
      language: null,
      frameworks: [],
      localSkills: [],
    });
    expect(out).toContain('ezy next "say \\"hi\\" \\$HOME \\`x\\`" --brief .ezy/brief.json');
  });
});
describe("formatBriefInstructions sharpen first (Step 6 / C1)", () => {
  it("contains four sharpen-first rules, keep-original rule, credit, and blocking rule", () => {
    const out = formatBriefInstructions("build me a website", {
      projectRoot: null,
      packageName: null,
      language: null,
      frameworks: [],
      localSkills: [],
    });
    expect(out).toContain("Sharpen first");
    expect(out).toContain("Keep every detail the person gave");
    expect(out).toContain("Drop filler and repetition");
    expect(out).toContain("Add nothing the person did not say or the repository does not show");
    expect(out).toContain("Keep the person's own terms; do not rename things");
    expect(out).toContain("original request is kept word for word");
    expect(out).toContain("first 200 characters if longer");
    expect(out).toContain("nidhinjs/prompt-master");
    expect(out).toContain("49b3a72469b1e7287d66387004ccfcca90e5968a");
    expect(out).toContain("source\": \"person");
    expect(out).toContain("kind\": \"project");
    expect(out).toContain("`blocking`");
    expect(out).toContain("would change the product, the architecture, the capability choice, the plan or the acceptance criteria");
  });
});

describe("Step 6 recovery: delegated rationale", () => {
  it("a decision with state delegated and no rationale is invalid, naming productProfile.decisions[i].rationale", () => {
    const b = validBrief();
    b.productProfile = {
      intent: "x",
      projectMode: "greenfield",
      decisions: [{ id: "framework", value: "Next.js", state: "delegated" }],
      assumptions: [],
      openQuestions: [],
    };
    const errors = errorsOf(b);
    expect(errors.some((e) => e.includes("productProfile.decisions[0].rationale"))).toBe(true);
  });
});
