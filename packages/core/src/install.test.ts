import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { EventEmitter } from "node:events";
import { describe, expect, it, vi } from "vitest";
import { SUPERPOWERS_CONTRACTOR } from "./contractors.js";
import {
  buildInstallPreview,
  isContractorInstalledLocally,
  isSkillInstalledLocally,
  resolveInstallSkills,
  runInstall,
} from "./install.js";

function fixtureWithSkill(): string {
  const root = mkdtempSync(join(tmpdir(), "ezy-install-"));
  writeFileSync(join(root, "package.json"), JSON.stringify({ name: "fixture" }));
  const skillDir = join(root, ".agents", "skills", "frontend-design");
  mkdirSync(skillDir, { recursive: true });
  writeFileSync(join(skillDir, "SKILL.md"), "---\nname: frontend-design\n---\n");
  return root;
}

function fixtureEmpty(): string {
  const root = mkdtempSync(join(tmpdir(), "ezy-install-empty-"));
  writeFileSync(join(root, "package.json"), JSON.stringify({ name: "fixture" }));
  return root;
}

describe("install", () => {
  it("detects already-installed local skills", () => {
    const root = fixtureWithSkill();
    expect(isSkillInstalledLocally("frontend-design", root)).toBe(true);
    expect(isSkillInstalledLocally("missing", root)).toBe(false);
  });

  it("does not treat an empty directory without SKILL.md as installed", async () => {
    const root = fixtureEmpty();
    const dir = join(root, ".agents", "skills", "half-installed");
    mkdirSync(dir, { recursive: true });
    expect(isSkillInstalledLocally("half-installed", root)).toBe(false);
    const preview = await buildInstallPreview("half-installed", {
      cwd: root,
      source: "owner/repo",
    });
    expect(preview.alreadyInstalled).toBe(false);
  });

  it("builds a preview with explicit source", async () => {
    const root = fixtureEmpty();
    const preview = await buildInstallPreview("taste", {
      cwd: root,
      source: "Leonxlnx/taste-skill",
    });
    expect(preview.alreadyInstalled).toBe(false);
    expect(preview.source).toBe("Leonxlnx/taste-skill");
    expect(preview.command).toContain(
      "npx --yes skills@1.9.1 add Leonxlnx/taste-skill --skill taste",
    );
    expect(preview.destination).toContain(".agents/skills/taste");
  });

  it("skips runInstall when already installed", async () => {
    const root = fixtureWithSkill();
    const preview = await buildInstallPreview("frontend-design", {
      cwd: root,
      source: "anthropics/skills",
    });
    const result = await runInstall(preview, { cwd: root });
    expect(result.ok).toBe(true);
    expect(result.skipped).toBe(true);
    expect(result.alreadyInstalled).toBe(true);
  });

  it("runs injectable spawn when approved", async () => {
    const root = fixtureEmpty();
    const preview = await buildInstallPreview("taste", {
      cwd: root,
      source: "Leonxlnx/taste-skill",
    });

    const spawnImpl = vi.fn((_cmd: string, _args: string[]) => {
      const ee = new EventEmitter() as EventEmitter & {
        stdout: EventEmitter;
        stderr: EventEmitter;
      };
      ee.stdout = new EventEmitter();
      ee.stderr = new EventEmitter();
      queueMicrotask(() => {
        mkdirSync(preview.destination, { recursive: true });
        writeFileSync(join(preview.destination, "SKILL.md"), "# taste\n");
        ee.stdout.emit("data", "ok");
        ee.emit("close", 0);
      });
      return ee;
    });

    const result = await runInstall(preview, {
      cwd: root,
      spawnImpl: spawnImpl as unknown as typeof import("node:child_process").spawn,
    });
    expect(result.ok).toBe(true);
    expect(spawnImpl).toHaveBeenCalled();
    expect(spawnImpl.mock.calls[0]?.[0]).toBe("npx");
    expect(spawnImpl.mock.calls[0]?.[1]).toEqual([
      "--yes",
      "skills@1.9.1",
      "add",
      "Leonxlnx/taste-skill",
      "--skill",
      "taste",
    ]);
  });

  it("fails preview run when source unresolved", async () => {
    const root = fixtureEmpty();
    const preview = await buildInstallPreview("totally-unknown-skill-xyz", {
      cwd: root,
      fetchImpl: async () => new Response(JSON.stringify({ skills: [] }), { status: 200 }),
    });
    const result = await runInstall(preview, { cwd: root });
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/Unresolved source/i);
  });

  it("does not perform remote lookup when localOnly is set", async () => {
    const root = fixtureEmpty();
    const fetchImpl = vi.fn(async () =>
      new Response(JSON.stringify({ skills: [] }), { status: 200 }),
    );
    const preview = await buildInstallPreview("totally-unknown-skill-xyz", {
      cwd: root,
      localOnly: true,
      fetchImpl,
    });
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(preview.source).toBe("(unresolved)");
  });

  it("does not attribute remote source from a non-exact name match", async () => {
    const root = fixtureEmpty();
    const preview = await buildInstallPreview("taste", {
      cwd: root,
      fetchImpl: async () =>
        new Response(
          JSON.stringify({
            skills: [{ name: "taste-helper", source: "other/taste-helper", installs: 50 }],
          }),
          { status: 200 },
        ),
    });
    expect(preview.source).toBe("(unresolved)");
    expect(preview.command).not.toContain("other/taste-helper");
  });

  it("resolves remote source only for an exact name match", async () => {
    const root = fixtureEmpty();
    const preview = await buildInstallPreview("taste", {
      cwd: root,
      fetchImpl: async () =>
        new Response(
          JSON.stringify({
            skills: [
              { name: "taste-helper", source: "other/taste-helper", installs: 50 },
              { name: "taste", source: "Leonxlnx/taste-skill", installs: 100 },
            ],
          }),
          { status: 200 },
        ),
    });
    expect(preview.source).toBe("Leonxlnx/taste-skill");
    expect(preview.command).toContain(
      "npx --yes skills@1.9.1 add Leonxlnx/taste-skill --skill taste",
    );
  });

  it("does not guess when multiple exact matches have different sources", async () => {
    const root = fixtureEmpty();
    const preview = await buildInstallPreview("taste", {
      cwd: root,
      fetchImpl: async () =>
        new Response(
          JSON.stringify({
            skills: [
              { name: "taste", source: "alice/skills", installs: 100 },
              { name: "taste", source: "bob/skills", installs: 200 },
            ],
          }),
          { status: 200 },
        ),
    });
    expect(preview.source).toBe("(unresolved)");
    expect(preview.notes.join("\n")).toContain("Found multiple sources for \"taste\"");
    expect(preview.notes.join("\n")).toContain("alice/skills");
    expect(preview.notes.join("\n")).toContain("bob/skills");
  });

  it("treats case-insensitive exact remote name match as exact", async () => {
    const root = fixtureEmpty();
    const preview = await buildInstallPreview("Taste", {
      cwd: root,
      fetchImpl: async () =>
        new Response(
          JSON.stringify({
            skills: [{ name: "taste", source: "Leonxlnx/taste-skill", installs: 100 }],
          }),
          { status: 200 },
        ),
    });
    expect(preview.source).toBe("Leonxlnx/taste-skill");
  });

  it("rejects invalid skill names before invoking installer", async () => {
    const root = fixtureEmpty();
    const spawnImpl = vi.fn();
    for (const name of ["../x", "-x", "a/b/c"]) {
      const preview = await buildInstallPreview(name, {
        cwd: root,
        source: "owner/repo",
      });
      expect(preview.source).toBe("(invalid)");
      expect(preview.command).not.toContain(`--skill ${name}`);

      const result = await runInstall(preview, {
        cwd: root,
        spawnImpl: spawnImpl as unknown as typeof import("node:child_process").spawn,
      });
      expect(result.ok).toBe(false);
      expect(result.skipped).toBe(true);
      expect(spawnImpl).not.toHaveBeenCalled();
    }
  });

  it("rejects invalid sources before invoking installer", async () => {
    const root = fixtureEmpty();
    const spawnImpl = vi.fn();
    for (const source of ["../x", "-x", "a/b/c"]) {
      const preview = await buildInstallPreview("taste", {
        cwd: root,
        source,
      });
      expect(preview.source).toBe("(invalid)");
      expect(preview.command).not.toContain(source);

      const result = await runInstall(preview, {
        cwd: root,
        spawnImpl: spawnImpl as unknown as typeof import("node:child_process").spawn,
      });
      expect(result.ok).toBe(false);
      expect(result.skipped).toBe(true);
      expect(spawnImpl).not.toHaveBeenCalled();
    }
  });

  it("keeps valid skill names and owner/repo sources installable", async () => {
    const root = fixtureEmpty();
    const preview = await buildInstallPreview("frontend-design", {
      cwd: root,
      source: "anthropics/skills",
    });
    expect(preview.source).toBe("anthropics/skills");
    expect(preview.command).toContain(
      "npx --yes skills@1.9.1 add anthropics/skills --skill frontend-design",
    );
  });
});

describe("installerEnv", () => {
  it("keeps what the installer needs and drops other secrets", async () => {
    const { installerEnv } = await import("./install.js");
    const env = installerEnv({
      PATH: "/bin",
      HOME: "/home/u",
      LC_ALL: "C",
      HTTPS_PROXY: "http://proxy",
      GITHUB_TOKEN: "gh",
      npm_config_registry: "https://registry.npmjs.org",
      npm_config__authToken: "npm-secret",
      NPM_TOKEN: "npm-secret",
      AWS_SECRET_ACCESS_KEY: "aws",
      OPENAI_API_KEY: "key",
      VERCEL_OIDC_TOKEN: "oidc",
    });
    expect(env).toEqual({
      PATH: "/bin",
      HOME: "/home/u",
      LC_ALL: "C",
      HTTPS_PROXY: "http://proxy",
      GITHUB_TOKEN: "gh",
      npm_config_registry: "https://registry.npmjs.org",
    });
  });

  function fakeChild(onStart: (ee: FakeChild) => void) {
    return vi.fn(() => {
      const ee = new EventEmitter() as FakeChild;
      ee.stdout = new EventEmitter();
      ee.stderr = new EventEmitter();
      ee.kill = vi.fn();
      queueMicrotask(() => {
        onStart(ee);
      });
      return ee;
    }) as unknown as typeof import("node:child_process").spawn;
  }

  it("fails when the installer exits 0 but no SKILL.md landed", async () => {
    const root = fixtureEmpty();
    const preview = await buildInstallPreview("taste", { cwd: root, source: "Leonxlnx/taste-skill" });
    const result = await runInstall(preview, {
      cwd: root,
      spawnImpl: fakeChild((ee) => ee.emit("close", 0)),
    });
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/no SKILL\.md/);
  });

  it("stops the installer after the timeout", async () => {
    const root = fixtureEmpty();
    const preview = await buildInstallPreview("taste", { cwd: root, source: "Leonxlnx/taste-skill" });
    let child: FakeChild | undefined;
    const result = await runInstall(preview, {
      cwd: root,
      timeoutMs: 20,
      spawnImpl: fakeChild((ee) => {
        child = ee;
      }),
    });
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/timed out/);
    expect(child?.kill).toHaveBeenCalled();
  });

  it("caps installer output", async () => {
    const root = fixtureEmpty();
    const preview = await buildInstallPreview("taste", { cwd: root, source: "Leonxlnx/taste-skill" });
    const result = await runInstall(preview, {
      cwd: root,
      maxOutputBytes: 40,
      spawnImpl: fakeChild((ee) => {
        ee.stdout.emit("data", "x".repeat(50));
        ee.stdout.emit("data", "y".repeat(50));
        ee.emit("close", 1);
      }),
    });
    expect(result.stdout).toBe(`${"x".repeat(21)}\n[output truncated]`);
    expect(Buffer.byteLength(result.stdout)).toBeLessThanOrEqual(40);
  });

  it("caps multibyte installer output by bytes, marker included", async () => {
    const root = fixtureEmpty();
    const preview = await buildInstallPreview("taste", { cwd: root, source: "Leonxlnx/taste-skill" });
    const result = await runInstall(preview, {
      cwd: root,
      maxOutputBytes: 64,
      spawnImpl: fakeChild((ee) => {
        ee.stderr.emit("data", Buffer.from("\u00e9".repeat(100)));
        ee.emit("close", 1);
      }),
    });
    expect(result.stderr.endsWith("[output truncated]")).toBe(true);
    expect(Buffer.byteLength(result.stderr.replace(/\uFFFD/g, ""))).toBeLessThanOrEqual(64);
  });
});

type FakeChild = EventEmitter & { stdout: EventEmitter; stderr: EventEmitter; kill: ReturnType<typeof vi.fn> };

describe("contractor install", () => {
  const MEMBERS = ["brainstorming", "writing-plans", "test-driven-development"];

  function writeSkill(root: string, name: string): void {
    const dir = join(root, ".agents", "skills", name);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "SKILL.md"), `---\nname: ${name}\n---\n`);
  }

  function spawnWriting(root: string, names: string[]) {
    return vi.fn((_cmd: string, _args: string[]) => {
      const ee = new EventEmitter() as EventEmitter & { stdout: EventEmitter; stderr: EventEmitter };
      ee.stdout = new EventEmitter();
      ee.stderr = new EventEmitter();
      queueMicrotask(() => {
        for (const n of names) writeSkill(root, n);
        ee.emit("close", 0);
      });
      return ee;
    });
  }

  it("expands the Superpowers contractor to its upstream member skills", () => {
    // Upstream obra/superpowers has no skill named "superpowers".
    expect(resolveInstallSkills("superpowers", "obra/superpowers")).toEqual(MEMBERS);
    expect(resolveInstallSkills("superpowers", "obra/superpowers")).not.toContain("superpowers");
  });

  it("does not expand a same-named skill from another source, or other skills", () => {
    expect(resolveInstallSkills("superpowers", "someone/superpowers")).toEqual(["superpowers"]);
    expect(resolveInstallSkills("taste", "Leonxlnx/taste-skill")).toEqual(["taste"]);
  });

  it("previews one gated command with a --skill flag per member", async () => {
    const root = fixtureEmpty();
    const preview = await buildInstallPreview("superpowers", { cwd: root, source: "obra/superpowers" });
    expect(preview.command).toBe(
      "npx --yes skills@1.9.1 add obra/superpowers --skill brainstorming --skill writing-plans --skill test-driven-development",
    );
    expect(preview.command).not.toContain("--skill superpowers");
    expect(preview.memberSkills).toEqual(MEMBERS);
    expect(preview.alreadyInstalled).toBe(false);
    expect(preview.destination).toBe(join(root, ".agents", "skills"));
  });

  it("is already installed only when every member is present", async () => {
    const root = fixtureEmpty();
    writeSkill(root, "brainstorming");
    writeSkill(root, "writing-plans");
    let preview = await buildInstallPreview("superpowers", { cwd: root, source: "obra/superpowers" });
    expect(preview.alreadyInstalled).toBe(false);
    expect(isContractorInstalledLocally(SUPERPOWERS_CONTRACTOR, root)).toBe(false);
    writeSkill(root, "test-driven-development");
    preview = await buildInstallPreview("superpowers", { cwd: root, source: "obra/superpowers" });
    expect(preview.alreadyInstalled).toBe(true);
    expect(isContractorInstalledLocally(SUPERPOWERS_CONTRACTOR, root)).toBe(true);
  });

  it("runs the member install and succeeds when every member lands", async () => {
    const root = fixtureEmpty();
    const preview = await buildInstallPreview("superpowers", { cwd: root, source: "obra/superpowers" });
    const spawnImpl = spawnWriting(root, MEMBERS);
    const result = await runInstall(preview, {
      cwd: root,
      spawnImpl: spawnImpl as unknown as typeof import("node:child_process").spawn,
    });
    expect(result.ok).toBe(true);
    expect(spawnImpl.mock.calls[0]?.[1]).toEqual([
      "--yes",
      "skills@1.9.1",
      "add",
      "obra/superpowers",
      "--skill",
      "brainstorming",
      "--skill",
      "writing-plans",
      "--skill",
      "test-driven-development",
    ]);
  });

  it("fails and names the members that did not land", async () => {
    const root = fixtureEmpty();
    const preview = await buildInstallPreview("superpowers", { cwd: root, source: "obra/superpowers" });
    const result = await runInstall(preview, {
      cwd: root,
      spawnImpl: spawnWriting(root, ["brainstorming"]) as unknown as typeof import("node:child_process").spawn,
    });
    expect(result.ok).toBe(false);
    expect(result.error).toContain("writing-plans");
    expect(result.error).toContain("test-driven-development");
    expect(result.error).not.toContain("brainstorming");
  });
});
