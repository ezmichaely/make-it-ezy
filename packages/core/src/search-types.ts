import type { SourceState } from "./skill-source.js";

export type SkillSourceKind = "local" | "skills.sh" | "github" | "curated";

export type SkillHit = {
  id: string;
  name: string;
  description: string;
  source: string;
  sourceKind: SkillSourceKind;
  path: string | null;
  installs: number | null;
  score: number;
  installedLocally: boolean;
  url: string | null;
};

export type SearchReport = {
  query: string;
  hits: SkillHit[];
  localCount: number;
  curatedCount: number;
  remoteCount: number;
  /** First source error when no source succeeded; null when at least one source was available. */
  remoteError: string | null;
  /** Per-source discovery state for this query (empty when local-only). */
  sourceStates: Record<string, SourceState>;
  notes: string[];
};
