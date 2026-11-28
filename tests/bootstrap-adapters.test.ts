import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

describe("host bootstrap adapters", () => {
  it("CLAUDE.md points to AGENTS.md", () => {
    const p = join(root, "CLAUDE.md");
    expect(existsSync(p)).toBe(true);
    const text = readFileSync(p, "utf8");
    expect(text).toContain("AGENTS.md");
    expect(text).toContain("docs/AGENT-WORKFLOW.md");
  });

  it("Cursor rules point to AGENTS.md", () => {
    const p = join(root, ".cursor", "rules", "make-it-ezy.mdc");
    expect(existsSync(p)).toBe(true);
    const text = readFileSync(p, "utf8");
    expect(text).toContain("AGENTS.md");
    expect(text).toContain("docs/AGENT-WORKFLOW.md");
  });

  it("AGENTS.md and workflow doc exist", () => {
    expect(existsSync(join(root, "AGENTS.md"))).toBe(true);
    expect(existsSync(join(root, "docs", "AGENT-WORKFLOW.md"))).toBe(true);
  });
});
