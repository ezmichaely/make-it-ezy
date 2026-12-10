import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { syncRulesProject, renderRulesSyncBlock, replaceMarkedBlock, BEGIN_MARKER, END_MARKER } from "./rules-sync.js";

function tempRepo(): string {
  const root = mkdtempSync(join(tmpdir(), "ezy-rules-"));
  mkdirSync(join(root, ".ezy"), { recursive: true });
  writeFileSync(join(root, "package.json"), JSON.stringify({ name: "x" }));
  return root;
}

describe("renderRulesSyncBlock", () => {
  it("includes six RULES + anchored gates inside markers", () => {
    const root = tempRepo();
    const block = renderRulesSyncBlock(root);
    expect(block.startsWith(BEGIN_MARKER)).toBe(true);
    expect(block.endsWith(END_MARKER)).toBe(true);
    expect(block).toContain("1. Use exactly the skills listed, at the stage listed. No others.");
    expect(block).toContain("6. Done means `ezy verify --run` printed PASS. Never say \"done\" yourself.");
    expect(block).toContain("DO NOT CHANGE");
  });
});

describe("replaceMarkedBlock", () => {
  it("creates block when no markers", () => {
    expect(replaceMarkedBlock("hello", "BLOCK")).toContain("hello\n\nBLOCK");
  });
  it("an appended or new block ends the file with a newline", () => {
    expect(replaceMarkedBlock("hello", "BLOCK")).toBe("hello\n\nBLOCK\n");
    expect(replaceMarkedBlock("hello\n", "BLOCK")).toBe("hello\n\nBLOCK\n");
    expect(replaceMarkedBlock("", "BLOCK")).toBe("BLOCK\n");
  });
  it("updates in place; outside markers byte-identical", () => {
    const before = `pre\r\n${BEGIN_MARKER}\nold\n${END_MARKER}\r\npost`;
    const after = replaceMarkedBlock(before, `${BEGIN_MARKER}\nnew\n${END_MARKER}`);
    expect(after).toBe(`pre\r\n${BEGIN_MARKER}\nnew\n${END_MARKER}\r\npost`);
  });
});

describe("syncRulesProject", () => {
  it("creates AGENTS.md block with yes; idempotent; CLAUDE only if exists", async () => {
    const root = tempRepo();
    await syncRulesProject(root, { yes: true, isTTY: false });
    const agents = readFileSync(join(root, "AGENTS.md"), "utf8");
    expect(agents).toContain(BEGIN_MARKER);
    expect(agents).toContain(END_MARKER);
    expect(agents).toContain("RULES");
    expect(existsSync(join(root, "CLAUDE.md"))).toBe(false);
    await syncRulesProject(root, { yes: true, isTTY: false });
    expect(readFileSync(join(root, "AGENTS.md"), "utf8")).toBe(agents);

    // updates existing CLAUDE too; preserves outside bytes
    writeFileSync(join(root, "CLAUDE.md"), `A\r\n${BEGIN_MARKER}\nold\n${END_MARKER}\r\nB`, "utf8");
    await syncRulesProject(root, { yes: true, isTTY: false });
    const claude = readFileSync(join(root, "CLAUDE.md"), "utf8");
    expect(claude.startsWith(`A\r\n${BEGIN_MARKER}`)).toBe(true);
    expect(claude.endsWith(`${END_MARKER}\r\nB`)).toBe(true);
    expect(claude).not.toContain("\nold\n");
  });

  it("preserves text outside markers byte-identical", async () => {
    const root = tempRepo();
    const original = `# Header\r\n\r\n${BEGIN_MARKER}\nx\n${END_MARKER}\r\nTrailer\x00?`;
    writeFileSync(join(root, "AGENTS.md"), original, "utf8");
    await syncRulesProject(root, { yes: true, isTTY: false });
    const after = readFileSync(join(root, "AGENTS.md"), "utf8");
    expect(after.startsWith("# Header\r\n\r\n")).toBe(true);
    expect(after.endsWith("\r\nTrailer\x00?")).toBe(true);
  });

  it("non-TTY without yes refuses creating AGENTS.md with exit-2 style error", async () => {
    const root = tempRepo();
    await expect(syncRulesProject(root, { isTTY: false })).rejects.toMatchObject({ exitCode: 2 });
    expect(existsSync(join(root, "AGENTS.md"))).toBe(false);
  });
});

it("CLI ezy rules sync --yes creates AGENTS.md", async () => {
  const root = tempRepo();
  const { main } = await import("./index.js");
  const prev = process.cwd();
  try {
    process.chdir(root);
    const code = await main(["node", "ezy", "rules", "sync", "--yes"]);
    expect(code).toBe(0);
    expect(existsSync(join(root, "AGENTS.md"))).toBe(true);
  } finally {
    process.chdir(prev);
  }
});

it("CLI ezy rules sync non-TTY without --yes exits 2", async () => {
  const root = tempRepo();
  const { main } = await import("./index.js");
  const prev = process.cwd();
  try {
    process.chdir(root);
    const code = await main(["node", "ezy", "rules", "sync"]);
    expect(code).toBe(2);
    expect(existsSync(join(root, "AGENTS.md"))).toBe(false);
  } finally {
    process.chdir(prev);
  }
});

describe("rules sync with always-on skills", () => {
  it("lists the owner's always-on skills in the block", () => {
    const dir = mkdtempSync(join(tmpdir(), "ezy-rules-always-on-"));
    mkdirSync(join(dir, ".ezy"), { recursive: true });
    writeFileSync(join(dir, ".ezy", "always-on.json"), JSON.stringify({ version: 1, skills: ["ponytail"] }));
    const block = renderRulesSyncBlock(dir);
    expect(block).toContain("ALWAYS ON (set by the owner; use in every task)\n- ponytail");
  });
});
