import { describe, it, expect } from "vitest";
import { writeFileSync, mkdirSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execSync } from "node:child_process";
import { parseGates, runGate, sha256File, readAnchoredGates } from "./gates.js";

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

describe("runGate file", () => {
  it("passes when unchanged", () => {
    const dir = mkdtempSync(join(tmpdir(), "ezy-gate-test-"));
    const f = join(dir, "test.txt");
    writeFileSync(f, "hello", "utf8");
    const hash = sha256File(f);
    const res = runGate({ id: "file:test.txt", kind: "file", path: "test.txt", sha256: hash, approvedAt: "", approvedBy: "cli" }, dir);
    expect(res.passed).toBe(true);
  });
  it("fails when edited", () => {
    const dir = mkdtempSync(join(tmpdir(), "ezy-gate-test2-"));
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

describe("runGate timeout", () => {
  it("fails a test gate whose command runs past the timeout", () => {
    const res = runGate(
      { id: "test:slow", kind: "test", path: ".", command: ["node", "-e", "setTimeout(() => {}, 5000)"], approvedAt: "", approvedBy: "t" },
      process.cwd(),
      { timeoutMs: 200 },
    );
    expect(res.passed).toBe(false);
    expect(res.reason).toContain("timed out");
    expect(res.origin).toBe("ezy-executed");
  });
});

describe("readAnchoredGates", () => {
  it("returns null gates when no .ezy/gates.json at base in a git repo", () => {
    const dir = mkdtempSync(join(tmpdir(), "ezy-anchor-nofile-"));
    mkdirSync(join(dir, ".ezy"), { recursive: true });
    execSync("git init -b main", { cwd: dir, stdio: "ignore" });
    execSync('git config user.email "t@t.com"', { cwd: dir, stdio: "ignore" });
    execSync('git config user.name "t"', { cwd: dir, stdio: "ignore" });
    writeFileSync(join(dir, "README.md"), "hi", "utf8");
    execSync("git add .", { cwd: dir, stdio: "ignore" });
    execSync('git commit -m "init"', { cwd: dir, stdio: "ignore" });
    const res = readAnchoredGates(dir, "main");
    expect(res.gatesFile).toBeNull();
  });

  it("reads gates from merge-base even if branch removed them", () => {
    const dir = mkdtempSync(join(tmpdir(), "ezy-anchor-"));
    mkdirSync(join(dir, ".ezy"), { recursive: true });
    execSync("git init -b main", { cwd: dir, stdio: "ignore" });
    execSync('git config user.email "t@t.com"', { cwd: dir, stdio: "ignore" });
    execSync('git config user.name "t"', { cwd: dir, stdio: "ignore" });
    writeFileSync(join(dir, ".ezy", "gates.json"), JSON.stringify({ version: 1, gates: [{ id: "file:x.txt", kind: "file", path: "x.txt", sha256: "abc", approvedAt: "2024-01-01T00:00:00Z", approvedBy: "cli" }] }), "utf8");
    writeFileSync(join(dir, "x.txt"), "hi", "utf8");
    execSync("git add .", { cwd: dir, stdio: "ignore" });
    execSync('git commit -m "init"', { cwd: dir, stdio: "ignore" });
    execSync("git checkout -b feat", { cwd: dir, stdio: "ignore" });
    execSync("git rm .ezy/gates.json", { cwd: dir, stdio: "ignore" });
    execSync('git commit -m "remove gates"', { cwd: dir, stdio: "ignore" });
    const res = readAnchoredGates(dir, "main");
    expect(res.gatesFile).not.toBeNull();
    expect(res.gatesFile?.gates.length).toBe(1);
    expect(res.note).toContain("removed on this branch");
  });
});
