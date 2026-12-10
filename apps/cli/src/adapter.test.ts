import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { adapterStatus, adapterTargetDir, installAdapter, resolveAdapterSource } from "./adapter.js";

function project(): string {
  const dir = mkdtempSync(join(tmpdir(), "ezy-adapter-"));
  writeFileSync(join(dir, "package.json"), "{}");
  return dir;
}

function source(content = "---\nname: ezy\n---\n# ezy\n"): string {
  const dir = mkdtempSync(join(tmpdir(), "ezy-adapter-src-"));
  writeFileSync(join(dir, "SKILL.md"), content);
  return dir;
}

describe("ezy adapter", () => {
  it("finds the repo's skills/ezy when run from source", () => {
    const src = resolveAdapterSource();
    expect(src).not.toBeNull();
    expect(src && existsSync(join(src, "SKILL.md"))).toBe(true);
  });

  it("installs into .claude/skills/ezy by default and .agents/skills/ezy with target agents", () => {
    const dir = project();
    const src = source();
    expect(adapterTargetDir(dir, "claude")).toBe(join(dir, ".claude", "skills", "ezy"));
    const r = installAdapter(dir, "claude", src);
    expect(r.action).toBe("installed");
    expect(readFileSync(join(dir, ".claude", "skills", "ezy", "SKILL.md"), "utf8")).toContain("name: ezy");
    expect(installAdapter(dir, "agents", src).action).toBe("installed");
    expect(existsSync(join(dir, ".agents", "skills", "ezy", "SKILL.md"))).toBe(true);
    expect(adapterStatus(dir, src)).toEqual({ claude: "current", agents: "current" });
  });

  it("is idempotent, and backs up an older copy before updating it", () => {
    const dir = project();
    expect(installAdapter(dir, "claude", source("old")).action).toBe("installed");
    expect(installAdapter(dir, "claude", source("old")).action).toBe("unchanged");
    const src = source("new");
    expect(adapterStatus(dir, src).claude).toBe("outdated");
    const r = installAdapter(dir, "claude", src);
    expect(r.action).toBe("updated");
    expect(r.backup && readFileSync(r.backup, "utf8")).toBe("old");
    expect(readFileSync(join(dir, ".claude", "skills", "ezy", "SKILL.md"), "utf8")).toBe("new");
  });

  it("never writes through a symlinked ezy folder", () => {
    const dir = project();
    const real = source("linked");
    mkdirSync(join(dir, ".claude", "skills"), { recursive: true });
    symlinkSync(real, join(dir, ".claude", "skills", "ezy"));
    const r = installAdapter(dir, "claude", source("other"));
    expect(r.action).toBe("skipped-symlink");
    expect(readFileSync(join(real, "SKILL.md"), "utf8")).toBe("linked");
    expect(readdirSync(real)).toEqual(["SKILL.md"]);
  });

  it("reports missing when nothing is installed", () => {
    expect(adapterStatus(project(), source())).toEqual({ claude: "missing", agents: "missing" });
  });
});
