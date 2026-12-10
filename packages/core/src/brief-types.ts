export type BriefTaskType =
  | "feature"
  | "bugfix"
  | "refactor"
  | "greenfield"
  | "research"
  | "ui-change"
  | "other";

export type ResearchKind =
  | "technical"
  | "repository"
  | "web"
  | "decision"
  | "empirical"
  | "scientific"
  | "project"
  | "verification";

export type BriefRequirement = {
  id: string;
  label: string;
  priority: "required" | "optional";
  why: string;
  searchTerms: string[];
  check?: {
    command: string[];
    timeoutSec?: number;
  };
};

export type Exclusion = { label: string; why: string };

export type ResearchFinding = { kind: ResearchKind; finding: string; source: string | null };

export type DecisionState = "specified" | "detected" | "inferred" | "delegated" | "unresolved";

export type ProfileDecision = {
  id: string;
  value: string | null;
  state: DecisionState;
  rationale?: string;
  alternatives?: string[];
};

export type OpenQuestion = {
  id: string;
  question: string;
  blocking: boolean;
};

export type BuildProductProfile = {
  intent: string;
  projectMode: "greenfield" | "existing" | "unknown";
  decisions: ProfileDecision[];
  assumptions: string[];
  openQuestions: OpenQuestion[];
};

export type TaskStage = {
  id: string;
  title: string;
  objective: string;
  dependsOn: string[];
  checkpoint: string;
};

export type Brief = {
  version: 1;
  outcome: string;
  taskType: BriefTaskType;
  requirements: BriefRequirement[];
  exclusions: Exclusion[];
  research: ResearchFinding[];
  /** R12: optional clarification/build profile. */
  productProfile?: BuildProductProfile;
  /** R13: optional task decomposition stages. */
  stages?: TaskStage[];
};

export type BriefResult = { ok: true; brief: Brief; notes: string[] } | { ok: false; errors: string[] };
