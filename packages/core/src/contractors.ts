import type { TrustTier } from "./capability-catalog-types.js";

/** A contractor is a skill set that owns its own workflow (e.g. Superpowers). */
export type Contractor = {
  /** Canonical name, e.g. "superpowers". */
  name: string;
  /** GitHub source, e.g. "obra/superpowers". */
  source: string;
  /** Task types this contractor is suitable for. */
  taskTypes: string[];
  /** Description of the contractor and its role. */
  description: string;
  /**
   * Skills the contractor is made of. When set, the contractor is available only if all of
   * them are (in the project, or provided by the host). Defaults to the contractor's name.
   */
  memberSkills?: string[];
  /** Does this contractor own its internal workflow? Ezy routes to it as a unit. */
  ownsWorkflow: boolean;
  /**
   * Skills that must all be present for the contractor to count as installed. `ezy install`
   * takes the whole source as one unit, so this list only detects an incomplete install.
   * Defaults to the contractor's name.
   */
  unitSkills?: readonly string[];
  /** The skill an agent loads first to enter the contractor's own process. */
  entrySkill?: string;
  /** R18/R19: trust/provenance tier used for routing decisions. */
  trustTier?: TrustTier;
  /** Review state; non-builtin contractors must be reviewed or approved to be routed. */
  reviewState?: "unreviewed" | "reviewed" | "approved" | "rejected";
};

/** A contractor recommendation selected for the current task. */
export type ContractorRecommendation = {
  contractor: Contractor;
  reason: string;
};

/** Built-in Superpowers contractor entry. */
export const SUPERPOWERS_CONTRACTOR: Contractor = {
  name: "superpowers",
  source: "obra/superpowers",
  taskTypes: ["feature", "bugfix", "refactor", "greenfield", "ui-change"],
  description:
    "Superpowers is a structured development workflow for coding tasks. It guides design (Brainstorming), planning (Writing Plans), and implementation (Test-Driven Development, Subagent-Driven Development) with explicit verification at each stage.",
  memberSkills: ["brainstorming", "writing-plans", "test-driven-development"],
  ownsWorkflow: true,
  // Checked against obra/superpowers 22f0b46 (2026-11-03): the upstream repo has no skill named
  // "superpowers". These are using-superpowers plus every skill brainstorming, writing-plans and
  // test-driven-development reach through their `superpowers:<skill>` references.
  unitSkills: [
    "using-superpowers",
    "brainstorming",
    "writing-plans",
    "executing-plans",
    "subagent-driven-development",
    "using-git-worktrees",
    "test-driven-development",
    "systematic-debugging",
    "requesting-code-review",
    "verification-before-completion",
    "finishing-a-development-branch",
  ],
  entrySkill: "using-superpowers",
  trustTier: "approved-community",
  reviewState: "reviewed",
};

/** Built-in Deep Research contractor entry (R19: one additional contractor). */
export const DEEP_RESEARCH_CONTRACTOR: Contractor = {
  name: "deep-research",
  source: "builtin-skill:deep-research",
  taskTypes: ["research"],
  description:
    "Deep Research is a structured research workflow for multi-source investigation and synthesis. It coordinates research, comparison, and evidence-backed reporting. Requires host environment to provide the deep-research skill.",
  ownsWorkflow: true,
  trustTier: "builtin",
  reviewState: "reviewed",
};

/** Built-in contractors in deterministic routing order. */
export const BUILTIN_CONTRACTORS: readonly Contractor[] = [
  SUPERPOWERS_CONTRACTOR,
  DEEP_RESEARCH_CONTRACTOR,
];

/** The skills that make up a contractor's unit (its name when none are declared). */
export function contractorUnitSkills(contractor: Contractor): string[] {
  return contractor.unitSkills?.length ? [...contractor.unitSkills] : [contractor.name];
}

/**
 * The built-in contractor `ezy install <name>` refers to, if any. A source, when given, must be
 * the contractor's own source; any other source installs an ordinary skill of that name.
 */
export function findBuiltinContractor(name: string, source?: string | null): Contractor | undefined {
  const src = source?.trim();
  return BUILTIN_CONTRACTORS.find((c) => c.name === name.trim() && (!src || c.source === src));
}

/** Coding task types that Superpowers covers. */
export const SUPERPOWERS_TASK_TYPES = SUPERPOWERS_CONTRACTOR.taskTypes;

const ROUTABLE_TRUST_TIERS: readonly TrustTier[] = ["builtin", "verified-vendor", "approved-community", "local"];

/**
 * R18/R19 trust gate for contractor routing. Unknown tiers and rejected entries are never
 * routed; non-builtin contractors must also be reviewed or approved.
 */
export function isContractorTrustRoutable(contractor: Contractor): boolean {
  const tier = contractor.trustTier ?? "unknown";
  if (!ROUTABLE_TRUST_TIERS.includes(tier)) return false;
  const review = contractor.reviewState;
  if (review === "rejected") return false;
  if (tier === "builtin") return true;
  return review === "reviewed" || review === "approved";
}

const DEEP_RESEARCH_SIGNALS = [
  "deep research",
  "compare",
  "comparison",
  "versus",
  " vs ",
  "tradeoff",
  "trade-offs",
  "benchmark",
  "market",
  "literature",
  "survey",
  "landscape",
  "synthesis",
  "report",
  "multi-source",
  "multisource",
  "evaluate options",
  "which should we",
  "pros and cons",
  "state of",
  "best practices",
];

export function isDeepResearchIntent(outcome: string | null | undefined): boolean {
  const text = (outcome ?? "").toLowerCase();
  if (!text.trim()) return false;
  return DEEP_RESEARCH_SIGNALS.some((s) => text.includes(s));
}

export type RouteContractorsOptions = {
  outcome?: string | null;
};

/** R19: route supported contractors deterministically. One contractor per task type for now. */
export function routeContractors(
  taskType: string | null,
  options: RouteContractorsOptions = {},
): ContractorRecommendation[] {
  if (!taskType) return [];
  for (const contractor of BUILTIN_CONTRACTORS) {
    if (!contractor.taskTypes.includes(taskType)) continue;
    if (!isContractorTrustRoutable(contractor)) continue;
    if (contractor.name === "deep-research" && !isDeepResearchIntent(options.outcome)) {
      continue;
    }
    return [{ contractor, reason: `Task type "${taskType}" matches ${contractor.name} workflow scope` }];
  }
  return [];
}
