import { describe, it, expect } from "vitest";
import { writeFileSync, mkdirSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execSync } from "node:child_process";
import { parseGates, runGate, sha256File, readAnchoredGates, detectRanNoTests, runArgv } from "./gates.js";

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
    expect(g.gates[0]!.kind).toBe("file");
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
    // A missing file is not a read error.
    expect(res.note).toBe("No .ezy/gates.json at base.");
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

describe("detectRanNoTests", () => {
  const cases: [string, boolean, string][] = [
    // no tests (various frameworks)
    ["No test files found", true, "vitest no files"],
    ["Test Files no tests", true, "vitest no test files"],
    ["Tests no tests", true, "vitest no tests"],
    ["No tests found", true, "jest no tests"],
    ["No tests found, exiting with code 1", true, "jest no tests full"],
    ["# tests 0", true, "node test tests 0"],
    ["# pass 0\n# fail 0", true, "node test pass 0"],
    ["no tests ran in 0.02s", true, "pytest no tests ran"],
    ["collected 0 items", true, "pytest collected 0"],
    ["no test files found", true, "vitest lowercase"],
    // tests actually ran
    ["Test Files 1 passed (1)", false, "vitest files passed"],
    ["Tests 4 passed (4)", false, "vitest tests passed"],
    ["Tests: 1 passed, 0 failed", false, "jest mixed 1 passed 0 failed"],
    ["# tests 3", false, "node test tests 3"],
    ["# pass 3\n# fail 0", false, "node test pass 3 fail 0"],
    ["collected 3 items", false, "pytest collected 3"],
    ["1 passed in 0.03s", false, "pytest passed"],
    ["", false, "empty output"],
    ["something else", false, "unrelated output"],
  ];
  for (const [output, expected, name] of cases) {
    it(name, () => {
      expect(detectRanNoTests(output)).toBe(expected);
    });
  }
});

describe("runArgv", () => {
  it("fails when command sleeps past timeout", () => {
    const res = runArgv([process.execPath, "-e", "setTimeout(()=>{},10000)"], process.cwd(), 50);
    expect(res.ok).toBe(false);
    expect(res.reason).toMatch(/timed out/i);
  });
});

describe("runGate test timeout", () => {
  it("fails when test gate sleeps past timeout (short injected timeout)", () => {
    const res = runGate(
      { id: "test:sleep", kind: "test", path: ".", command: [process.execPath, "-e", "setTimeout(()=>{},10000)"], approvedAt: "", approvedBy: "" },
      process.cwd(),
      { timeoutMs: 50 },
    );
    expect(res.passed).toBe(false);
  });
});
