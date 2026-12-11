import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join } from "node:path";
import { OPENCODE_PLUGIN_MARK, OPENCODE_PLUGIN_SOURCE, opencodePluginPath } from "./opencode-plugin.js";

/**
 * Opt-in hooks (decision F). Ezy adds two Claude Code hooks to the project's
 * `.claude/settings.json` and one block to the git `pre-push` hook. Everything it adds
 * is recognizable, so `uninstall` removes only Ezy's entries and keeps the rest.
 * With `--host opencode`, an OpenCode plugin replaces the Claude Code hooks (see opencode-plugin.ts);
 * the git pre-push block is the same for every host.
 */

export type HookHost = "claude" | "opencode";
export const HOOK_HOSTS: readonly HookHost[] = ["claude", "opencode"];

export const EZY_STOP_COMMAND = 'cd "$CLAUDE_PROJECT_DIR" && ezy verify --hook --run';
export const EZY_SUBAGENT_STOP_COMMAND = 'cd "$CLAUDE_PROJECT_DIR" && ezy verify --hook --gates-only --run';
const EZY_HANDLER_MARK = "ezy verify --hook";

export const PRE_PUSH_BEGIN = "# ezy:begin (added by `ezy hooks install`; remove with `ezy hooks uninstall`)";
export const PRE_PUSH_END = "# ezy:end";
const PRE_PUSH_BLOCK = [
  PRE_PUSH_BEGIN,
  'ezy verify "pre-push check" --run >/dev/null 2>&1',
  "ezy_status=$?",
  'if [ "$ezy_status" -eq 1 ]; then',
  '  echo "ezy verify: FAIL. Push blocked. See why: ezy verify \\"pre-push check\\" --run" >&2',
  "  exit 1",
  "fi",
  PRE_PUSH_END,
].join("\n");

type JsonObject = Record<string, unknown>;

function isObject(v: unknown): v is JsonObject {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function isEzyHandler(h: unknown): boolean {
  return isObject(h) && typeof h.command === "string" && h.command.includes(EZY_HANDLER_MARK);
}

function groupHasEzy(group: unknown): boolean {
  return isObject(group) && Array.isArray(group.hooks) && group.hooks.some(isEzyHandler);
}

/** Add Ezy's Stop and SubagentStop handlers. Other settings and hooks stay as they are. */
export function addEzyClaudeHooks(settings: JsonObject): JsonObject {
  const next: JsonObject = { ...settings };
  const hooks: JsonObject = isObject(next.hooks) ? { ...next.hooks } : {};
  for (const [event, command] of [
    ["Stop", EZY_STOP_COMMAND],
    ["SubagentStop", EZY_SUBAGENT_STOP_COMMAND],
  ] as const) {
    const groups: unknown[] = Array.isArray(hooks[event]) ? [...(hooks[event] as unknown[])] : [];
    if (!groups.some(groupHasEzy)) groups.push({ hooks: [{ type: "command", command }] });
    hooks[event] = groups;
  }
  next.hooks = hooks;
  return next;
}

/** Remove only Ezy's handlers; drop groups and events that become empty. */
export function removeEzyClaudeHooks(settings: JsonObject): JsonObject {
  if (!isObject(settings.hooks)) return settings;
  const hooks: JsonObject = {};
  for (const [event, value] of Object.entries(settings.hooks)) {
    if (!Array.isArray(value)) {
      hooks[event] = value;
      continue;
    }
    const groups = value
      .map((group: unknown) => {
        if (!isObject(group) || !Array.isArray(group.hooks)) return group;
        return { ...group, hooks: group.hooks.filter((h: unknown) => !isEzyHandler(h)) };
      })
      .filter((group: unknown) => !(isObject(group) && Array.isArray(group.hooks) && group.hooks.length === 0));
    if (groups.length > 0) hooks[event] = groups;
  }
  const next: JsonObject = { ...settings };
  if (Object.keys(hooks).length > 0) next.hooks = hooks;
  else delete next.hooks;
  return next;
}

export function claudeHooksInstalled(settings: JsonObject): { stop: boolean; subagentStop: boolean } {
  const hooks = isObject(settings.hooks) ? settings.hooks : {};
  const has = (event: string) => Array.isArray(hooks[event]) && (hooks[event] as unknown[]).some(groupHasEzy);
  return { stop: has("Stop"), subagentStop: has("SubagentStop") };
}

/** Insert (or refresh) Ezy's block in a pre-push script, right after the shebang. */
export function addEzyPrePush(existing: string | null): string {
  if (existing === null || existing.trim() === "") return `#!/bin/sh\n${PRE_PUSH_BLOCK}\n`;
  const cleaned = removeEzyPrePush(existing) ?? "#!/bin/sh\n";
  const lines = cleaned.split("\n");
  if (lines[0]?.startsWith("#!")) {
    return [lines[0], PRE_PUSH_BLOCK, ...lines.slice(1)].join("\n");
  }
  return [PRE_PUSH_BLOCK, ...lines].join("\n");
}

/** Remove Ezy's block. Returns null when nothing but a shebang would remain. */
export function removeEzyPrePush(existing: string): string | null {
  const start = existing.indexOf(PRE_PUSH_BEGIN);
  const endIdx = existing.indexOf(PRE_PUSH_END);
  let out = existing;
  if (start !== -1 && endIdx !== -1 && endIdx > start) {
    const after = existing.slice(endIdx + PRE_PUSH_END.length).replace(/^\n/, "");
    out = existing.slice(0, start) + after;
  }
  const meaningful = out
    .split("\n")
    .filter((l) => l.trim() !== "" && !l.startsWith("#!"));
  return meaningful.length === 0 ? null : out;
}

export function prePushInstalled(content: string | null): boolean {
  return content !== null && content.includes(PRE_PUSH_BEGIN) && content.includes(PRE_PUSH_END);
}

function gitHooksDir(projectRoot: string): string | null {
  const r = spawnSync("git", ["rev-parse", "--git-path", "hooks"], { cwd: projectRoot, encoding: "utf8" });
  if (r.status !== 0) return null;
  const p = r.stdout.trim();
  if (!p) return null;
  return isAbsolute(p) ? p : join(projectRoot, p);
}

export type HookPaths = { settingsPath: string; opencodePluginPath: string; prePushPath: string | null; backupDir: string };

export function hookPaths(projectRoot: string): HookPaths {
  const hooksDir = gitHooksDir(projectRoot);
  return {
    settingsPath: join(projectRoot, ".claude", "settings.json"),
    opencodePluginPath: opencodePluginPath(projectRoot),
    prePushPath: hooksDir ? join(hooksDir, "pre-push") : null,
    backupDir: join(projectRoot, ".ezy", "backups"),
  };
}

function backup(file: string, content: string, backupDir: string): string {
  mkdirSync(backupDir, { recursive: true });
  const target = join(backupDir, `${basename(file)}.${new Date().toISOString().replace(/[:.]/g, "-")}`);
  writeFileSync(target, content, "utf8");
  return target;
}

/** Reads a file once; null when it does not exist. No exists-then-read race. */
function readTextOrNull(path: string): string | null {
  try {
    return readFileSync(path, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

function parseSettings(path: string, raw: string | null): JsonObject {
  if (raw === null) return {};
  const parsed: unknown = JSON.parse(raw);
  if (!isObject(parsed)) throw new Error(`${path} is not a JSON object`);
  return parsed;
}

export type HooksChange = { file: string; action: string; backup?: string };

export function installHooks(projectRoot: string, host: HookHost = "claude"): { changes: HooksChange[]; notes: string[] } {
  const paths = hookPaths(projectRoot);
  const changes: HooksChange[] = [];
  const notes: string[] = [];

  if (host === "opencode") {
    const existing = readTextOrNull(paths.opencodePluginPath);
    if (existing !== OPENCODE_PLUGIN_SOURCE) {
      if (existing !== null && !existing.startsWith(OPENCODE_PLUGIN_MARK)) {
        throw new Error(`${paths.opencodePluginPath} exists and was not written by Ezy`);
      }
      const bak = existing !== null ? backup(paths.opencodePluginPath, existing, paths.backupDir) : undefined;
      mkdirSync(dirname(paths.opencodePluginPath), { recursive: true });
      writeFileSync(paths.opencodePluginPath, OPENCODE_PLUGIN_SOURCE, "utf8");
      changes.push({ file: paths.opencodePluginPath, action: existing === null ? "added the OpenCode plugin" : "updated the OpenCode plugin", ...(bak ? { backup: bak } : {}) });
    }
    installPrePush(paths, changes, notes);
    return { changes, notes };
  }

  const settingsRaw = readTextOrNull(paths.settingsPath);
  const settings = parseSettings(paths.settingsPath, settingsRaw);
  const nextSettings = addEzyClaudeHooks(settings);
  if (JSON.stringify(nextSettings) !== JSON.stringify(settings)) {
    const bak = settingsRaw !== null ? backup(paths.settingsPath, settingsRaw, paths.backupDir) : undefined;
    mkdirSync(dirname(paths.settingsPath), { recursive: true });
    writeFileSync(paths.settingsPath, JSON.stringify(nextSettings, null, 2) + "\n", "utf8");
    changes.push({ file: paths.settingsPath, action: "added Stop and SubagentStop hooks", ...(bak ? { backup: bak } : {}) });
  }
  installPrePush(paths, changes, notes);
  return { changes, notes };
}

function installPrePush(paths: HookPaths, changes: HooksChange[], notes: string[]): void {
  if (!paths.prePushPath) {
    notes.push("Not a git repository: the pre-push hook was skipped.");
  } else {
    const existing = readTextOrNull(paths.prePushPath);
    const next = addEzyPrePush(existing);
    if (next !== existing) {
      const bak = existing !== null ? backup(paths.prePushPath, existing, paths.backupDir) : undefined;
      mkdirSync(dirname(paths.prePushPath), { recursive: true });
      writeFileSync(paths.prePushPath, next, { encoding: "utf8", mode: 0o755 });
      chmodSync(paths.prePushPath, 0o755);
      changes.push({ file: paths.prePushPath, action: "added the ezy pre-push block", ...(bak ? { backup: bak } : {}) });
    }
  }
}

export function uninstallHooks(projectRoot: string, host: HookHost = "claude"): { changes: HooksChange[]; notes: string[] } {
  const paths = hookPaths(projectRoot);
  const changes: HooksChange[] = [];

  const pluginRaw = host === "opencode" ? readTextOrNull(paths.opencodePluginPath) : null;
  if (pluginRaw?.startsWith(OPENCODE_PLUGIN_MARK)) {
    const bak = backup(paths.opencodePluginPath, pluginRaw, paths.backupDir);
    unlinkSync(paths.opencodePluginPath);
    changes.push({ file: paths.opencodePluginPath, action: "removed the OpenCode plugin", backup: bak });
  }

  const settingsRaw = host === "claude" ? readTextOrNull(paths.settingsPath) : null;
  if (settingsRaw !== null) {
    const settings = parseSettings(paths.settingsPath, settingsRaw);
    const next = removeEzyClaudeHooks(settings);
    if (JSON.stringify(next) !== JSON.stringify(settings)) {
      const bak = backup(paths.settingsPath, settingsRaw, paths.backupDir);
      writeFileSync(paths.settingsPath, JSON.stringify(next, null, 2) + "\n", "utf8");
      changes.push({ file: paths.settingsPath, action: "removed Ezy's Stop and SubagentStop hooks", backup: bak });
    }
  }

  const existing = paths.prePushPath ? readTextOrNull(paths.prePushPath) : null;
  if (paths.prePushPath && existing !== null && prePushInstalled(existing)) {
    const bak = backup(paths.prePushPath, existing, paths.backupDir);
    const next = removeEzyPrePush(existing);
    if (next === null) {
      unlinkSync(paths.prePushPath);
      changes.push({ file: paths.prePushPath, action: "deleted (it held only Ezy's block)", backup: bak });
    } else {
      writeFileSync(paths.prePushPath, next, "utf8");
      changes.push({ file: paths.prePushPath, action: "removed the ezy pre-push block", backup: bak });
    }
  }
  return { changes, notes: [] };
}

export function hooksStatus(projectRoot: string): {
  stop: boolean;
  subagentStop: boolean;
  opencode: "installed" | "outdated" | "not installed";
  prePush: boolean | null;
} {
  const paths = hookPaths(projectRoot);
  const claude = claudeHooksInstalled(parseSettings(paths.settingsPath, readTextOrNull(paths.settingsPath)));
  const plugin = readTextOrNull(paths.opencodePluginPath);
  const opencode =
    plugin === OPENCODE_PLUGIN_SOURCE ? "installed" : plugin?.startsWith(OPENCODE_PLUGIN_MARK) ? "outdated" : "not installed";
  const prePush = paths.prePushPath ? prePushInstalled(readTextOrNull(paths.prePushPath)) : null;
  return { ...claude, opencode, prePush };
}
