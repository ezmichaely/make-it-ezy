import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export type GateKind = "test" | "file" | "brief";

export type Gate = {
  id: string;
  kind: GateKind;
  path: string;
  sha256?: string;
  command?: string[];
  approvedAt: string;
  approvedBy: string;
  note?: string;
};

export type GatesFile = {
  version: 1;
  gates: Gate[];
};

export type GateRunResult = {
  id: string;
  kind: GateKind;
  path: string;
  passed: boolean;
  reason: string;
  origin: "ezy-executed";
};

const GATE_KINDS: readonly GateKind[] = ["test", "file", "brief"];
const MAX_OUTPUT_BYTES = 1024 * 1024;
const GATE_TIMEOUT_MS = 300_000;

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function sha256File(filePath: string): string {
  const buf = readFileSync(filePath);
  return createHash("sha256").update(buf).digest("hex");
}

export function parseGates(raw: unknown): GatesFile {
  if (!isRecord(raw)) throw new Error("gates.json: root must be an object");
  if (raw.version !== 1) throw new Error('gates.json: version must be 1');
  if (!Array.isArray(raw.gates)) throw new Error("gates.json: gates must be an array");
  const gates: Gate[] = [];
  for (let i = 0; i < raw.gates.length; i++) {
    const g = raw.gates[i] as unknown;
    const pfx = `gates[${i}]`;
    if (!isRecord(g)) throw new Error(`${pfx}: must be an object`);
    const id = typeof g.id === "string" && g.id.trim() ? g.id.trim() : null;
    if (!id) throw new Error(`${pfx}.id: must be a non-empty string`);
    const kind = typeof g.kind === "string" ? g.kind : null;
    if (!kind || !GATE_KINDS.includes(kind as GateKind)) {
      throw new Error(`${pfx}.kind: must be one of ${GATE_KINDS.join(", ")}`);
    }
    const pathStr = typeof g.path === "string" && g.path.trim() ? g.path.trim() : null;
    if (!pathStr) throw new Error(`${pfx}.path: must be a non-empty string`);
    const approvedAt = typeof g.approvedAt === "string" && g.approvedAt.trim() ? g.approvedAt.trim() : null;
    if (!approvedAt) throw new Error(`${pfx}.approvedAt: must be a non-empty string`);
    const approvedBy = typeof g.approvedBy === "string" && g.approvedBy.trim() ? g.approvedBy.trim() : null;
    if (!approvedBy) throw new Error(`${pfx}.approvedBy: must be a non-empty string`);
    const gate: Gate = {
      id,
      kind: kind as GateKind,
      path: pathStr,
      approvedAt,
      approvedBy,
    };
    if (kind === "file" || kind === "brief") {
      if (typeof g.sha256 !== "string" || !g.sha256.trim()) {
        throw new Error(`${pfx}.sha256: required for ${kind} gates`);
      }
      gate.sha256 = g.sha256.trim();
    }
    if (kind === "test") {
      if (!Array.isArray(g.command)) throw new Error(`${pfx}.command: must be an array for test gates`);
      const cmd = g.command.map((x, j) => {
        if (typeof x !== "string") throw new Error(`${pfx}.command[${j}]: must be a string`);
        return x;
      });
      if (cmd.length === 0) throw new Error(`${pfx}.command: must not be empty`);
      gate.command = cmd;
    }
    if (g.note !== undefined) {
      if (typeof g.note !== "string") throw new Error(`${pfx}.note: must be a string`);
      gate.note = g.note;
    }
    gates.push(gate);
  }
  return { version: 1, gates };
}

/**
 * A branch may edit or delete `.ezy/gates.json`; the base version still applies (decision A2).
 * Returns a note when the working copy differs from the base version.
 */
function branchChangeNote(projectRoot: string, baseRaw: string): { note?: string } {
  const workingPath = join(projectRoot, ".ezy", "gates.json");
  if (!existsSync(workingPath)) {
    return { note: ".ezy/gates.json was removed on this branch; the base version is used." };
  }
  try {
    const same =
      JSON.stringify(JSON.parse(readFileSync(workingPath, "utf8")) as unknown) ===
      JSON.stringify(JSON.parse(baseRaw) as unknown);
    return same ? {} : { note: ".ezy/gates.json changed on this branch; the base version is used." };
  } catch {
    return { note: ".ezy/gates.json on this branch is not valid JSON; the base version is used." };
  }
}

export function readAnchoredGates(projectRoot: string, baseRef?: string): { gatesFile: GatesFile | null; baseRef: string | null; note?: string } {
  let base = baseRef?.trim() ?? null;
  if (!base) {
    // try origin/main, then main
    for (const candidate of ["origin/main", "main"]) {
      try {
        execFileSync("git", ["rev-parse", "--verify", candidate], { cwd: projectRoot, stdio: "ignore" });
        base = candidate;
        break;
      } catch {
        continue;
      }
    }
  }
  if (!base) {
    return { gatesFile: null, baseRef: null, note: "No base ref found (no origin/main or main)." };
  }
  try {
    const mergeBase = execFileSync("git", ["merge-base", "HEAD", base], { cwd: projectRoot, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    if (!mergeBase) {
      return { gatesFile: null, baseRef: base, note: "Could not determine merge-base." };
    }
    try {
      execFileSync("git", ["cat-file", "-e", `${mergeBase}:.ezy/gates.json`], { cwd: projectRoot, stdio: "ignore" });
    } catch {
      return { gatesFile: null, baseRef: base, note: "No .ezy/gates.json at base." };
    }
    const raw = execFileSync("git", ["show", `${mergeBase}:.ezy/gates.json`], { cwd: projectRoot, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    const parsed = JSON.parse(raw) as unknown;
    const gatesFile = parseGates(parsed);
    return { gatesFile, baseRef: base, ...branchChangeNote(projectRoot, raw) };
  } catch (e) {
    // No gates file at base is not an error
    const msg = e instanceof Error ? e.message : String(e);
    if (msg.includes("does not exist") || msg.includes("fatal: path") || msg.includes("not found")) {
      return { gatesFile: null, baseRef: base, note: "No .ezy/gates.json at base." };
    }
    return { gatesFile: null, baseRef: base, note: `Could not read anchored gates: ${msg}` };
  }
}

class CappedOutput {
  private chunks: string[] = [];
  private bytes = 0;
  readonly maxBytes: number;
  truncated = false;

  constructor(maxBytes: number) {
    this.maxBytes = maxBytes;
  }

  append(chunk: Buffer | string): void {
    const s = typeof chunk === "string" ? chunk : chunk.toString("utf8");
    if (this.truncated) return;
    const next = Buffer.byteLength(s, "utf8");
    if (this.bytes + next <= this.maxBytes) {
      this.chunks.push(s);
      this.bytes += next;
    } else {
      const room = Math.max(0, this.maxBytes - this.bytes);
      if (room > 0) {
        this.chunks.push(Buffer.from(s, "utf8").subarray(0, room).toString("utf8"));
        this.bytes += room;
      }
      this.truncated = true;
    }
  }

  text(): string {
    return this.chunks.join("");
  }
}

function runCommand(argv: string[], cwd: string, timeoutMs: number): { ok: boolean; reason: string; output: string } {
  if (argv.length === 0) return { ok: false, reason: "empty command", output: "" };
  const [cmd, ...args] = argv as [string, ...string[]];
  const stdout = new CappedOutput(MAX_OUTPUT_BYTES);
  const stderr = new CappedOutput(MAX_OUTPUT_BYTES);
  try {
    const result = spawnSync(cmd, args, {
      cwd,
      shell: false,
      timeout: timeoutMs,
      stdio: ["ignore", "pipe", "pipe"],
    });
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (result.stdout) stdout.append(result.stdout);
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (result.stderr) stderr.append(result.stderr);
    const output = `${stdout.text()}${stderr.text()}`;
    if (result.error) {
      const errMsg = result.error.message || String(result.error);
      if (errMsg.includes("ETIMEDOUT") || result.signal === "SIGTERM") {
        return { ok: false, reason: `timed out after ${timeoutMs / 1000}s`, output };
      }
      return { ok: false, reason: `failed to run: ${errMsg}`, output };
    }
    if (result.status !== 0) {
      const errOut = (stderr.text() || stdout.text()).trim();
      const tail = errOut.length > 500 ? errOut.slice(-500) : errOut;
      return { ok: false, reason: `exited ${result.status}${tail ? `: ${tail}` : ""}`, output };
    }
    return { ok: true, reason: "passed", output };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, reason: `error: ${msg}`, output: "" };
  }
}

export type RunArgvResult = { ok: boolean; reason: string; output: string };

export function runArgv(argv: string[], cwd: string, timeoutMs = GATE_TIMEOUT_MS): RunArgvResult {
  return runCommand(argv, cwd, timeoutMs);
}

const NO_TEST_PATTERNS: RegExp[] = [
  /no test files found/i,
  /no tests found/i,
  /no test files/i,
  /test files\s+(no tests|0\b)/i,
  /\btests\s+(no tests|0\b)/i,
  /# tests\s+0\b/i,
  /\btests\s+0\b/i,
  /\bpass\s+0\b/i,
  /no tests ran/i,
  /collected\s+0\s+items?/i,
  /0 tests\b/i,
  /\(no tests\)/i,
  /no tests collected/i,
];

/** True if test-runner output reports that zero tests were run (vitest, jest, node --test, pytest patterns). */
export function detectRanNoTests(output: string): boolean {
  const trimmed = output.trim();
  if (!trimmed) return false;
  return NO_TEST_PATTERNS.some((re) => re.test(trimmed));
}

export type RunGateOptions = {
  /** Kill a test gate's command after this many ms. Default 300 000 (5 minutes, decision A2). */
  timeoutMs?: number;
};

export function runGate(gate: Gate, projectRoot: string, options: RunGateOptions = {}): GateRunResult {
  const base = {
    id: gate.id,
    kind: gate.kind,
    path: gate.path,
    origin: "ezy-executed" as const,
  };
  if (gate.kind === "file" || gate.kind === "brief") {
    const fullPath = join(projectRoot, gate.path);
    if (!existsSync(fullPath)) {
      return { ...base, passed: false, reason: `file not found: ${gate.path}` };
    }
    try {
      const actual = sha256File(fullPath);
      if (gate.sha256 && actual !== gate.sha256) {
        return { ...base, passed: false, reason: `content changed (expected ${gate.sha256.slice(0, 12)}…, got ${actual.slice(0, 12)}…)` };
      }
      return { ...base, passed: true, reason: "unchanged" };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return { ...base, passed: false, reason: `error reading file: ${msg}` };
    }
  }
  if (!gate.command || gate.command.length === 0) {
    return { ...base, passed: false, reason: "no command specified" };
  }
  const res = runCommand(gate.command, projectRoot, options.timeoutMs ?? GATE_TIMEOUT_MS);
  return { ...base, passed: res.ok, reason: res.reason };
}
