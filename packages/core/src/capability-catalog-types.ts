export type CapabilityKind =
  | "skill"
  | "contractor"
  | "reviewer"
  | "workflow"
  | "tool"
  | "mcp"
  | "model-provider"
  | "runtime";

export type TrustTier = "builtin" | "verified-vendor" | "approved-community" | "local" | "unknown";
export type CostClass = "low" | "medium" | "high" | "unknown";

export type CapabilityInstall = {
  kind: "none" | "skills-cli" | "manual" | "builtin";
  ref?: string;
};

export type CapabilityCatalogEntryV1 = {
  id: string;
  name: string;
  description: string;
  kind: CapabilityKind;
  source: string;
  maintainer?: string;
  official?: boolean;
  license?: string;
  version?: string;
  updatedAt?: string;
  domains: string[];
  capabilities: string[];
  triggers: string[];
  taskTypes?: string[];
  hosts?: string[];
  requires?: string[];
  install?: CapabilityInstall;
  ownsWorkflow?: boolean;
  trustTier: TrustTier;
  reviewState?: "unreviewed" | "reviewed" | "approved" | "rejected";
  securityNotes?: string[];
  contextCost: CostClass;
  tokenCostEstimate?: number;
  expectedOutputs?: string[];
  verificationStatus?: "unknown" | "self-reported" | "tested" | "verified";
  freshness?: "current" | "stale" | "unknown";
};

export type CapabilityCatalogV1 = {
  version: 1;
  entries: CapabilityCatalogEntryV1[];
};

export type CapabilityCatalogQuery = {
  text?: string;
  kind?: CapabilityKind;
  domains?: string[];
  trustTier?: TrustTier;
  limit?: number;
};

export type CapabilityCatalogQueryResult = {
  entry: CapabilityCatalogEntryV1;
  score: number;
  matched: string[];
};
