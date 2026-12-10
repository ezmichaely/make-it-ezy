import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir, homedir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildEzyUpdatePlan, compareVersions, detectEzyUpdateMode, formatVersion } from "./update.js";

describe("ezy update/version", () => {
  it("prints package@version format", () => {
    expect(formatVersion("make-it-ezy", "0.1.8")).toBe("make-it-ezy@0.1.8");
  });

  it("compares semantic versions", () => {
    expect(compareVersions("0.1.8", "0.1.7")).toBe(1);
    expect(compareVersions("0.1.7", "0.1.8")).toBe(-1);
    expect(compareVersions("1.0.0", "1.0.0")).toBe(0);
  });

  it("orders prereleases below stable releases", () => {
    expect(compareVersions("1.0.0-beta", "1.0.0")).toBe(-1);
    expect(compareVersions("1.0.0", "1.0.0-beta")).toBe(1);
    expect(compareVersions("1.0.0-beta", "1.0.0-beta")).toBe(0);
    expect(compareVersions("1.0.0-beta.2", "1.0.0-beta.11")).toBe(-1);
  });

  it("offers an update from prerelease to stable", () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-update-prerelease-"));
    mkdirSync(join(root, "dist"), { recursive: true });
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "make-it-ezy", version: "1.0.0-beta" }));

    const plan = buildEzyUpdatePlan({
      cwd: root,
      cliPath: join(root, "dist", "index.js"),
      latestVersion: "1.0.0",
      packageManager: "npm",
      projectRoot: null,
    });

    expect(plan.currentVersion).toBe("1.0.0-beta");
    expect(plan.updateAvailable).toBe(true);
    expect(plan.command).not.toBeNull();
  });

  it("builds a global update plan only when latest is newer", () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-update-"));
    const cliPath = join(root, "dist", "index.js");
    const plan = buildEzyUpdatePlan({
      cwd: root,
      cliPath,
      latestVersion: "99.0.0",
      packageManager: "npm",
    });

    expect(plan.updateAvailable).toBe(true);
    expect(plan.mode).toBe("global");
    expect(plan.command?.args).toEqual(["i", "-g", "make-it-ezy@latest"]);
    expect(plan.command?.cwd).toBe(homedir());
  });

  it("does not update when latest cannot be checked", () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-update-"));
    const plan = buildEzyUpdatePlan({
      cwd: root,
      cliPath: join(root, "dist", "index.js"),
      latestVersion: null,
      packageManager: "npm",
    });

    expect(plan.updateAvailable).toBe(false);
    expect(plan.command).toBeNull();
    expect(plan.notes.join(" ")).toMatch(/could not check latest/i);
  });

  it("detects source workspace and does not auto self-update", () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-update-workspace-"));
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "make-it-ezy" }));
    mkdirSync(join(root, "apps", "cli"), { recursive: true });
    mkdirSync(join(root, "packages", "core"), { recursive: true });
    const cliPath = join(root, "apps", "cli", "dist", "index.js");
    const plan = buildEzyUpdatePlan({
      cwd: root,
      cliPath,
      latestVersion: "99.0.0",
      packageManager: "pnpm",
      projectRoot: root,
    });

    expect(plan.mode).toBe("workspace");
    expect(plan.command).toBeNull();
  });

  it("handles missing projectRoot and cliPath paths without throwing", () => {
    const plan = buildEzyUpdatePlan({
      cwd: "/no/such/cwd",
      cliPath: "/no/such/cli/dist/index.js",
      latestVersion: "99.0.0",
      packageManager: "npm",
      projectRoot: "/no/such/project",
    });

    expect(plan.mode).toBe("global");
    expect(plan.updateAvailable).toBe(true);
  });
});

describe("Step 10 recovery: detectEzyUpdateMode (injected realpath; no real installs)", () => {
  const identityRealpath = (p: string) => p;

  it("global from home", () => {
    const home = mkdtempSync(join(tmpdir(), "ezy-update-home-"));
    const cli = join(home, ".npm-global", "lib", "node_modules", "make-it-ezy", "dist", "index.js");
    expect(detectEzyUpdateMode(home, cli, home, identityRealpath)).toBe("global");
  });

  it("global from inside the repo (global CLI, repo cwd/projectRoot)", () => {
    const repo = mkdtempSync(join(tmpdir(), "ezy-update-repo-"));
    writeFileSync(join(repo, "package.json"), JSON.stringify({ name: "app", dependencies: { "make-it-ezy": "latest" } }));
    const globalCli = join(tmpdir(), "global-node", "node_modules", "make-it-ezy", "dist", "index.js");
    expect(detectEzyUpdateMode(repo, globalCli, repo, identityRealpath)).toBe("global");
  });

  it("local dependency (CLI inside project node_modules)", () => {
    const repo = mkdtempSync(join(tmpdir(), "ezy-update-local-"));
    writeFileSync(join(repo, "package.json"), JSON.stringify({ name: "app", dependencies: { "make-it-ezy": "latest" } }));
    const cli = join(repo, "node_modules", "make-it-ezy", "dist", "index.js");
    expect(detectEzyUpdateMode(repo, cli, repo, identityRealpath)).toBe("local");
  });

  it("workspace build (CLI inside make-it-ezy workspace apps/cli)", () => {
    const repo = mkdtempSync(join(tmpdir(), "ezy-update-ws-"));
    writeFileSync(join(repo, "package.json"), JSON.stringify({ name: "make-it-ezy" }));
    mkdirSync(join(repo, "apps", "cli", "dist"), { recursive: true });
    mkdirSync(join(repo, "packages", "core"), { recursive: true });
    const cli = join(repo, "apps", "cli", "dist", "index.js");
    expect(detectEzyUpdateMode(repo, cli, repo, identityRealpath)).toBe("workspace");
  });
});
