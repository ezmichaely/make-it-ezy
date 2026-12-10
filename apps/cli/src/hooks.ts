import { spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join } from "node:path";

/**
 * Opt-in hooks (decision F). Ezy adds two Claude Code hooks to the project's
 * `.claude/settings.json` and one block to the git `pre-push` hook. Everything it adds
 * is recognizable, so `uninstall` removes only Ezy's entries and keeps the rest.
 */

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

export type HookPaths = { settingsPath: string; prePushPath: string | null; backupDir: string };

export function hookPaths(projectRoot: string): HookPaths {
  const hooksDir = gitHooksDir(projectRoot);
  return {
    settingsPath: join(projectRoot, ".claude", "settings.json"),
    prePushPath: hooksDir ? join(hooksDir, "pre-push") : null,
    backupDir: join(projectRoot, ".ezy", "backups"),
  };
}

function backup(file: string, backupDir: string): string {
  mkdirSync(backupDir, { recursive: true });
  const target = join(backupDir, `${basename(file)}.${new Date().toISOString().replace(/[:.]/g, "-")}`);
  copyFileSync(file, target);
  return target;
}

function readSettings(path: string): JsonObject {
  if (!existsSync(path)) return {};
  const raw: unknown = JSON.parse(readFileSync(path, "utf8"));
  if (!isObject(raw)) throw new Error(`${path} is not a JSON object`);
  return raw;
}

export type HooksChange = { file: string; action: string; backup?: string };

export function installHooks(projectRoot: string): { changes: HooksChange[]; notes: string[] } {
  const paths = hookPaths(projectRoot);
  const changes: HooksChange[] = [];
  const notes: string[] = [];

  const settings = readSettings(paths.settingsPath);
  const nextSettings = addEzyClaudeHooks(settings);
  if (JSON.stringify(nextSettings) !== JSON.stringify(settings)) {
    const bak = existsSync(paths.settingsPath) ? backup(paths.settingsPath, paths.backupDir) : undefined;
    mkdirSync(dirname(paths.settingsPath), { recursive: true });
    writeFileSync(paths.settingsPath, JSON.stringify(nextSettings, null, 2) + "\n", "utf8");
    changes.push({ file: paths.settingsPath, action: "added Stop and SubagentStop hooks", ...(bak ? { backup: bak } : {}) });
  }

  if (!paths.prePushPath) {
    notes.push("Not a git repository: the pre-push hook was skipped.");
  } else {
    const existing = existsSync(paths.prePushPath) ? readFileSync(paths.prePushPath, "utf8") : null;
    const next = addEzyPrePush(existing);
    if (next !== existing) {
      const bak = existing !== null ? backup(paths.prePushPath, paths.backupDir) : undefined;
      mkdirSync(dirname(paths.prePushPath), { recursive: true });
      writeFileSync(paths.prePushPath, next, "utf8");
      chmodSync(paths.prePushPath, 0o755);
      changes.push({ file: paths.prePushPath, action: "added the ezy pre-push block", ...(bak ? { backup: bak } : {}) });
    }
  }
  return { changes, notes };
}

export function uninstallHooks(projectRoot: string): { changes: HooksChange[]; notes: string[] } {
  const paths = hookPaths(projectRoot);
  const changes: HooksChange[] = [];

  if (existsSync(paths.settingsPath)) {
    const settings = readSettings(paths.settingsPath);
    const next = removeEzyClaudeHooks(settings);
    if (JSON.stringify(next) !== JSON.stringify(settings)) {
      const bak = backup(paths.settingsPath, paths.backupDir);
      writeFileSync(paths.settingsPath, JSON.stringify(next, null, 2) + "\n", "utf8");
      changes.push({ file: paths.settingsPath, action: "removed Ezy's Stop and SubagentStop hooks", backup: bak });
    }
  }

  if (paths.prePushPath && existsSync(paths.prePushPath)) {
    const existing = readFileSync(paths.prePushPath, "utf8");
    if (prePushInstalled(existing)) {
      const bak = backup(paths.prePushPath, paths.backupDir);
      const next = removeEzyPrePush(existing);
      if (next === null) {
        unlinkSync(paths.prePushPath);
        changes.push({ file: paths.prePushPath, action: "deleted (it held only Ezy's block)", backup: bak });
      } else {
        writeFileSync(paths.prePushPath, next, "utf8");
        changes.push({ file: paths.prePushPath, action: "removed the ezy pre-push block", backup: bak });
      }
    }
  }
  return { changes, notes: [] };
}

export function hooksStatus(projectRoot: string): { stop: boolean; subagentStop: boolean; prePush: boolean | null } {
  const paths = hookPaths(projectRoot);
  const claude = claudeHooksInstalled(existsSync(paths.settingsPath) ? readSettings(paths.settingsPath) : {});
  const prePush = paths.prePushPath
    ? prePushInstalled(existsSync(paths.prePushPath) ? readFileSync(paths.prePushPath, "utf8") : null)
    : null;
  return { ...claude, prePush };
}
