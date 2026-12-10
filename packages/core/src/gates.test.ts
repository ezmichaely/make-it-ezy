import { describe, it, expect } from "vitest";
import { parseGates } from "./gates.js";

describe("parseGates", () => {
  it("rejects non-object root", () => {
    expect(() => parseGates(null)).toThrow();
    expect(() => parseGates("x")).toThrow();
  });
  it("rejects wrong version", () => {
    expect(() => parseGates({ version: 2, gates: [] })).toThrow();
  });
  it("rejects missing gates array", () => {
    expect(() => parseGates({ version: 1 })).toThrow();
  });
  it("rejects invalid kind", () => {
    expect(() => parseGates({ version: 1, gates: [{ id: "a", kind: "bad", path: "p", approvedAt: "t", approvedBy: "u" }] })).toThrow();
  });
  it("parses valid minimal file gate", () => {
    const g = parseGates({
      version: 1,
      gates: [{ id: "file:x", kind: "file", path: "x.txt", sha256: "abc", approvedAt: "2024-01-01T00:00:00Z", approvedBy: "cli" }],
    });
    expect(g.gates.length).toBe(1);
    expect(g.gates[0].kind).toBe("file");
  });
});

import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { runGate, sha256File } from "./gates.js";

describe("runGate file", () => {
  it("passes when unchanged", () => {
    const dir = join(tmpdir(), "ezy-gate-test-" + Date.now());
    mkdirSync(dir, { recursive: true });
    const f = join(dir, "test.txt");
    writeFileSync(f, "hello", "utf8");
    const hash = sha256File(f);
    const res = runGate({ id: "file:test.txt", kind: "file", path: "test.txt", sha256: hash, approvedAt: "", approvedBy: "cli" }, dir);
    expect(res.passed).toBe(true);
  });
  it("fails when edited", () => {
    const dir = join(tmpdir(), "ezy-gate-test2-" + Date.now());
    mkdirSync(dir, { recursive: true });
    const f = join(dir, "test.txt");
    writeFileSync(f, "hello", "utf8");
    const hash = sha256File(f);
    writeFileSync(f, "changed", "utf8");
    const res = runGate({ id: "file:test.txt", kind: "file", path: "test.txt", sha256: hash, approvedAt: "", approvedBy: "cli" }, dir);
    expect(res.passed).toBe(false);
  });
});

describe("runGate test", () => {
  it("passes when command exits 0", () => {
    const res = runGate({ id: "test:echo", kind: "test", path: ".", command: ["node", "-e", "process.exit(0)"], approvedAt: "", approvedBy: "cli" }, process.cwd());
    expect(res.passed).toBe(true);
  });
  it("fails when command exits 1", () => {
    const res = runGate({ id: "test:fail", kind: "test", path: ".", command: ["node", "-e", "process.exit(1)"], approvedAt: "", approvedBy: "cli" }, process.cwd());
    expect(res.passed).toBe(false);
  });
});
