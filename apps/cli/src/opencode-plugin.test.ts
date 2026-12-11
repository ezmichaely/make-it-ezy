import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import { afterEach, describe, expect, it } from "vitest";
import { hooksStatus, installHooks, uninstallHooks } from "./hooks.js";
import { OPENCODE_PLUGIN_SOURCE, opencodePluginPath } from "./opencode-plugin.js";

function gitProject(): string {
  const dir = mkdtempSync(join(tmpdir(), "ezy-oc-"));
  spawnSync("git", ["init", "-q"], { cwd: dir });
  return dir;
}

/** A fake `ezy` on PATH: logs its args and exits with the code in EZY_FAKE_STATUS. */
function fakeEzy(
  status: number,
  stderr = "ezy verify: FAIL. Do not stop yet; fix this first:\n- Approved gate broken: file:a.txt (a.txt)",
  sleepSec = 0,
): string {
  const bin = mkdtempSync(join(tmpdir(), "ezy-oc-bin-"));
  const script = join(bin, "ezy");
  writeFileSync(
    script,
    `#!/bin/sh\necho "$@" >> "${bin}/calls.log"\ncat > /dev/null\nsleep ${String(sleepSec)}\nprintf '%s' ${JSON.stringify(stderr)} >&2\nexit ${String(status)}\n`,
  );
  chmodSync(script, 0o755);
  return bin;
}

type IdleInput = { sessionID: string; background: { sessionID: string; kind: string }[] };
type Synthetic = { sessionID: string; text: string };

async function loadPlugin(dir: string, sessions: Record<string, { id: string; parentID?: string; tokens?: unknown }>) {
  const mod = (await import(`${pathToFileURL(opencodePluginPath(dir)).href}?t=${String(Date.now())}${String(Math.random())}`)) as { default: { setup: (ctx: unknown) => Promise<void> } };
  const reg: { idle?: (input: IdleInput) => Promise<void> } = {};
  const synthetic: Synthetic[] = [];
  const ctx = {
    location: { directory: dir },
    session: {
      hook: (name: string, cb: (input: IdleInput) => Promise<void>) => {
        if (name === "experimental.idle") reg.idle = cb;
      },
      get: ({ sessionID }: { sessionID: string }) => Promise.resolve(sessions[sessionID]),
      synthetic: (input: Synthetic) => {
        synthetic.push(input);
        return Promise.resolve({});
      },
    },
  };
  await mod.default.setup(ctx);
  if (!reg.idle) throw new Error("plugin did not register experimental.idle");
  return { idle: reg.idle, synthetic };
}

const PATH = process.env.PATH;
afterEach(() => {
  process.env.PATH = PATH;
});

describe("ezy hooks --host opencode (install)", () => {
  it("writes the plugin and the pre-push block, is idempotent, and uninstall removes only the plugin it wrote", () => {
    const dir = gitProject();
    const r = installHooks(dir, "opencode");
    expect(r.changes.map((c) => c.action)).toEqual(["added the OpenCode plugin", "added the ezy pre-push block"]);
    expect(readFileSync(opencodePluginPath(dir), "utf8")).toBe(OPENCODE_PLUGIN_SOURCE);
    expect(existsSync(join(dir, ".claude", "settings.json"))).toBe(false);
    expect(hooksStatus(dir)).toMatchObject({ opencode: "installed", prePush: true, stop: false });
    expect(installHooks(dir, "opencode").changes).toEqual([]);
    const u = uninstallHooks(dir, "opencode");
    expect(u.changes.map((c) => c.action)).toContain("removed the OpenCode plugin");
    expect(existsSync(opencodePluginPath(dir))).toBe(false);
    expect(hooksStatus(dir)).toMatchObject({ opencode: "not installed", prePush: false });
  });

  it("refuses to overwrite a file at the plugin path that Ezy did not write", () => {
    const dir = gitProject();
    mkdirSync(join(dir, ".opencode", "plugins", "ezy-verify"), { recursive: true });
    writeFileSync(opencodePluginPath(dir), "export default {}\n");
    expect(() => installHooks(dir, "opencode")).toThrow("was not written by Ezy");
    expect(readFileSync(opencodePluginPath(dir), "utf8")).toBe("export default {}\n");
  });

  it("the Claude install still writes only Claude hooks", () => {
    const dir = gitProject();
    installHooks(dir);
    expect(existsSync(opencodePluginPath(dir))).toBe(false);
    expect(hooksStatus(dir)).toMatchObject({ stop: true, subagentStop: true, opencode: "not installed" });
  });
});

describe("the OpenCode plugin at runtime (fake OpenCode context, fake ezy)", () => {
  it("not PASS → sends the reasons as a message so the agent keeps working, at most 3 times", async () => {
    const dir = gitProject();
    installHooks(dir, "opencode");
    const bin = fakeEzy(2);
    process.env.PATH = `${bin}:${String(PATH)}`;
    const { idle, synthetic } = await loadPlugin(dir, { s1: { id: "s1", tokens: { input: 10, output: 5 } } });
    for (let i = 0; i < 5; i++) await idle({ sessionID: "s1", background: [] });
    expect(synthetic).toHaveLength(3);
    expect(synthetic[0]?.sessionID).toBe("s1");
    expect(synthetic[0]?.text).toContain("Approved gate broken: file:a.txt");
    expect(synthetic[0]?.text).toContain("(Ezy check 1 of 3.)");
    expect(readFileSync(join(bin, "calls.log"), "utf8").trim().split("\n")[0]).toBe("verify --hook --run");
    const rec = JSON.parse(readFileSync(join(dir, ".ezy", "opencode", "s1.json"), "utf8")) as { tokens: unknown; parentID: unknown };
    expect(rec).toMatchObject({ tokens: { input: 10, output: 5 }, parentID: null });
  });

  it("PASS → no message", async () => {
    const dir = gitProject();
    installHooks(dir, "opencode");
    process.env.PATH = `${fakeEzy(0, "")}:${String(PATH)}`;
    const { idle, synthetic } = await loadPlugin(dir, { s1: { id: "s1" } });
    await idle({ sessionID: "s1", background: [] });
    expect(synthetic).toEqual([]);
  });

  it("a subagent session checks approved gates only", async () => {
    const dir = gitProject();
    installHooks(dir, "opencode");
    const bin = fakeEzy(0, "");
    process.env.PATH = `${bin}:${String(PATH)}`;
    const { idle } = await loadPlugin(dir, { child: { id: "child", parentID: "s1" } });
    await idle({ sessionID: "child", background: [] });
    expect(readFileSync(join(bin, "calls.log"), "utf8").trim()).toBe("verify --hook --gates-only --run");
  });

  it("waits while the session's own work is still running", async () => {
    const dir = gitProject();
    installHooks(dir, "opencode");
    const bin = fakeEzy(2);
    process.env.PATH = `${bin}:${String(PATH)}`;
    const { idle, synthetic } = await loadPlugin(dir, { s1: { id: "s1" } });
    await idle({ sessionID: "s1", background: [{ sessionID: "s1", kind: "shell" }] });
    expect(synthetic).toEqual([]);
    expect(existsSync(join(bin, "calls.log"))).toBe(false);
  });

  it("does not block OpenCode's event loop while ezy verify runs", async () => {
    const dir = gitProject();
    installHooks(dir, "opencode");
    process.env.PATH = `${fakeEzy(2, "ezy verify: FAIL", 1)}:${String(PATH)}`;
    const { idle, synthetic } = await loadPlugin(dir, { s1: { id: "s1" } });
    let ticks = 0;
    const timer = setInterval(() => {
      ticks++;
    }, 100);
    try {
      await idle({ sessionID: "s1", background: [] });
    } finally {
      clearInterval(timer);
    }
    // A 1 s check with a 100 ms interval: a blocking spawnSync gives 0 ticks.
    expect(ticks).toBeGreaterThanOrEqual(5);
    expect(synthetic).toHaveLength(1);
  });

  it("ezy missing from PATH → the session is left alone", async () => {
    const dir = gitProject();
    installHooks(dir, "opencode");
    process.env.PATH = mkdtempSync(join(tmpdir(), "ezy-oc-empty-"));
    const { idle, synthetic } = await loadPlugin(dir, { s1: { id: "s1" } });
    await expect(idle({ sessionID: "s1", background: [] })).resolves.toBeUndefined();
    expect(synthetic).toEqual([]);
  });
});
