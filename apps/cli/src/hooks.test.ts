import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  EZY_STOP_COMMAND,
  EZY_SUBAGENT_STOP_COMMAND,
  PRE_PUSH_BEGIN,
  addEzyClaudeHooks,
  addEzyPrePush,
  hooksStatus,
  installHooks,
  removeEzyClaudeHooks,
  removeEzyPrePush,
  uninstallHooks,
} from "./hooks.js";

function gitProject(): string {
  const dir = mkdtempSync(join(tmpdir(), "ezy-hooks-"));
  spawnSync("git", ["init", "-q", "-b", "main"], { cwd: dir });
  writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "hooks-fixture" }));
  return dir;
}

const OTHER_STOP = { hooks: [{ type: "command", command: "echo user-hook" }] };

describe("Claude settings merge", () => {
  it("adds Stop and SubagentStop handlers to empty settings", () => {
    const out = addEzyClaudeHooks({});
    expect(JSON.stringify(out)).toContain(EZY_STOP_COMMAND.replace(/"/g, '\\"'));
    expect(out).toMatchObject({ hooks: { Stop: [{ hooks: [{ type: "command", command: EZY_STOP_COMMAND }] }] } });
    expect(out).toMatchObject({ hooks: { SubagentStop: [{ hooks: [{ type: "command", command: EZY_SUBAGENT_STOP_COMMAND }] }] } });
  });

  it("keeps other settings and hooks, and is idempotent", () => {
    const before = { model: "x", hooks: { Stop: [OTHER_STOP], PreToolUse: [{ matcher: "Bash", hooks: [] }] } };
    const once = addEzyClaudeHooks(before);
    const twice = addEzyClaudeHooks(once);
    expect(twice).toEqual(once);
    expect(once).toMatchObject({ model: "x" });
    expect((once.hooks as { Stop: unknown[] }).Stop).toHaveLength(2);
    expect((once.hooks as { PreToolUse: unknown[] }).PreToolUse).toEqual([{ matcher: "Bash", hooks: [] }]);
  });

  it("removes only Ezy's handlers", () => {
    const before = { model: "x", hooks: { Stop: [OTHER_STOP] } };
    expect(removeEzyClaudeHooks(addEzyClaudeHooks(before))).toEqual(before);
    expect(removeEzyClaudeHooks(addEzyClaudeHooks({}))).toEqual({});
  });
});

describe("pre-push block", () => {
  it("creates a script with the block, and removing it leaves nothing", () => {
    const created = addEzyPrePush(null);
    expect(created.startsWith("#!/bin/sh\n")).toBe(true);
    expect(created).toContain(PRE_PUSH_BEGIN);
    expect(removeEzyPrePush(created)).toBeNull();
  });

  it("keeps an existing hook's lines and is idempotent", () => {
    const existing = "#!/bin/bash\nnpm run lint\n";
    const once = addEzyPrePush(existing);
    expect(addEzyPrePush(once)).toBe(once);
    expect(once.split("\n")[0]).toBe("#!/bin/bash");
    expect(once).toContain("npm run lint");
    expect(removeEzyPrePush(once)).toBe(existing);
  });
});

describe("install / uninstall on disk", () => {
  it("installs into an empty project", () => {
    const dir = gitProject();
    const res = installHooks(dir);
    expect(res.changes).toHaveLength(2);
    const prePush = join(dir, ".git", "hooks", "pre-push");
    expect(readFileSync(prePush, "utf8")).toContain(PRE_PUSH_BEGIN);
    expect(statSync(prePush).mode & 0o111).not.toBe(0);
    expect(hooksStatus(dir)).toEqual({ stop: true, subagentStop: true, prePush: true });
  });

  it("preserves existing settings and pre-push, backs them up, and uninstall restores them", () => {
    const dir = gitProject();
    mkdirSync(join(dir, ".claude"), { recursive: true });
    const settings = { permissions: { allow: ["Bash(ls)"] }, hooks: { Stop: [OTHER_STOP] } };
    writeFileSync(join(dir, ".claude", "settings.json"), JSON.stringify(settings));
    const prePushPath = join(dir, ".git", "hooks", "pre-push");
    writeFileSync(prePushPath, "#!/bin/sh\necho mine\n");

    installHooks(dir);
    expect(readdirSync(join(dir, ".ezy", "backups"))).toHaveLength(2);
    const installed = JSON.parse(readFileSync(join(dir, ".claude", "settings.json"), "utf8")) as typeof settings;
    expect(installed.permissions).toEqual(settings.permissions);
    expect(readFileSync(prePushPath, "utf8")).toContain("echo mine");

    uninstallHooks(dir);
    expect(JSON.parse(readFileSync(join(dir, ".claude", "settings.json"), "utf8"))).toEqual(settings);
    expect(readFileSync(prePushPath, "utf8")).toBe("#!/bin/sh\necho mine\n");
    expect(hooksStatus(dir)).toEqual({ stop: false, subagentStop: false, prePush: false });
  });

  it("deletes a pre-push file that held only Ezy's block", () => {
    const dir = gitProject();
    installHooks(dir);
    uninstallHooks(dir);
    expect(existsSync(join(dir, ".git", "hooks", "pre-push"))).toBe(false);
  });

  it("refuses to touch settings.json that is not valid JSON", () => {
    const dir = gitProject();
    mkdirSync(join(dir, ".claude"), { recursive: true });
    writeFileSync(join(dir, ".claude", "settings.json"), "{ not json");
    expect(() => installHooks(dir)).toThrow();
    expect(readFileSync(join(dir, ".claude", "settings.json"), "utf8")).toBe("{ not json");
  });
});
