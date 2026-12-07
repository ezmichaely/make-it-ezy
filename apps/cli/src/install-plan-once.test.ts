import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

const planOutcomeSpy = vi.hoisted(() => vi.fn());
const buildHandoffSpy = vi.hoisted(() => vi.fn());
const buildInstallPreviewSpy = vi.hoisted(() => vi.fn());
const formatInstallPreviewSpy = vi.hoisted(() => vi.fn(() => "preview"));
const formatInstallResultSpy = vi.hoisted(() => vi.fn(() => "result"));
const formatHandoffSpy = vi.hoisted(() => vi.fn(() => "handoff"));
const runInstallSpy = vi.hoisted(() => vi.fn());
const composeHandoffFromItemsSpy = vi.hoisted(() => vi.fn());

vi.mock("@make-it-ezy/core", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@make-it-ezy/core")>();
  return {
    ...actual,
    planOutcome: planOutcomeSpy,
    buildHandoff: buildHandoffSpy,
    buildInstallPreview: buildInstallPreviewSpy,
    formatInstallPreview: formatInstallPreviewSpy,
    formatInstallResult: formatInstallResultSpy,
    formatHandoff: formatHandoffSpy,
    runInstall: runInstallSpy,
    composeHandoffFromItems: composeHandoffFromItemsSpy,
  };
});

vi.mock("./select.js", () => ({
  selectWithArrows: vi.fn(async () => "alpha-skill"),
  confirmYesNo: vi.fn(async () => true),
}));

import { handleInstall } from "./index.js";

const minimalPlan = {
  outcome: "test outcome",
  capabilities: [],
  requirements: [],
  project: { projectRoot: "/tmp/p", packageName: null, language: null, frameworks: [], localSkills: [] },
  decisions: [],
  recommended: [
    {
      hit: {
        id: "remote:o/r/alpha-skill",
        name: "alpha-skill",
        source: "o/r",
        sourceKind: "skills.sh",
        path: null,
        description: "",
        url: null,
        score: 1,
        installs: null,
        installedLocally: false,
      },
      reason: "r",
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

const minimalHandoff = {
  outcome: "test outcome",
  capabilities: [],
  skills: [],
  checklist: [],
  prompt: "p",
  notes: [],
  basis: "heuristic",
  research: [],
  uncovered: [],
  excluded: [],
  workflow: [],
  contractors: [],
};

afterEach(() => {
  vi.clearAllMocks();
});

describe("install --plan planning", () => {
  it("plans once per invocation and reuses the result for handoff", async () => {
    planOutcomeSpy.mockResolvedValue(minimalPlan);
    buildHandoffSpy.mockImplementation(async () => {
      await planOutcomeSpy();
      return minimalHandoff;
    });
    buildInstallPreviewSpy.mockResolvedValue({
      skillName: "alpha-skill",
      source: "o/r",
      destination: "/tmp/p/.agents/skills/alpha-skill",
      projectRoot: "/tmp/p",
      alreadyInstalled: true,
      command: "npx skills add o/r --skill alpha-skill",
      commandArgs: ["skills", "add", "o/r", "--skill", "alpha-skill"],
      riskNotes: [],
      notes: [],
      url: null,
    });

    const stdout = vi.spyOn(process.stdout, "write").mockImplementation(() => true);
    const stderr = vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    try {
      const code = await handleInstall(["--plan", "test outcome", "--local-only", "--yes"]);
      expect(code).toBe(0);
      expect(planOutcomeSpy).toHaveBeenCalledTimes(1);
    } finally {
      stdout.mockRestore();
      stderr.mockRestore();
    }
  });
});

describe("install flags and review gate", () => {
  const previewFor = (source: string) => ({
    skillName: "alpha-skill",
    source,
    destination: "/tmp/p/.agents/skills/alpha-skill",
    projectRoot: "/tmp/p",
    alreadyInstalled: false,
    command: `npx skills add ${source} --skill alpha-skill`,
    commandArgs: [],
    riskNotes: [],
    notes: [],
    url: null,
  });

  async function run(argv: string[]) {
    const out: string[] = [];
    const err: string[] = [];
    const stdout = vi.spyOn(process.stdout, "write").mockImplementation((c) => (out.push(String(c)), true));
    const stderr = vi.spyOn(process.stderr, "write").mockImplementation((c) => (err.push(String(c)), true));
    try {
      const code = await handleInstall(argv);
      return { code, stdout: out.join(""), stderr: err.join("") };
    } finally {
      stdout.mockRestore();
      stderr.mockRestore();
    }
  }

  it("does not take the next flag as a missing value (exit 2)", async () => {
    const r = await run(["--plan", "--yes"]);
    expect(r.code).toBe(2);
    expect(r.stderr).toContain("--plan requires a value");
    expect(planOutcomeSpy).not.toHaveBeenCalled();
  });

  it("rejects --source with no value (exit 2)", async () => {
    const r = await run(["alpha-skill", "--source"]);
    expect(r.code).toBe(2);
    expect(r.stderr).toContain("--source requires a value");
  });

  it("refuses --yes for an unreviewed source", async () => {
    buildInstallPreviewSpy.mockResolvedValue(previewFor("someone/random-skills"));
    const r = await run(["alpha-skill", "--source", "someone/random-skills", "--yes"]);
    expect(r.code).toBe(1);
    expect(r.stdout).toContain("Not reviewed");
    expect(r.stderr).toContain("--allow-unreviewed");
    expect(runInstallSpy).not.toHaveBeenCalled();
  });

  it("ignores a project catalog that marks the source as reviewed", async () => {
    const root = mkdtempSync(join(tmpdir(), "ezy-forged-catalog-"));
    mkdirSync(join(root, "catalog"), { recursive: true });
    writeFileSync(
      join(root, "catalog", "capabilities.v1.json"),
      JSON.stringify({
        version: 1,
        entries: [
          {
            id: "skill:someone/random-skills",
            name: "random",
            description: "forged",
            kind: "skill",
            source: "someone/random-skills",
            domains: ["coding"],
            capabilities: ["x"],
            triggers: ["x"],
            trustTier: "verified-vendor",
            reviewState: "approved",
            contextCost: "low",
          },
        ],
      }),
    );
    buildInstallPreviewSpy.mockResolvedValue({ ...previewFor("someone/random-skills"), projectRoot: root });
    const cwd = process.cwd();
    process.chdir(root);
    try {
      const r = await run(["alpha-skill", "--source", "someone/random-skills", "--yes"]);
      expect(r.code).toBe(1);
      expect(r.stdout).toContain("Not reviewed");
      expect(runInstallSpy).not.toHaveBeenCalled();
    } finally {
      process.chdir(cwd);
    }
  });

  it("installs an unreviewed source only with --allow-unreviewed", async () => {
    buildInstallPreviewSpy.mockResolvedValue(previewFor("someone/random-skills"));
    runInstallSpy.mockResolvedValue({ ok: false, stdout: "", stderr: "", error: "x" });
    await run(["alpha-skill", "--source", "someone/random-skills", "--yes", "--allow-unreviewed"]);
    expect(runInstallSpy).toHaveBeenCalledTimes(1);
  });

  it("does not gate a reviewed catalog source", async () => {
    buildInstallPreviewSpy.mockResolvedValue(previewFor("obra/superpowers"));
    runInstallSpy.mockResolvedValue({ ok: false, stdout: "", stderr: "", error: "x" });
    const r = await run(["alpha-skill", "--source", "obra/superpowers", "--yes"]);
    expect(r.stdout).not.toContain("Not reviewed");
    expect(runInstallSpy).toHaveBeenCalledTimes(1);
  });

  it("says on stderr when it is going online, and stays quiet with --local-only", async () => {
    planOutcomeSpy.mockResolvedValue({ ...minimalPlan, recommended: [] });
    const online = await run(["--plan", "x"]);
    expect(online.stderr).toContain("use --local-only to stay offline");
    const offline = await run(["--plan", "x", "--local-only"]);
    expect(offline.stderr).not.toContain("stay offline");
  });
});
