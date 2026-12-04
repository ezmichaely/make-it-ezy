export type CapabilityManifestStatus =
  | "discovered"
  | "selected"
  | "approved"
  | "available"
  | "blocked"
  | "rejected";

export type CapabilityScope = "build" | "runtime";

export type CapabilityManifestTrustTier =
  | "builtin"
  | "verified-vendor"
  | "approved-community"
  | "local"
  | "unknown";

export type CapabilityManifestRef = {
  capabilityId: string;
  scope: CapabilityScope;
  reason?: string;
  status: CapabilityManifestStatus;
  trustTier?: CapabilityManifestTrustTier;
  source?: string;
};

export type CapabilityManifestExecutionProfile = {
  kind?: "local" | "ci" | "remote" | "unknown";
  os?: string;
  tools?: string[];
  providers?: string[];
  constraints?: string[];
};

export type CapabilityManifestProject = {
  name?: string;
  root?: string;
  profileRef?: string;
};

export type CapabilityManifestBindings = {
  contractors?: string[];
  tools?: string[];
  providers?: string[];
};

export type CapabilityManifestV1 = {
  version: 1;
  project?: CapabilityManifestProject;
  executionProfile?: CapabilityManifestExecutionProfile;
  required: CapabilityManifestRef[];
  optional: CapabilityManifestRef[];
  bindings?: CapabilityManifestBindings;
};
