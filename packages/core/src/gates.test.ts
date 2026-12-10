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
