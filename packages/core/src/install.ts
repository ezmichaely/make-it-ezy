import { existsSync } from "node:fs";
import { join } from "node:path";
import { spawn as defaultSpawn, type SpawnOptions } from "node:child_process";
import { findProjectRoot } from "./find-project-root.js";
import { searchSkills } from "./search.js";
import { isExactRemoteSkillMatch } from "./search-remote.js";
import { SKILLS_INSTALLER_PACKAGE } from "./skills-installer.js";
import { BUILTIN_CONTRACTORS, type Contractor } from "./contractors.js";
import type { InstallPreview, InstallResult } from "./install-types.js";

export type BuildInstallPreviewOptions = {
  cwd?: string;
  /** Explicit skills source, e.g. anthropics/skills */
  source?: string;
  fetchImpl?: typeof fetch;
  /** Skip remote lookups when resolving source. */
  localOnly?: boolean;
};

export type RunInstallOptions = {
  cwd?: string;
  spawnImpl?: typeof defaultSpawn;
  /** Kill the installer after this many ms. Default 5 minutes. */
  timeoutMs?: number;
  /** Keep at most this many bytes of stdout and of stderr. Default 1 MiB each. */
  maxOutputBytes?: number;
};

export const INSTALL_TIMEOUT_MS = 5 * 60 * 1000;
export const INSTALL_MAX_OUTPUT_BYTES = 1024 * 1024;


function skillsDir(projectRoot: string): string {
  return join(projectRoot, ".agents", "skills");
}

export function isSkillInstalledLocally(skillName: string, cwd = process.cwd()): boolean {
  const root = findProjectRoot(cwd) ?? cwd;
  const dir = join(skillsDir(root), skillName);
  return existsSync(join(dir, "SKILL.md"));
}

/**
 * The skills `ezy install <name> --source <source>` installs. A built-in contractor
 * (name and source both match) installs its member skills, since the upstream repo has
 * no skill named after the contractor; anything else installs the one named skill.
 */
export function resolveInstallSkills(name: string, source: string): string[] {
  const contractor = BUILTIN_CONTRACTORS.find((c) => c.name === name && c.source === source);
  return contractor?.memberSkills?.length ? [...contractor.memberSkills] : [name];
}

/** True when every skill the contractor installs is present under .agents/skills/. */
export function isContractorInstalledLocally(contractor: Contractor, cwd = process.cwd()): boolean {
  return resolveInstallSkills(contractor.name, contractor.source).every((s) => isSkillInstalledLocally(s, cwd));
}

const INSTALLER_ENV_ALLOW = new Set([
  // basics
  "PATH", "HOME", "USER", "LOGNAME", "SHELL", "TERM", "LANG", "TZ", "TMPDIR", "TEMP", "TMP", "CI", "NO_COLOR", "FORCE_COLOR",
  // Windows
  "SYSTEMROOT", "WINDIR", "COMSPEC", "PATHEXT", "APPDATA", "LOCALAPPDATA", "USERPROFILE", "HOMEDRIVE", "HOMEPATH",
  "PROGRAMDATA", "PROGRAMFILES", "PROGRAMFILES(X86)", "OS", "NUMBER_OF_PROCESSORS", "PROCESSOR_ARCHITECTURE",
  // network / TLS
  "HTTP_PROXY", "HTTPS_PROXY", "NO_PROXY", "ALL_PROXY", "NODE_EXTRA_CA_CERTS", "SSL_CERT_FILE", "SSL_CERT_DIR",
  // GitHub access for private or rate-limited skill repos
  "GITHUB_TOKEN", "GH_TOKEN",
]);

/**
 * Environment for the third-party installer: an allowlist, so tokens such as
 * NPM_TOKEN, cloud keys or API keys in the user's shell are not visible to it.
 * GitHub tokens are kept because the installer clones skills from GitHub.
 */
export function installerEnv(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  const out: NodeJS.ProcessEnv = {};
  for (const [key, value] of Object.entries(env)) {
    if (value === undefined) continue;
    const upper = key.toUpperCase();
    const allowed =
      INSTALLER_ENV_ALLOW.has(upper) ||
      upper.startsWith("LC_") ||
      upper.startsWith("XDG_") ||
      // npm settings (registry, cache, proxy), but never npm auth values
      (upper.startsWith("NPM_CONFIG_") && !/AUTH|TOKEN|PASSWORD|_KEY/.test(upper));
    if (allowed) out[key] = value;
  }
  return out;
}

export function validateInstallSkillName(name: string): string | null {
  if (!name) return "Skill name is required";
  if (name.startsWith("-")) return `Invalid skill name "${name}": must not start with '-'`;
  if (name.includes("/") || name.includes("\\") || name.includes("..")) {
    return `Invalid skill name "${name}": must be a single skill name`;
  }
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name)) {
    return `Invalid skill name "${name}": use letters, numbers, '.', '_', or '-'`;
  }
  return null;
}

export function validateInstallSource(source: string): string | null {
  if (!source) return "Source is required";
  if (source.startsWith("-")) return `Invalid source "${source}": must not start with '-'`;
  if (source.includes("\\") || /\s/.test(source)) {
    return `Invalid source "${source}": expected owner/repo`;
  }
  const parts = source.split("/");
  if (parts.length !== 2 || parts.some((p) => !p || p === "." || p === "..")) {
    return `Invalid source "${source}": expected owner/repo`;
  }
  if (!parts.every((p) => /^[A-Za-z0-9_.-]+$/.test(p))) {
    return `Invalid source "${source}": owner/repo may contain letters, numbers, '.', '_', or '-'`;
  }
  return null;
}

/** `skills add <source> --skill <a> [--skill <b> ...]`: one repeated flag per skill. */
export function skillsAddArgs(source: string, skillNames: readonly string[]): string[] {
  return ["--yes", SKILLS_INSTALLER_PACKAGE, "add", source, ...skillNames.flatMap((s) => ["--skill", s])];
}

function buildCommand(source: string, skillNames: readonly string[]): { command: string; args: string[] } {
  return { command: "npx", args: skillsAddArgs(source, skillNames) };
}

/**
 * Resolve source + destination for an install preview.
 * Does not install.
 */
export async function buildInstallPreview(
  skillName: string,
  options: BuildInstallPreviewOptions = {},
): Promise<InstallPreview> {
  const name = skillName.trim();
  const cwd = options.cwd ?? process.cwd();
  const projectRoot = findProjectRoot(cwd) ?? cwd;
  const destination = join(skillsDir(projectRoot), name);
  const notes = [
    "Suggest-then-go install — requires explicit approval (--yes or confirm).",
    "Skill execution is not in this slice; ezy verify records bounded outcome evidence.",
  ];
  const riskNotes: string[] = [
    "Review SKILL.md after install. Popularity is not safety.",
  ];

  const nameError = validateInstallSkillName(name);
  if (nameError) {
    notes.push(nameError);
    return {
      skillName: name,
      source: "(invalid)",
      destination,
      projectRoot,
      alreadyInstalled: false,
      command: "npx --yes skills@<pinned> add <source> --skill <skill>",
      commandArgs: ["--yes", SKILLS_INSTALLER_PACKAGE, "add", "<source>", "--skill", "<skill>"],
      riskNotes,
      notes,
      url: null,
    };
  }

  const alreadyInstalled = isSkillInstalledLocally(name, cwd);
  let source = options.source?.trim() ?? "";
  let url: string | null = null;

  if (source) {
    const sourceError = validateInstallSource(source);
    if (sourceError) {
      notes.push(sourceError);
      return {
        skillName: name,
        source: "(invalid)",
        destination,
        projectRoot,
        alreadyInstalled,
        command: `npx --yes ${SKILLS_INSTALLER_PACKAGE} add <source> --skill ${name}`,
        commandArgs: ["--yes", SKILLS_INSTALLER_PACKAGE, "add", "<source>", "--skill", name],
        riskNotes,
        notes,
        url: null,
      };
    }
  }

  let matchedCurated = false;
  if (!source) {
    const report = await searchSkills(name, {
      cwd: projectRoot,
      limit: 8,
      ...(options.localOnly ? { localOnly: true } : {}),
      ...(options.fetchImpl ? { fetchImpl: options.fetchImpl } : {}),
    });
    const exactMatches = report.hits.filter((h) => isExactRemoteSkillMatch(h.name, name) && h.source);
    const uniqueSources = [...new Set(exactMatches.map((h) => h.source))];
    if (uniqueSources.length > 1) {
      notes.push(`Found multiple sources for "${name}": ${uniqueSources.join(", ")}. Pass --source owner/repo to choose.`);
    } else {
      const hit = exactMatches[0];
      if (hit?.source) {
        source = hit.source;
        url = hit.url;
        notes.push(`Selected source: ${source} (${hit.sourceKind}).`);
        if (hit.sourceKind === "curated") {
          matchedCurated = true;
          notes.push("Matched curated catalog skill; available in repository catalog (no install needed).");
        } else if (hit.sourceKind === "local" || hit.installedLocally) {
          notes.push("Matched a local/catalog hit; source taken from search metadata.");
        }
      } else if (report.hits.length > 0) {
        notes.push(
          `Remote search returned no exact name match for "${name}"; pass --source owner/repo.`,
        );
      }
    }
    if (report.remoteError) {
      notes.push(`Remote source lookup unavailable: ${report.remoteError}`);
    }
  } else {
    url = source.includes("/") ? `https://github.com/${source}` : null;
    notes.push(`Using explicit source: ${source}.`);
  }

  if (matchedCurated) {
    return {
      skillName: name,
      source,
      destination,
      projectRoot,
      alreadyInstalled: true,
      command: `# curated catalog skill (no install): ${name}`,
      commandArgs: [],
      riskNotes,
      notes,
      url,
    };
  }

  if (source) {
    const sourceError = validateInstallSource(source);
    if (sourceError) {
      notes.push(sourceError);
      source = "";
      url = null;
    }
  }

  if (!source) {
    notes.push(
      `Could not resolve a source for "${name}". Pass --source owner/repo (e.g. anthropics/skills).`,
    );
  }

  const installSkills = source ? resolveInstallSkills(name, source) : [name];
  const isContractor = installSkills.length !== 1 || installSkills[0] !== name;
  if (isContractor) {
    notes.push(`Contractor ${name} installs its member skills: ${installSkills.join(", ")}.`);
  }

  const { command, args } = source
    ? buildCommand(source, installSkills)
    : { command: "npx", args: ["--yes", SKILLS_INSTALLER_PACKAGE, "add", "<source>", "--skill", name] };

  return {
    skillName: name,
    source: source || "(unresolved)",
    destination: isContractor ? skillsDir(projectRoot) : destination,
    projectRoot,
    alreadyInstalled: isContractor ? installSkills.every((s) => isSkillInstalledLocally(s, cwd)) : alreadyInstalled,
    ...(isContractor ? { memberSkills: installSkills } : {}),
    command: [command, ...args].join(" "),
    commandArgs: args,
    riskNotes,
    notes,
    url,
  };
}

const TRUNCATION_MARKER = "\n[output truncated]";

/** Collects child output up to `max` UTF-8 bytes in total, truncation marker included. */
class CappedOutput {
  private chunks: Buffer[] = [];
  private bytes = 0;
  private truncated = false;
  constructor(private readonly max: number) {}
  push(chunk: Buffer | string): void {
    if (this.truncated) return;
    const buf = typeof chunk === "string" ? Buffer.from(chunk) : chunk;
    if (this.bytes + buf.length <= this.max) {
      this.chunks.push(buf);
      this.bytes += buf.length;
      return;
    }
    const room = Math.max(0, this.max - Buffer.byteLength(TRUNCATION_MARKER) - this.bytes);
    this.chunks.push(buf.subarray(0, room));
    this.truncated = true;
  }
  toString(): string {
    const text = Buffer.concat(this.chunks).toString("utf8");
    return this.truncated ? text + TRUNCATION_MARKER : text;
  }
}

function runSpawn(
  command: string,
  args: string[],
  opts: SpawnOptions,
  spawnImpl: typeof defaultSpawn,
  limits: { timeoutMs: number; maxOutputBytes: number },
): Promise<{ code: number | null; stdout: string; stderr: string; timedOut: boolean }> {
  return new Promise((resolve) => {
    const child = spawnImpl(command, args, {
      ...opts,
      stdio: ["ignore", "pipe", "pipe"],
      ...(process.platform === "win32" ? { shell: true } : {}),
    });
    const stdout = new CappedOutput(limits.maxOutputBytes);
    const stderr = new CappedOutput(limits.maxOutputBytes);
    let spawnError = "";
    let settled = false;
    const finish = (code: number | null, timedOut: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const err = stderr.toString();
      resolve({ code, stdout: stdout.toString(), stderr: err || spawnError, timedOut });
    };
    const timer = setTimeout(() => {
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- test doubles may lack kill
      child.kill?.();
      finish(null, true);
    }, limits.timeoutMs);
    // ChildProcess typings mark pipe streams as nullable; keep ?. for editor strictness.
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- stdout typed Readable | null
    child.stdout?.on("data", (chunk: Buffer | string) => {
      stdout.push(chunk);
    });
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- stderr typed Readable | null
    child.stderr?.on("data", (chunk: Buffer | string) => {
      stderr.push(chunk);
    });
    child.on("error", (err) => {
      spawnError = String(err);
      finish(1, false);
    });
    child.on("close", (code) => {
      finish(code, false);
    });
  });
}

/**
 * Run the previewed install command. Caller must enforce --yes / confirm first.
 */
export async function runInstall(
  preview: InstallPreview,
  options: RunInstallOptions = {},
): Promise<InstallResult> {
  if (preview.alreadyInstalled) {
    return {
      ok: true,
      skillName: preview.skillName,
      destination: preview.destination,
      alreadyInstalled: true,
      skipped: true,
      stdout: "",
      stderr: "",
      error: null,
    };
  }

  const nameError = validateInstallSkillName(preview.skillName);
  if (nameError) {
    return {
      ok: false,
      skillName: preview.skillName,
      destination: preview.destination,
      alreadyInstalled: false,
      skipped: true,
      stdout: "",
      stderr: "",
      error: nameError,
    };
  }

  if (!preview.source || preview.source === "(unresolved)") {
    return {
      ok: false,
      skillName: preview.skillName,
      destination: preview.destination,
      alreadyInstalled: false,
      skipped: true,
      stdout: "",
      stderr: "",
      error: "Unresolved source — pass --source owner/repo",
    };
  }

  if (preview.source === "(invalid)") {
    return {
      ok: false,
      skillName: preview.skillName,
      destination: preview.destination,
      alreadyInstalled: false,
      skipped: true,
      stdout: "",
      stderr: "",
      error: "Invalid source — pass --source owner/repo",
    };
  }

  const sourceError = validateInstallSource(preview.source);
  if (sourceError) {
    return {
      ok: false,
      skillName: preview.skillName,
      destination: preview.destination,
      alreadyInstalled: false,
      skipped: true,
      stdout: "",
      stderr: "",
      error: sourceError,
    };
  }

  const installSkills = resolveInstallSkills(preview.skillName, preview.source);
  const cwd = options.cwd ?? preview.projectRoot;
  const spawnImpl = options.spawnImpl ?? defaultSpawn;
  const { command, args } = buildCommand(preview.source, installSkills);
  const timeoutMs = options.timeoutMs ?? INSTALL_TIMEOUT_MS;
  const result = await runSpawn(command, args, { cwd, env: installerEnv(process.env) }, spawnImpl, {
    timeoutMs,
    maxOutputBytes: options.maxOutputBytes ?? INSTALL_MAX_OUTPUT_BYTES,
  });

  if (result.timedOut) {
    return {
      ok: false,
      skillName: preview.skillName,
      destination: preview.destination,
      alreadyInstalled: false,
      skipped: false,
      stdout: result.stdout,
      stderr: result.stderr,
      error: `Install timed out after ${String(Math.round(timeoutMs / 1000))}s and was stopped`,
    };
  }

  if (result.code !== 0) {
    return {
      ok: false,
      skillName: preview.skillName,
      destination: preview.destination,
      alreadyInstalled: false,
      skipped: false,
      stdout: result.stdout,
      stderr: result.stderr,
      error: `Install failed (exit ${result.code ?? "null"})`,
    };
  }

  // Exit 0 is not proof: every skill must actually be on disk.
  const isContractor = installSkills.length !== 1 || installSkills[0] !== preview.skillName;
  const skillDirs = isContractor
    ? installSkills.map((s) => join(skillsDir(preview.projectRoot), s))
    : [preview.destination];
  const missing = skillDirs.filter((dir) => !existsSync(join(dir, "SKILL.md")));
  if (missing.length > 0) {
    return {
      ok: false,
      skillName: preview.skillName,
      destination: preview.destination,
      alreadyInstalled: false,
      skipped: false,
      stdout: result.stdout,
      stderr: result.stderr,
      error: `Installer exited 0 but no SKILL.md was found at ${missing.join(", ")}`,
    };
  }

  return {
    ok: true,
    skillName: preview.skillName,
    destination: preview.destination,
    alreadyInstalled: false,
    skipped: false,
    stdout: result.stdout,
    stderr: result.stderr,
    error: null,
  };
}
