import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  loadCapabilityCatalog,
  parseCapabilityCatalog,
  queryCapabilityCatalog,
  type CapabilityCatalogV1,
} from "./index.js";

const sample: CapabilityCatalogV1 = {
  version: 1,
  entries: [
    {
      id: "skill:obra/superpowers",
      name: "Superpowers",
      description: "Structured coding workflow for design, planning, and implementation.",
      kind: "contractor",
      source: "obra/superpowers",
      domains: ["coding", "workflow"],
      capabilities: ["planning", "tdd", "implementation"],
      triggers: ["feature", "bugfix", "refactor", "code"],
      trustTier: "approved-community",
      contextCost: "medium",
      ownsWorkflow: true,
      taskTypes: ["feature", "bugfix", "refactor"],
    },
    {
      id: "tool:ezy/verify",
      name: "Ezy Verify",
      description: "Bounded local outcome evidence verification.",
      kind: "tool",
      source: "make-it-ezy",
      domains: ["verification", "evidence"],
      capabilities: ["verification", "evidence"],
      triggers: ["verify", "evidence", "outcome"],
      trustTier: "builtin",
      contextCost: "low",
    },
  ],
};

describe("capability catalog R17", () => {
  it("parses valid V1 catalog", () => {
    const parsed = parseCapabilityCatalog(sample);
    expect(parsed.version).toBe(1);
    expect(parsed.entries).toHaveLength(2);
    expect(parsed.entries[0]?.id).toBe("skill:obra/superpowers");
  });

  it("rejects invalid version and duplicate ids", () => {
    expect(() => parseCapabilityCatalog({ version: 2, entries: [] })).toThrow(/version/);
    expect(() =>
      parseCapabilityCatalog({
        version: 1,
        entries: [sample.entries[0], { ...sample.entries[0], name: "dup" }],
      }),
    ).toThrow(/duplicate id/);
  });

  it("rejects missing required fields", () => {
    expect(() =>
      parseCapabilityCatalog({
        version: 1,
        entries: [{ id: "x", name: "x" }],
      }),
    ).toThrow(/Invalid catalog/);
  });

  it("loads catalog from local file", () => {
    const dir = mkdtempSync(join(tmpdir(), "ezy-catalog-"));
    const file = join(dir, "catalog.json");
    writeFileSync(file, JSON.stringify(sample));
    const loaded = loadCapabilityCatalog(file);
    expect(loaded.entries.map((e) => e.id)).toEqual(sample.entries.map((e) => e.id));
  });

  it("queries by text deterministically", () => {
    const results = queryCapabilityCatalog(sample.entries, { text: "verify outcome evidence" });
    expect(results[0]?.entry.id).toBe("tool:ezy/verify");
    expect(results[0]?.matched).toContain("verify");
  });

  it("filters by kind and domain", () => {
    const byKind = queryCapabilityCatalog(sample.entries, { kind: "contractor" });
    expect(byKind).toHaveLength(1);
    expect(byKind[0]?.entry.id).toBe("skill:obra/superpowers");

    const byDomain = queryCapabilityCatalog(sample.entries, { domains: ["verification"] });
    expect(byDomain).toHaveLength(1);
    expect(byDomain[0]?.entry.id).toBe("tool:ezy/verify");
  });

  it("returns empty when no match", () => {
    expect(queryCapabilityCatalog(sample.entries, { text: "cuda quantum" })).toEqual([]);
  });
});
