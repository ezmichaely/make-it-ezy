import { execSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DEEP_RESEARCH_CONTRACTOR, SUPERPOWERS_CONTRACTOR, contractorUnitSkills } from "./contractors.js";
import { buildHandoff, composeHandoffFromItems } from "./handoff.js";
import { formatHandoff, formatHandoffPromptOnly } from "./format.js";
import * as planMod from "./plan.js";
import type { PlanReport } from "./plan-types.js";
import type { Brief } from "./brief-types.js";

function writeUnitSkills(root: string, names: readonly string[]): void {
  for (const name of names) {
    const dir = join(root, ".agents", "skills", name);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "SKILL.md"), `---\nname: ${name}\ndescription: test skill\n---\n`);
  }
}

function superpowersPlan(root: string): PlanReport {
  return {
    outcome: "Add a settings button",
    capabilities: ["ui"],
    requirements: [],
    project: { projectRoot: root, packageName: "contractor", language: null, frameworks: [], localSkills: [] },
    decisions: [],
    recommended: [],
    optional: [],
    notNeeded: [],
    notes: [],
    basis: "brief",
    taskType: "feature",
    research: [],
    uncovered: [],
    excluded: [],
    contractors: [
      {
        contractor: SUPERPOWERS_CONTRACTOR,
        reason: 'Task type "feature" matches superpowers workflow scope',
      },
    ],
  };
}

function fixtureWithLocalSkill(): string {
  const root = mkdtempSync(join(tmpdir(), "ezy-handoff-"));
  writeFileSync(join(root, "package.json"), JSON.stringify({ name: "fixture" }));
  const skillDir = join(root, ".agents", "skills", "frontend-design");
  mkdirSync(skillDir, { recursive: true });
  writeFileSync(
    join(skillDir, "SKILL.md"),
    `---
name: frontend-design
description: Create distinctive frontend interfaces and dashboards
---
`,
  );
  writeFileSync(
    join(root, "skills-lock.json"),
    JSON.stringify({
      version: 1,
      skills: {
        "frontend-design": {
          source: "anthropics/skills",
          skillPath: "skills/frontend-design/SKILL.md",
        },
      },
    }),
  );
  return root;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("buildHandoff", () => {
  it("marks installed recommended skills and skips install checklist for them", async () => {
    const root = fixtureWithLocalSkill();
    const report = await buildHandoff("Build me a beautiful SaaS dashboard", {
      cwd: root,
      localOnly: true,
    });

    const skill = report.skills.find((s) => s.name === "frontend-design");
    expect(skill).toBeDefined();
    expect(skill!.installed).toBe(true);
    expect(skill!.path).toMatch(/\.agents[/\\]skills[/\\]frontend-design$/);
    expect(report.checklist.some((c) => /paste the prompt/i.test(c))).toBe(true);
    expect(report.checklist.some((c) => c.includes("ezy install frontend-design"))).toBe(false);
    expect(report.prompt).toContain("TASK");
    expect(report.prompt).toContain("SKILLS");
    expect(report.prompt).toContain("No others.");
    expect(report.prompt).not.toContain("---\nname:");
    expect(report.notes.some((n) => /does not install or run/i.test(n))).toBe(true);
  });

  it("lists ezy install for missing recommended skills but still prints a prompt", async () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-handoff-empty-"));
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "empty" }));

    const fakePlan: PlanReport = {
      outcome: "Ship a verified skill recommender",
      capabilities: ["discovery"],
      requirements: [
        {
          id: "discovery",
          label: "discovery",
          rationale: "test",
          priority: "required",
        },
      ],
      project: {
        projectRoot: root,
        packageName: "empty",
        language: "JavaScript (inferred from package.json; no TypeScript evidence)",
        frameworks: [],
        localSkills: [],
      },
      decisions: [
        {
          name: "missing-skill",
          source: "example/skills",
          decision: "install",
          reason: "strong match",
          covers: ["discovery"],
        },
      ],
      recommended: [
        {
          hit: {
            id: "remote:example/skills/missing-skill",
            name: "missing-skill",
            source: "example/skills",
            sourceKind: "github",
            path: null,
            description: "fake",
            url: null,
            score: 10,
            installs: null,
            installedLocally: false,
          },
          reason: "strong match",
        },
      ],
      optional: [],
      notNeeded: [],
      notes: [],
      basis: "heuristic",
      taskType: null,
      research: [],
      uncovered: [],
      excluded: [],
      contractors: [],
    };
    vi.spyOn(planMod, "planOutcome").mockResolvedValue(fakePlan);

    const report = await buildHandoff("Ship a verified skill recommender", {
      cwd: root,
      localOnly: true,
    });

    expect(report.checklist.some((c) => c.includes("ezy install missing-skill"))).toBe(true);
    expect(report.prompt.length).toBeGreaterThan(0);
    expect(report.prompt).toContain("Ship a verified skill recommender");
    expect(report.skills[0]?.installed).toBe(false);
    expect(report.skills[0]?.path).toMatch(/\.agents[/\\]skills[/\\]missing-skill$/);
    expect(report.prompt).toMatch(/missing-skill.*\.agents[/\\]skills[/\\]missing-skill/);
    expect(report.prompt).toMatch(/install first/i);
  });

  it("does not emit invalid install command for host-provided deep-research contractor", () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-handoff-research-"));
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "research" }));

    const report = composeHandoffFromItems(
      "Compare Bun vs pnpm for monorepo CI speed and report tradeoffs",
      {
        capabilities: ["research", "synthesis / report"],
        recommended: [],
        optional: [],
        contractors: [
          {
            contractor: DEEP_RESEARCH_CONTRACTOR,
            reason: 'Task type "research" matches deep-research workflow scope',
          },
        ],
      },
      { cwd: root },
    );

    expect(report.checklist.some((c) => c.includes("ezy install deep-research"))).toBe(false);
    expect(report.checklist.some((c) => c.includes("builtin-skill:deep-research") && c.toLowerCase().includes("install"))).toBe(false);
    expect(report.checklist.some((c) => /requires host skill/i.test(c) && /not installed locally/i.test(c) && c.includes("deep-research"))).toBe(true);
    expect(report.prompt).toContain("Requires host skill deep-research");
    expect(report.prompt).toContain("not installed locally");
    expect(report.prompt).not.toContain("ezy install deep-research --source builtin-skill:deep-research");
  });

  it("treats curated catalog skills as available assets (no install, keeps real path)", () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-handoff-curated-"));
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "curated" }));
    const realPath = join(root, "catalog", "skills", "my-skill", "SKILL.md");
    mkdirSync(join(root, "catalog", "skills", "my-skill"), { recursive: true });
    writeFileSync(realPath, "---\nname: my-skill\ndescription: test\n---\n");

    const report = composeHandoffFromItems(
      "Use curated skill",
      {
        capabilities: ["discovery"],
        recommended: [
          {
            hit: {
              id: "curated:my-skill",
              name: "my-skill",
              source: "curated",
              sourceKind: "curated",
              path: realPath,
              description: "test",
              url: null,
              score: 5,
              installs: null,
              installedLocally: true,
            },
            reason: "catalog match",
          },
        ],
        optional: [],
      },
      { cwd: root },
    );

    expect(report.skills[0]?.installed).toBe(true);
    expect(report.skills[0]?.path).toBe(realPath);
    expect(report.checklist.some((c) => c.includes("ezy install my-skill"))).toBe(false);
    expect(report.prompt).toContain(realPath);
    expect(report.prompt).not.toMatch(/install first/i);
  });

  it("composeHandoffFromItems keeps recommend picks (query path)", () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-handoff-compose-"));
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "compose" }));
    const report = composeHandoffFromItems(
      "ponytail workflow",
      {
        capabilities: [],
        recommended: [
          {
            hit: {
              id: "github:DietrichGebert/ponytail",
              name: "ponytail",
              source: "DietrichGebert/ponytail",
              sourceKind: "github",
              path: null,
              description: "lazy senior",
              url: null,
              score: 9,
              installs: null,
              installedLocally: false,
            },
            reason: "topic match",
          },
        ],
        optional: [],
      },
      { cwd: root },
    );
    expect(report.skills.some((s) => s.name === "ponytail")).toBe(true);
    expect(report.prompt).toContain("ponytail");
    expect(report.checklist.some((c) => c.includes("ezy install ponytail"))).toBe(true);
  });

  it("returns guidance when outcome is empty", async () => {
    const report = await buildHandoff("  ");
    expect(report.skills).toEqual([]);
    expect(report.checklist).toEqual([]);
    expect(report.notes.join(" ")).toContain("Provide an outcome");
    expect(report.prompt === "" || /provide an outcome/i.test(report.prompt)).toBe(true);
  });

  it("formatHandoff includes required sections", async () => {
    const root = fixtureWithLocalSkill();
    const report = await buildHandoff("Build me a beautiful SaaS dashboard", {
      cwd: root,
      localOnly: true,
    });
    const text = formatHandoff(report);
    expect(text).toContain("Make It Ezy — next");
    expect(text).toContain("Checklist");
    expect(text).toContain("Prompt");
    expect(text).toContain("```");
  });

  it("formatHandoffPromptOnly keeps checklist and prompt but drops the repeated report", async () => {
    const root = fixtureWithLocalSkill();
    const report = await buildHandoff("Build me a beautiful SaaS dashboard", { cwd: root, localOnly: true });
    const full = formatHandoff(report);
    const compact = formatHandoffPromptOnly(report);
    expect(compact).toContain("Checklist");
    expect(compact).toContain(report.prompt);
    expect(compact).toContain("Requirements:");
    expect(compact).not.toContain("Make It Ezy — next");
    expect(compact).not.toContain("\nSkills\n");
    expect(compact.length).toBeLessThan(full.length);
  });

  it("carries brief coverage and research into the handoff", async () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-handoff-brief-"));
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "b" }));
    const dir = join(root, ".agents", "skills", "stripe-billing");
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, "SKILL.md"),
      "---\nname: stripe-billing\ndescription: Stripe payments checkout billing subscriptions\n---\n",
    );
    const brief: Brief = {
      version: 1,
      outcome: "Add Stripe payments",
      taskType: "feature",
      requirements: [
        {
          id: "R1",
          label: "Stripe payments",
          priority: "required",
          why: "Charge customers",
          searchTerms: ["stripe", "payments", "checkout"],
        },
      ],
      exclusions: [],
      research: [{ kind: "technical", finding: "Use Stripe Checkout sessions", source: null }],
    };
    const report = await buildHandoff("Add Stripe payments", { cwd: root, localOnly: true, brief });
    expect(report.basis).toBe("brief");
    expect(report.research).toHaveLength(1);
    expect(report.skills[0]?.covers.length).toBeGreaterThan(0);
    expect(report.prompt).toContain("WORKFLOW");
    expect(report.prompt).not.toContain("Why these skills");
    expect(report.prompt).toContain("Use Stripe Checkout sessions");
  });

  it("composeHandoffFromItems defaults to heuristic with no coverage section", () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-handoff-q-"));
    const report = composeHandoffFromItems(
      "x",
      {
        recommended: [
          {
            hit: {
              id: "remote:a/b/ponytail",
              path: null,
              name: "ponytail",
              source: "a/b",
              sourceKind: "skills.sh",
              description: "",
              url: null,
              score: 9,
              installs: null,
              installedLocally: false,
            },
            reason: "topic match",
          },
        ],
        optional: [],
      },
      { cwd: root },
    );
    expect(report.basis).toBe("heuristic");
    expect(report.research).toEqual([]);
    expect(report.skills[0]?.covers).toEqual([]);
    expect(report.prompt).not.toContain("Why these skills");
  });

  it("does not duplicate the installs suffix in skill reasons", () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-handoff-inst-"));
    const report = composeHandoffFromItems(
      "x",
      {
        recommended: [
          {
            hit: {
              id: "remote:a/b/ponytail",
              path: null,
              name: "ponytail",
              source: "a/b",
              sourceKind: "skills.sh",
              description: "",
              url: null,
              score: 9,
              installs: 1234,
              installedLocally: false,
            },
            reason: "covers payments (Stripe): name matches \"stripe\" · 1,234 installs",
          },
        ],
        optional: [],
      },
      { cwd: root },
    );
    expect(report.skills[0]?.reason.match(/installs/g)).toHaveLength(1);
  });

  it("carries basis, uncovered, excluded and plan notes into the handoff", async () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-handoff-carry-"));
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "carry" }));
    const fakePlan: PlanReport = {
      outcome: "Add Stripe payments",
      capabilities: ["Stripe payments", "webhooks"],
      requirements: [],
      project: { projectRoot: root, packageName: "carry", language: null, frameworks: [], localSkills: [] },
      decisions: [],
      recommended: [],
      optional: [],
      notNeeded: [],
      notes: ["Recommended exceeds 4 to cover all required requirements.", "Plan note"],
      basis: "brief",
      taskType: "feature",
      research: [],
      uncovered: [{ id: "hooks", label: "webhooks", rationale: "Receive events", priority: "required" }],
      excluded: [{ label: "Subscriptions", why: "Out of scope" }],
      contractors: [],
    };
    vi.spyOn(planMod, "planOutcome").mockResolvedValue(fakePlan);
    const report = await buildHandoff("Add Stripe payments", { cwd: root, localOnly: true });
    expect(report.uncovered.map((u) => u.id)).toEqual(["hooks"]);
    expect(report.excluded).toEqual([{ label: "Subscriptions", why: "Out of scope" }]);
    expect(report.notes).toContain("Plan note");
    expect(report.notes.filter((n) => n === "Plan note")).toHaveLength(1);
    expect(report.prompt).toContain("WORKFLOW");
    expect(report.prompt).toContain("webhooks");
    expect(report.prompt).not.toContain("Uncovered (handle directly): webhooks — Receive events");
    const text = formatHandoff(report);
    expect(text).toContain("Basis: agent brief");
    expect(text).toContain("Excluded\n- Subscriptions — Out of scope");
    expect(text).toContain("Uncovered\n- webhooks — no matching skill; agent handles directly");
    expect(report.workflow.some((s) => s.type === "custom")).toBe(true);
  });

  it("marks absent contractor as install-first and does not present it as available runtime", async () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-handoff-contractor-absent-"));
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "contractor" }));
    const fakePlan: PlanReport = {
      outcome: "Add a settings button",
      capabilities: ["ui"],
      requirements: [],
      project: { projectRoot: root, packageName: "contractor", language: null, frameworks: [], localSkills: [] },
      decisions: [],
      recommended: [],
      optional: [],
      notNeeded: [],
      notes: [],
      basis: "brief",
      taskType: "feature",
      research: [],
      uncovered: [],
      excluded: [],
      contractors: [
        {
          contractor: SUPERPOWERS_CONTRACTOR,
          reason: 'Task type "feature" matches superpowers workflow scope',
        },
      ],
    };
    vi.spyOn(planMod, "planOutcome").mockResolvedValue(fakePlan);
    const report = await buildHandoff("Add a settings button", {
      cwd: root,
      localOnly: true,
      homeDir: root,
      hostSkills: [],
    });
    expect(report.workflow[0]).toMatchObject({
      type: "contractor",
      contractorName: "superpowers",
      installed: false,
      availability: "missing",
    });
    expect(report.checklist).toContain("ezy install superpowers --source obra/superpowers");
    expect(report.prompt).toContain("WORKFLOW");
    expect(report.prompt).toMatch(/must be installed first/i);
    expect(report.prompt).toMatch(/if your host already provides/i);
    expect(report.prompt).toContain("ezy install superpowers --source obra/superpowers");
    const text = formatHandoff(report);
    expect(text).toContain("Workflow");
    expect(text).toMatch(/superpowers/);
    expect(text).toMatch(/not installed|install first/i);
    expect(text).toContain("ezy install superpowers --source obra/superpowers");
  });

  it("reports contractor normally when every skill of its unit is installed locally", async () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-handoff-contractor-present-"));
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "contractor" }));
    writeUnitSkills(root, SUPERPOWERS_CONTRACTOR.unitSkills ?? []);
    const fakePlan: PlanReport = superpowersPlan(root);
    vi.spyOn(planMod, "planOutcome").mockResolvedValue(fakePlan);
    const report = await buildHandoff("Add a settings button", { cwd: root, localOnly: true });
    expect(report.workflow[0]).toMatchObject({
      type: "contractor",
      contractorName: "superpowers",
      installed: true,
      entrySkill: "using-superpowers",
    });
    expect(report.checklist).not.toContain("ezy install superpowers --source obra/superpowers");
    expect(report.prompt).toContain("WORKFLOW");
    expect(report.prompt).toContain("Start with its using-superpowers skill.");
    expect(report.prompt).not.toMatch(/must be installed first/i);
    const text = formatHandoff(report);
    expect(text).toContain("Workflow");
    expect(text).toMatch(/superpowers/);
    expect(text).not.toMatch(/must be installed first/i);
  });

  it("does not count a lone superpowers skill as the contractor installed", async () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-handoff-contractor-lone-"));
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "contractor" }));
    writeUnitSkills(root, ["superpowers"]);
    vi.spyOn(planMod, "planOutcome").mockResolvedValue(superpowersPlan(root));
    const report = await buildHandoff("Add a settings button", { cwd: root, localOnly: true });
    expect(report.workflow[0]).toMatchObject({ type: "contractor", installed: false });
    expect(report.checklist).toContain("ezy install superpowers --source obra/superpowers");
  });

  it("names the missing skills when the contractor is installed only in part", async () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-handoff-contractor-partial-"));
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "contractor" }));
    writeUnitSkills(root, ["using-superpowers", "brainstorming", "writing-plans", "test-driven-development"]);
    vi.spyOn(planMod, "planOutcome").mockResolvedValue(superpowersPlan(root));
    const report = await buildHandoff("Add a settings button", { cwd: root, localOnly: true });
    const stage = report.workflow[0];
    expect(stage).toMatchObject({ type: "contractor", installed: false });
    expect(stage?.type === "contractor" ? stage.missingSkills : undefined).toContain("subagent-driven-development");
    expect(report.prompt).toContain("Its install is incomplete (missing: executing-plans, subagent-driven-development");
    expect(report.prompt).toContain("it installs the contractor whole");
  });

  it("prints the heuristic basis and defaults uncovered/excluded on the query path", () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-handoff-qp-"));
    const report = composeHandoffFromItems("x", { recommended: [], optional: [] }, { cwd: root });
    expect(report.uncovered).toEqual([]);
    expect(report.excluded).toEqual([]);
    const text = formatHandoff(report);
    expect(text).toContain("Basis: heuristic fallback — run ezy brief for a researched plan");
    expect(text).not.toContain("Excluded");
    expect(text).not.toContain("Uncovered");
  });

  it("dedupes duplicate recommended skill names (keeps preferred item)", () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-handoff-dedupe-"));
    const report = composeHandoffFromItems("x", {
      recommended: [
        { hit: { id: "remote:a/b/skill-a", path: null, name: "skill-a", source: "a/b", sourceKind: "skills.sh", description: "", url: null, score: 5, installs: 10, installedLocally: false }, reason: "low" },
        { hit: { id: "remote:a/b/skill-a", path: null, name: "Skill-A", source: "a/b", sourceKind: "skills.sh", description: "", url: null, score: 9, installs: 100, installedLocally: false }, reason: "better" },
      ],
      optional: [
        { hit: { id: "remote:a/b/skill-a", path: null, name: "skill-a", source: "a/b", sourceKind: "skills.sh", description: "", url: null, score: 1, installs: 1, installedLocally: false }, reason: "dup optional" },
      ],
    }, { cwd: root });
    expect(report.skills.filter((s) => s.name.toLowerCase() === "skill-a")).toHaveLength(1);
    expect(report.skills[0]?.reason).toContain("better");
  });

  it("lists install lines for every missing recommended skill (6 required picks)", () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-handoff-six-"));
    const recommended = ["a", "b", "c", "d", "e", "f"].map((n) => ({
      hit: {
        id: `remote:o/r/${n}-skill`,
        path: null,
        name: `${n}-skill`,
        source: "o/r",
        sourceKind: "skills.sh" as const,
        description: "",
        url: null,
        score: 9,
        installs: null,
        installedLocally: false,
      },
      reason: "r",
    }));
    const report = composeHandoffFromItems("x", { recommended, optional: [] }, { cwd: root });
    expect(report.checklist.filter((c) => c.startsWith("ezy install "))).toHaveLength(6);
  });

  it("includes R12 productProfile and R13 stages in handoff and prompt", async () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-handoff-r12r13-"));
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "r12r13" }));
    const brief: Brief = {
      version: 1,
      outcome: "Build a website",
      taskType: "greenfield",
      requirements: [{ id: "web", label: "Website", priority: "required", why: "core", searchTerms: ["website"] }],
      exclusions: [],
      research: [],
      productProfile: {
        intent: "Build a website",
        projectMode: "greenfield",
        decisions: [{ id: "framework", value: "Next.js", state: "delegated", rationale: "User delegated" }],
        assumptions: [],
        openQuestions: [{ id: "deploy", question: "Deploy where?", blocking: false }],
      },
      stages: [{ id: "s1", title: "Clarify", objective: "Resolve profile", dependsOn: [], checkpoint: "profile approved" }],
    };
    const report = await buildHandoff("Build a website", { cwd: root, localOnly: true, brief });
    expect(report.productProfile?.projectMode).toBe("greenfield");
    expect(report.stages?.[0]?.id).toBe("s1");
    expect(report.prompt).toContain("CONTEXT");
    expect(report.prompt).toContain("WORKFLOW");
    const text = formatHandoff(report);
    expect(text).toContain("Clarification");
    expect(text).toContain("Stages");
  });
});

describe("contractor availability from the host", () => {
  function superpowersItems() {
    return {
      recommended: [],
      optional: [],
      contractors: [
        {
          contractor: SUPERPOWERS_CONTRACTOR,
          reason: 'Task type "feature" matches superpowers workflow scope',
        },
      ],
    };
  }

  function emptyProject(prefix: string): string {
    const root = mkdtempSync(join(tmpdir(), prefix));
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "host" }));
    return root;
  }

  function writeSkill(dir: string, name: string): void {
    mkdirSync(join(dir, name), { recursive: true });
    writeFileSync(join(dir, name, "SKILL.md"), `---\nname: ${name}\ndescription: x\n---\n`);
  }

  const members = SUPERPOWERS_CONTRACTOR.memberSkills ?? [];

  it("declares the superpowers member skills", () => {
    expect(members).toEqual(["brainstorming", "writing-plans", "test-driven-development"]);
  });

  it("treats a contractor as host-provided when its member skills are declared by the host", () => {
    const root = emptyProject("ezy-host-declared-");
    const report = composeHandoffFromItems("Add a settings button", superpowersItems(), {
      cwd: root,
      homeDir: root,
      hostSkills: [...members, "unrelated-skill"],
    });
    expect(report.workflow[0]).toMatchObject({
      type: "contractor",
      installed: true,
      availability: "host",
    });
    expect(report.checklist.join("\n")).not.toContain("ezy install superpowers");
    expect(report.prompt).toMatch(/provided by your host agent/i);
    expect(report.prompt).toContain("brainstorming, writing-plans, test-driven-development");
    expect(report.prompt).not.toContain("ezy install superpowers");
    expect(formatHandoff(report)).toMatch(/host-provided/);
  });

  it("treats a contractor as host-provided when its member skills are in ~/.claude/skills", () => {
    const root = emptyProject("ezy-host-claude-");
    const home = mkdtempSync(join(tmpdir(), "ezy-home-"));
    for (const m of members) writeSkill(join(home, ".claude", "skills"), m);
    const report = composeHandoffFromItems("Add a settings button", superpowersItems(), {
      cwd: root,
      homeDir: home,
      hostSkills: [],
    });
    expect(report.workflow[0]).toMatchObject({ availability: "host", installed: true });
    expect(report.checklist.join("\n")).not.toContain("ezy install superpowers");
  });

  it("treats a contractor as host-provided when its member skills are in ~/.agents/skills", () => {
    const root = emptyProject("ezy-host-agents-");
    const home = mkdtempSync(join(tmpdir(), "ezy-home-"));
    for (const m of members) writeSkill(join(home, ".agents", "skills"), m);
    const report = composeHandoffFromItems("Add a settings button", superpowersItems(), {
      cwd: root,
      homeDir: home,
      hostSkills: [],
    });
    expect(report.workflow[0]).toMatchObject({ availability: "host" });
  });

  it("treats a contractor installed whole in the project as local", () => {
    const root = emptyProject("ezy-host-local-unit-");
    for (const m of contractorUnitSkills(SUPERPOWERS_CONTRACTOR)) writeSkill(join(root, ".agents", "skills"), m);
    const report = composeHandoffFromItems("Add a settings button", superpowersItems(), {
      cwd: root,
      homeDir: root,
      hostSkills: [],
    });
    expect(report.workflow[0]).toMatchObject({ availability: "local", installed: true });
    expect(report.checklist.join("\n")).not.toContain("ezy install superpowers");
  });

  it("does not count only the member skills in the project as a local install", () => {
    const root = emptyProject("ezy-host-local-members-");
    const home = mkdtempSync(join(tmpdir(), "ezy-home-empty-"));
    for (const m of members) writeSkill(join(root, ".agents", "skills"), m);
    const report = composeHandoffFromItems("Add a settings button", superpowersItems(), {
      cwd: root,
      homeDir: home,
      hostSkills: [],
    });
    const stage = report.workflow[0];
    expect(stage).toMatchObject({ availability: "missing", installed: false });
    expect(stage?.type === "contractor" ? stage.missingSkills : undefined).toContain("using-superpowers");
    expect(report.checklist).toContain("ezy install superpowers --source obra/superpowers");
  });

  it("stays missing when only some member skills are available", () => {
    const root = emptyProject("ezy-host-partial-");
    const report = composeHandoffFromItems("Add a settings button", superpowersItems(), {
      cwd: root,
      homeDir: root,
      hostSkills: ["brainstorming"],
    });
    expect(report.workflow[0]).toMatchObject({ availability: "missing", installed: false });
    expect(report.checklist).toContain("ezy install superpowers --source obra/superpowers");
  });

  it("reads host skills from EZY_HOST_SKILLS when none are passed", () => {
    const root = emptyProject("ezy-host-env-");
    vi.stubEnv("EZY_HOST_SKILLS", ` ${members.join(" , ")} `);
    try {
      const report = composeHandoffFromItems("Add a settings button", superpowersItems(), {
        cwd: root,
        homeDir: root,
      });
      expect(report.workflow[0]).toMatchObject({ availability: "host" });
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("does not change the contractor's trust metadata when host-provided", () => {
    const root = emptyProject("ezy-host-trust-");
    const report = composeHandoffFromItems("Add a settings button", superpowersItems(), {
      cwd: root,
      homeDir: root,
      hostSkills: members,
    });
    expect(report.contractors[0]?.contractor.trustTier).toBe("approved-community");
    expect(report.contractors[0]?.contractor.reviewState).toBe("reviewed");
  });

  it("treats a host-declared deep-research skill as host-provided", () => {
    const root = emptyProject("ezy-host-research-");
    const report = composeHandoffFromItems(
      "Compare vector databases",
      {
        recommended: [],
        optional: [],
        contractors: [{ contractor: DEEP_RESEARCH_CONTRACTOR, reason: "research" }],
      },
      { cwd: root, homeDir: root, hostSkills: ["deep-research"] },
    );
    expect(report.workflow[0]).toMatchObject({ availability: "host" });
    expect(report.checklist.join("\n")).not.toContain("Requires host skill");
  });
});

describe("strict handoff (Step 7 / decision E)", () => {
  const ORDER = ["TASK", "SETTLED", "DONE WHEN", "DO NOT CHANGE", "SKILLS", "WORKFLOW", "CONTEXT", "RULES", "FINISH"];

  function sections(prompt: string): string[] {
    const set = new Set(ORDER);
    return prompt.split("\n").filter((line) => set.has(line));
  }

  it("prints strict section order; RULES and FINISH always; no Optional in prompt", () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-strict-"));
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "x" }));
    const report = composeHandoffFromItems("x", { recommended: [], optional: [], productProfile: { intent: "x", projectMode: "greenfield", decisions: [], assumptions: [], openQuestions: [] } }, { cwd: root });
    const order = sections(report.prompt);
    expect(order).toEqual(ORDER.filter((s) => order.includes(s)));
    expect(order.indexOf("RULES")).toBe(order.length - 2);
    expect(order.indexOf("FINISH")).toBe(order.length - 1);
    expect(report.prompt).toContain("RULES");
    expect(report.prompt).toContain("FINISH");
    expect(report.prompt).not.toContain("Optional");
    expect(report.prompt).not.toContain("Optional (only if needed)");
    const promptOnly = formatHandoffPromptOnly(report);
    expect(promptOnly).not.toContain("Optional");
    // FULL strict order when all present:
    const full = composeHandoffFromItems(
      "x",
      {
        recommended: [{ hit: { name: "a", source: "x", sourceKind: "local", id: "a", description: "", url: null, score: 1, installs: null, installedLocally: true, path: null }, reason: "" }],
        optional: [],
        research: [{ kind: "project", finding: "x", source: null }],
        requirements: [{ id: "r1", label: "R", priority: "required", why: "", searchTerms: [] }],
        productProfile: { intent: "x", projectMode: "greenfield", decisions: [{ id: "d", value: "v", state: "specified" }], assumptions: [], openQuestions: [] },
      },
      { cwd: root },
    );
    // add contractor? workflow owner can come from recommended; DO NOT CHANGE omitted if no anchored gates. Order still matches filtered.
    expect(sections(full.prompt)).toEqual(ORDER.filter((s) => sections(full.prompt).includes(s)));
  });

  it("RULES text exactly as decision E (six rules)", () => {
    const report = composeHandoffFromItems("x", { recommended: [], optional: [] }, { cwd: process.cwd() });
    expect(report.prompt).toContain(
      [
        "RULES",
        "1. Use exactly the skills listed, at the stage listed. No others.",
        "2. Do not swap, skip or add a skill because you prefer another.",
        "3. If a listed skill does not fit, stop and tell the person why. Do not continue with your own choice.",
        "4. Do not change anything in DO NOT CHANGE.",
        "5. When you hand work to a subagent, copy DO NOT CHANGE and RULES into its instructions.",
        "6. Done means `ezy verify --run` printed PASS. Never say \"done\" yourself.",
      ].join("\n"),
    );
    expect(report.prompt).toContain("FINISH\nrun `ezy verify \"x\" --brief .ezy/brief.json --run`; on FAIL, fix what it names and run it again");
  });

  it("SETTLED from specified/delegated only; DONE WHEN required + check or manual; contractor/no-other contradiction gone", () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-strict-settled-"));
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "x" }));
    const report = composeHandoffFromItems(
      "x",
      {
        recommended: [],
        optional: [],
        requirements: [
          { id: "a", label: "A", priority: "required", why: "", searchTerms: [], check: { command: ["pnpm", "vitest", "run", "a.test.ts"] } },
          { id: "b", label: "B", priority: "required", why: "", searchTerms: [] },
          { id: "c", label: "C", priority: "optional", why: "", searchTerms: [], check: { command: ["x"] } },
        ],
        productProfile: {
          intent: "x",
          projectMode: "greenfield",
          decisions: [
            { id: "i", value: "1", state: "inferred" },
            { id: "s", value: "S", state: "specified" },
            { id: "d", value: "D", state: "delegated", rationale: "you choose", alternatives: ["E"] },
          ],
          assumptions: [],
          openQuestions: [],
        },
      },
      { cwd: root },
    );
    expect(report.prompt).toContain("- s: S [specified]; do not ask again");
    expect(report.prompt).toContain("- d: D [delegated]; do not ask again; rationale: you choose; alternatives: E");
    expect(report.prompt).not.toContain("- i:");
    expect(report.prompt).toContain('- A; check command: ["pnpm","vitest","run","a.test.ts"]');
    expect(report.prompt).toContain("- B; (no check: manual)");
    expect(report.prompt).not.toContain("- C;");
  });

  it("DO NOT CHANGE lists anchored gates from readAnchoredGates", () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-anchor-handoff-"));
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "x" }));
    mkdirSync(join(root, ".ezy"), { recursive: true });
    execSync("git init -b main", { cwd: root, stdio: "ignore" });
    execSync('git config user.email "t@t.com"', { cwd: root, stdio: "ignore" });
    execSync('git config user.name "t"', { cwd: root, stdio: "ignore" });
    writeFileSync(join(root, "keep.txt"), "x", "utf8");
    writeFileSync(
      join(root, ".ezy", "gates.json"),
      JSON.stringify({ version: 1, gates: [{ id: "file:keep.txt", kind: "file", path: "keep.txt", sha256: "abc", approvedAt: new Date().toISOString(), approvedBy: "t" }] }),
      "utf8",
    );
    execSync("git add .", { cwd: root, stdio: "ignore" });
    execSync('git commit -m init', { cwd: root, stdio: "ignore" });
    const report = composeHandoffFromItems("x", { recommended: [], optional: [] }, { cwd: root });
    expect(report.prompt).toContain("DO NOT CHANGE");
    expect(report.prompt).toContain("- file: keep.txt");
  });

  it("an unreadable gates.json is shown in DO NOT CHANGE, never dropped", () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-bad-gates-"));
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "x" }));
    mkdirSync(join(root, ".ezy"), { recursive: true });
    execSync("git init -b main", { cwd: root, stdio: "ignore" });
    execSync('git config user.email "t@t.com"', { cwd: root, stdio: "ignore" });
    execSync('git config user.name "t"', { cwd: root, stdio: "ignore" });
    writeFileSync(join(root, ".ezy", "gates.json"), JSON.stringify({ version: 1, gates: [{ id: "file:a", kind: "file", path: "a" }] }), "utf8");
    execSync("git add .", { cwd: root, stdio: "ignore" });
    execSync("git commit -m init", { cwd: root, stdio: "ignore" });
    const report = composeHandoffFromItems("x", { recommended: [], optional: [] }, { cwd: root });
    expect(report.prompt).toContain("DO NOT CHANGE");
    expect(report.prompt).toContain("could not be read");
    expect(report.prompt).toContain("Stop and tell the person before changing any file.");
  });

  it("no gates.json at all → no DO NOT CHANGE section and no warning", () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-no-gates-"));
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "x" }));
    execSync("git init -b main", { cwd: root, stdio: "ignore" });
    execSync('git config user.email "t@t.com"', { cwd: root, stdio: "ignore" });
    execSync('git config user.name "t"', { cwd: root, stdio: "ignore" });
    execSync("git add .", { cwd: root, stdio: "ignore" });
    execSync("git commit -m init", { cwd: root, stdio: "ignore" });
    const report = composeHandoffFromItems("x", { recommended: [], optional: [] }, { cwd: root });
    expect(report.prompt).not.toContain("DO NOT CHANGE\n");
    expect(report.prompt).not.toContain("could not be read");
  });
});

describe("workflow stage contract (decision E: input, output, gate)", () => {
  const checked = { id: "login", label: "Login page", priority: "required" as const, why: "", searchTerms: [], check: { command: ["npm", "test"] } };
  const manual = { id: "style", label: "Styled form", priority: "required" as const, why: "", searchTerms: [] };
  const skillHit = { name: "auth", source: "x/auth", sourceKind: "local" as const, id: "auth", description: "", url: null, score: 1, installs: null, installedLocally: true, path: null };

  function root(): string {
    const r = mkdtempSync(join(tmpdir(), "ezy-stage-"));
    writeFileSync(join(r, "package.json"), JSON.stringify({ name: "x" }));
    return r;
  }

  it("each stage names input, output and a gate from its own DONE WHEN items", () => {
    const report = composeHandoffFromItems(
      "x",
      {
        recommended: [{ hit: skillHit, reason: "r" }],
        optional: [],
        requirements: [checked, manual],
        coversByName: new Map([["auth", ["login"]]]),
        uncovered: [{ id: "style", label: "Styled form", rationale: "make it look right", priority: "required" }],
      },
      { cwd: root() },
    );
    const wf = report.prompt.slice(report.prompt.indexOf("WORKFLOW"), report.prompt.indexOf("\nRULES"));
    expect(wf).toContain("1. Skill auth");
    expect(wf).toContain("   Input: TASK, SETTLED, DONE WHEN and DO NOT CHANGE above");
    expect(wf).toContain("   Output: Login page");
    expect(wf).toContain("   Gate: the DONE WHEN checks for Login page pass (run them); then stage 2");
    expect(wf).toContain("2. Uncovered — Styled form");
    expect(wf).toContain("   Input: the result of stage 1");
    expect(wf).toContain("   Output: Styled form");
    expect(wf).toContain("   Gate: Styled form shown to the person (no check: manual); then FINISH");
  });

  it("a contractor followed by other stages owns the plan; the later stages own the checks", () => {
    const report = composeHandoffFromItems(
      "x",
      {
        recommended: [],
        optional: [],
        requirements: [checked],
        contractors: [{ contractor: SUPERPOWERS_CONTRACTOR, reason: "feature" }],
        uncovered: [{ id: "login", label: "Login page", rationale: "build it", priority: "required" }],
      },
      { cwd: root(), hostSkills: [], homeDir: root() },
    );
    expect(report.prompt).toContain("   Output: a plan from its own process that covers every DONE WHEN item");
    expect(report.prompt).toContain("   Gate: the plan names every DONE WHEN item; then stage 2");
    expect(report.prompt).toContain("   Gate: the DONE WHEN checks for Login page pass (run them); then FINISH");
  });

  it("a contractor that is the only stage must pass every DONE WHEN item", () => {
    const report = composeHandoffFromItems(
      "x",
      { recommended: [], optional: [], requirements: [checked, manual], contractors: [{ contractor: SUPERPOWERS_CONTRACTOR, reason: "feature" }] },
      { cwd: root(), hostSkills: [], homeDir: root() },
    );
    expect(report.prompt).toContain("   Output: its own plan and the work for the whole TASK");
    expect(report.prompt).toContain(
      "   Gate: the DONE WHEN checks for Login page pass (run them) and Styled form shown to the person (no check: manual); then FINISH",
    );
  });
});
