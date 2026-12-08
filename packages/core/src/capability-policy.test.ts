import { describe, expect, it } from "vitest";
import {
  buildCapabilityProvisionPlan,
  evaluateCapabilityActionPolicy,
  evaluateManifestRefPolicy,
  type CapabilityManifestV1,
} from "./index.js";

describe("capability policy (R20c)", () => {
  it("blocks unknown trust for mutating actions (no auto-run)", () => {
    const d = evaluateCapabilityActionPolicy({
      actionKind: "install-skill",
      trustTier: "unknown",
      source: "someone/repo",
      hasInstallRef: true,
    });
    expect(d.disposition).toBe("blocked");
    expect(d.requiresApproval).toBe(true);
    expect(d.autoRunAllowed).toBe(false);
    expect(d.reasons.join(" ")).toMatch(/unknown/i);
  });

  it("requires explicit approval for approved-community install actions", () => {
    const d = evaluateCapabilityActionPolicy({
      actionKind: "install-skill",
      trustTier: "approved-community",
      source: "obra/superpowers",
      hasInstallRef: true,
      status: "selected",
    });
    expect(d.disposition).toBe("needs-approval");
    expect(d.requiresApproval).toBe(true);
    expect(d.autoRunAllowed).toBe(false);
  });

  it("blocks install when source/ref missing", () => {
    const missingSource = evaluateCapabilityActionPolicy({
      actionKind: "install-skill",
      trustTier: "verified-vendor",
      hasInstallRef: true,
    });
    expect(missingSource.disposition).toBe("blocked");
    expect(missingSource.reasons.join(" ")).toMatch(/source/);

    const missingRef = evaluateCapabilityActionPolicy({
      actionKind: "install-skill",
      trustTier: "verified-vendor",
      source: "acme/skills",
      hasInstallRef: false,
    });
    expect(missingRef.disposition).toBe("blocked");
    expect(missingRef.reasons.join(" ")).toMatch(/ref/);
  });

  it("allows no-op action", () => {
    const d = evaluateCapabilityActionPolicy({ actionKind: "none", trustTier: "unknown" });
    expect(d.disposition).toBe("allow");
    expect(d.requiresApproval).toBe(false);
    expect(d.autoRunAllowed).toBe(false);
  });

  it("blocks rejected/blocked manifest refs", () => {
    const rejected = evaluateManifestRefPolicy({
      capabilityId: "x",
      scope: "build",
      status: "rejected",
      trustTier: "verified-vendor",
    });
    expect(rejected.disposition).toBe("blocked");

    const blocked = evaluateManifestRefPolicy({
      capabilityId: "x",
      scope: "runtime",
      status: "blocked",
      trustTier: "unknown",
    });
    expect(blocked.disposition).toBe("blocked");
  });
});

describe("capability provision plan (R20d)", () => {
  const manifest: CapabilityManifestV1 = {
    version: 1,
    required: [
      { capabilityId: "contractor:superpowers", scope: "build", status: "selected", trustTier: "approved-community", source: "obra/superpowers" },
      { capabilityId: "skill:unknown", scope: "build", status: "selected", trustTier: "unknown", source: "someone/repo" },
    ],
    optional: [
      { capabilityId: "tool:ezy-verify", scope: "runtime", status: "available", trustTier: "builtin", source: "make-it-ezy" },
    ],
  };

  it("builds a plan-only report with no execution", () => {
    const plan = buildCapabilityProvisionPlan(manifest, {
      catalogEntries: [
        {
          id: "contractor:superpowers",
          name: "Superpowers",
          description: "d",
          kind: "contractor",
          source: "obra/superpowers",
          domains: [],
          capabilities: [],
          triggers: [],
          trustTier: "approved-community",
          contextCost: "medium",
          install: { kind: "skills-cli", ref: "superpowers" },
        },
        {
          id: "tool:ezy-verify",
          name: "Ezy Verify",
          description: "d",
          kind: "tool",
          source: "make-it-ezy",
          domains: [],
          capabilities: [],
          triggers: [],
          trustTier: "builtin",
          contextCost: "low",
          install: { kind: "builtin" },
        },
      ],
    });

    expect(plan.notes.join(" ")).toMatch(/Plan only/);
    expect(plan.actions).toHaveLength(3);

    const superpowers = plan.actions.find((a) => a.capabilityId === "contractor:superpowers");
    expect(superpowers?.actionKind).toBe("install-skill");
    expect(superpowers?.command).toContain(
      "npx --yes skills@1.9.1 add obra/superpowers --skill brainstorming --skill writing-plans --skill test-driven-development",
    );
    expect(superpowers?.command).not.toContain("--skill superpowers");
    expect(superpowers?.policy.disposition).toBe("needs-approval");
    expect(superpowers?.policy.autoRunAllowed).toBe(false);

    const unknown = plan.actions.find((a) => a.capabilityId === "skill:unknown");
    expect(unknown?.policy.disposition).toBe("blocked");
    expect(unknown?.policy.autoRunAllowed).toBe(false);

    const builtin = plan.actions.find((a) => a.capabilityId === "tool:ezy-verify");
    expect(builtin?.actionKind).toBe("none");
    expect(builtin?.policy.disposition).toBe("allow");
  });

  it("does not auto-install when catalog is missing; manual review required", () => {
    const plan = buildCapabilityProvisionPlan({
      version: 1,
      required: [{ capabilityId: "skill:mystery", scope: "build", status: "selected", trustTier: "approved-community", source: "acme/repo" }],
      optional: [],
    });
    expect(plan.actions[0]?.actionKind).toBe("manual");
    expect(plan.actions[0]?.policy.disposition).toBe("needs-approval");
    expect(plan.actions[0]?.command).toBeUndefined();
  });

  it("blocks missing-catalog unknown-trust refs", () => {
    const plan = buildCapabilityProvisionPlan({
      version: 1,
      required: [{ capabilityId: "skill:mystery", scope: "build", status: "selected", trustTier: "unknown" }],
      optional: [],
    });
    expect(plan.actions[0]?.policy.disposition).toBe("blocked");
    expect(plan.actions[0]?.command).toBeUndefined();
  });

  it("blocks invalid skills-cli install metadata (no needs-approval)", () => {
    const plan = buildCapabilityProvisionPlan({
      version: 1,
      required: [
        { capabilityId: "skill:bad", scope: "build", status: "selected", trustTier: "approved-community", source: "acme/bad source" },
      ],
      optional: [],
    }, {
      catalogEntries: [{
        id: "skill:bad",
        kind: "skill",
        name: "bad",
        description: "bad",
        source: "acme/bad source",
        trustTier: "approved-community",
        reviewState: "reviewed",
        domains: [],
        capabilities: [],
        triggers: [],
        install: { kind: "skills-cli", ref: "../oops", command: "npx --yes skills@1.9.1 add acme/repo --skill ../oops" },
      }],
    });
    expect(plan.actions[0]?.actionKind).toBe("install-skill");
    expect(plan.actions[0]?.policy.disposition).toBe("blocked");
    expect(plan.actions[0]?.command).toBeUndefined();
    expect(plan.actions[0]?.note).toContain("Cannot plan safe skills install");
  });
});
