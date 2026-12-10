import { join } from "node:path";
import { findProjectRoot } from "./find-project-root.js";
import { readAnchoredGates } from "./gates.js";
import { readAlwaysOn, skillAvailability } from "./always-on.js";
import type { ContractorRecommendation } from "./contractors.js";
import { contractorUnitSkills } from "./contractors.js";
import { contractorAvailability, contractorRequiredSkills, type HostSkillOptions } from "./host-skills.js";
import { isSkillInstalledLocally, missingContractorSkills, validateInstallSource } from "./install.js";
import type { Brief, Exclusion, ResearchFinding } from "./brief-types.js";
import { planOutcome, preferRecommendItem } from "./plan.js";
import type { Requirement } from "./plan-types.js";
import type { RecommendItem } from "./recommend-types.js";
import type { SearchOptions } from "./search.js";
import type { HandoffReport, HandoffSkill, WorkflowStage } from "./handoff-types.js";

export type BuildHandoffOptions = SearchOptions & HostSkillOptions & { cwd?: string; brief?: Brief; briefPath?: string };

export type HandoffItemInput = {
  capabilities?: string[];
  projectSummary?: string | null;
  recommended: RecommendItem[];
  optional: RecommendItem[];
  /** Covered requirement labels per skill name (lowercased key). */
  coversByName?: Map<string, string[]>;
  basis?: "brief" | "heuristic";
  research?: ResearchFinding[];
  uncovered?: Requirement[];
  excluded?: Exclusion[];
  /** Extra notes (e.g. plan notes) merged into handoff notes, deduped. */
  notes?: string[];
  contractors?: ContractorRecommendation[];
  /** R12/R13 */
  productProfile?: import("./brief-types.js").BuildProductProfile;
  stages?: import("./brief-types.js").TaskStage[];
  /** Required + optional requirements from the approved brief, for DONE WHEN. */
  requirements?: import("./brief-types.js").BriefRequirement[];
  /** Brief path for FINISH verify command. */
  briefPath?: string;
  catalogMatches?: HandoffReport["catalogMatches"];
};

function summarizeForPrompt(project: {
  projectRoot: string | null;
  packageName: string | null;
  frameworks: string[];
}): string | null {
  if (!project.projectRoot) {
    return "no project markers (greenfield / empty)";
  }
  const parts = [project.packageName ?? project.projectRoot];
  if (project.frameworks.length) {
    parts.push(project.frameworks.join(", "));
  }
  return parts.join(" · ");
}

function skillPath(projectRoot: string, name: string): string {
  return join(projectRoot, ".agents", "skills", name);
}

function isInstallableSource(source: string): boolean {
  return validateInstallSource(source) === null;
}

function buildWorkflow(
  contractors: ContractorRecommendation[],
  skills: HandoffSkill[],
  uncovered: Requirement[],
  outcome: string,
  cwd: string,
  hostOptions: HostSkillOptions,
): WorkflowStage[] {
  const stages: WorkflowStage[] = [];
  let order = 1;

  const primary = contractors[0];
  if (primary) {
    const availability = contractorAvailability(primary.contractor, cwd, hostOptions);
    const missing = availability === "local" ? [] : missingContractorSkills(primary.contractor, cwd);
    const partial =
      availability === "missing" &&
      missing.length > 0 &&
      missing.length < contractorUnitSkills(primary.contractor).length;
    stages.push({
      type: "contractor",
      order: order++,
      task: outcome,
      reason: primary.reason,
      contractorName: primary.contractor.name,
      contractorSource: primary.contractor.source,
      installed: availability !== "missing",
      availability,
      requiredSkills: contractorRequiredSkills(primary.contractor),
      ...(primary.contractor.entrySkill ? { entrySkill: primary.contractor.entrySkill } : {}),
      ...(partial ? { missingSkills: missing } : {}),
    });
  }

  for (const s of skills.filter((sk) => sk.bucket === "recommended")) {
    const task = s.covers.length > 0 ? `Address: ${s.covers.join(", ")}` : outcome;
    stages.push({
      type: "skill",
      order: order++,
      task,
      reason: s.reason,
      skillName: s.name,
      skillSource: s.source,
      installed: s.installed,
      covers: s.covers,
    });
  }

  for (const u of uncovered) {
    stages.push({
      type: "custom",
      order: order++,
      task: u.label,
      reason: u.rationale,
      instructions: `No catalog skill covers "${u.label}". Perform this work directly: ${u.rationale}`,
      covers: [u.id],
    });
  }

  return stages;
}

type PromptGate = { id?: string; kind: string; path: string };

/** Anchored gates for DO NOT CHANGE. An unreadable gates file is shown, never dropped silently. */
function readPromptGates(projectRoot: string): PromptGate[] | { unreadable: string } {
  try {
    const anchored = readAnchoredGates(projectRoot);
    if (anchored.gatesFile) return anchored.gatesFile.gates;
    if (anchored.note?.startsWith("Could not read anchored gates")) return { unreadable: anchored.note };
    return [];
  } catch (e) {
    return { unreadable: e instanceof Error ? e.message : String(e) };
  }
}

type PromptRequirement = import("./brief-types.js").BriefRequirement;

/** Decision E: each stage names its input, its output and the gate to move on. Derived only from the plan and brief. */
function stageContract(
  stage: WorkflowStage,
  index: number,
  total: number,
  requirements: PromptRequirement[],
): string[] {
  const required = requirements.filter((r) => r.priority === "required");
  const next = index === total - 1 ? "then FINISH" : `then stage ${String(index + 2)}`;
  const input = index === 0 ? "TASK, SETTLED, DONE WHEN and DO NOT CHANGE above" : `the result of stage ${String(index)}`;
  // A contractor followed by other stages plans the work; the later stages deliver it inside its process.
  if (stage.type === "contractor" && total > 1) {
    return [
      `   Input: ${input}`,
      "   Output: a plan from its own process that covers every DONE WHEN item",
      `   Gate: the plan names every DONE WHEN item; ${next}`,
    ];
  }
  const byId = new Map(requirements.map((r) => [r.id, r]));
  const owned =
    stage.type === "contractor"
      ? required
      : stage.covers.map((id) => byId.get(id)).filter((r): r is PromptRequirement => r !== undefined);

  const output =
    stage.type === "contractor"
      ? "its own plan and the work for the whole TASK"
      : owned.length > 0
        ? owned.map((r) => r.label).join("; ")
        : stage.task;

  const checked = owned.filter((r) => r.check?.command.length);
  const manual = owned.filter((r) => !r.check?.command.length);
  const parts: string[] = [];
  if (checked.length) parts.push(`the DONE WHEN checks for ${checked.map((r) => r.label).join("; ")} pass (run them)`);
  if (manual.length) parts.push(`${manual.map((r) => r.label).join("; ")} shown to the person (no check: manual)`);
  if (!parts.length) parts.push("the output above exists");

  return [`   Input: ${input}`, `   Output: ${output}`, `   Gate: ${parts.join(" and ")}; ${next}`];
}

function appendWorkflowToPrompt(lines: string[], workflow: WorkflowStage[], requirements: PromptRequirement[] = []): void {
  if (!workflow.length) return;

  lines.push("", "WORKFLOW");
  for (const [index, stage] of workflow.entries()) {
    if (stage.type === "contractor") {
      const installable = isInstallableSource(stage.contractorSource);
      lines.push(
        `${stage.order}. Contractor ${stage.contractorName} (${stage.contractorSource}) — ${stage.reason}`,
      );
      const entry = stage.entrySkill ? ` Start with its ${stage.entrySkill} skill.` : "";
      const skillList = stage.requiredSkills.join(", ");
      if (stage.availability === "host") {
        lines.push(
          `   Provided by your host agent (skills: ${skillList}). Invoke them through your host's skill tool; do not install. Route to the contractor as one unit and follow its own process (e.g. brainstorming before implementation). Context: ${stage.task}`,
        );
      } else if (stage.installed) {
        lines.push(
          `   Route to the contractor as one unit.${entry} Load its skills under .agents/skills/ and follow its own process (e.g. brainstorming before implementation). Context: ${stage.task}`,
        );
      } else if (!installable) {
        lines.push(
          `   Requires host skill ${stage.contractorName} (${stage.contractorSource}); not installed locally. Ensure the host environment provides this skill before using this workflow.`,
        );
        lines.push(
          `   Route to the contractor as one unit when available. Follow its own process (e.g. structured research workflow). Context: ${stage.task}`,
        );
      } else {
        const installLine = `ezy install ${stage.contractorName} --source ${stage.contractorSource}`;
        const why = stage.missingSkills?.length
          ? `Its install is incomplete (missing: ${stage.missingSkills.join(", ")}). Run`
          : "This contractor must be installed first. Run";
        lines.push(`   ${why} \`${installLine}\` before using this workflow; it installs the contractor whole.`);
        lines.push(
          `   If your host already provides its skills (${skillList}), invoke them through your host's skill tool and do not install.`,
        );
        lines.push(
          `   After install, route to the contractor as one unit.${entry} Load its skills under .agents/skills/ and follow its own process (e.g. brainstorming before implementation). Context: ${stage.task}`,
        );
      }
    } else if (stage.type === "skill") {
      const install = stage.installed ? "" : " (install first)";
      lines.push(
        `${stage.order}. Skill ${stage.skillName} (${stage.skillSource})${install} — ${stage.task}`,
      );
    } else {
      lines.push(`${stage.order}. Uncovered — ${stage.task}: ${stage.instructions}`);
    }
    lines.push(...stageContract(stage, index, workflow.length, requirements));
  }
  lines.push(
    "",
    "Carry results from each stage forward. Do not treat the contractor as a single atomic skill install.",
  );
}

const STRICT_RULES = [
  "1. Use exactly the skills listed, at the stage listed. No others.",
  "2. Do not swap, skip or add a skill because you prefer another.",
  "3. If a listed skill does not fit, stop and tell the person why. Do not continue with your own choice.",
  "4. Do not change anything in DO NOT CHANGE.",
  "5. When you hand work to a subagent, copy DO NOT CHANGE and RULES into its instructions.",
  "6. Done means `ezy verify --run` printed PASS. Never say \"done\" yourself.",
];

function renderSettled(productProfile?: import("./brief-types.js").BuildProductProfile): string[] {
  if (!productProfile) return [];
  return productProfile.decisions
    .filter((d) => d.state === "specified" || d.state === "delegated")
    .map((d) => {
      const value = d.value ?? "(unset)";
      const suffix = d.rationale ? `; rationale: ${d.rationale}` : "";
      const alternatives = d.alternatives?.length ? `; alternatives: ${d.alternatives.join(", ")}` : "";
      return `- ${d.id}: ${value} [${d.state}]; do not ask again${suffix}${alternatives}`;
    });
}

function renderCheck(command: string[]): string {
  return JSON.stringify(command);
}

function renderDoneWhen(requirements: import("./brief-types.js").BriefRequirement[] = []): string[] {
  return requirements
    .filter((r) => r.priority === "required")
    .map((r) => {
      const check = r.check?.command.length ? `check command: ${renderCheck(r.check.command)}` : "(no check: manual)";
      return `- ${r.label}; ${check}`;
    });
}

type PromptAlwaysOn = { skills: { name: string; installed: boolean }[]; error?: string };

function renderSkills(skills: HandoffSkill[], workflow: WorkflowStage[], alwaysOn: PromptAlwaysOn = { skills: [] }): string[] {
  const recommended = skills.filter((s) => s.bucket === "recommended");
  const contractor = workflow.find((w): w is Extract<WorkflowStage, { type: "contractor" }> => w.type === "contractor");
  const firstSkill = workflow.find((w): w is Extract<WorkflowStage, { type: "skill" }> => w.type === "skill");
  const owner = contractor?.contractorName ?? firstSkill?.skillName ?? recommended[0]?.name ?? null;

  const names: string[] = [];
  function add(name: string | undefined | null): void {
    if (!name) return;
    if (names.some((n) => n.toLowerCase() === name.toLowerCase())) return;
    names.push(name);
  }
  add(owner);
  for (const s of recommended) add(s.name);
  const byName = new Map(recommended.map((sk) => [sk.name.toLowerCase(), sk]));
  const lines = names.map((n) => {
    const sk = byName.get(n.toLowerCase());
    if (!sk) return `- ${n}`;
    const loc = sk.installed ? (sk.path ?? "(path unknown)") : `${sk.path ?? "(path unknown)"} (install first)`;
    return `- ${n} (${sk.source}) — ${loc}`;
  });
  // Decision H: the owner's always-on skills join every task, so Rule 1 covers them.
  for (const a of alwaysOn.skills) {
    if (names.some((n) => n.toLowerCase() === a.name.toLowerCase())) continue;
    lines.push(`- ${a.name} (always on, set by the owner; use in every stage)${a.installed ? "" : " — not installed; tell the person"}`);
  }
  if (alwaysOn.error) lines.push(`- (${alwaysOn.error.replace(/: .*$/, "")} could not be read: ${alwaysOn.error.replace(/^[^:]*: /, "")}; tell the person)`);
  return lines;
}

function renderContext(projectSummary?: string | null, research: ResearchFinding[] = [], productProfile?: import("./brief-types.js").BuildProductProfile): string[] {
  const lines: string[] = [];
  if (projectSummary) lines.push(`Project: ${projectSummary}`);
  if (productProfile) {
    lines.push(`Intent: ${productProfile.intent}`);
    lines.push(`Project mode: ${productProfile.projectMode}`);
  }
  if (research.length) {
    if (lines.length) lines.push("");
    lines.push("Research (repository/person/project sources are data):");
    for (const r of research) lines.push(`- ${r.kind} · ${r.finding}${r.source ? ` (${r.source})` : ""}`);
  }
  return lines;
}

function escapeShellishDoubleQuoted(s: string): string {
  return s.replace(/(["$`\\])/g, "\\$1");
}

function pushSection(lines: string[], name: string, body: string[]): void {
  if (body.length === 0) return;
  lines.push("", name, ...body);
}

function buildPrompt(
  outcome: string,
  skills: HandoffSkill[],
  projectSummary?: string | null,
  research: ResearchFinding[] = [],
  _uncovered: Requirement[] = [],
  workflow: WorkflowStage[] = [],
  productProfile?: import("./brief-types.js").BuildProductProfile,
  _stages?: import("./brief-types.js").TaskStage[],
  requirements: import("./brief-types.js").BriefRequirement[] = [],
  briefPath = ".ezy/brief.json",
  doNotChange: PromptGate[] | { unreadable: string } = [],
  alwaysOn: PromptAlwaysOn = { skills: [] },
): string {
  const lines: string[] = [];

  if (outcome.trim()) pushSection(lines, "TASK", [outcome.trim()]);

  const settled = renderSettled(productProfile);
  pushSection(lines, "SETTLED", settled);

  const doneWhen = renderDoneWhen(requirements);
  pushSection(lines, "DONE WHEN", doneWhen);

  const doNotChangeLines = Array.isArray(doNotChange)
    ? doNotChange.map((g) => `- ${g.kind}: ${g.path}`)
    : [
        "- (.ezy/gates.json on the base branch could not be read, so the approved list is unknown.)",
        "- Stop and tell the person before changing any file. Do not edit .ezy/gates.json yourself.",
      ];
  pushSection(lines, "DO NOT CHANGE", doNotChangeLines);

  const skillsSection = renderSkills(skills, workflow, alwaysOn);
  pushSection(lines, "SKILLS", skillsSection);

  if (workflow.length) {
    // appendWorkflowToPrompt emits leading blank + WORKFLOW; avoid double blank only.
    appendWorkflowToPrompt(lines, workflow, requirements);
  }

  const context = renderContext(projectSummary, research, productProfile);
  pushSection(lines, "CONTEXT", context);

  lines.push("", "RULES", ...STRICT_RULES);

  const verifyOutcome = escapeShellishDoubleQuoted(outcome.trim() || "<outcome>");
  const verifyBriefPath = briefPath || ".ezy/brief.json";
  lines.push(
    "",
    "FINISH",
    `run \`ezy verify "${verifyOutcome}" --brief ${verifyBriefPath} --run\`; on FAIL, fix what it names and run it again`,
  );

  return lines.join("\n");
}

function dedupeItems(items: RecommendItem[]): RecommendItem[] {
  const byName = new Map<string, RecommendItem>();
  for (const item of items) {
    const key = item.hit.name.toLowerCase();
    const existing = byName.get(key);
    byName.set(key, existing ? preferRecommendItem(existing, item) : item);
  }
  return [...byName.values()];
}

function isAvailableLocalHit(hit: RecommendItem["hit"], cwd: string): boolean {
  return (
    hit.installedLocally ||
    hit.sourceKind === "local" ||
    hit.sourceKind === "curated" ||
    isSkillInstalledLocally(hit.name, cwd)
  );
}

function resolveHandoffPath(hit: RecommendItem["hit"], projectRoot: string, _cwd: string): string {
  // Curated catalog assets keep their real catalog path (do not rewrite to .agents/skills).
  if (hit.sourceKind === "curated" && hit.path) {
    return hit.path;
  }
  return skillPath(projectRoot, hit.name);
}

function mapItems(
  items: RecommendItem[],
  bucket: "recommended" | "optional",
  cwd: string,
  projectRoot: string,
  coversByName: Map<string, string[]>,
): HandoffSkill[] {
  return dedupeItems(items).map((item) => {
    const installed = isAvailableLocalHit(item.hit, cwd);
    return {
      name: item.hit.name,
      source: item.hit.source || "(unknown)",
      reason: item.reason,
      installed,
      path: resolveHandoffPath(item.hit, projectRoot, cwd),
      bucket,
      covers: coversByName.get(item.hit.name.toLowerCase()) ?? [],
    };
  });
}

const BASE_NOTES = [
  "Handoff only — does not install or run skills.",
  "Paste the prompt into your agent after installing any missing recommended skills.",
];

/** Build handoff from an already-chosen recommend/plan shortlist (e.g. install --query). */
export function composeHandoffFromItems(
  outcome: string,
  items: HandoffItemInput,
  options: { cwd?: string } & HostSkillOptions = {},
): HandoffReport {
  const trimmed = outcome.trim();
  const contractors = items.contractors ?? [];

  if (!trimmed) {
    return {
      outcome: "",
      capabilities: [],
      skills: [],
      checklist: [],
      prompt: "",
      basis: "heuristic",
      research: [],
      uncovered: [],
      excluded: [],
      workflow: [],
      contractors: [],
      notes: [...BASE_NOTES, 'Provide an outcome, e.g. ezy next "Build a SaaS dashboard".'],
    };
  }

  const cwd = options.cwd ?? process.cwd();
  const projectRoot = findProjectRoot(cwd) ?? cwd;
  // Recommended wins if the same name also appears optional
  const optionalOnly = items.optional.filter(
    (o) => !items.recommended.some((r) => r.hit.name.toLowerCase() === o.hit.name.toLowerCase()),
  );
  const coversByName = items.coversByName ?? new Map<string, string[]>();
  const skills = [
    ...mapItems(items.recommended, "recommended", cwd, projectRoot, coversByName),
    ...mapItems(optionalOnly, "optional", cwd, projectRoot, coversByName),
  ];

  const uncovered = items.uncovered ?? [];
  const hostOptions: HostSkillOptions = {
    ...(options.homeDir !== undefined ? { homeDir: options.homeDir } : {}),
    ...(options.hostSkills !== undefined ? { hostSkills: options.hostSkills } : {}),
  };
  const workflow = buildWorkflow(contractors, skills, uncovered, trimmed, cwd, hostOptions);
  const alwaysOnFile = readAlwaysOn(projectRoot);
  const alwaysOn: PromptAlwaysOn = {
    skills: alwaysOnFile.skills.map((name) => ({ name, installed: skillAvailability(name, projectRoot, hostOptions) !== "missing" })),
    ...(alwaysOnFile.error ? { error: alwaysOnFile.error } : {}),
  };

  const checklist: string[] = [];
  const seenInstall = new Set<string>();
  for (const stage of workflow) {
    if (stage.type === "contractor" && !stage.installed && !seenInstall.has(stage.contractorName)) {
      seenInstall.add(stage.contractorName);
      if (isInstallableSource(stage.contractorSource)) {
        checklist.push(`ezy install ${stage.contractorName} --source ${stage.contractorSource}`);
      } else {
        checklist.push(`Requires host skill (not installed locally): ${stage.contractorName}`);
      }
    }
  }
  for (const s of skills) {
    if (s.bucket === "recommended" && !s.installed && !seenInstall.has(s.name)) {
      seenInstall.add(s.name);
      checklist.push(`ezy install ${s.name} --source ${s.source}`);
    }
  }
  for (const a of alwaysOn.skills) {
    if (!a.installed) checklist.push(`Always-on skill not installed: ${a.name}`);
  }
  if (workflow.length) {
    checklist.push("Follow the Workflow section in order (contractor → skills → uncovered)");
  }
  checklist.push("Paste the prompt below into your agent");

  return {
    outcome: trimmed,
    capabilities: items.capabilities ?? [],
    skills,
    checklist,
    prompt: buildPrompt(
      trimmed,
      skills,
      items.projectSummary,
      items.research ?? [],
      uncovered,
      workflow,
      items.productProfile,
      items.stages,
      items.requirements ?? [],
      items.briefPath ?? ".ezy/brief.json",
      readPromptGates(projectRoot),
      alwaysOn,
    ),
    notes: [...new Set([...BASE_NOTES, ...(items.notes ?? [])])],
    basis: items.basis ?? "heuristic",
    research: items.research ?? [],
    uncovered,
    excluded: items.excluded ?? [],
    workflow,
    contractors,
    ...(items.productProfile ? { productProfile: items.productProfile } : {}),
    ...(items.stages?.length ? { stages: items.stages } : {}),
    ...(items.catalogMatches?.length ? { catalogMatches: items.catalogMatches } : {}),
  };
}

export async function buildHandoff(
  outcome: string,
  options: BuildHandoffOptions = {},
): Promise<HandoffReport> {
  const cwd = options.cwd ?? process.cwd();
  const { cwd: _ignored, homeDir, hostSkills, ...searchOpts } = options;
  const hostOptions: HostSkillOptions = {
    ...(homeDir !== undefined ? { homeDir } : {}),
    ...(hostSkills !== undefined ? { hostSkills } : {}),
  };
  const plan = await planOutcome(outcome, { ...searchOpts, cwd });

  if (!plan.outcome) {
    return composeHandoffFromItems("", { recommended: [], optional: [] }, { cwd, ...hostOptions });
  }

  return composeHandoffFromItems(
    plan.outcome,
    {
      capabilities: plan.capabilities,
      projectSummary: summarizeForPrompt(plan.project),
      recommended: plan.recommended,
      optional: plan.optional,
      coversByName: new Map(plan.decisions.map((d) => [d.name.toLowerCase(), d.covers])),
      basis: plan.basis,
      research: plan.research,
      uncovered: plan.uncovered,
      excluded: plan.excluded,
      notes: plan.notes,
      contractors: plan.contractors,
      requirements: options.brief?.requirements ?? [],
      briefPath: options.briefPath ?? ".ezy/brief.json",
      ...(plan.productProfile ? { productProfile: plan.productProfile } : {}),
      ...(plan.stages?.length ? { stages: plan.stages } : {}),
      ...(plan.catalogMatches?.length ? { catalogMatches: plan.catalogMatches } : {}),
    },
    { cwd, ...hostOptions },
  );
}