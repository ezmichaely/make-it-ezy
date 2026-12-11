import { join } from "node:path";

/**
 * OpenCode (V2 plugin API, checked against @opencode/plugin 2.4.5) has no "block stop" hook like
 * Claude Code's Stop hook. Its `experimental.idle` session hook runs just before a session goes idle,
 * and a synthetic message admitted there keeps the session working. Ezy uses that: when
 * `ezy verify --hook` is not PASS, the agent gets the reasons and continues, at most MAX_NUDGES times.
 * The plugin is a plain object (Plugin.define is the identity function), so it needs no imports from
 * OpenCode packages.
 */
export const OPENCODE_PLUGIN_MARK = "// ezy:opencode-plugin v1";

export function opencodePluginPath(projectRoot: string): string {
  return join(projectRoot, ".opencode", "plugins", "ezy-verify", "index.js");
}

export const OPENCODE_PLUGIN_SOURCE = `${OPENCODE_PLUGIN_MARK} (added by \`ezy hooks install --host opencode\`; remove with \`ezy hooks uninstall --host opencode\`)
// When a session is about to go idle, run \`ezy verify --hook --run\`. If it is not PASS, the agent gets
// the reasons as a message and keeps working, at most 3 times per session. Subagent sessions check the
// approved gates only. Each session's token totals are written to .ezy/opencode/<sessionID>.json.
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_NUDGES = 3;

function record(dir, info) {
  try {
    const out = join(dir, ".ezy", "opencode");
    mkdirSync(out, { recursive: true });
    const row = { sessionID: info.id, parentID: info.parentID ?? null, tokens: info.tokens ?? null, updated: Date.now() };
    writeFileSync(join(out, info.id + ".json"), JSON.stringify(row, null, 2) + "\\n");
  } catch {
    // Recording tokens must never break a session.
  }
}

export default {
  id: "ezy-verify",
  async setup(ctx) {
    const dir = ctx.location.directory;
    const nudges = new Map();
    ctx.session.hook("experimental.idle", async (input) => {
      const sessionID = input.sessionID;
      // The session's own shell or subagent is still running; the hook runs again when it finishes.
      if ((input.background ?? []).some((b) => b.sessionID === sessionID)) return;
      let info = null;
      try {
        info = await ctx.session.get({ sessionID });
      } catch {
        info = null;
      }
      if (info) record(dir, info);
      const args = info && info.parentID ? ["verify", "--hook", "--gates-only", "--run"] : ["verify", "--hook", "--run"];
      const r = spawnSync("ezy", args, { cwd: dir, input: "{}", encoding: "utf8", timeout: 600000 });
      if (r.error) return; // ezy is not on PATH: never break the session.
      if (r.status !== 2) {
        nudges.delete(sessionID);
        return;
      }
      const n = nudges.get(sessionID) ?? 0;
      if (n >= MAX_NUDGES) return;
      nudges.set(sessionID, n + 1);
      const reasons = String(r.stderr ?? "").trim() || "ezy verify did not pass.";
      await ctx.session.synthetic({
        sessionID,
        text: reasons + "\\n(Ezy check " + (n + 1) + " of " + MAX_NUDGES + ".)",
        description: "ezy verify",
      });
    });
  },
};
`;
