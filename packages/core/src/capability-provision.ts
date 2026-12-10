import type { CapabilityCatalogEntryV1 } from "./capability-catalog-types.js";
import type { CapabilityManifestRef, CapabilityManifestV1 } from "./capability-manifest-types.js";
import { evaluateCapabilityActionPolicy, type CapabilityActionKind, type CapabilityActionPolicy } from "./capability-policy.js";
import { loadBundledCapabilityCatalog } from "./capability-catalog.js";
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

function planForRef(
  ref: CapabilityManifestRef,
  entry: CapabilityCatalogEntryV1 | undefined,
  bundledEntry: CapabilityCatalogEntryV1 | undefined,
): ProvisionAction {
  // Trust/review come ONLY from bundled catalog (Step 3, rewritten 2026-12-10).
  const source = ref.source ?? entry?.source ?? bundledEntry?.source;
  const install = entry?.install ?? bundledEntry?.install;

  // Statuses that do not need provisioning action.
  if (ref.status === "available") {
    if (!bundledEntry) {
      const policy = evaluateCapabilityActionPolicy({
        actionKind: "none",
        trustTier: "unknown",
        status: ref.status,
        source,
        reviewState: "unreviewed",
        bundledMissing: true,
      });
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
    const policy = evaluateCapabilityActionPolicy({
      actionKind: "none",
      trustTier: bundledEntry.trustTier,
      status: ref.status,
      source,
      reviewState: bundledEntry.reviewState,
    });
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
    const trustTier = bundledEntry?.trustTier ?? "unknown";
    const reviewState = bundledEntry?.reviewState;
    const policy = evaluateCapabilityActionPolicy({
      actionKind: "none",
      trustTier,
      status: ref.status,
      source,
      ...(reviewState ? { reviewState } : {}),
      ...(bundledEntry ? {} : { bundledMissing: true }),
    });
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
      const trustTier = bundledEntry?.trustTier ?? "unknown";
      const reviewState = bundledEntry?.reviewState ?? "unreviewed";
      const policy = evaluateCapabilityActionPolicy({
        actionKind: "none",
        trustTier,
        status: ref.status,
        source,
        reviewState,
        hasInstallRef: Boolean(installRef),
        ...(bundledEntry ? {} : { bundledMissing: true }),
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
  } else if (!entry && !bundledEntry) {
    actionKind = "manual";
    note = "Capability not found in catalog; manual review required.";
  }

  if (!bundledEntry) {
    const policy = evaluateCapabilityActionPolicy({
      actionKind,
      trustTier: "unknown",
      status: ref.status,
      source,
      reviewState: "unreviewed",
      hasInstallRef: Boolean(installRef),
      bundledMissing: true,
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

  const policy = evaluateCapabilityActionPolicy({
    actionKind,
    trustTier: bundledEntry.trustTier,
    status: ref.status,
    source,
    reviewState: bundledEntry.reviewState,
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
  const bundled = loadBundledCapabilityCatalog();
  const bundledMap = byId(bundled?.entries);
  const refs = [...manifest.required, ...manifest.optional];
  const actions = refs.map((ref) => {
    const entry = catalog.get(ref.capabilityId);
    const idMatch = bundledMap.get(ref.capabilityId);
    const requestedSource = ref.source ?? entry?.source;
    let bundledEntry = idMatch;
    if (idMatch && requestedSource !== undefined && requestedSource.trim() !== idMatch.source.trim()) {
      // Reusing a bundled id with a different source cannot inherit trust/review/install metadata from the bundled entry.
      bundledEntry = undefined;
    }
    return planForRef(ref, entry, bundledEntry);
  });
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
