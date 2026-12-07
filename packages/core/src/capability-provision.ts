import type { CapabilityCatalogEntryV1 } from "./capability-catalog-types.js";
import type { CapabilityManifestRef, CapabilityManifestV1 } from "./capability-manifest-types.js";
import { evaluateCapabilityActionPolicy, type CapabilityActionKind, type CapabilityActionPolicy } from "./capability-policy.js";
import { validateInstallSkillName, validateInstallSource } from "./install.js";
import { SKILLS_INSTALLER_PACKAGE } from "./skills-installer.js";

export type ProvisionAction = {
  capabilityId: string;
  scope: CapabilityManifestRef["scope"];
  status: CapabilityManifestRef["status"];
  actionKind: CapabilityActionKind;
  command?: string;
  commandArgs?: string[];
  source?: string;
  installRef?: string;
  note: string;
  policy: CapabilityActionPolicy;
};

export type CapabilityProvisionPlan = {
  manifestVersion: 1;
  actions: ProvisionAction[];
  blockedCount: number;
  approvalRequiredCount: number;
  allowedCount: number;
  notes: string[];
};

export type BuildProvisionPlanOptions = {
  catalogEntries?: CapabilityCatalogEntryV1[];
};

function byId(entries: CapabilityCatalogEntryV1[] | undefined): Map<string, CapabilityCatalogEntryV1> {
  const map = new Map<string, CapabilityCatalogEntryV1>();
  for (const entry of entries ?? []) map.set(entry.id, entry);
  return map;
}

function planForRef(ref: CapabilityManifestRef, entry: CapabilityCatalogEntryV1 | undefined): ProvisionAction {
  const trustTier = ref.trustTier ?? entry?.trustTier;
  const source = ref.source ?? entry?.source;
  const install = entry?.install;

  // Statuses that do not need provisioning action.
  if (ref.status === "available") {
    const policy = evaluateCapabilityActionPolicy({ actionKind: "none", trustTier, status: ref.status, source });
    return {
      capabilityId: ref.capabilityId,
      scope: ref.scope,
      status: ref.status,
      actionKind: "none",
      ...(source ? { source } : {}),
      note: "Capability already available; no action.",
      policy,
    };
  }
  if (ref.status === "blocked" || ref.status === "rejected") {
    const policy = evaluateCapabilityActionPolicy({ actionKind: "none", trustTier, status: ref.status, source });
    return {
      capabilityId: ref.capabilityId,
      scope: ref.scope,
      status: ref.status,
      actionKind: "none",
      ...(source ? { source } : {}),
      note: `Capability is ${ref.status}; no action planned.`,
      policy,
    };
  }

  // Determine action kind from catalog install metadata when present.
  let actionKind: CapabilityActionKind = "manual";
  let installRef: string | undefined;
  let command: string | undefined;
  let commandArgs: string[] | undefined;
  let note = "Manual provisioning required (no safe automatic action).";

  if (install?.kind === "none" || install?.kind === "builtin") {
    actionKind = "none";
    note = install.kind === "builtin" ? "Builtin capability; no install action." : "No install action declared.";
  } else if (install?.kind === "manual") {
    actionKind = "manual";
    installRef = install.ref;
    note = install.ref ? `Manual action required: ${install.ref}` : "Manual provisioning required.";
  } else if (install?.kind === "skills-cli") {
    actionKind = "install-skill";
    installRef = install.ref;
    const skillName = install.ref?.trim() ?? "";
    const src = (source ?? "").trim();
    const nameErr = validateInstallSkillName(skillName);
    const srcErr = validateInstallSource(src);
    if (!nameErr && !srcErr) {
      commandArgs = ["--yes", SKILLS_INSTALLER_PACKAGE, "add", src, "--skill", skillName];
      command = `npx ${commandArgs.join(" ")}`;
      note = "Plan only: install via pinned skills CLI after explicit human approval. Not executed.";
    } else {
      const policy = evaluateCapabilityActionPolicy({
        actionKind: "none",
        trustTier,
        status: ref.status,
        source,
        reviewState: entry?.reviewState,
        hasInstallRef: Boolean(installRef),
      });
      return {
        capabilityId: ref.capabilityId,
        scope: ref.scope,
        status: ref.status,
        actionKind: "install-skill",
        ...(source ? { source } : {}),
        ...(installRef ? { installRef } : {}),
        note: `Cannot plan safe skills install: ${nameErr ?? srcErr}`,
        policy: {
          ...policy,
          disposition: "blocked",
          requiresApproval: false,
          autoRunAllowed: false,
          reasons: [...policy.reasons, `Blocked: invalid skills install metadata (${nameErr ?? srcErr})`],
        },
      };
    }
  } else if (!entry) {
    actionKind = "manual";
    note = "Capability not found in catalog; manual review required.";
  }

  const policy = evaluateCapabilityActionPolicy({
    actionKind,
    trustTier,
    status: ref.status,
    source,
    reviewState: entry?.reviewState,
    hasInstallRef: Boolean(installRef),
  });

  return {
    capabilityId: ref.capabilityId,
    scope: ref.scope,
    status: ref.status,
    actionKind,
    ...(command ? { command } : {}),
    ...(commandArgs ? { commandArgs } : {}),
    ...(source ? { source } : {}),
    ...(installRef ? { installRef } : {}),
    note,
    policy,
  };
}

/**
 * R20d: build a provisioning PLAN only. Never executes actions.
 */
export function buildCapabilityProvisionPlan(
  manifest: CapabilityManifestV1,
  options: BuildProvisionPlanOptions = {},
): CapabilityProvisionPlan {
  const catalog = byId(options.catalogEntries);
  const refs = [...manifest.required, ...manifest.optional];
  const actions = refs.map((ref) => planForRef(ref, catalog.get(ref.capabilityId)));
  const blockedCount = actions.filter((a) => a.policy.disposition === "blocked").length;
  const approvalRequiredCount = actions.filter((a) => a.policy.disposition === "needs-approval").length;
  const allowedCount = actions.filter((a) => a.policy.disposition === "allow").length;
  return {
    manifestVersion: 1,
    actions,
    blockedCount,
    approvalRequiredCount,
    allowedCount,
    notes: [
      "Plan only. No commands were executed.",
      "Any mutating action requires explicit human approval before execution.",
      "Unknown/unapproved capabilities are blocked by policy.",
    ],
  };
}
