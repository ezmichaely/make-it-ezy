import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { composeHandoffFromItems, readAlwaysOn, readAnchoredGates } from "@make-it-ezy/core";
import { confirmYesNo } from "./select.js";

export const BEGIN_MARKER = "<!-- ezy:begin -->";
export const END_MARKER = "<!-- ezy:end -->";

export class RulesSyncError extends Error {
  constructor(
    message: string,
    public exitCode = 2,
  ) {
    super(message);
    this.name = "RulesSyncError";
  }
}

function renderRulesList(projectRoot: string): string {
  const report = composeHandoffFromItems("x", { recommended: [], optional: [] }, { cwd: projectRoot });
  const start = report.prompt.indexOf("\nRULES\n");
  const end = report.prompt.indexOf("\nFINISH", start + 1);
  if (start < 0 || end < 0) throw new RulesSyncError("Could not render RULES from strict handoff.");
  return report.prompt.slice(start + 1, end).trimEnd();
}

function renderDoNotChange(projectRoot: string): string[] {
  try {
    const anchored = readAnchoredGates(projectRoot);
    const gates = anchored.gatesFile?.gates ?? [];
    return gates.map((g) => `- ${g.kind}: ${g.path}`);
  } catch {
    return [];
  }
}

export function renderRulesSyncBlock(projectRoot: string): string {
  const parts = [BEGIN_MARKER, renderRulesList(projectRoot)];
  const alwaysOn = readAlwaysOn(projectRoot);
  if (alwaysOn.skills.length > 0) {
    parts.push("", "ALWAYS ON (set by the owner; use in every task)", ...alwaysOn.skills.map((n) => `- ${n}`));
  }
  const doNotChange = renderDoNotChange(projectRoot);
  if (doNotChange.length > 0) parts.push("", "DO NOT CHANGE", ...doNotChange);
  else parts.push("", "DO NOT CHANGE", "- (no anchored gates)");
  parts.push(END_MARKER);
  return parts.join("\n");
}

export function replaceMarkedBlock(existing: string, block: string): string {
  const start = existing.indexOf(BEGIN_MARKER);
  const end = existing.indexOf(END_MARKER, start + BEGIN_MARKER.length);
  if (start >= 0 && end >= 0) {
    return existing.slice(0, start) + block + existing.slice(end + END_MARKER.length);
  }
  // Appended blocks end with a newline so the file does too.
  if (existing.length === 0) return block + "\n";
  const endsWithNewline = existing.endsWith("\n") || existing.endsWith("\r");
  const prefix = endsWithNewline ? "\n" : "\n\n";
  return existing + prefix + block + "\n";
}

function isErrnoException(err: unknown, code: string): err is NodeJS.ErrnoException {
  return typeof err === "object" && err !== null && (err as NodeJS.ErrnoException).code === code;
}

export async function syncRulesProject(
  projectRoot: string,
  options: { yes?: boolean; isTTY?: boolean; confirmCreate?: (message: string) => Promise<boolean> } = {},
): Promise<{ updatedFiles: string[] }> {
  const block = renderRulesSyncBlock(projectRoot);
  const updatedFiles: string[] = [];

  // Required target; ask before creating only AGENTS.md.
  const agentsPath = join(projectRoot, "AGENTS.md");
  let agentsExists = false;
  let agentsOriginal = "";
  try {
    agentsOriginal = readFileSync(agentsPath, "utf8");
    agentsExists = true;
  } catch (err) {
    if (!isErrnoException(err, "ENOENT")) throw err;
  }
  if (!agentsExists) {
    if (!options.yes) {
      if (!options.isTTY) throw new RulesSyncError("Refusing to create AGENTS.md without --yes (non-TTY). Re-run `ezy rules sync --yes`.", 2);
      const ok = options.confirmCreate ? await options.confirmCreate("Create AGENTS.md?") : await confirmYesNo("Create AGENTS.md?");
      if (!ok) return { updatedFiles: [] };
    }
  }
  writeFileSync(agentsPath, replaceMarkedBlock(agentsOriginal, block), "utf8");
  updatedFiles.push(agentsPath);

  const claudePath = join(projectRoot, "CLAUDE.md");
  let claudeOriginal: string | undefined;
  try {
    claudeOriginal = readFileSync(claudePath, "utf8");
  } catch (err) {
    if (!isErrnoException(err, "ENOENT")) throw err;
  }
  if (claudeOriginal !== undefined) {
    writeFileSync(claudePath, replaceMarkedBlock(claudeOriginal, block), "utf8");
    updatedFiles.push(claudePath);
  }

  return { updatedFiles };
}
