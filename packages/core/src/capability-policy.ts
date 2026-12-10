import type { TrustTier } from "./capability-catalog-types.js";
import type { CapabilityManifestRef, CapabilityManifestStatus, CapabilityManifestTrustTier } from "./capability-manifest-types.js";

export type CapabilityActionKind =
  | "none"
  | "manual"
  | "link-local"
  | "install-skill"
  | "enable-tool"
  | "configure-provider";

export type CapabilityRisk = "low" | "medium" | "high";
export type CapabilityDisposition = "allow" | "needs-approval" | "blocked";

export type CapabilityActionPolicyInput = {
  actionKind: CapabilityActionKind;
  trustTier?: TrustTier | CapabilityManifestTrustTier | undefined;
  status?: CapabilityManifestStatus | undefined;
  source?: string | undefined;
  reviewState?: "unreviewed" | "reviewed" | "approved" | "rejected" | undefined;
  hasInstallRef?: boolean | undefined;
  bundledMissing?: boolean | undefined;
};

export type CapabilityActionPolicy = {
  actionKind: CapabilityActionKind;
  risk: CapabilityRisk;
  disposition: CapabilityDisposition;
  requiresApproval: boolean;
  autoRunAllowed: false;
  reasons: string[];
};

const KNOWN_TRUST = new Set<TrustTier | CapabilityManifestTrustTier>([
  "builtin",
  "verified-vendor",
  "approved-community",
  "local",
]);

function isKnownTrust(tier: TrustTier | CapabilityManifestTrustTier | undefined): tier is "builtin" | "verified-vendor" | "approved-community" | "local" {
  return tier !== undefined && KNOWN_TRUST.has(tier);
}

function baseRisk(actionKind: CapabilityActionKind): CapabilityRisk {
  switch (actionKind) {
    case "none":
    case "manual":
      return "low";
    case "link-local":
      return "medium";
    case "install-skill":
    case "enable-tool":
    case "configure-provider":
      return "high";
  }
}

/**
 * R20c: evaluate whether a capability/provisioning action is safe.
 * Conservative by default: no auto-run, unknown/unreviewed sources blocked for mutating actions.
 */
export function evaluateCapabilityActionPolicy(input: CapabilityActionPolicyInput): CapabilityActionPolicy {
  const reasons: string[] = [];
  const risk = baseRisk(input.actionKind);
  const trustTier = input.trustTier ?? "unknown";
  const status = input.status;

  // Hard stops.
  if (status === "rejected") {
    return {
      actionKind: input.actionKind,
      risk,
      disposition: "blocked",
      requiresApproval: false,
      autoRunAllowed: false,
      reasons: ["Manifest entry is rejected."],
    };
  }
  if (status === "blocked") {
    return {
      actionKind: input.actionKind,
      risk,
      disposition: "blocked",
      requiresApproval: false,
      autoRunAllowed: false,
      reasons: ["Manifest entry is blocked."],
    };
  }
  if (input.reviewState === "rejected") {
    return {
      actionKind: input.actionKind,
      risk,
      disposition: "blocked",
      requiresApproval: false,
      autoRunAllowed: false,
      reasons: ["Capability review state is rejected."],
    };
  }

  // No-op actions are safe to plan/report, unless review is required.
  if (input.actionKind === "none") {
    if (input.reviewState === "unreviewed" && isKnownTrust(trustTier)) {
      return {
        actionKind: input.actionKind,
        risk: "low",
        disposition: "needs-approval",
        requiresApproval: true,
        autoRunAllowed: false,
        reasons: [...reasons, "Not reviewed"],
      };
    }
    return {
      actionKind: input.actionKind,
      risk: "low",
      disposition: "allow",
      requiresApproval: false,
      autoRunAllowed: false,
      reasons: ["No provisioning action required."],
    };
  }

  if (input.reviewState === "unreviewed" && isKnownTrust(trustTier)) reasons.push("Not reviewed");

  // Unknown trust: default deny for any non-noop action.
  if (!isKnownTrust(trustTier)) {
    if (input.bundledMissing) {
      reasons.push("Not in the Make It Ezy catalog: trust and review come only from the bundled catalog.");
    }
    reasons.push(`Trust tier "${trustTier}" is not routable/provisionable without review.`);
    reasons.push("Unknown or unapproved capabilities must not be auto-installed or executed.");
    return { actionKind: input.actionKind, risk, disposition: "blocked", requiresApproval: true, autoRunAllowed: false, reasons };
  }

  // Manual is plan-only guidance.
  if (input.actionKind === "manual") {
    reasons.push("Manual action is plan-only and requires explicit human execution.");
    return { actionKind: input.actionKind, risk: "low", disposition: "needs-approval", requiresApproval: true, autoRunAllowed: false, reasons };
  }

  if (input.actionKind === "install-skill") {
    if (!input.source) {
      reasons.push("Install action is missing a source; cannot plan a safe install.");
      return { actionKind: input.actionKind, risk, disposition: "blocked", requiresApproval: true, autoRunAllowed: false, reasons };
    }
    if (!input.hasInstallRef) {
      reasons.push("Install action is missing a concrete install ref/name; cannot plan a safe install.");
      return { actionKind: input.actionKind, risk, disposition: "blocked", requiresApproval: true, autoRunAllowed: false, reasons };
    }
  }

  if (trustTier === "approved-community" || trustTier === "local") {
    reasons.push(`Trust tier "${trustTier}" may be provisioned only with explicit human approval.`);
  } else if (trustTier === "verified-vendor") {
    reasons.push("Verified vendor capability still requires explicit human approval before provisioning.");
  } else {
    reasons.push("Builtin capability action requires explicit confirmation before mutation.");
  }

  reasons.push("Automatic execution is disabled; plan only.");
  return {
    actionKind: input.actionKind,
    risk,
    disposition: "needs-approval",
    requiresApproval: true,
    autoRunAllowed: false,
    reasons,
  };
}

export function evaluateManifestRefPolicy(ref: CapabilityManifestRef): CapabilityActionPolicy {
  // Manifest refs do not carry action kind; evaluate as a provisioning eligibility check.
  // Selected/approved/discovered/available refs are not executable actions by themselves.
  const actionKind: CapabilityActionKind = ref.status === "available" ? "none" : "manual";
  return evaluateCapabilityActionPolicy({
    actionKind,
    trustTier: ref.trustTier,
    status: ref.status,
    ...(ref.source ? { source: ref.source } : {}),
  });
}
