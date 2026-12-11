#!/usr/bin/env node
import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  analyzeProject,
  buildProjectSummary,
  formatBriefInstructions,
  loadBrief,
  type Brief,
  buildHandoff,
  buildInstallPreview,
  composeHandoffFromItems,
  findProjectRoot,
  formatAnalysis,
  formatBrainEnrichInstructions,
  computeFingerprint,
  formatBrainHuman,
  formatDoctor,
  formatHandoff,
  formatHandoffPromptOnly,
  formatInspect,
  formatInstallPreview,
  formatInstallResult,
  formatPlan,
  formatRecommend,
  formatSearch,
  inspectSkill,
  isBrainStale,
  loadBrainFile,
  planOutcome,
  refreshBrainProject,
  recommendSkills,
  runDoctor,
  runInstall,
  searchSkills,
  evaluateVerification,
  buildCapabilityProvisionPlan,
  loadCapabilityManifest,
  loadCapabilityCatalog,
  loadDefaultCapabilityCatalog,
  loadBundledCapabilityCatalog,
  sanitizeText,
  parseGates,
  readAnchoredGates,
  runGate,
  runArgv,
  detectRanNoTests,
  sha256File,
  type Gate,
  type CheckOrigin,
} from "@make-it-ezy/core";
import { confirmYesNo, selectWithArrows, type SelectChoice } from "./select.js";
import { RulesSyncError, syncRulesProject } from "./rules-sync.js";
import { hookPaths, hooksStatus, installHooks, uninstallHooks, type HookHost } from "./hooks.js";
import { ADAPTER_TARGETS, adapterStatus, adapterTargetDir, installAdapter, resolveAdapterSource, type AdapterTarget } from "./adapter.js";
import {
  buildEzyUpdatePlan,
  detectEzyUpdateMode,
  formatVersion,
  PACKAGE_NAME,
  readOwnPackageVersion,
  runEzyUpdateCommand,
} from "./update.js";

const HELP = `Make It Ezy — local-first capability and context decision layer for coding tasks

Usage:
  ezy --help
  ezy doctor
  ezy analyze
  ezy search <query> [--local-only]
  ezy inspect <skill> [--local-only]
  ezy recommend <query> [--local-only]
  ezy brief "<outcome>"
  ezy verify "<outcome>" [--brief <path>] [--evidence <path>] [--run] [--no-run] [--yes] [--base <ref>] [--session-id <id>] [--condition <value>] [--retry-of <runId>] [--retry-reason <text>] [--interrupted] [--time-budget-ms <n>] [--token-input <n>] [--token-output <n>] [--total-tokens <n>] [--cost-usd <n>]
  ezy verify export --out <file> [--dir <verification-dir>]
  ezy compare <runA.json> <runB.json> [--json]
  ezy capability plan [--manifest <path>] [--catalog <path>] [--json]
  ezy update [--yes] [--dry-run]
  ezy rules sync [--yes]
  ezy version
  ezy --v
  ezy brain
  ezy brain refresh
  ezy brain enrich
  ezy plan "<outcome>" [--brief <path>] [--local-only]
  ezy next "<outcome>" [--brief <path>] [--local-only] [--prompt-only]
  ezy install <skill> [--yes] [--allow-unreviewed] [--source owner/repo] [--local-only]
  ezy install --plan "<outcome>" [--brief <path>] [--yes] [--local-only]
  ezy install --query "<topic>" [--yes] [--local-only]
  ezy approve test <path> --command "<cmd>"
  ezy approve file <path>
  ezy approve brief [<path>]
  ezy approve list
  ezy approve remove <id>
  ezy hooks install|uninstall|status [--host claude|opencode] [--yes]
  ezy adapter install|status [--target claude|agents] [--yes]
  ezy verify --hook [--gates-only] --run

Commands:
  doctor      Check Node, pnpm, Git, OS, project root, and remote skill sources (--skip-remote to skip network)
  analyze     Read-only project/environment inspection
  search      Discover skills (local + optional remote sources). Never installs.
  inspect     Inspect a skill (local files, provenance, risk; remote lookup unless --local-only)
  recommend   Shortlist Recommended / Optional / Not needed. Never installs.
  brief       Print instructions for the agent to research and write .ezy/brief.json
  verify      Check outcome evidence against brief acceptance criteria (local; writes .ezy/verification record)
  verify export  Export local verification records to a deterministic JSON file (no network)
  hooks       Opt-in: Claude Code hooks (or an OpenCode plugin with --host opencode) and a git pre-push hook that run ezy verify (asks first)
  adapter     Add the /ezy skill to this project (.claude/skills/ezy or .agents/skills/ezy; asks first)
  compare     Compare two local verification run records (concise delta; no network)
  capability  Plan/inspect capability manifest actions (plan-only; no execution)
  update      Check/update make-it-ezy itself (safe; --yes or TTY confirm before update)
  version     Print make-it-ezy package version and provenance
  brain       Show .ezy/brain.json (machine slice + optional agent slice)
  brain refresh  Rewrite machine slice from analyze (preserves valid agent slice)
  brain enrich   Print instructions for the agent to maintain brain agent slice
  plan        Outcome + project → requirements + minimum skill set. Never installs/runs.
  next        Paste-ready checklist + agent prompt (does not install/run). --prompt-only: compact output for agents.
  install     Suggest-then-go install into .agents/skills (arrow-pick on TTY).

Flags:
  --local-only   Skip remote network lookups (search/inspect/recommend/plan/next/install)
  --skip-remote  Skip remote checks (doctor)
  --yes, -y      Approve install/update without interactive confirm (verify: use --run/--no-run)
  --dry-run      Show update plan without changing anything
  --source       Explicit skills source (owner/repo)
  --brief        Use an agent-written brief (JSON) instead of heuristics
  --base         For verify: git base ref for anchored gates (default: origin/main or main)
  --plan         Build candidate list from ezy plan
  --query        Build candidate list from ezy recommend

Flow: ANALYZE → REQUIREMENTS → DISCOVER → SELECT → PLAN → NEXT (handoff)
Skill execution is not in this slice; ezy verify records bounded outcome evidence.
verify: evidence checks are agent-claimed unless "origin" says otherwise; only person-checked proves a criterion (manual PASS).
`;

function extractBriefPath(args: string[]): { path?: string; missing: boolean; rest: string[] } {
  let path: string | undefined;
  let missing = false;
  const rest: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === undefined) continue;
    if (a === "--brief") {
      const next = args[i + 1];
      if (next === undefined || next.startsWith("--")) {
        missing = true;
      } else {
        path = next;
        i++;
      }
      continue;
    }
    if (a.startsWith("--brief=")) {
      const v = a.slice("--brief=".length);
      if (v) path = v;
      else missing = true;
      continue;
    }
    rest.push(a);
  }
  return { ...(path !== undefined ? { path } : {}), missing, rest };
}

function reportMissingBriefPath(): void {
  process.stderr.write("Invalid brief:\n- --brief requires a path\n");
}

/** Load a brief relative to cwd; prints errors and returns null on failure (exit 2). */
function loadBriefOrFail(path: string): { brief: Brief; notes: string[] } | null {
  const result = loadBrief(resolve(process.cwd(), path));
  if (!result.ok) {
    process.stderr.write("Invalid brief:\n" + result.errors.map((e) => `- ${e}`).join("\n") + "\n");
    return null;
  }
  return { brief: result.brief, notes: result.notes };
}

type InstallArgs = {
  brief?: Brief;
  briefNotes?: string[];
  yes: boolean;
  allowUnreviewed?: boolean;
  source?: string;
  plan?: string;
  query?: string;
  localOnly?: boolean;
  skill: string;
};

type ParseInstallArgsResult =
  | { ok: true; args: InstallArgs }
  | { ok: false; error: string };

function parseInstallArgs(args: string[]): ParseInstallArgsResult {
  let yes = false;
  let allowUnreviewed = false;
  let localOnly = false;
  let source: string | undefined;
  let plan: string | undefined;
  let query: string | undefined;
  const positional: string[] = [];

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === undefined) {
      continue;
    }
    if (a === "--yes" || a === "-y") {
      yes = true;
      continue;
    }
    if (a === "--local-only") {
      localOnly = true;
      continue;
    }
    if (a === "--allow-unreviewed") {
      allowUnreviewed = true;
      continue;
    }
    const valued = ["--source", "--plan", "--query"] as const;
    const flag = valued.find((f) => a === f || a.startsWith(`${f}=`));
    if (flag) {
      // A flag that takes a value must get one; never swallow the next flag as its value.
      const value = a === flag ? args[++i] : a.slice(flag.length + 1);
      if (!value?.trim() || value.startsWith("--")) {
        return { ok: false, error: `${flag} requires a value` };
      }
      if (flag === "--source") source = value;
      else if (flag === "--plan") plan = value;
      else query = value;
      continue;
    }
    if (a.startsWith("--")) {
      return { ok: false, error: `Unknown install flag: ${a}` };
    }
    positional.push(a);
  }

  return {
    ok: true,
    args: {
      yes,
      ...(allowUnreviewed ? { allowUnreviewed: true } : {}),
      ...(localOnly ? { localOnly: true } : {}),
      ...(source ? { source } : {}),
      ...(plan ? { plan } : {}),
      ...(query ? { query } : {}),
      skill: positional.join(" ").trim(),
    },
  };
}

async function resolveInstallTarget(parsed: InstallArgs): Promise<{
  skillName: string;
  source?: string;
  code: number;
  planReport?: Awaited<ReturnType<typeof planOutcome>>;
}> {
  if (parsed.skill) {
    return {
      skillName: parsed.skill,
      ...(parsed.source ? { source: parsed.source } : {}),
      code: 0,
    };
  }

  if (!parsed.plan && !parsed.query) {
    process.stderr.write(
      'Usage: ezy install <skill> [--yes] [--allow-unreviewed] [--source owner/repo] [--local-only]\n' +
        '   or: ezy install --plan "<outcome>" [--brief <path>] [--yes] [--local-only]\n' +
        '   or: ezy install --query "<topic>" [--yes] [--local-only]\n',
    );
    return { skillName: "", code: 1 };
  }

  const choices: SelectChoice[] = [];
  const sourceByName = new Map<string, string>();
  let planReport: Awaited<ReturnType<typeof planOutcome>> | undefined;

  if (parsed.plan) {
    planReport = await planOutcome(parsed.plan, {
      ...(parsed.brief ? { brief: parsed.brief } : {}),
      ...(parsed.localOnly ? { localOnly: true } : {}),
    });
    for (const item of [...planReport.recommended, ...planReport.optional]) {
      const label = `${item.hit.name} (${item.hit.sourceKind}) — ${item.reason}`;
      if (!choices.some((c) => c.value === item.hit.name)) {
        choices.push({ value: item.hit.name, label });
        if (item.hit.source) {
          sourceByName.set(item.hit.name, item.hit.source);
        }
      }
    }
  } else if (parsed.query) {
    const report = await recommendSkills(parsed.query, {
      ...(parsed.localOnly ? { localOnly: true } : {}),
    });
    for (const item of [...report.recommended, ...report.optional]) {
      const label = `${item.hit.name} (${item.hit.sourceKind}) — ${item.reason}`;
      if (!choices.some((c) => c.value === item.hit.name)) {
        choices.push({ value: item.hit.name, label });
        if (item.hit.source) {
          sourceByName.set(item.hit.name, item.hit.source);
        }
      }
    }
  }

  if (!choices.length) {
    process.stderr.write("No install candidates found for that plan/query.\n");
    return { skillName: "", code: 1, ...(planReport ? { planReport } : {}) };
  }

  const picked = await selectWithArrows("Select a skill to install:", choices);
  if (!picked) {
    // Non-TTY fallback: print list; require explicit name next time
    if (!process.stdin.isTTY) {
      process.stderr.write(
        "No TTY for arrow picker. Re-run with an explicit skill name, e.g.:\n",
      );
      for (const c of choices.slice(0, 8)) {
        process.stderr.write(`  ezy install ${c.value} --yes\n`);
      }
      return { skillName: "", code: 1, ...(planReport ? { planReport } : {}) };
    }
    process.stderr.write("Cancelled.\n");
    return { skillName: "", code: 1, ...(planReport ? { planReport } : {}) };
  }

  const fromMap = sourceByName.get(picked);
  return {
    skillName: picked,
    ...(parsed.source ? { source: parsed.source } : fromMap ? { source: fromMap } : {}),
    code: 0,
    ...(planReport ? { planReport } : {}),
  };
}

async function appendInstallHandoff(
  parsed: InstallArgs,
  planReport?: Awaited<ReturnType<typeof planOutcome>>,
): Promise<void> {
  if (parsed.plan) {
    const handoff = planReport
      ? composeHandoffFromItems(
          planReport.outcome,
          {
            capabilities: planReport.capabilities,
            projectSummary: planReport.project.projectRoot
              ? [planReport.project.packageName ?? planReport.project.projectRoot]
                  .concat(planReport.project.frameworks.length ? [planReport.project.frameworks.join(", ")] : [])
                  .join(" · ")
              : "no project markers (greenfield / empty)",
            recommended: planReport.recommended,
            optional: planReport.optional,
            coversByName: new Map(planReport.decisions.map((d) => [d.name.toLowerCase(), d.covers])),
            basis: planReport.basis,
            research: planReport.research,
            uncovered: planReport.uncovered,
            excluded: planReport.excluded,
            notes: planReport.notes,
            contractors: planReport.contractors,
          },
          { cwd: process.cwd() },
        )
      : await buildHandoff(parsed.plan, {
          ...(parsed.brief ? { brief: parsed.brief } : {}),
          ...(parsed.localOnly ? { localOnly: true } : {}),
        });
    if (parsed.briefNotes?.length) {
      handoff.notes.push(...parsed.briefNotes);
    }
    process.stdout.write("\n" + formatHandoff(handoff) + "\n");
    return;
  }
  if (parsed.query) {
    const rec = await recommendSkills(parsed.query, {
      ...(parsed.localOnly ? { localOnly: true } : {}),
    });
    const handoff = composeHandoffFromItems(parsed.query, {
      recommended: rec.recommended,
      optional: rec.optional,
    });
    process.stdout.write("\n" + formatHandoff(handoff) + "\n");
  }
}

export async function handleInstall(argv: string[]): Promise<number> {
  const { path: briefPath, missing, rest } = extractBriefPath(argv);
  if (missing) {
    reportMissingBriefPath();
    return 2;
  }
  const parsedResult = parseInstallArgs(rest);
  if (!parsedResult.ok) {
    process.stderr.write(parsedResult.error + "\n");
    return 2;
  }
  const parsed = parsedResult.args;
  if (briefPath !== undefined) {
    const loaded = loadBriefOrFail(briefPath);
    if (!loaded) return 2;
    parsed.brief = loaded.brief;
    parsed.briefNotes = loaded.notes;
  }
  if (!parsed.source || parsed.plan || parsed.query) noteOnline(parsed.localOnly === true);
  const target = await resolveInstallTarget(parsed);
  if (target.code !== 0 || !target.skillName) {
    return target.code || 1;
  }

  const preview = await buildInstallPreview(target.skillName, {
    ...(target.source || parsed.source
      ? { source: target.source ?? parsed.source }
      : {}),
    ...(parsed.localOnly ? { localOnly: true } : {}),
  });

  process.stdout.write(formatInstallPreview(preview) + "\n\n");

  if (preview.alreadyInstalled) {
    process.stdout.write(formatInstallResult({
      ok: true,
      skillName: preview.skillName,
      destination: preview.destination,
      alreadyInstalled: true,
      skipped: true,
      stdout: "",
      stderr: "",
      error: null,
    }) + "\n");
    await appendInstallHandoff(parsed, target.planReport);
    return 0;
  }

  if (preview.source === "(unresolved)" || preview.source === "(invalid)") {
    const reason =
      preview.notes.find((n) => n.startsWith("Invalid ")) ??
      "Cannot install: unresolved source. Pass --source owner/repo.";
    process.stderr.write(reason + "\n");
    return 1;
  }

  const reviewed = isReviewedInstallSource(preview.source);
  if (!reviewed) {
    process.stdout.write(
      `Not reviewed: ${preview.source} is not a reviewed entry in the Make It Ezy catalog. ` +
        `Inspect it first (ezy inspect ${preview.skillName}).\n`,
    );
    if (parsed.yes && !parsed.allowUnreviewed) {
      process.stderr.write("Refusing --yes for an unreviewed skill. Add --allow-unreviewed to install it anyway.\n");
      return 1;
    }
  }

  let approved = parsed.yes;
  if (!approved) {
    if (process.stdin.isTTY) {
      approved = await confirmYesNo(reviewed ? "Install this skill?" : "Install this UNREVIEWED skill?");
    } else {
      process.stderr.write("Pass --yes to install (non-interactive).\n");
      return 1;
    }
  }

  if (!approved) {
    process.stderr.write("Install declined.\n");
    return 1;
  }

  const result = await runInstall(preview);
  process.stdout.write(formatInstallResult(result) + "\n");
  if (result.stdout.trim()) {
    process.stdout.write(result.stdout.trim() + "\n");
  }
  if (result.ok) {
    await appendInstallHandoff(parsed, target.planReport);
  }
  return result.ok ? 0 : 1;
}


/** Say on stderr (stdout stays parseable) when a command is about to use the network. */
function noteOnline(localOnly: boolean): void {
  if (!localOnly) process.stderr.write("Searching skills.sh and GitHub (use --local-only to stay offline).\n");
}

/**
 * True when the install source is a reviewed or approved, non-unknown entry in the catalog
 * bundled with Make It Ezy. A project's own catalog is never trusted for this gate.
 */
function isReviewedInstallSource(source: string): boolean {
  const catalog = loadBundledCapabilityCatalog();
  if (!catalog) return false;
  return catalog.entries.some(
    (e) =>
      e.source === source &&
      e.trustTier !== "unknown" &&
      (e.reviewState === "reviewed" || e.reviewState === "approved"),
  );
}

function handleCapability(argv: string[]): number {
  const sub = argv[0];
  if (sub !== "plan") {
    process.stderr.write("Usage: ezy capability plan [--manifest <path>] [--catalog <path>] [--json]\n");
    return 1;
  }

  let manifestPath = ".ezy/capabilities.json";
  let catalogPath: string | undefined;
  let json = false;
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a === undefined) continue;
    if (a === "--json") { json = true; continue; }
    if (a === "--manifest") {
      const next = argv[++i];
      if (!next || next.startsWith("--")) { process.stderr.write("--manifest requires a path\n"); return 2; }
      manifestPath = next; continue;
    }
    if (a.startsWith("--manifest=")) {
      manifestPath = a.slice("--manifest=".length);
      if (!manifestPath) { process.stderr.write("--manifest requires a path\n"); return 2; }
      continue;
    }
    if (a === "--catalog") {
      const next = argv[++i];
      if (!next || next.startsWith("--")) { process.stderr.write("--catalog requires a path\n"); return 2; }
      catalogPath = next; continue;
    }
    if (a.startsWith("--catalog=")) {
      catalogPath = a.slice("--catalog=".length);
      if (!catalogPath) { process.stderr.write("--catalog requires a path\n"); return 2; }
      continue;
    }
    if (a.startsWith("--")) {
      process.stderr.write(`Unknown capability flag: ${a}\n`);
      return 2;
    }
    process.stderr.write(`Unknown capability arg: ${a}\n`);
    return 2;
  }

  const cwd = process.cwd();
  const resolvedManifest = resolve(cwd, manifestPath);
  if (!existsSync(resolvedManifest)) {
    process.stderr.write(`Capability manifest not found: ${manifestPath}\n`);
    return 1;
  }

  let manifest;
  try {
    manifest = loadCapabilityManifest(resolvedManifest);
  } catch (err) {
    process.stderr.write(String(err instanceof Error ? err.message : err) + "\n");
    return 2;
  }

  let catalogEntries: ReturnType<typeof loadCapabilityCatalog>["entries"] | undefined;
  // Load catalog: explicit path, else project catalog, else bundled catalog.
  try {
    if (catalogPath) {
      catalogEntries = loadCapabilityCatalog(resolve(cwd, catalogPath)).entries;
    } else {
      const def = loadDefaultCapabilityCatalog(findProjectRoot(cwd));
      catalogEntries = def?.entries;
    }
  } catch (err) {
    process.stderr.write(`Invalid catalog: ${String(err instanceof Error ? err.message : err)}\n`);
    return 2;
  }

  const plan = buildCapabilityProvisionPlan(manifest, catalogEntries ? { catalogEntries } : {});

  if (json) {
    process.stdout.write(JSON.stringify(plan, null, 2) + "\n");
    return 0;
  }

  const lines: string[] = [];
  lines.push("Make It Ezy — capability plan (plan only, no execution)");
  lines.push(`Manifest: ${manifestPath}`);
  lines.push(`Actions: ${plan.actions.length} (allow=${plan.allowedCount}, needs-approval=${plan.approvalRequiredCount}, blocked=${plan.blockedCount})`);
  for (const n of plan.notes) lines.push(`- ${n}`);
  lines.push("");
  for (const a of plan.actions) {
    lines.push(`- ${sanitizeText(a.capabilityId)} [${a.scope}/${a.status}]`);
    lines.push(`  action: ${a.actionKind}`);
    lines.push(`  disposition: ${a.policy.disposition} (risk=${a.policy.risk}, approval=${a.policy.requiresApproval ? "required" : "not-required"}, autoRun=false)`);
    if (a.source) lines.push(`  source: ${sanitizeText(a.source)}`);
    if (a.installRef) lines.push(`  ref: ${sanitizeText(a.installRef)}`);
    if (a.command) lines.push(`  command (plan only): ${sanitizeText(a.command)}`);
    lines.push(`  note: ${sanitizeText(a.note)}`);
    for (const r of a.policy.reasons) lines.push(`  policy: ${sanitizeText(r)}`);
  }
  process.stdout.write(lines.join("\n") + "\n");
  return 0;
}

async function handleRules(argv: string[]): Promise<number> {
  if (argv[0] !== "sync") {
    process.stderr.write("Usage: ezy rules sync [--yes]\n");
    return argv.length ? 2 : 1;
  }
  let yes = false;
  for (const a of argv.slice(1)) {
    if (a === "--yes" || a === "-y") yes = true;
    else {
      process.stderr.write(`Unknown rules flag: ${a}\nUsage: ezy rules sync [--yes]\n`);
      return 2;
    }
  }
  const cwd = process.cwd();
  const projectRoot = findProjectRoot(cwd) ?? cwd;
  try {
    const result = await syncRulesProject(projectRoot, { yes, isTTY: process.stdin.isTTY });
    for (const p of result.updatedFiles) process.stdout.write(`Updated ${p}\n`);
    process.stdout.write("commit this file to make rules/gates count\n");
    return 0;
  } catch (err) {
    if (err instanceof RulesSyncError) {
      process.stderr.write(`${err.message}\n`);
      return err.exitCode;
    }
    throw err;
  }
}

async function handleUpdate(argv: string[]): Promise<number> {
  const yes = argv.includes("--yes") || argv.includes("-y");
  const dryRun = argv.includes("--dry-run");
  for (const a of argv) {
    if (a.startsWith("--") && a !== "--yes" && a !== "--dry-run") {
      process.stderr.write(`Unknown update flag: ${a}\n`);
      return 2;
    }
    if (a === "-y") continue;
  }

  const cwd = process.cwd();
  const cliPath = fileURLToPath(import.meta.url);
  const analysis = analyzeProject({ cwd });
  const plan = buildEzyUpdatePlan({
    cwd,
    cliPath,
    packageManager: analysis.packageManager,
    projectRoot: analysis.projectRoot,
  });

  process.stdout.write(JSON.stringify(plan, null, 2) + "\n");

  if (!plan.updateAvailable || !plan.command) {
    return 0;
  }
  if (dryRun) {
    return 0;
  }

  if (!yes) {
    if (process.stdin.isTTY) {
      const approved = await confirmYesNo(`Update ${PACKAGE_NAME} to ${plan.latestVersion ?? "latest"}?`);
      if (!approved) {
        process.stderr.write("Update declined.\n");
        return 1;
      }
    } else {
      process.stderr.write("Pass --yes to update (non-interactive).\n");
      return 1;
    }
  }

  const ok = runEzyUpdateCommand(plan.command);
  if (!ok) return 1;
  process.stdout.write(`Updated ${PACKAGE_NAME} to ${plan.latestVersion ?? "latest"}.\n`);
  return 0;
}

function handleVersion(): number {
  const cliPath = fileURLToPath(import.meta.url);
  let resolvedCliPath: string;
  try {
    resolvedCliPath = realpathSync(cliPath);
  } catch {
    resolvedCliPath = resolve(cliPath);
  }
  const version = readOwnPackageVersion(cliPath);
  const cwd = process.cwd();
  const projectRoot = findProjectRoot(cwd);
  const mode = detectEzyUpdateMode(cwd, cliPath, projectRoot);
  process.stdout.write(formatVersion(PACKAGE_NAME, version) + "\n");
  process.stdout.write(`mode: ${mode}\n`);
  process.stdout.write(`cli: ${resolvedCliPath}\n`);
  if (projectRoot) process.stdout.write(`projectRoot: ${projectRoot}\n`);
  return 0;
}

type VerificationTokenUsage = {
  inputTokens?: number | null;
  outputTokens?: number | null;
  totalTokens?: number | null;
  costUsd?: number | null;
};

/** An evidence-file check. `ezy-executed` is set only by Ezy itself, so a file cannot claim it. */
type EvidenceFileCheck = {
  id: string;
  passed: boolean;
  requirementIds?: string[];
  note?: string;
  origin?: "agent-claimed" | "model-graded" | "person-checked";
};

type VerificationEvidenceInput = {
  execution?: "completed" | "failed" | "unknown";
  testsPassed?: boolean | null;
  buildPassed?: boolean | null;
  checks?: EvidenceFileCheck[];
  artifactProduced?: boolean;
  unmetRequirements?: string[];
  timeBudgetMs?: number | null;
  tokenUsage?: VerificationTokenUsage;
  verification?: {
    execution?: "completed" | "failed" | "unknown";
    testsPassed?: boolean | null;
    buildPassed?: boolean | null;
    checks?: EvidenceFileCheck[];
    artifactProduced?: boolean;
    timeBudgetMs?: number | null;
    tokenUsage?: VerificationTokenUsage;
  };
};

function readJsonFile(path: string): unknown {
  return JSON.parse(readFileSync(path, "utf8")) as unknown;
}

/** A hung test/build script must not hang `ezy verify` forever. */
const VERIFY_SCRIPT_TIMEOUT_MS = 15 * 60 * 1000;

function runPackageScript(pm: string, script: string, projectRoot: string): boolean | null {
  let args: string[];
  if (pm === "npm") {
    args = script === "test" ? ["test"] : ["run", script];
  } else if (pm === "yarn") {
    args = [script];
  } else if (pm === "bun") {
    args = ["run", script];
  } else {
    args = [script];
  }
  // Script output goes to stderr so stdout stays clean for the verify record.
  const result = spawnSync(pm, args, {
    cwd: projectRoot,
    stdio: ["ignore", 2, 2],
    shell: process.platform === "win32",
    timeout: VERIFY_SCRIPT_TIMEOUT_MS,
  });
  // null = the script never ran, timed out, or was killed; that is not a failed test.
  if (result.error || result.status === null) {
    process.stderr.write(`Could not run "${pm} ${args.join(" ")}": ${result.error?.message ?? "stopped by signal"}\n`);
    return null;
  }
  return result.status === 0;
}

function hasPackageScript(projectRoot: string, script: string): boolean {
  try {
    const pkg = readJsonFile(join(projectRoot, "package.json")) as { scripts?: Record<string, unknown> };
    return typeof pkg.scripts?.[script] === "string";
  } catch {
    return false;
  }
}

type GitAttribution = {
  branch: string | null;
  commit: string | null;
  dirty: boolean | null;
  headMessage: string | null;
  changedFiles: string[];
};

function gitText(cwd: string, args: string[]): string | null {
  const r = spawnSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  if (r.error || r.status !== 0) return null;
  const out = r.stdout.trim();
  return out.length > 0 ? out : null;
}

function captureGitAttribution(cwd: string): GitAttribution | null {
  const inside = gitText(cwd, ["rev-parse", "--is-inside-work-tree"]);
  if (inside !== "true") return null;
  const branch = gitText(cwd, ["rev-parse", "--abbrev-ref", "HEAD"]);
  const commit = gitText(cwd, ["rev-parse", "HEAD"]);
  const headMessage = gitText(cwd, ["log", "-1", "--pretty=%s"]);
  const status = spawnSync("git", ["status", "--porcelain"], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  const statusLines = status.status === 0 ? status.stdout.split(/\r?\n/).filter((l) => l.length > 0) : [];
  const changedFiles = statusLines
    .map((line) => line.slice(3).trim())
    .filter((l) => l.length > 0)
    .slice(0, 200);
  return {
    branch,
    commit,
    dirty: status.status === 0 ? statusLines.length > 0 : null,
    headMessage,
    changedFiles,
  };
}

function handleApprove(argv: string[]): number {
  const sub = argv[0];
  if (!sub || sub === "--help" || sub === "-h") {
    process.stderr.write("Usage: ezy approve test <path> --command \"<cmd>\" | ezy approve file <path> | ezy approve brief [<path>] | ezy approve list | ezy approve remove <id>\n");
    return sub ? 0 : 2;
  }
  const cwd = process.cwd();
  const projectRoot = findProjectRoot(cwd) ?? cwd;
  const gatesPath = join(projectRoot, ".ezy", "gates.json");
  const approvedBy = gitText(projectRoot, ["config", "user.name"]) ?? "unknown";

  function readGatesFileSafe(): { gates: Gate[] } {
    if (!existsSync(gatesPath)) return { gates: [] };
    try {
      const raw = readJsonFile(gatesPath);
      const parsed = parseGates(raw);
      return { gates: parsed.gates };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      process.stderr.write(`Invalid .ezy/gates.json: ${msg}\n`);
      process.exitCode = 2;
      return { gates: [] };
    }
  }

  function writeGatesFile(gates: Gate[]): number {
    const dir = join(projectRoot, ".ezy");
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    const out = { version: 1 as const, gates };
    writeFileSync(gatesPath, JSON.stringify(out, null, 2) + "\n", "utf8");
    process.stdout.write(`Wrote ${gatesPath}\ncommit this file to make the gate count\n`);
    return 0;
  }

  if (sub === "list") {
    if (argv.length > 1) { process.stderr.write("Usage: ezy approve list\n"); return 2; }
    if (!existsSync(gatesPath)) { process.stdout.write("(no gates)\n"); return 0; }
    try {
      const raw = readJsonFile(gatesPath);
      const parsed = parseGates(raw);
      if (parsed.gates.length === 0) { process.stdout.write("(no gates)\n"); return 0; }
      for (const g of parsed.gates) {
        const extra = g.kind === "test" && g.command ? ` command=${JSON.stringify(g.command.join(" "))}` : "";
        const sha = g.sha256 ? ` sha256=${g.sha256.slice(0, 12)}...` : "";
        process.stdout.write(`${g.id} (${g.kind}) path=${g.path}${sha}${extra}\n`);
      }
      return 0;
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      process.stderr.write(`Invalid .ezy/gates.json: ${msg}\n`);
      return 2;
    }
  }

  if (sub === "remove") {
    const id = argv[1];
    if (!id || argv.length > 2) { process.stderr.write("Usage: ezy approve remove <id>\n"); return 2; }
    const { gates } = readGatesFileSafe();
    if (process.exitCode === 2) return 2;
    const next = gates.filter((g) => g.id !== id);
    if (next.length === gates.length) { process.stderr.write(`No gate with id: ${id}\n`); return 2; }
    return writeGatesFile(next);
  }

  if (sub === "file") {
    const filePath = argv[1];
    if (!filePath || argv.length > 2 || filePath.startsWith("--")) { process.stderr.write("Usage: ezy approve file <path>\n"); return 2; }
    const absPath = resolve(cwd, filePath);
    if (!existsSync(absPath)) { process.stderr.write(`File not found: ${filePath}\n`); return 2; }
    const relPath = absPath.startsWith(projectRoot) ? absPath.slice(projectRoot.length + 1) : filePath;
    const hash = sha256File(absPath);
    const id = `file:${relPath}`;
    const { gates } = readGatesFileSafe();
    if (process.exitCode === 2) return 2;
    const now = new Date().toISOString();
    const idx = gates.findIndex((g) => g.id === id);
    const gate = { id, kind: "file" as const, path: relPath, sha256: hash, approvedAt: now, approvedBy };
    if (idx >= 0) gates[idx] = gate;
    else gates.push(gate);
    return writeGatesFile(gates);
  }

  if (sub === "brief") {
    let briefPath = argv[1];
    if (briefPath?.startsWith("--")) { process.stderr.write("Usage: ezy approve brief [<path>]\n"); return 2; }
    if (!briefPath) {
      const defaultPath = join(projectRoot, ".ezy", "brief.json");
      if (existsSync(defaultPath)) briefPath = ".ezy/brief.json";
      else { process.stderr.write("Usage: ezy approve brief [<path>] (no .ezy/brief.json found)\n"); return 2; }
    }
    const absPath = resolve(cwd, briefPath);
    if (!existsSync(absPath)) { process.stderr.write(`File not found: ${briefPath}\n`); return 2; }
    const relPath = absPath.startsWith(projectRoot) ? absPath.slice(projectRoot.length + 1) : briefPath;
    const hash = sha256File(absPath);
    const id = `brief:${relPath}`;
    const { gates } = readGatesFileSafe();
    if (process.exitCode === 2) return 2;
    const now = new Date().toISOString();
    const idx = gates.findIndex((g) => g.id === id);
    const gate = { id, kind: "brief" as const, path: relPath, sha256: hash, approvedAt: now, approvedBy };
    if (idx >= 0) gates[idx] = gate;
    else gates.push(gate);
    return writeGatesFile(gates);
  }

  if (sub === "test") {
    const testPath = argv[1];
    if (!testPath || testPath.startsWith("--")) { process.stderr.write("Usage: ezy approve test <path> --command \"<cmd>\"\n"); return 2; }
    let cmdStr: string | undefined;
    for (let i = 2; i < argv.length; i++) {
      const a = argv[i];
      if (a === "--command") {
        cmdStr = argv[++i];
        if (!cmdStr) { process.stderr.write("--command requires a value\n"); return 2; }
      } else if (a?.startsWith("--command=")) {
        cmdStr = a.slice("--command=".length);
        if (!cmdStr) { process.stderr.write("--command requires a value\n"); return 2; }
      } else {
        process.stderr.write(`Unknown flag for approve test: ${a}\n`); return 2;
      }
    }
    if (!cmdStr) { process.stderr.write("Usage: ezy approve test <path> --command \"<cmd>\"\n"); return 2; }
    if (/[|&;$><`]/.test(cmdStr)) {
      process.stderr.write("Error: shell metacharacters not allowed in --command (use simple argv). Rejecting: | & ; $ > < `\n");
      return 2;
    }
    const cmdParts = cmdStr.trim().split(/\s+/).filter(Boolean);
    if (cmdParts.length === 0) { process.stderr.write("--command cannot be empty\n"); return 2; }
    const relPath = testPath;
    const id = `test:${relPath}`;
    const { gates } = readGatesFileSafe();
    if (process.exitCode === 2) return 2;
    const now = new Date().toISOString();
    const idx = gates.findIndex((g) => g.id === id);
    const gate = { id, kind: "test" as const, path: relPath, command: cmdParts, approvedAt: now, approvedBy };
    if (idx >= 0) gates[idx] = gate;
    else gates.push(gate);
    return writeGatesFile(gates);
  }

  process.stderr.write(`Unknown approve subcommand: ${sub}\nUsage: ezy approve test <path> --command "<cmd>" | ezy approve file <path> | ezy approve brief [<path>] | ezy approve list | ezy approve remove <id>\n`);
  return 2;
}

async function handleVerify(argv: string[]): Promise<number> {
  if (argv[0] === "export") return handleVerifyExport(argv.slice(1));
  const startedAt = new Date();
  const { path: briefPath, missing, rest } = extractBriefPath(argv);
  if (missing) {
    reportMissingBriefPath();
    return 2;
  }

  let evidencePath: string | undefined;
  let noRun = false;
  let runScripts = false;
  let baseRef: string | undefined;
  let hookMode = false;
  let gatesOnly = false;
  let sessionId = process.env.EZY_SESSION_ID;
  const conditionRaw = process.env.EZY_BENCH_CONDITION?.trim();
  let condition = conditionRaw && conditionRaw.length > 0 ? conditionRaw : null;
  let previousRunId: string | null = null;
  let retryReason: string | null = null;
  let interrupted: boolean | null = null;
  let timeBudgetMs: number | null = null;
  let tokenInput: number | null = null;
  let tokenOutput: number | null = null;
  let tokenTotal: number | null = null;
  let costUsd: number | null = null;
  const positional: string[] = [];
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a === undefined) continue;
    if (a === "--evidence") {
      const next = rest[++i];
      if (!next || next.startsWith("--")) {
        process.stderr.write("--evidence requires a path\n");
        return 2;
      }
      evidencePath = next;
      continue;
    }
    if (a.startsWith("--evidence=")) {
      evidencePath = a.slice("--evidence=".length);
      if (!evidencePath) {
        process.stderr.write("--evidence requires a path\n");
        return 2;
      }
      continue;
    }
    if (a === "--no-run") {
      noRun = true;
      continue;
    }
    if (a === "--run") {
      runScripts = true;
      continue;
    }
    if (a === "--hook") {
      hookMode = true;
      continue;
    }
    if (a === "--gates-only") {
      gatesOnly = true;
      continue;
    }
    if (a === "--yes" || a === "-y") {
      // accepted so old commands keep working; does not run scripts
      continue;
    }
    if (a === "--base" || a.startsWith("--base=")) {
      const v = a.includes("=") ? a.slice("--base=".length) : rest[++i];
      if (!v || v.startsWith("--")) {
        process.stderr.write("--base requires a value\n");
        return 2;
      }
      baseRef = v;
      continue;
    }
    if (a === "--session-id") {
      const next = rest[++i];
      if (!next || next.startsWith("--")) {
        process.stderr.write("--session-id requires a value\n");
        return 2;
      }
      sessionId = next;
      continue;
    }
    if (a.startsWith("--session-id=")) {
      const v = a.slice("--session-id=".length);
      if (!v) {
        process.stderr.write("--session-id requires a value\n");
        return 2;
      }
      sessionId = v;
      continue;
    }
    if (a === "--condition") {
      const next = rest[++i];
      if (!next || next.startsWith("--")) {
        process.stderr.write("--condition requires a value\n");
        return 2;
      }
      condition = next;
      continue;
    }
    if (a.startsWith("--condition=")) {
      condition = a.slice("--condition=".length) || null;
      continue;
    }
    if (a === "--retry-of") {
      const next = rest[++i];
      if (!next || next.startsWith("--")) {
        process.stderr.write("--retry-of requires a runId or path\n");
        return 2;
      }
      previousRunId = next;
      continue;
    }
    if (a.startsWith("--retry-of=")) {
      previousRunId = a.slice("--retry-of=".length) || null;
      continue;
    }
    if (a === "--retry-reason") {
      const next = rest[++i];
      if (!next || next.startsWith("--")) {
        process.stderr.write("--retry-reason requires a value\n");
        return 2;
      }
      retryReason = next;
      continue;
    }
    if (a.startsWith("--retry-reason=")) {
      retryReason = a.slice("--retry-reason=".length) || null;
      continue;
    }
    if (a === "--interrupted") {
      interrupted = true;
      continue;
    }
    const readNumFlag = (name: string, value: string | undefined): number | null | "missing" => {
      if (!value || value.startsWith("--")) return "missing";
      const n = Number(value);
      if (!Number.isFinite(n) || n < 0) return "missing";
      return n;
    };
    if (a === "--time-budget-ms" || a.startsWith("--time-budget-ms=")) {
      const raw = a.includes("=") ? a.slice("--time-budget-ms=".length) : rest[++i];
      const n = readNumFlag("--time-budget-ms", raw);
      if (n === "missing") { process.stderr.write("--time-budget-ms requires a non-negative number\n"); return 2; }
      timeBudgetMs = n;
      continue;
    }
    if (a === "--token-input" || a.startsWith("--token-input=")) {
      const raw = a.includes("=") ? a.slice("--token-input=".length) : rest[++i];
      const n = readNumFlag("--token-input", raw);
      if (n === "missing") { process.stderr.write("--token-input requires a non-negative number\n"); return 2; }
      tokenInput = n;
      continue;
    }
    if (a === "--token-output" || a.startsWith("--token-output=")) {
      const raw = a.includes("=") ? a.slice("--token-output=".length) : rest[++i];
      const n = readNumFlag("--token-output", raw);
      if (n === "missing") { process.stderr.write("--token-output requires a non-negative number\n"); return 2; }
      tokenOutput = n;
      continue;
    }
    if (a === "--total-tokens" || a.startsWith("--total-tokens=")) {
      const raw = a.includes("=") ? a.slice("--total-tokens=".length) : rest[++i];
      const n = readNumFlag("--total-tokens", raw);
      if (n === "missing") { process.stderr.write("--total-tokens requires a non-negative number\n"); return 2; }
      tokenTotal = n;
      continue;
    }
    if (a === "--cost-usd" || a.startsWith("--cost-usd=")) {
      const raw = a.includes("=") ? a.slice("--cost-usd=".length) : rest[++i];
      const n = readNumFlag("--cost-usd", raw);
      if (n === "missing") { process.stderr.write("--cost-usd requires a non-negative number\n"); return 2; }
      costUsd = n;
      continue;
    }
    if (a.startsWith("--")) {
      process.stderr.write(`Unknown verify flag: ${a}\n`);
      return 2;
    }
    positional.push(a);
  }

  if (gatesOnly && !hookMode) {
    process.stderr.write("--gates-only works only with --hook\n");
    return 2;
  }
  if (hookMode) {
    const hookInput = readHookInput();
    // Claude Code sets stop_hook_active when a stop hook already kept it working once; let it stop now.
    if (hookInput?.stop_hook_active === true) return 0;
    if (gatesOnly) return runGatesOnlyHook(baseRef, runScripts);
  }

  let outcome = positional.join(" ").trim();
  if (!outcome && hookMode) outcome = "Claude Code stop check";
  if (!outcome) {
    process.stderr.write('Usage: ezy verify "<outcome>" [--brief <path>] [--evidence <path>] [--run] [--no-run] [--yes] [--base <ref>] [--session-id <id>] [--condition <value>] [--retry-of <runId>] [--retry-reason <text>] [--interrupted] [--time-budget-ms <n>] [--token-input <n>] [--token-output <n>] [--total-tokens <n>] [--cost-usd <n>]\n');
    return 1;
  }

  const cwd = process.cwd();
  const projectRoot = findProjectRoot(cwd) ?? cwd;

  let evidence: VerificationEvidenceInput = {};
  if (evidencePath) {
    const resolvedEvidencePath = resolve(cwd, evidencePath);
    try {
      const raw = readJsonFile(resolvedEvidencePath);
      const rec = asRecord(raw);
      if (!rec) {
        process.stderr.write(`Invalid evidence JSON: ${resolvedEvidencePath}\n- expected a JSON object\n`);
        return 2;
      }
      const errors = validateVerifyEvidence(rec, "evidence");
      if (errors.length > 0) {
        process.stderr.write(`Invalid evidence JSON: ${resolvedEvidencePath}\n${errors.map((e) => `- ${e}`).join("\n")}\n`);
        return 2;
      }
      evidence = rec as VerificationEvidenceInput; // eslint-disable-line @typescript-eslint/no-unnecessary-type-assertion -- validated record
    } catch (err) {
      process.stderr.write(`Invalid evidence JSON: ${resolvedEvidencePath}\n- ${err instanceof Error ? err.message : String(err)}\n`);
      return 2;
    }
  }

  let brief: Brief | undefined;
  const effectiveBriefPath =
    briefPath ?? (existsSync(join(projectRoot, ".ezy", "brief.json")) ? join(projectRoot, ".ezy", "brief.json") : undefined);
  if (effectiveBriefPath) {
    const loaded = loadBriefOrFail(resolve(cwd, effectiveBriefPath));
    if (!loaded) return 2;
    brief = loaded.brief;
  }

  const currentBriefFilePath = effectiveBriefPath ? resolve(cwd, effectiveBriefPath) : join(projectRoot, ".ezy", "brief.json");
  const currentBriefRelPath = relative(projectRoot, currentBriefFilePath);
  let matchingBriefGate: Gate | undefined;

  // Gate handling (Step 4)
  const gateNotes: string[] = [];
  const gateResults: { id: string; kind: string; path: string; passed: boolean; reason: string; origin: "ezy-executed" }[] = [];
  let anchoredGateCount = 0;
  let gatesUnreadable: boolean;
  try {
    const anchored = readAnchoredGates(projectRoot, baseRef);
    anchoredGateCount = anchored.gatesFile?.gates.length ?? 0;
    gatesUnreadable = anchored.note?.startsWith("Could not read anchored gates") ?? false;
    if (anchored.note) gateNotes.push(`gates: ${anchored.note}`);
    matchingBriefGate = anchored.gatesFile?.gates.find((g) => g.kind === "brief" && g.path === currentBriefRelPath);
    if (anchored.gatesFile && anchored.gatesFile.gates.length > 0) {
      if (runScripts) {
        for (const g of anchored.gatesFile.gates) {
          const r = runGate(g, projectRoot);
          gateResults.push(r);
        }
      } else {
        gateNotes.push("Gates not run");
      }
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    gateNotes.push(`gates: error reading anchored gates: ${msg}`);
    gatesUnreadable = true;
  }
  // A Stop hook in a project with no brief and no gates has nothing to verify; let the agent stop.
  // An unreadable gates file is not "no gates": breaking it must not switch the check off.
  if (hookMode && !brief && anchoredGateCount === 0 && !gatesUnreadable) return 0;
  // Process gate results
  const gateFailedChecks: { id: string; passed: boolean; origin: "ezy-executed"; note?: string }[] = [];
  for (const gr of gateResults) {
    if (!gr.passed) {
      gateFailedChecks.push({
        id: gr.id,
        passed: false,
        origin: "ezy-executed",
        note: `Approved gate broken: ${gr.id} (${gr.path}) - ${gr.reason}`,
      });
    } else {
      gateFailedChecks.push({
        id: gr.id,
        passed: true,
        origin: "ezy-executed",
        note: gr.reason,
      });
    }
  }
  const forceGateFail = gateResults.some((g) => !g.passed);
  const forceGatesNotRun = gateNotes.some((n) => n.includes("Gates not run"));

  const verificationInput = evidence.verification ?? {};
  let execution = evidence.execution ?? verificationInput.execution ?? "completed";
  let testsPassed = evidence.testsPassed ?? verificationInput.testsPassed ?? null;
  let buildPassed = evidence.buildPassed ?? verificationInput.buildPassed ?? null;
  // Record every check's origin explicitly; a check without one is agent-claimed.
  const checks: { id: string; passed: boolean; requirementIds?: string[]; note?: string; origin: CheckOrigin }[] = (
    evidence.checks ?? verificationInput.checks ?? []
  ).map((c) => ({ ...c, origin: c.origin ?? ("agent-claimed" as const) }));
  checks.push(...gateFailedChecks);

  // Brief requirement checks (Step 5 / A3)
  const briefRequirements = brief?.requirements ?? [];
  const briefChecksPresent = briefRequirements.some((r) => r.check !== undefined);
  const requirementCheckFailureReasons: string[] = [];
  if (runScripts) {
    for (const req of briefRequirements) {
      if (!req.check) continue;
      const timeoutSec = req.check.timeoutSec ?? 300;
      const res = runArgv(req.check.command, projectRoot, timeoutSec * 1000);
      let passed = res.ok;
      let reason = res.reason;
      if (passed && detectRanNoTests(res.output)) {
        passed = false;
        reason = "ran no tests";
      }
      if (!passed) {
        requirementCheckFailureReasons.push(reason === "ran no tests" ? "ran no tests" : `Requirement check failed: ${req.id} (${reason})`);
      }
      checks.push({
        id: `check:${req.id}`,
        passed,
        requirementIds: [req.id],
        note: reason,
        origin: "ezy-executed",
      });
    }
  }

  const artifactProduced = evidence.artifactProduced ?? verificationInput.artifactProduced ?? false;
  const unmetRequirements = evidence.unmetRequirements ?? [];

  const evidenceTokenUsage = evidence.tokenUsage ?? verificationInput.tokenUsage ?? null;
  const asFiniteOrNull = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null);
  const resolvedTimeBudgetMs = timeBudgetMs ?? asFiniteOrNull(evidence.timeBudgetMs) ?? asFiniteOrNull(verificationInput.timeBudgetMs);
  const resolvedInputTokens = tokenInput ?? asFiniteOrNull(evidenceTokenUsage?.inputTokens);
  const resolvedOutputTokens = tokenOutput ?? asFiniteOrNull(evidenceTokenUsage?.outputTokens);
  const resolvedTotalTokens = tokenTotal ?? asFiniteOrNull(evidenceTokenUsage?.totalTokens) ?? (
    resolvedInputTokens != null && resolvedOutputTokens != null ? resolvedInputTokens + resolvedOutputTokens : null
  );
  const resolvedCostUsd = costUsd ?? asFiniteOrNull(evidenceTokenUsage?.costUsd);

  // --run means run scripts. --no-run means skip. --yes does NOT run scripts (keeps install/update meaning).
  const shouldRunScripts = !evidencePath && !noRun && (runScripts || (process.stdin.isTTY && await confirmYesNo("Run existing test/build scripts?")));
  const scriptRuns: {
    test: { found: boolean; ran: boolean; passed: boolean | null };
    build: { found: boolean; ran: boolean; passed: boolean | null };
  } = {
    test: { found: false, ran: false, passed: null },
    build: { found: false, ran: false, passed: null },
  };
  let packageManagerUsed: string | null = null;
  let scriptRunRoot: string | null = null;

  if (shouldRunScripts) {
    const analysis = analyzeProject({ cwd });
    const pm = analysis.packageManager ?? "npm";
    const root = analysis.projectRoot ?? projectRoot;
    packageManagerUsed = pm;
    scriptRunRoot = root;

    scriptRuns.test.found = hasPackageScript(root, "test");
    if (scriptRuns.test.found) {
      testsPassed = runPackageScript(pm, "test", root);
      scriptRuns.test.ran = testsPassed !== null;
      scriptRuns.test.passed = testsPassed;
    }
    scriptRuns.build.found = hasPackageScript(root, "build");
    if (scriptRuns.build.found) {
      buildPassed = runPackageScript(pm, "build", root);
      scriptRuns.build.ran = buildPassed !== null;
      scriptRuns.build.passed = buildPassed;
    }
    const couldNotRun = Object.values(scriptRuns).some((r) => r.found && !r.ran);
    execution = testsPassed === false || buildPassed === false ? "failed" : couldNotRun ? "unknown" : "completed";
  }

  const requirements = (brief?.requirements ?? []).map((r) => ({
    id: r.id,
    label: r.label,
    required: r.priority === "required",
  }));

  const result = evaluateVerification({
    originalIntent: outcome,
    requirements,
    unmetRequirements,
    verification: {
      execution,
      ...(testsPassed === null ? {} : { testsPassed }),
      ...(buildPassed === null ? {} : { buildPassed }),
      checks,
      artifactProduced,
    },
  });
  let finalResult = result;
  function addFinalReason(msg: string): void {
    if (finalResult.reasons.includes(msg)) return;
    finalResult = { ...finalResult, reasons: [...finalResult.reasons, msg] };
  }

  const approvedBriefChanged =
    matchingBriefGate?.kind === "brief" &&
    matchingBriefGate.sha256 !== sha256File(currentBriefFilePath);

  if (forceGateFail) {
    const failedGate = gateResults.find((g) => !g.passed);
    const msg = failedGate ? `Approved gate broken: ${failedGate.id} (${failedGate.path})` : "Approved gate broken";
    finalResult = { ...finalResult, decision: "FAIL" };
    addFinalReason(msg);
  } else if (forceGatesNotRun) {
    finalResult = { ...finalResult, decision: "UNCERTAIN" };
    addFinalReason("Gates not run");
  }

  if (approvedBriefChanged) {
    finalResult = { ...finalResult, decision: "FAIL" };
    addFinalReason("Approved brief changed");
  }
  if (requirementCheckFailureReasons.length > 0) {
    finalResult = { ...finalResult, decision: "FAIL" };
    for (const msg of requirementCheckFailureReasons) addFinalReason(msg);
  }
  const briefChecksPresentFinal = briefChecksPresent;
  const forceBriefNotApproved = briefChecksPresentFinal && !matchingBriefGate;
  if (forceBriefNotApproved) {
    if (finalResult.decision !== "FAIL") finalResult = { ...finalResult, decision: "UNCERTAIN" };
    addFinalReason("Brief not approved: run ezy approve brief");
  }

  const endedAt = new Date();
  const runId = randomUUID();
  const actualSessionId = sessionId ?? runId;
  const cliVersion = readOwnPackageVersion(fileURLToPath(import.meta.url));
  const git = captureGitAttribution(projectRoot);
  let attempt = 1;
  let linkedPreviousRunId: string | null = null;
  if (previousRunId) {
    const candidatePaths = [
      resolve(cwd, previousRunId),
      join(projectRoot, ".ezy", "verification", previousRunId.endsWith(".json") ? previousRunId : `${previousRunId}.json`),
    ];
    for (const p of candidatePaths) {
      try {
        const prev = readJsonFile(p) as { runId?: unknown; attempt?: unknown };
        if (typeof prev.runId === "string") linkedPreviousRunId = prev.runId;
        if (typeof prev.attempt === "number" && Number.isInteger(prev.attempt) && prev.attempt >= 1) attempt = prev.attempt + 1;
        if (linkedPreviousRunId) break;
      } catch {
        // ignore unreadable previous record; keep linkage as provided
      }
    }
    linkedPreviousRunId ??= previousRunId;
    if (attempt === 1) attempt = 2;
  }
  const scriptsRan = scriptRuns.test.ran || scriptRuns.build.ran;
  const record = {
    version: 1,
    runId,
    sessionId: actualSessionId,
    attempt,
    previousRunId: linkedPreviousRunId,
    retryReason,
    interrupted,
    cliVersion,
    originalIntent: outcome,
    projectRoot,
    cwd,
    condition,
    git,
    acceptanceCriteria: requirements,
    verification: {
      execution,
      testsPassed,
      buildPassed,
      checks,
      artifactProduced,
      unmetRequirements,
    },
    scriptRuns,
    packageManager: packageManagerUsed,
    scriptRunRoot,
    gates: gateResults,
    gateNotes,
    ...finalResult,
    manual: finalResult.manual === true,
    startedAt: startedAt.toISOString(),
    endedAt: endedAt.toISOString(),
    durationMs: endedAt.getTime() - startedAt.getTime(),
    timeBudgetMs: resolvedTimeBudgetMs,
    tokenUsage: {
      inputTokens: resolvedInputTokens,
      outputTokens: resolvedOutputTokens,
      totalTokens: resolvedTotalTokens,
      costUsd: resolvedCostUsd,
    },
    source: evidencePath ? "evidence-file" : scriptsRan ? "existing-tests-and-build" : "no-run",
    evidencePath: evidencePath ? resolve(cwd, evidencePath) : null,
    briefPath: effectiveBriefPath ? resolve(cwd, effectiveBriefPath) : null,
  };

  const recordsDir = join(projectRoot, ".ezy", "verification");
  mkdirSync(recordsDir, { recursive: true });
  writeFileSync(join(recordsDir, `${runId}.json`), JSON.stringify(record, null, 2) + "\n", "utf8");

  const d = finalResult.decision;
  if (hookMode) {
    // Claude Code parses a hook's stdout as JSON on exit 0, so hook mode prints nothing there.
    if (d === "PASS") return 0;
    const hookReasons = gatesUnreadable
      ? [
          "The approved gates (.ezy/gates.json on the base branch) could not be read. Tell the person; do not edit that file yourself.",
          ...finalResult.reasons,
        ]
      : finalResult.reasons;
    process.stderr.write(`ezy verify: ${d}. Do not stop yet; fix this first:\n${hookReasons.map((r) => `- ${r}`).join("\n")}\n`);
    return 2;
  }
  process.stdout.write(JSON.stringify(record, null, 2) + "\n");
  // stdout stays the machine-readable record; people read this summary, printed last on stderr.
  process.stderr.write(
    [
      "",
      `ezy verify: ${d}`,
      ...finalResult.reasons.map((r) => `- ${r}`),
      `Record: ${relative(projectRoot, join(recordsDir, `${runId}.json`)).split(sep).join("/")}`,
    ].join("\n") + "\n",
  );
  return d === "PASS" ? 0 : d === "FAIL" ? 1 : 2;
}

/** Read the JSON a Claude Code hook receives on stdin. Null when there is none. */
function readHookInput(): { stop_hook_active?: unknown } | null {
  if (process.stdin.isTTY) return null;
  try {
    const raw = readFileSync(0, "utf8").trim();
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return asRecord(parsed);
  } catch {
    return null;
  }
}

/** SubagentStop fast path: run only the anchored gates (decision F). Exit 2 keeps the subagent working. */
function runGatesOnlyHook(baseRef: string | undefined, run: boolean): number {
  if (!run) return 0;
  const projectRoot = findProjectRoot(process.cwd()) ?? process.cwd();
  const anchored = readAnchoredGates(projectRoot, baseRef);
  const failed = (anchored.gatesFile?.gates ?? []).map((g) => runGate(g, projectRoot)).filter((r) => !r.passed);
  if (failed.length === 0) return 0;
  process.stderr.write(
    `ezy verify: FAIL. Do not stop yet; an approved gate is broken:\n${failed
      .map((r) => `- Approved gate broken: ${r.id} (${r.path}) - ${r.reason}`)
      .join("\n")}\n`,
  );
  return 2;
}

async function handleAdapter(argv: string[]): Promise<number> {
  const usage = "Usage: ezy adapter install|status [--target claude|agents] [--yes]\n";
  const sub = argv[0];
  let yes = false;
  let target: AdapterTarget = "claude";
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--yes" || a === "-y") { yes = true; continue; }
    if (a === "--target") {
      const v = argv[++i];
      if (v !== "claude" && v !== "agents") { process.stderr.write(usage); return 2; }
      target = v;
      continue;
    }
    process.stderr.write(usage);
    return 2;
  }
  if (sub !== "install" && sub !== "status") { process.stderr.write(usage); return 2; }
  const sourceDir = resolveAdapterSource();
  if (!sourceDir) {
    process.stderr.write("ezy adapter: the /ezy skill was not found next to this CLI. Reinstall make-it-ezy.\n");
    return 1;
  }
  const projectRoot = findProjectRoot(process.cwd()) ?? process.cwd();
  if (sub === "status") {
    const st = adapterStatus(projectRoot, sourceDir);
    for (const t of ADAPTER_TARGETS) process.stdout.write(`${t}: ${st[t]} (${adapterTargetDir(projectRoot, t)})\n`);
    return 0;
  }
  const dir = adapterTargetDir(projectRoot, target);
  process.stdout.write(`This will write the /ezy skill to:\n- ${dir}/SKILL.md\nAn existing different copy is backed up to .ezy/backups/ first.\n`);
  if (!yes) {
    if (!process.stdin.isTTY) {
      process.stderr.write("Refusing without confirmation. Re-run with --yes.\n");
      return 2;
    }
    if (!(await confirmYesNo("Continue?"))) {
      process.stdout.write("Cancelled. Nothing changed.\n");
      return 0;
    }
  }
  try {
    const r = installAdapter(projectRoot, target, sourceDir);
    const said: Record<typeof r.action, string> = {
      installed: "installed",
      updated: "updated",
      unchanged: "already current; nothing changed",
      "skipped-symlink": "skipped: that folder is a link to somewhere else; nothing was written",
    };
    process.stdout.write(`- ${r.file}: ${said[r.action]}${r.backup ? ` (backup: ${r.backup})` : ""}\n`);
    if (r.action === "installed" || r.action === "updated") process.stdout.write("Start a new agent session, then type /ezy <what you want>.\n");
    return 0;
  } catch (e) {
    process.stderr.write(`ezy adapter install failed: ${e instanceof Error ? e.message : String(e)}\n`);
    return 1;
  }
}

async function handleHooks(argv: string[]): Promise<number> {
  const usage = "Usage: ezy hooks install|uninstall|status [--host claude|opencode] [--yes]\n";
  const sub = argv[0];
  let yes = false;
  let host: HookHost = "claude";
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--yes" || a === "-y") yes = true;
    else if (a === "--host" && (argv[i + 1] === "claude" || argv[i + 1] === "opencode")) host = argv[++i] as HookHost;
    else {
      process.stderr.write(usage);
      return 2;
    }
  }
  if (!sub || !["install", "uninstall", "status"].includes(sub)) {
    process.stderr.write(usage);
    return 2;
  }
  const projectRoot = findProjectRoot(process.cwd()) ?? process.cwd();
  try {
    if (sub === "status") {
      const st = hooksStatus(projectRoot);
      const mark = (v: boolean | null) => (v === null ? "n/a (not a git repo)" : v ? "installed" : "not installed");
      process.stdout.write(
        `Claude Code Stop hook: ${mark(st.stop)}\nClaude Code SubagentStop hook: ${mark(st.subagentStop)}\nOpenCode plugin: ${st.opencode}\ngit pre-push hook: ${mark(st.prePush)}\n`,
      );
      return 0;
    }
    const paths = hookPaths(projectRoot);
    const files = [host === "opencode" ? paths.opencodePluginPath : paths.settingsPath, ...(paths.prePushPath ? [paths.prePushPath] : [])];
    const verb = sub === "install" ? "add Ezy's hooks to" : "remove Ezy's hooks from";
    process.stdout.write(`This will ${verb}:\n${files.map((f) => `- ${f}`).join("\n")}\nExisting files are backed up to .ezy/backups/ first.\n`);
    if (!yes) {
      if (!process.stdin.isTTY) {
        process.stderr.write("Refusing without confirmation. Re-run with --yes.\n");
        return 2;
      }
      if (!(await confirmYesNo("Continue?"))) {
        process.stdout.write("Cancelled. Nothing changed.\n");
        return 0;
      }
    }
    const result = sub === "install" ? installHooks(projectRoot, host) : uninstallHooks(projectRoot, host);
    if (result.changes.length === 0) process.stdout.write("Nothing to change.\n");
    for (const c of result.changes) {
      process.stdout.write(`- ${c.file}: ${c.action}${c.backup ? ` (backup: ${c.backup})` : ""}\n`);
    }
    for (const n of result.notes) process.stdout.write(`Note: ${n}\n`);
    if (sub === "install") process.stdout.write("The hooks call `ezy`, so it must be on PATH.\n");
    return 0;
  } catch (e) {
    process.stderr.write(`ezy hooks ${sub} failed: ${e instanceof Error ? e.message : String(e)}\nNothing was overwritten.\n`);
    return 2;
  }
}

function asRecord(v: unknown): Record<string, unknown> | null {
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
}

function validateVerifyEvidence(raw: Record<string, unknown>, pathLabel: string, nested = false): string[] {
  const errors: string[] = [];
  const allowed = new Set([
    "execution",
    "testsPassed",
    "buildPassed",
    "checks",
    "artifactProduced",
    "unmetRequirements",
    "timeBudgetMs",
    "tokenUsage",
    "verification",
  ]);
  // verify reads these at the top level only, so a nested copy would be silently ignored.
  if (nested) {
    allowed.delete("unmetRequirements");
    allowed.delete("verification");
  }
  for (const key of Object.keys(raw)) {
    if (!allowed.has(key)) errors.push(`${pathLabel}.${key}: unknown field`);
  }

  const checkBoolOrNull = (key: string) => {
    if (!(key in raw)) return;
    const v = raw[key];
    if (v !== null && typeof v !== "boolean") errors.push(`${pathLabel}.${key}: must be boolean or null`);
  };
  checkBoolOrNull("testsPassed");
  checkBoolOrNull("buildPassed");

  if ("artifactProduced" in raw && typeof raw.artifactProduced !== "boolean") {
    errors.push(`${pathLabel}.artifactProduced: must be boolean`);
  }
  if ("execution" in raw && !["completed", "failed", "unknown"].includes(raw.execution as string)) {
    errors.push(`${pathLabel}.execution: must be completed|failed|unknown`);
  }
  if ("unmetRequirements" in raw) {
    if (!Array.isArray(raw.unmetRequirements) || raw.unmetRequirements.some((v) => typeof v !== "string")) {
      errors.push(`${pathLabel}.unmetRequirements: must be string[]`);
    }
  }
  if ("timeBudgetMs" in raw) {
    const v = raw.timeBudgetMs;
    if (v !== null && (typeof v !== "number" || !Number.isFinite(v) || v < 0)) {
      errors.push(`${pathLabel}.timeBudgetMs: must be non-negative number or null`);
    }
  }
  if ("checks" in raw) {
    if (!Array.isArray(raw.checks)) {
      errors.push(`${pathLabel}.checks: must be array`);
    } else {
      raw.checks.forEach((c, i) => {
        const r = asRecord(c);
        if (!r) {
          errors.push(`${pathLabel}.checks[${i}]: must be object`);
          return;
        }
        const allowedCheck = new Set(["id", "passed", "requirementIds", "note", "origin"]);
        for (const k of Object.keys(r)) if (!allowedCheck.has(k)) errors.push(`${pathLabel}.checks[${i}].${k}: unknown field`);
        if (typeof r.id !== "string" || !r.id.trim()) errors.push(`${pathLabel}.checks[${i}].id: must be non-empty string`);
        if (typeof r.passed !== "boolean") errors.push(`${pathLabel}.checks[${i}].passed: must be boolean`);
        if ("requirementIds" in r && (!Array.isArray(r.requirementIds) || r.requirementIds.some((x) => typeof x !== "string"))) {
          errors.push(`${pathLabel}.checks[${i}].requirementIds: must be string[]`);
        }
        if ("note" in r && typeof r.note !== "string") errors.push(`${pathLabel}.checks[${i}].note: must be string`);
        if ("origin" in r) {
          if (r.origin === "ezy-executed") {
            errors.push(`${pathLabel}.checks[${i}].origin: ezy-executed is set only by Ezy and cannot come from an evidence file`);
          } else if (!["agent-claimed", "model-graded", "person-checked"].includes(r.origin as string)) {
            errors.push(`${pathLabel}.checks[${i}].origin: must be agent-claimed|model-graded|person-checked`);
          }
        }
      });
    }
  }
  if ("tokenUsage" in raw) {
    const t = asRecord(raw.tokenUsage);
    if (!t) {
      errors.push(`${pathLabel}.tokenUsage: must be object`);
    } else {
      const allowedToken = new Set(["inputTokens", "outputTokens", "totalTokens", "costUsd"]);
      for (const k of Object.keys(t)) if (!allowedToken.has(k)) errors.push(`${pathLabel}.tokenUsage.${k}: unknown field`);
      for (const k of ["inputTokens", "outputTokens", "totalTokens", "costUsd"]) {
        if (k in t) {
          const v = t[k];
          if (v !== null && (typeof v !== "number" || !Number.isFinite(v) || v < 0)) {
            errors.push(`${pathLabel}.tokenUsage.${k}: must be non-negative number or null`);
          }
        }
      }
    }
  }
  if ("verification" in raw) {
    const inner = asRecord(raw.verification);
    if (!inner) {
      errors.push(`${pathLabel}.verification: must be object`);
    } else {
      errors.push(...validateVerifyEvidence(inner, `${pathLabel}.verification`, true));
      for (const key of Object.keys(inner)) {
        if (key in raw) errors.push(`${pathLabel}.${key}: set it at the top level or in verification, not both`);
      }
    }
  }
  return errors;
}

function handleVerifyExport(argv: string[]): number {
  let outPath: string | undefined;
  let dirPath: string | undefined;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a) continue;
    if (a === "--out" || a.startsWith("--out=")) {
      const v = a.includes("=") ? a.slice("--out=".length) : argv[++i];
      if (!v || v.startsWith("--")) {
        process.stderr.write("--out requires a path value.\n");
        return 2;
      }
      outPath = v;
      continue;
    }
    if (a === "--dir" || a.startsWith("--dir=")) {
      const v = a.includes("=") ? a.slice("--dir=".length) : argv[++i];
      if (!v || v.startsWith("--")) {
        process.stderr.write("--dir requires a path value.\n");
        return 2;
      }
      dirPath = v;
      continue;
    }
    if (a.startsWith("--")) {
      process.stderr.write(`Unknown verify export flag: ${a}\n`);
      return 2;
    }
    process.stderr.write(`Unexpected verify export argument: ${a}\n`);
    return 2;
  }
  if (!outPath) {
    process.stderr.write("Usage: ezy verify export --out <file> [--dir <verification-dir>]\n");
    return 1;
  }

  const cwd = process.cwd();
  const projectRoot = findProjectRoot(cwd) ?? cwd;
  const sourceDir = dirPath ? resolve(cwd, dirPath) : join(projectRoot, ".ezy", "verification");
  if (!existsSync(sourceDir)) {
    process.stderr.write(`Verification directory not found: ${sourceDir}\n`);
    return 1;
  }

  let files: string[];
  try {
    files = readdirSync(sourceDir).filter((f) => f.endsWith(".json")).sort();
  } catch (err) {
    process.stderr.write(`Unable to read verification directory: ${sourceDir}\n- ${err instanceof Error ? err.message : String(err)}\n`);
    return 1;
  }
  const records: Record<string, unknown>[] = [];
  for (const file of files) {
    const full = join(sourceDir, file);
    let raw: unknown;
    try {
      raw = readJsonFile(full);
    } catch (err) {
      process.stderr.write(`Skipping non-record file (invalid JSON): ${full} (${err instanceof Error ? err.message : String(err)})\n`);
      continue;
    }
    const rec = asRecord(raw);
    if (!rec || typeof rec.runId !== "string" || typeof rec.decision !== "string") {
      process.stderr.write(`Skipping non-record file: ${full}\n`);
      continue;
    }
    records.push(rec);
  }

  records.sort((a, b) => {
    const sa = typeof a.startedAt === "string" ? a.startedAt : "";
    const sb = typeof b.startedAt === "string" ? b.startedAt : "";
    if (sa !== sb) return sa < sb ? -1 : 1;
    const ra = typeof a.runId === "string" ? a.runId : "";
    const rb = typeof b.runId === "string" ? b.runId : "";
    if (ra !== rb) return ra < rb ? -1 : 1;
    return 0;
  });

  const exportPayload = {
    schemaVersion: 1,
    kind: "ezy.verify.metrics-export",
    sourceDir: dirPath ?? ".ezy/verification",
    recordCount: records.length,
    records,
  };

  const outAbs = resolve(cwd, outPath);
  mkdirSync(dirname(outAbs), { recursive: true });
  writeFileSync(outAbs, JSON.stringify(exportPayload, null, 2) + "\n", "utf8");
  process.stdout.write(`Exported ${records.length} verification record(s) to ${outAbs}\n`);
  return 0;
}

function handleCompare(argv: string[]): number {
  const json = argv.includes("--json");
  const paths = argv.filter((a) => a !== "--json");
  if (paths.length !== 2 || paths.some((p) => p.startsWith("--"))) {
    process.stderr.write("Usage: ezy compare <runA.json> <runB.json> [--json]\n");
    return 1;
  }
  const [aPath, bPath] = paths as [string, string];

  const aResolved = resolve(process.cwd(), aPath);
  let aRaw: unknown;
  try {
    aRaw = readJsonFile(aResolved);
  } catch (err) {
    process.stderr.write(
      `Invalid run record: ${aResolved}\n- ${err instanceof Error ? err.message : String(err)}\n`,
    );
    return 2;
  }
  const a = asRecord(aRaw);
  if (!a) {
    process.stderr.write(`Invalid run record: ${aResolved}\n- expected a JSON object\n`);
    return 2;
  }

  const bResolved = resolve(process.cwd(), bPath);
  let bRaw: unknown;
  try {
    bRaw = readJsonFile(bResolved);
  } catch (err) {
    process.stderr.write(
      `Invalid run record: ${bResolved}\n- ${err instanceof Error ? err.message : String(err)}\n`,
    );
    return 2;
  }
  const b = asRecord(bRaw);
  if (!b) {
    process.stderr.write(`Invalid run record: ${bResolved}\n- expected a JSON object\n`);
    return 2;
  }

  const pick = (r: Record<string, unknown>) => {
    const v = asRecord(r.verification);
    const git = asRecord(r.git);
    const tokenUsage = asRecord(r.tokenUsage);
    const checksRaw = v?.checks;
    const checks = Array.isArray(checksRaw) ? checksRaw : [];
    return {
      runId: typeof r.runId === "string" ? r.runId : null,
      decision: typeof r.decision === "string" ? r.decision : null,
      manual: r.manual === true,
      durationMs: typeof r.durationMs === "number" ? r.durationMs : null,
      timeBudgetMs: typeof r.timeBudgetMs === "number" ? r.timeBudgetMs : null,
      totalTokens: typeof tokenUsage?.totalTokens === "number" ? tokenUsage.totalTokens : null,
      condition: typeof r.condition === "string" ? r.condition : null,
      source: typeof r.source === "string" ? r.source : null,
      testsPassed: typeof v?.testsPassed === "boolean" ? v.testsPassed : null,
      buildPassed: typeof v?.buildPassed === "boolean" ? v.buildPassed : null,
      checks: checks.length,
      gitBranch: typeof git?.branch === "string" ? git.branch : null,
      gitCommit: typeof git?.commit === "string" ? git.commit : null,
    };
  };

  const A = pick(a);
  const B = pick(b);
  const deltaMs = A.durationMs != null && B.durationMs != null ? B.durationMs - A.durationMs : null;
  const deltaTokens = A.totalTokens != null && B.totalTokens != null ? B.totalTokens - A.totalTokens : null;
  // A manual PASS rests on person-checked evidence, so it is never shown as the same result as a PASS.
  const decisionLabel = (r: typeof A) => (r.decision === "PASS" && r.manual ? "PASS (manual)" : r.decision);
  const report = {
    a: A,
    b: B,
    delta: { durationMs: deltaMs, totalTokens: deltaTokens, decisionChanged: decisionLabel(A) !== decisionLabel(B) },
  };

  if (json) {
    process.stdout.write(JSON.stringify(report, null, 2) + "\n");
    return 0;
  }

  const fmt = (v: string | number | boolean | null | undefined) => (v === null || v === undefined ? "null" : String(v));
  const short = (v: string | null) => (v ? v.slice(0, 12) : "null");
  const lines = [
    `Compare: ${fmt(A.runId)} vs ${fmt(B.runId)}`,
    `Decision: ${fmt(decisionLabel(A))} -> ${fmt(decisionLabel(B))}${report.delta.decisionChanged ? " (changed)" : ""}`,
    `Duration: ${fmt(A.durationMs)}ms -> ${fmt(B.durationMs)}ms${deltaMs != null ? ` (delta ${deltaMs >= 0 ? "+" : ""}${deltaMs}ms)` : ""}`,
    `Time budget: ${fmt(A.timeBudgetMs)}ms -> ${fmt(B.timeBudgetMs)}ms | Tokens: ${fmt(A.totalTokens)} -> ${fmt(B.totalTokens)}${deltaTokens != null ? ` (delta ${deltaTokens >= 0 ? "+" : ""}${deltaTokens})` : ""}`,
    `Condition: ${fmt(A.condition)} -> ${fmt(B.condition)}`,
    `Source: ${fmt(A.source)} -> ${fmt(B.source)}`,
    `Tests: ${fmt(A.testsPassed)} -> ${fmt(B.testsPassed)} | Build: ${fmt(A.buildPassed)} -> ${fmt(B.buildPassed)} | Checks: ${A.checks} -> ${B.checks}`,
    `Git: ${fmt(A.gitBranch)}@${short(A.gitCommit)} -> ${fmt(B.gitBranch)}@${short(B.gitCommit)}`,
  ];
  process.stdout.write(lines.join("\n") + "\n");
  return 0;
}

export async function main(argv: string[]): Promise<number> {
  const args = argv.slice(2);
  const command = args[0];

  if (!command || command === "--help" || command === "-h" || command === "help") {
    process.stdout.write(HELP);
    return 0;
  }

  if (command === "doctor") {
    const flags = args.slice(1).filter((a) => a.startsWith("--"));
    const unknown = flags.filter((a) => a !== "--skip-remote");
    if (unknown.length > 0) {
      process.stderr.write(`Unknown doctor flag: ${unknown[0]}\nUsage: ezy doctor [--skip-remote]\n`);
      return 2;
    }
    const report = await runDoctor({ skipRemote: flags.includes("--skip-remote") });
    process.stdout.write(formatDoctor(report) + "\n");
    return report.ok ? 0 : 1;
  }

  if (command === "analyze") {
    if (args.length > 1) {
      process.stderr.write("Usage: ezy analyze\n");
      return 2;
    }
    const analysis = analyzeProject();
    process.stdout.write(formatAnalysis(analysis) + "\n");
    return 0;
  }

  if (command === "search") {
    const flags = args.slice(1).filter((a) => a.startsWith("--"));
    const unknown = flags.filter((a) => a !== "--local-only");
    if (unknown.length > 0) {
      process.stderr.write(`Unknown search flag: ${unknown[0]}\nUsage: ezy search <query> [--local-only]\n`);
      return 2;
    }
    const queryParts = args.slice(1).filter((a) => !a.startsWith("--"));
    const query = queryParts.join(" ").trim();
    if (!query) {
      process.stderr.write("Usage: ezy search <query> [--local-only]\n");
      return 1;
    }
    noteOnline(flags.includes("--local-only"));
    const report = await searchSkills(query, {
      localOnly: flags.includes("--local-only"),
    });
    process.stdout.write(formatSearch(report) + "\n");
    return 0;
  }

  if (command === "inspect") {
    const flags = args.slice(1).filter((a) => a.startsWith("--"));
    const unknown = flags.filter((a) => a !== "--local-only");
    if (unknown.length > 0) {
      process.stderr.write(`Unknown inspect flag: ${unknown[0]}\nUsage: ezy inspect <skill> [--local-only]\n`);
      return 2;
    }
    const nameParts = args.slice(1).filter((a) => !a.startsWith("--"));
    const name = nameParts.join(" ").trim();
    if (!name) {
      process.stderr.write("Usage: ezy inspect <skill> [--local-only]\n");
      return 1;
    }
    noteOnline(flags.includes("--local-only"));
    const report = await inspectSkill(name, {
      skipRemote: flags.includes("--local-only"),
    });
    process.stdout.write(formatInspect(report) + "\n");
    return report.found ? 0 : 1;
  }

  if (command === "recommend") {
    const flags = args.slice(1).filter((a) => a.startsWith("--"));
    const unknown = flags.filter((a) => a !== "--local-only");
    if (unknown.length > 0) {
      process.stderr.write(`Unknown recommend flag: ${unknown[0]}\nUsage: ezy recommend <query> [--local-only]\n`);
      return 2;
    }
    const queryParts = args.slice(1).filter((a) => !a.startsWith("--"));
    const query = queryParts.join(" ").trim();
    if (!query) {
      process.stderr.write("Usage: ezy recommend <query> [--local-only]\n");
      return 1;
    }
    noteOnline(flags.includes("--local-only"));
    const report = await recommendSkills(query, {
      localOnly: flags.includes("--local-only"),
    });
    process.stdout.write(formatRecommend(report) + "\n");
    return 0;
  }

  if (command === "brief") {
    const unknown = args.slice(1).filter((a) => a.startsWith("--"));
    if (unknown.length > 0) {
      process.stderr.write(`Unknown brief flag: ${unknown[0]}\nUsage: ezy brief "<outcome>"\n`);
      return 2;
    }
    const outcome = args.slice(1).join(" ").trim();
    if (!outcome) {
      process.stderr.write('Usage: ezy brief "<outcome>"\n');
      return 1;
    }
    process.stdout.write(formatBriefInstructions(outcome, buildProjectSummary(process.cwd())) + "\n");
    return 0;
  }

  if (command === "brain") {
    const sub = args[1];
    const cwd = process.cwd();
    if (sub === "refresh") {
      const r = refreshBrainProject(cwd);
      if (!r.ok) {
        process.stderr.write(`brain refresh failed: ${r.reason}\n`);
        return 1;
      }
      process.stdout.write(formatBrainHuman(r.brain, { stale: false }) + "\n");
      return 0;
    }
    if (sub === "enrich") {
      process.stdout.write(formatBrainEnrichInstructions(buildProjectSummary(cwd)) + "\n");
      return 0;
    }
    if (sub !== undefined && sub !== "") {
      process.stderr.write("Usage: ezy brain | ezy brain refresh | ezy brain enrich\n");
      return 1;
    }
    const root = findProjectRoot(cwd);
    if (!root) {
      process.stderr.write("No project root found.\n");
      return 1;
    }
    const loaded = loadBrainFile(root);
    if (!loaded.ok) {
      process.stderr.write(`No brain file (${loaded.reason}). Run: ezy brain refresh\n`);
      return 1;
    }
    const stale = isBrainStale(loaded.brain, computeFingerprint(root));
    process.stdout.write(formatBrainHuman(loaded.brain, { stale }) + "\n");
    return 0;
  }

  if (command === "plan" || command === "next") {
    const { path: briefPath, missing, rest } = extractBriefPath(args.slice(1));
    if (missing) {
      reportMissingBriefPath();
      return 2;
    }
    const flags = new Set(rest.filter((a) => a.startsWith("--")));
    const allowed = command === "next" ? ["--local-only", "--prompt-only"] : ["--local-only"];
    const usage = `Usage: ezy ${command} "<outcome>" [--brief <path>] [--local-only]${command === "next" ? " [--prompt-only]" : ""}\n`;
    const unknown = [...flags].filter((f) => !allowed.includes(f));
    if (unknown.length) {
      process.stderr.write(`Unknown ${command} flag: ${unknown[0]}\n${usage}`);
      return 2;
    }
    const outcome = rest.filter((a) => !a.startsWith("--")).join(" ").trim();
    if (!outcome) {
      process.stderr.write(usage);
      return 1;
    }
    let brief: Brief | undefined;
    let briefNotes: string[] = [];
    if (briefPath !== undefined) {
      const loaded = loadBriefOrFail(briefPath);
      if (!loaded) return 2;
      brief = loaded.brief;
      briefNotes = loaded.notes;
    }
    const blockingQuestions = (brief?.productProfile?.openQuestions ?? []).filter((q) => q.blocking);
    if (blockingQuestions.length > 0) {
      const lines = [`Make It Ezy — ${command}`, "", "Clarify first", ""];
      for (let i = 0; i < blockingQuestions.length; i++) {
        const q = blockingQuestions[i];
        if (!q) continue;
        lines.push(`${i + 1}. ${q.question}`);
      }
      process.stdout.write(lines.join("\n") + "\n");
      return 2;
    }
    const opts = { localOnly: flags.has("--local-only"), ...(brief ? { brief } : {}), briefPath: briefPath ?? ".ezy/brief.json" };
    noteOnline(opts.localOnly);
    if (command === "plan") {
      const report = await planOutcome(outcome, opts);
      if (briefPath !== undefined) report.briefPath = briefPath;
      report.notes.push(...briefNotes);
      process.stdout.write(formatPlan(report) + "\n");
    } else {
      const report = await buildHandoff(outcome, opts);
      report.notes.push(...briefNotes);
      const render = flags.has("--prompt-only") ? formatHandoffPromptOnly : formatHandoff;
      process.stdout.write(render(report) + "\n");
    }
    return 0;
  }

  if (command === "install") {
    return handleInstall(args.slice(1));
  }

  if (command === "approve") {
    return handleApprove(args.slice(1));
  }

  if (command === "verify") {
    return handleVerify(args.slice(1));
  }

  if (command === "adapter") {
    return handleAdapter(args.slice(1));
  }
  if (command === "hooks") {
    return handleHooks(args.slice(1));
  }

  if (command === "compare") {
    return handleCompare(args.slice(1));
  }

  if (command === "capability") {
    return handleCapability(args.slice(1));
  }

  if (command === "rules") {
    return handleRules(args.slice(1));
  }

  if (command === "update") {
    return handleUpdate(args.slice(1));
  }

  if (command === "version" || command === "--v" || command === "-v" || command === "--version") {
    return handleVersion();
  }

  process.stderr.write(`Unknown command: ${command}\n\n${HELP}`);
  return 1;
}

function isCliEntrypoint(argv1: string | undefined): boolean {
  if (!argv1) return false;
  const argvHref = pathToFileURL(argv1).href;
  if (import.meta.url === argvHref) return true;
  try {
    return import.meta.url === pathToFileURL(realpathSync(argv1)).href;
  } catch {
    return false;
  }
}

if (isCliEntrypoint(process.argv[1])) {
  main(process.argv)
    .then((code) => {
      process.exitCode = code;
    })
    .catch((err: unknown) => {
      process.stderr.write(String(err instanceof Error ? err.stack ?? err.message : err) + "\n");
      process.exitCode = 1;
    });
}
