import type { ContractorRecommendation } from "./contractors.js";
import type { BuildProductProfile, Exclusion, ResearchFinding, TaskStage } from "./brief-types.js";
import type { Requirement } from "./plan-types.js";

export type HandoffSkill = {
  name: string;
  source: string;
  reason: string;
  installed: boolean;
  path: string | null;
  bucket: "recommended" | "optional";
  covers: string[];
};

/** A single stage in the ordered workflow. */
export type WorkflowStage =
  | {
      type: "contractor";
      order: number;
      task: string;
      reason: string;
      contractorName: string;
      contractorSource: string;
      /** True when the contractor is usable: installed whole in the project or provided by the host. */
      installed: boolean;
      /** local: every unit skill in project .agents/skills; host: provided by the host agent; missing: install first. */
      availability: "local" | "host" | "missing";
      /** Skills the host must provide for the contractor (its member skills, or its own name). */
      requiredSkills: string[];
      /** The skill to load first to enter the contractor's process, when it declares one. */
      entrySkill?: string;
      /** Unit skills not installed, when some (but not all) of them are in the project. */
      missingSkills?: string[];
    }
  | {
      type: "skill";
      order: number;
      task: string;
      reason: string;
      skillName: string;
      skillSource: string;
      installed: boolean;
      /** Requirement ids this stage delivers. */
      covers: string[];
    }
  | {
      type: "custom";
      order: number;
      task: string;
      reason: string;
      instructions: string;
      /** Requirement ids this stage delivers. */
      covers: string[];
    };

export type HandoffReport = {
  outcome: string;
  capabilities: string[];
  skills: HandoffSkill[];
  checklist: string[];
  prompt: string;
  notes: string[];
  basis: "brief" | "heuristic";
  research: ResearchFinding[];
  uncovered: Requirement[];
  excluded: Exclusion[];
  /** Ordered workflow stages (empty array if none). */
  workflow: WorkflowStage[];
  /** Contractor recommendations from the plan. */
  contractors: ContractorRecommendation[];
  /** R12: clarification/build profile. */
  productProfile?: BuildProductProfile;
  /** R13: task decomposition stages. */
  stages?: TaskStage[];
  /** Advisory capability-catalog matches (read-only). */
  catalogMatches?: {
    id: string;
    name: string;
    kind: string;
    trustTier: string;
    source: string;
    matched: string[];
  }[];
};
