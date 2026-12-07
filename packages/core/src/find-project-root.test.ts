import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { findProjectRoot } from "./find-project-root.js";

function tempDir(): string {
  return mkdtempSync(join(tmpdir(), "ezy-"));
}

describe("findProjectRoot", () => {
  it("finds package.json in the start directory", () => {
    const root = tempDir();
    writeFileSync(join(root, "package.json"), "{}");
    expect(findProjectRoot(root)).toBe(root);
  });

  it("walks upward to a parent package.json", () => {
    const root = tempDir();
    writeFileSync(join(root, "package.json"), "{}");
    const nested = join(root, "apps", "web");
    mkdirSync(nested, { recursive: true });
    expect(findProjectRoot(nested)).toBe(root);
  });

  it("returns null when no markers exist", () => {
    const root = tempDir();
    expect(findProjectRoot(root)).toBeNull();
  });

  it("prefers monorepo root over a nested package.json", () => {
    const root = tempDir();
    writeFileSync(join(root, "pnpm-workspace.yaml"), "packages:\n  - packages/*\n");
    const nested = join(root, "packages", "core");
    mkdirSync(nested, { recursive: true });
    writeFileSync(join(nested, "package.json"), "{}");
    expect(findProjectRoot(nested)).toBe(root);
  });

  it("never picks the home folder because of a global ~/.agents/skills", () => {
    const home = tempDir();
    mkdirSync(join(home, ".agents", "skills"), { recursive: true });
    writeFileSync(join(home, "package.json"), "{}");
    const project = join(home, "code", "app");
    mkdirSync(project, { recursive: true });
    writeFileSync(join(project, "package.json"), "{}");
    expect(findProjectRoot(project, { homeDir: home })).toBe(project);

    const bare = join(home, "scratch");
    mkdirSync(bare, { recursive: true });
    expect(findProjectRoot(bare, { homeDir: home })).toBeNull();
  });

  it("still allows the home folder itself as the start directory", () => {
    const home = tempDir();
    mkdirSync(join(home, ".agents", "skills"), { recursive: true });
    expect(findProjectRoot(home, { homeDir: home })).toBe(home);
  });

  it("does not walk above the git repository root", () => {
    const outer = tempDir();
    mkdirSync(join(outer, ".agents", "skills"), { recursive: true });
    const repo = join(outer, "repo");
    mkdirSync(join(repo, ".git"), { recursive: true });
    writeFileSync(join(repo, "package.json"), "{}");
    const nested = join(repo, "src");
    mkdirSync(nested, { recursive: true });
    expect(findProjectRoot(nested, { homeDir: join(outer, "elsewhere") })).toBe(repo);
  });
});
