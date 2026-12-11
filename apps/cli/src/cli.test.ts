import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const cliEntry = join(repoRoot, "apps/cli/src/index.ts");
const tsx = join(repoRoot, "node_modules/tsx/dist/cli.mjs");
const cliPackageVersion = (JSON.parse(readFileSync(join(repoRoot, "apps/cli/package.json"), "utf8")) as { version: string }).version;

function fixtureWithSkill(skillName = "ponytail"): string {
  const root = mkdtempSync(join(tmpdir(), "ezy-cli-"));
  writeFileSync(join(root, "package.json"), JSON.stringify({ name: "cli-fixture" }));
  const skillDir = join(root, ".agents", "skills", skillName);
  mkdirSync(skillDir, { recursive: true });
  writeFileSync(
    join(skillDir, "SKILL.md"),
    `---
name: ${skillName}
description: Fixture skill for CLI tests
---

# ${skillName}
`,
  );
  writeFileSync(
    join(root, "skills-lock.json"),
    JSON.stringify({
      version: 1,
      skills: {
        [skillName]: {
          source: "example/fixture-skills",
          skillPath: `skills/${skillName}/SKILL.md`,
        },
      },
    }),
  );
  return root;
}

function runEzy(args: string[], cwd = repoRoot) {
  return spawnSync(process.execPath, [tsx, cliEntry, ...args], {
    encoding: "utf8",
    cwd,
    env: process.env,
  });
}

function gitRepoWithApprovedFile(): string {
  const dir = mkdtempSync(join(tmpdir(), "ezy-gate-verify-"));
  const git = (...args: string[]) => {
    const r = spawnSync("git", args, { cwd: dir, encoding: "utf8" });
    if (r.status !== 0) throw new Error(`git ${args.join(" ")}: ${r.stderr}`);
  };
  git("init", "-q", "-b", "main");
  git("config", "user.email", "t@example.com");
  git("config", "user.name", "Tester");
  writeFileSync(join(dir, "approved.txt"), "approved content\n");
  const approve = runEzy(["approve", "file", "approved.txt"], dir);
  if (approve.status !== 0) throw new Error(`approve failed: ${approve.stderr}`);
  git("add", ".");
  git("commit", "-q", "-m", "approve");
  git("checkout", "-q", "-b", "feature");
  return dir;
}

function verifyRecord(stdout: string): { decision: string; reasons: string[] } {
  return JSON.parse(stdout) as { decision: string; reasons: string[] };
}

function runEzyWithInput(args: string[], cwd: string, input: string) {
  return spawnSync(process.execPath, [tsx, cliEntry, ...args], { encoding: "utf8", cwd, env: process.env, input });
}

describe("ezy CLI", () => {
  it("prints help", () => {
    const result = runEzy(["--help"]);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Usage:");
    expect(result.stdout).toContain("doctor");
    expect(result.stdout).toContain("analyze");
    expect(result.stdout).toContain("search");
    expect(result.stdout).toContain("inspect");
    expect(result.stdout).toContain("recommend");
    expect(result.stdout).toContain("plan");
    expect(result.stdout).toContain("install");
    expect(result.stdout).toContain("next");
  });

  it("prints next handoff from local plan", () => {
    const cwd = fixtureWithSkill();
    const result = runEzy(["next", "Build a SaaS dashboard", "--local-only"], cwd);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Make It Ezy — next");
    expect(result.stdout).toContain("Checklist");
    expect(result.stdout).toContain("Prompt");
    expect(result.stdout).not.toMatch(/skills were executed|executed the skill/i);
  });

  it("prints compact next output with --prompt-only", () => {
    const cwd = fixtureWithSkill();
    const result = runEzy(["next", "Build a SaaS dashboard", "--local-only", "--prompt-only"], cwd);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Checklist");
    expect(result.stdout).toContain("Prompt");
    expect(result.stdout).not.toContain("Make It Ezy — next");
    const plan = runEzy(["plan", "Build a SaaS dashboard", "--prompt-only"], cwd);
    expect(plan.status).toBe(2);
  });

  it("requires a next outcome", () => {
    const result = runEzy(["next"]);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("Usage: ezy next");
  });

  it("plain install without plan/query does not print handoff block", () => {
    const cwd = fixtureWithSkill("ponytail");
    const result = runEzy(
      ["install", "ponytail", "--source", "example/fixture-skills"],
      cwd,
    );
    expect(result.status).toBe(0);
    expect(result.stdout).not.toContain("Make It Ezy — next");
  });

  it("searches local skills", () => {
    const cwd = fixtureWithSkill("ponytail");
    const result = runEzy(["search", "ponytail", "--local-only"], cwd);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Make It Ezy — search");
    expect(result.stdout).toContain("ponytail");
    expect(result.stdout).toContain("nothing was installed");
  });

  it("requires a search query", () => {
    const result = runEzy(["search"]);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("Usage: ezy search");
  });

  it("inspects a local skill", () => {
    const cwd = fixtureWithSkill("ponytail");
    const result = runEzy(["inspect", "ponytail", "--local-only"], cwd);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Make It Ezy — inspect");
    expect(result.stdout).toContain("ponytail");
    expect(result.stdout).toContain("Risk findings");
  });

  it("fails inspect for unknown skills", () => {
    const cwd = fixtureWithSkill();
    const result = runEzy(
      ["inspect", "definitely-missing-skill-xyz", "--local-only"],
      cwd,
    );
    expect(result.status).toBe(1);
    expect(result.stdout).toContain("not found locally");
  });

  it("recommends from local skills", () => {
    const cwd = fixtureWithSkill("ponytail");
    const result = runEzy(["recommend", "ponytail", "--local-only"], cwd);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Make It Ezy — recommend");
    expect(result.stdout).toContain("Recommended");
    expect(result.stdout).toContain("nothing was installed");
  });

  it("requires a recommend query", () => {
    const result = runEzy(["recommend"]);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("Usage: ezy recommend");
  });

  it("plans an outcome from local skills", () => {
    const cwd = fixtureWithSkill("ponytail");
    const result = runEzy(["plan", "Build a SaaS dashboard", "--local-only"], cwd);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Make It Ezy — plan");
    expect(result.stdout).toContain("Project");
    expect(result.stdout).toContain("Requirements");
    expect(result.stdout).toContain("no skills were installed or executed");
    expect(result.stdout).toContain(".ezy/brain.json");
  });

  it("requires a plan outcome", () => {
    const result = runEzy(["plan"]);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("Usage: ezy plan");
  });

  it("requires install target or plan/query", () => {
    const result = runEzy(["install"]);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("Usage: ezy install");
  });

  it("previews install and refuses without --yes when non-TTY", () => {
    const cwd = fixtureWithSkill();
    const result = runEzy(
      [
        "install",
        "definitely-missing-for-preview-xyz",
        "--source",
        "example/repo",
      ],
      cwd,
    );
    expect(result.status).toBe(1);
    expect(result.stdout).toContain("Make It Ezy — install preview");
    expect(result.stderr).toMatch(/--yes|Pass --yes/);
  });

  it("reports already-installed skills without --yes", () => {
    const cwd = fixtureWithSkill("ponytail");
    const result = runEzy(
      ["install", "ponytail", "--source", "example/fixture-skills"],
      cwd,
    );
    expect(result.status).toBe(0);
    expect(result.stdout).toMatch(/Already installed|already installed/i);
  });

  it("rejects unknown install flags", () => {
    const cwd = fixtureWithSkill("ponytail");
    const result = runEzy(["install", "ponytail", "--bogus"], cwd);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/unknown|unsupported|unrecognized/i);
    expect(result.stderr).toContain("--bogus");
  });

  it("rejects unknown plan and next flags instead of silently ignoring them", () => {
    const cwd = fixtureWithSkill("ponytail");
    for (const command of ["plan", "next"]) {
      const result = runEzy([command, "build a page", "--local-onyl"], cwd);
      expect(result.status).toBe(2);
      expect(result.stderr).toContain(`Unknown ${command} flag: --local-onyl`);
    }
  });

  it("runs doctor", () => {
    const result = runEzy(["doctor", "--skip-remote"]);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Node.js");
    expect(result.stdout).toContain("Status:");
  });

  it("runs analyze on this repo", () => {
    const result = runEzy(["analyze"]);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Make It Ezy");
    expect(result.stdout).toContain("Package manager");
  });

  it("lists ezy brief in help", () => {
    const result = runEzy(["--help"]);
    expect(result.stdout).toContain("ezy brief");
    expect(result.stdout).toContain("ezy brain");
  });

  it("reports stale project brain", () => {
    const cwd = fixtureWithSkill();
    const brainDir = join(cwd, ".ezy");
    mkdirSync(brainDir, { recursive: true });
    writeFileSync(
      join(brainDir, "brain.json"),
      JSON.stringify({
        version: 1,
        updatedAt: new Date().toISOString(),
        fingerprint: "stale-fingerprint",
        project: {
          projectRoot: cwd,
          packageName: "fixture",
          language: "TypeScript",
          frameworks: [],
          packageManager: "pnpm",
          localSkills: [],
        },
      }),
    );
    const result = runEzy(["brain"], cwd);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Status: stale");
  });

  it("brief prints instructions and schema", () => {
    const result = runEzy(["brief", "add stripe"], fixtureWithSkill());
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("searchTerms");
    expect(result.stdout).toContain(".ezy/brief.json");
  });

  it("plan with missing brief exits 2", () => {
    const result = runEzy(["plan", "x", "--brief", "missing.json"], fixtureWithSkill());
    expect(result.status).toBe(2);
    expect(result.stderr).toContain("Invalid brief:");
    expect(result.stderr).toContain("cannot read file");
    expect(result.stdout).not.toContain("Recommended");
  });

  it("plan and next use a relative --brief", () => {
    const cwd = fixtureWithSkill();
    writeFileSync(
      join(cwd, "brief.json"),
      JSON.stringify({
        version: 1,
        outcome: "add stripe",
        taskType: "feature",
        requirements: [
          { id: "pay", label: "Payments", priority: "required", why: "charge cards", searchTerms: ["ponytail"] },
        ],
        exclusions: [],
        research: [],
      }),
    );
    const plan = runEzy(["plan", "add stripe", "--brief", "./brief.json", "--local-only"], cwd);
    expect(plan.status).toBe(0);
    expect(plan.stdout).toContain("Basis: agent brief");
    const next = runEzy(["next", "add stripe", "--brief=./brief.json", "--local-only"], cwd);
    expect(next.status).toBe(0);
    expect(next.stdout).toContain("WORKFLOW");
    expect(next.stdout).not.toContain("Why these skills");
  });

  it("install --plan with invalid brief exits 2", () => {
    const result = runEzy(["install", "--plan", "x", "--brief", "missing.json", "--yes"], fixtureWithSkill());
    expect(result.status).toBe(2);
    expect(result.stderr).toContain("cannot read file");
    expect(result.stdout).not.toContain("Install");
  });

  it("--brief without a value exits 2", () => {
    const result = runEzy(["plan", "x", "--brief"], fixtureWithSkill());
    expect(result.status).toBe(2);
    expect(result.stderr).toContain("--brief requires a path");
    expect(result.stdout).not.toContain("Recommended");
  });

  it("--brief followed by a flag exits 2", () => {
    const result = runEzy(["plan", "x", "--brief", "--local-only"], fixtureWithSkill());
    expect(result.status).toBe(2);
    expect(result.stderr).toContain("--brief requires a path");
    const inst = runEzy(["install", "--plan", "x", "--brief"], fixtureWithSkill());
    expect(inst.status).toBe(2);
  });

  it("shows brief notes for unknown fields", () => {
    const cwd = fixtureWithSkill();
    writeFileSync(
      join(cwd, "brief.json"),
      JSON.stringify({
        version: 1,
        outcome: "add stripe",
        taskType: "feature",
        requirements: [
          { id: "pay", label: "Payments", priority: "required", why: "charge", searchTerms: ["ponytail"] },
        ],
        exclusions: [],
        research: [],
        bogusField: 1,
      }),
    );
    const plan = runEzy(["plan", "add stripe", "--brief", "brief.json", "--local-only"], cwd);
    expect(plan.status).toBe(0);
    expect(plan.stdout).toContain("ignored unknown field");
  });


  it("ezy version prints make-it-ezy@<version> and provenance", () => {
    for (const args of [["version"], ["--v"], ["-v"], ["--version"]]) {
      const result = runEzy(args, repoRoot);
      expect(result.status).toBe(0);
      const lines = result.stdout.trim().split(/\r?\n/);
      expect(lines[0]).toBe(`make-it-ezy@${cliPackageVersion}`);
      expect(result.stdout).toContain("mode:");
      expect(result.stdout).toContain("cli:");
    }
  });

  it("ezy verify records a local run and reuses OutcomeEvaluation", () => {
    const cwd = fixtureWithSkill();
    mkdirSync(join(cwd, ".ezy"), { recursive: true });
    writeFileSync(
      join(cwd, ".ezy", "brief.json"),
      JSON.stringify({
        version: 1,
        outcome: "Add ezy verify",
        taskType: "feature",
        requirements: [
          { id: "req-1", label: "Outcome is proven", priority: "required", why: "Phase 9", searchTerms: ["verify"] },
        ],
        exclusions: [],
        research: [],
      }),
    );
    writeFileSync(
      join(cwd, "evidence.json"),
      JSON.stringify({
        execution: "completed",
        testsPassed: true,
        buildPassed: true,
        checks: [{ id: "acceptance", passed: true, requirementIds: ["req-1"], origin: "person-checked" }],
      }),
    );

    const result = runEzy(["verify", "Add ezy verify", "--brief", ".ezy/brief.json", "--evidence", "evidence.json"], cwd);

    expect(result.status).toBe(0);
    expect(result.stdout).toContain('"decision": "PASS"');
    const recordsDir = join(cwd, ".ezy", "verification");
    const records = readdirSync(recordsDir);
    expect(records.length).toBe(1);
    const record = JSON.parse(readFileSync(join(recordsDir, records[0]!), "utf8")) as {
      decision: string;
      acceptanceCriteria: unknown;
      sessionId: string;
      durationMs: number;
      cliVersion: string;
      projectRoot: string;
      cwd: string;
      condition: string | null;
      git: { branch: string | null; commit: string | null; dirty: boolean | null; headMessage: string | null; changedFiles: string[] } | null;
      source: string;
      evidencePath: string | null;
      briefPath: string | null;
      packageManager: string | null;
      scriptRuns: { test: { found: boolean; ran: boolean; passed: boolean | null }; build: { found: boolean; ran: boolean; passed: boolean | null } };
    };
    expect(record.decision).toBe("PASS");
    expect((record as { manual?: boolean }).manual).toBe(true);
    expect(record.acceptanceCriteria).toEqual([
      { id: "req-1", label: "Outcome is proven", required: true },
    ]);
    expect(typeof record.sessionId).toBe("string");
    expect(typeof record.durationMs).toBe("number");
    expect(record.cliVersion).toMatch(/^0\./);
    expect(record.projectRoot).toBe(realpathSync(cwd));
    expect(record.cwd).toBe(realpathSync(cwd));
    expect(record.source).toBe("evidence-file");
    expect(record.evidencePath).toBe(realpathSync(join(cwd, "evidence.json")));
    expect(record.briefPath).toBe(realpathSync(join(cwd, ".ezy", "brief.json")));
    expect(record.packageManager).toBeNull();
    expect(record.scriptRuns.test).toEqual({ found: false, ran: false, passed: null });
    expect(record.scriptRuns.build).toEqual({ found: false, ran: false, passed: null });
    expect(record.condition).toBeNull();
    expect(record.git).toBeNull();
    expect((record as unknown as { timeBudgetMs: number | null }).timeBudgetMs).toBeNull();
    expect((record as unknown as { tokenUsage: unknown }).tokenUsage).toEqual({
      inputTokens: null,
      outputTokens: null,
      totalTokens: null,
      costUsd: null,
    });
  });

  it("ezy verify runs existing test and build scripts before evaluating outcome", () => {
    const cwd = mkdtempSync(join(tmpdir(), "ezy-verify-run-"));
    writeFileSync(
      join(cwd, "package.json"),
      JSON.stringify({
        name: "verify-run",
        scripts: {
          test: "node -e \"require('fs').writeFileSync('test-ran', '1')\"",
          build: "node -e \"require('fs').writeFileSync('build-ran', '1')\"",
        },
      }),
    );
    mkdirSync(join(cwd, ".ezy"), { recursive: true });
    writeFileSync(
      join(cwd, ".ezy", "brief.json"),
      JSON.stringify({
        version: 1,
        outcome: "Add ezy verify",
        taskType: "feature",
        requirements: [
          { id: "req-1", label: "Outcome is proven", priority: "required", why: "Phase 9", searchTerms: ["verify"] },
        ],
        exclusions: [],
        research: [],
      }),
    );

    const result = runEzy(["verify", "Add ezy verify", "--run"], cwd);

    expect(result.status).toBe(2);
    expect(result.stdout).toContain('"decision": "UNCERTAIN"');
    expect(result.stdout).toContain("requirement-specific verified evidence");
    expect(readFileSync(join(cwd, "test-ran"), "utf8")).toBe("1");
    expect(readFileSync(join(cwd, "build-ran"), "utf8")).toBe("1");

    const recordsDir = join(cwd, ".ezy", "verification");
    const records = readdirSync(recordsDir);
    expect(records).toHaveLength(1);
    const record = JSON.parse(readFileSync(join(recordsDir, records[0]!), "utf8")) as {
      source: string;
      projectRoot: string;
      cliVersion: string;
      packageManager: string | null;
      scriptRuns: { test: { found: boolean; ran: boolean; passed: boolean | null }; build: { found: boolean; ran: boolean; passed: boolean | null } };
    };
    expect(record.source).toBe("existing-tests-and-build");
    expect(record.projectRoot).toBe(realpathSync(cwd));
    expect(record.cliVersion).toMatch(/^0\./);
    expect(record.packageManager).toBeTruthy();
    expect(record.scriptRuns.test).toEqual({ found: true, ran: true, passed: true });
    expect(record.scriptRuns.build).toEqual({ found: true, ran: true, passed: true });
  });

  it("ezy verify treats unmapped passing checks as supporting evidence only", () => {
    const cwd = fixtureWithSkill();
    mkdirSync(join(cwd, ".ezy"), { recursive: true });
    writeFileSync(
      join(cwd, ".ezy", "brief.json"),
      JSON.stringify({
        version: 1,
        outcome: "Add ezy verify",
        taskType: "feature",
        requirements: [
          { id: "req-1", label: "Outcome is proven", priority: "required", why: "Phase 9", searchTerms: ["verify"] },
        ],
        exclusions: [],
        research: [],
      }),
    );
    writeFileSync(
      join(cwd, "evidence.json"),
      JSON.stringify({
        execution: "completed",
        testsPassed: true,
        buildPassed: true,
        checks: [{ id: "generic", passed: true }],
      }),
    );

    const result = runEzy(["verify", "Add ezy verify", "--brief", ".ezy/brief.json", "--evidence", "evidence.json"], cwd);
    expect(result.status).toBe(2);
    expect(result.stdout).toContain('"decision": "UNCERTAIN"');
    expect(result.stdout).toContain("requirement-specific verified evidence");
  });

  it("ezy verify records optional token/time budget metrics from flags and evidence", () => {
    const cwd = fixtureWithSkill();
    mkdirSync(join(cwd, ".ezy"), { recursive: true });
    writeFileSync(
      join(cwd, ".ezy", "brief.json"),
      JSON.stringify({
        version: 1,
        outcome: "Add ezy verify",
        taskType: "feature",
        requirements: [{ id: "req-1", label: "Outcome is proven", priority: "required", why: "Phase 9", searchTerms: ["verify"] }],
        exclusions: [],
        research: [],
      }),
    );
    writeFileSync(
      join(cwd, "evidence.json"),
      JSON.stringify({
        execution: "completed",
        testsPassed: true,
        buildPassed: true,
        checks: [{ id: "acceptance", passed: true, requirementIds: ["req-1"], origin: "person-checked" }],
        timeBudgetMs: 60000,
        tokenUsage: { inputTokens: 100, outputTokens: 50, costUsd: 0.01 },
      }),
    );

    const result = runEzy([
      "verify", "Add ezy verify", "--brief", ".ezy/brief.json", "--evidence", "evidence.json",
      "--token-output", "75", "--total-tokens", "175",
    ], cwd);
    expect(result.status).toBe(0);
    const records = readdirSync(join(cwd, ".ezy", "verification"));
    const record = JSON.parse(readFileSync(join(cwd, ".ezy", "verification", records[0]!), "utf8")) as {
      timeBudgetMs: number | null;
      tokenUsage: { inputTokens: number | null; outputTokens: number | null; totalTokens: number | null; costUsd: number | null };
    };
    expect(record.timeBudgetMs).toBe(60000);
    expect(record.tokenUsage).toEqual({
      inputTokens: 100,
      outputTokens: 75, // flag overrides evidence
      totalTokens: 175,  // flag overrides computed/evidence
      costUsd: 0.01,
    });
  });

  it("ezy verify captures git attribution and condition", () => {
    const cwd = fixtureWithSkill();
    mkdirSync(join(cwd, ".ezy"), { recursive: true });
    writeFileSync(
      join(cwd, ".ezy", "brief.json"),
      JSON.stringify({
        version: 1,
        outcome: "Add ezy verify",
        taskType: "feature",
        requirements: [
          { id: "req-1", label: "Outcome is proven", priority: "required", why: "Phase 9", searchTerms: ["verify"] },
        ],
        exclusions: [],
        research: [],
      }),
    );
    writeFileSync(
      join(cwd, "evidence.json"),
      JSON.stringify({
        execution: "completed",
        testsPassed: true,
        buildPassed: true,
        checks: [{ id: "acceptance", passed: true, requirementIds: ["req-1"], origin: "person-checked" }],
      }),
    );
    spawnSync("git", ["init", "-b", "main"], { cwd, stdio: "ignore" });
    spawnSync("git", ["config", "user.email", "test@test"], { cwd, stdio: "ignore" });
    spawnSync("git", ["config", "user.name", "test"], { cwd, stdio: "ignore" });
    spawnSync("git", ["add", "."], { cwd, stdio: "ignore" });
    spawnSync("git", ["commit", "-m", "init"], { cwd, stdio: "ignore" });

    const result = runEzy(["verify", "Add ezy verify", "--brief", ".ezy/brief.json", "--evidence", "evidence.json", "--condition", "baseline"], cwd);
    expect(result.status).toBe(0);
    const records = readdirSync(join(cwd, ".ezy", "verification"));
    const record = JSON.parse(readFileSync(join(cwd, ".ezy", "verification", records[0]!), "utf8")) as {
      condition: string | null;
      git: { branch: string | null; commit: string | null; dirty: boolean | null; headMessage: string | null; changedFiles: string[] } | null;
    };
    expect(record.condition).toBe("baseline");
    expect(record.git?.branch).toBe("main");
    expect(record.git?.commit).toMatch(/^[0-9a-f]{40}$/);
    expect(record.git?.dirty).toBe(false);
    expect(record.git?.headMessage).toBe("init");
    expect(Array.isArray(record.git?.changedFiles)).toBe(true);
  });

  it("ezy compare reports concise delta between two run records", () => {
    const cwd = mkdtempSync(join(tmpdir(), "ezy-compare-"));
    const a = join(cwd, "a.json");
    const b = join(cwd, "b.json");
    writeFileSync(a, JSON.stringify({ runId: "a1", decision: "PASS", durationMs: 100, condition: "baseline", source: "evidence-file", verification: { testsPassed: true, buildPassed: true, checks: [{ id: "c1", passed: true }] }, git: { branch: "main", commit: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" } }));
    writeFileSync(b, JSON.stringify({ runId: "b2", decision: "FAIL", durationMs: 160, condition: "ezy", source: "existing-tests-and-build", verification: { testsPassed: false, buildPassed: true, checks: [] }, git: { branch: "feat", commit: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb" } }));
    const result = runEzy(["compare", a, b, "--json"], cwd);
    expect(result.status).toBe(0);
    const report = JSON.parse(result.stdout) as { delta: { durationMs: number; decisionChanged: boolean } };
    expect(report.delta.durationMs).toBe(60);
    expect(report.delta.decisionChanged).toBe(true);
  });

  it("ezy verify export writes a deterministic metrics export file", () => {
    const cwd = mkdtempSync(join(tmpdir(), "ezy-export-"));
    const dir = join(cwd, ".ezy", "verification");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "b.json"), JSON.stringify({
      version: 1, runId: "run-b", startedAt: "2026-01-02T00:00:00.000Z", endedAt: "2026-01-02T00:00:01.000Z",
      decision: "FAIL", durationMs: 1000, timeBudgetMs: 5000,
      tokenUsage: { inputTokens: 10, outputTokens: 20, totalTokens: 30, costUsd: null },
      verification: { testsPassed: false, buildPassed: true, checks: [] },
    }));
    writeFileSync(join(dir, "a.json"), JSON.stringify({
      version: 1, runId: "run-a", startedAt: "2026-01-01T00:00:00.000Z", endedAt: "2026-01-01T00:00:01.000Z",
      decision: "PASS", durationMs: 500, timeBudgetMs: null,
      tokenUsage: { inputTokens: null, outputTokens: null, totalTokens: null, costUsd: null },
      verification: { testsPassed: true, buildPassed: true, checks: [{ id: "c1", passed: true }] },
    }));

    const out = join(cwd, "metrics.json");
    const result = runEzy(["verify", "export", "--out", out], cwd);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Exported 2 verification record(s)");

    const exported = JSON.parse(readFileSync(out, "utf8")) as {
      schemaVersion: number;
      kind: string;
      sourceDir: string;
      recordCount: number;
      records: { runId: string; timeBudgetMs: number | null; tokenUsage: { totalTokens: number | null } }[];
    };
    expect(exported.schemaVersion).toBe(1);
    expect(exported.kind).toBe("ezy.verify.metrics-export");
    expect(exported.sourceDir).toBe(".ezy/verification");
    expect(exported.recordCount).toBe(2);
    expect(exported.records.map((r) => r.runId)).toEqual(["run-a", "run-b"]);
    expect(exported.records[1]?.timeBudgetMs).toBe(5000);
    expect(exported.records[1]?.tokenUsage.totalTokens).toBe(30);
  });

  it("ezy verify export returns clean errors for bad args/records and skips stray files", () => {
    const dir = mkdtempSync(join(tmpdir(), "ezy-export-bad-"));
    const bad = runEzy(["verify", "export", "--out", "--dir", dir], dir);
    expect(bad.status).toBe(2);
    expect(bad.stderr).toContain("--out requires a path value");

    const missing = runEzy(["verify", "export", "--out", join(dir, "out.json"), "--dir", join(dir, "nope")], dir);
    expect(missing.status).toBe(1);
    expect(missing.stderr).toContain("Verification directory not found");

    mkdirSync(join(dir, ".ezy", "verification"), { recursive: true });
    writeFileSync(join(dir, ".ezy", "verification", "bad.json"), "{not json", "utf8");
    const invalid = runEzy(["verify", "export", "--out", join(dir, "out.json")], dir);
    expect(invalid.status).toBe(0);
    expect(invalid.stderr).toContain("Skipping non-record file");
  });

  it("ezy verify records retry linkage metadata", () => {
    const cwd = fixtureWithSkill();
    mkdirSync(join(cwd, ".ezy"), { recursive: true });
    writeFileSync(
      join(cwd, ".ezy", "brief.json"),
      JSON.stringify({
        version: 1,
        outcome: "Add ezy verify",
        taskType: "feature",
        requirements: [{ id: "req-1", label: "Outcome is proven", priority: "required", why: "Phase 9", searchTerms: ["verify"] }],
        exclusions: [],
        research: [],
      }),
    );
    writeFileSync(
      join(cwd, "evidence.json"),
      JSON.stringify({
        execution: "completed",
        testsPassed: true,
        buildPassed: true,
        checks: [{ id: "acceptance", passed: true, requirementIds: ["req-1"], origin: "person-checked" }],
      }),
    );

    const first = runEzy(["verify", "Add ezy verify", "--brief", ".ezy/brief.json", "--evidence", "evidence.json"], cwd);
    expect(first.status).toBe(0);
    const recordsDir = join(cwd, ".ezy", "verification");
    const firstRecord = JSON.parse(readFileSync(join(recordsDir, readdirSync(recordsDir)[0]!), "utf8")) as { runId: string; attempt: number; previousRunId: string | null };
    expect(firstRecord.attempt).toBe(1);
    expect(firstRecord.previousRunId).toBeNull();

    const second = runEzy([
      "verify", "Add ezy verify", "--brief", ".ezy/brief.json", "--evidence", "evidence.json",
      "--retry-of", firstRecord.runId, "--retry-reason", "flaky env", "--interrupted",
    ], cwd);
    expect(second.status).toBe(0);
    const files = readdirSync(recordsDir);
    expect(files).toHaveLength(2);
    const secondRecord = JSON.parse(readFileSync(join(recordsDir, files.find((f) => !f.includes(firstRecord.runId)) ?? files[1]!), "utf8")) as { attempt: number; previousRunId: string | null; retryReason: string | null; interrupted: boolean | null };
    expect(secondRecord.attempt).toBe(2);
    expect(secondRecord.previousRunId).toBe(firstRecord.runId);
    expect(secondRecord.retryReason).toBe("flaky env");
    expect(secondRecord.interrupted).toBe(true);
  });

  it("verify returns clean error for invalid evidence JSON", () => {
    const cwd = fixtureWithSkill();
    writeFileSync(join(cwd, "bad-evidence.json"), "{not json", "utf8");
    const result = runEzy(["verify", "Do thing", "--evidence", "bad-evidence.json", "--no-run"], cwd);
    expect(result.status).toBe(2);
    expect(result.stderr).toContain("Invalid evidence JSON");
    expect(result.stderr).toContain("bad-evidence.json");
    expect(result.stderr).not.toContain("SyntaxError: Unexpected token");
  });

  it("verify returns clean error for missing evidence file", () => {
    const cwd = fixtureWithSkill();
    const result = runEzy(["verify", "Do thing", "--evidence", "missing.json", "--no-run"], cwd);
    expect(result.status).toBe(2);
    expect(result.stderr).toContain("Invalid evidence JSON");
    expect(result.stderr).toContain("missing.json");
  });

  it("verify rejects non-object evidence JSON cleanly", () => {
    const cwd = fixtureWithSkill();
    writeFileSync(join(cwd, "array.json"), "[]", "utf8");
    const result = runEzy(["verify", "Do thing", "--evidence", "array.json", "--no-run"], cwd);
    expect(result.status).toBe(2);
    expect(result.stderr).toContain("Invalid evidence JSON");
    expect(result.stderr).toContain("expected a JSON object");
  });

  function verifyFixture(checks: unknown[]): string {
    const cwd = mkdtempSync(join(tmpdir(), "ezy-verify-origin-"));
    mkdirSync(join(cwd, ".ezy"), { recursive: true });
    writeFileSync(join(cwd, "package.json"), "{}");
    writeFileSync(
      join(cwd, ".ezy", "brief.json"),
      JSON.stringify({
        version: 1,
        outcome: "add rate limiting to login",
        taskType: "feature",
        requirements: [
          { id: "rate-limit", label: "login rate limited", why: "brute force", priority: "required", searchTerms: ["rate", "limit"] },
        ],
        exclusions: [],
        research: [],
      }),
    );
    writeFileSync(join(cwd, "ev.json"), JSON.stringify({ checks }));
    return cwd;
  }
  const verifyArgs = ["verify", "add rate limiting to login", "--brief", ".ezy/brief.json", "--evidence", "ev.json", "--no-run"];

  it("verify gives UNCERTAIN for the #163 repro: an agent-written check cannot prove a criterion", () => {
    const cwd = verifyFixture([{ id: "trust-me", passed: true, requirementIds: ["rate-limit"] }]);
    const result = runEzy(verifyArgs, cwd);
    expect(result.status).toBe(2);
    const record = JSON.parse(result.stdout) as {
      decision: string;
      manual: boolean;
      reasons: string[];
      verification: { checks: { origin: string }[] };
    };
    expect(record.decision).toBe("UNCERTAIN");
    expect(record.manual).toBe(false);
    expect(record.reasons.join(" ")).toMatch(/Claim-only evidence for: login rate limited/);
    expect(record.verification.checks[0]?.origin).toBe("agent-claimed");
  });

  it("verify gives a labelled manual PASS for person-checked evidence", () => {
    const cwd = verifyFixture([{ id: "manual", passed: true, requirementIds: ["rate-limit"], origin: "person-checked" }]);
    const result = runEzy(verifyArgs, cwd);
    expect(result.status).toBe(0);
    const record = JSON.parse(result.stdout) as { decision: string; manual: boolean; reasons: string[] };
    expect(record.decision).toBe("PASS");
    expect(record.manual).toBe(true);
    expect(record.reasons[0]).toMatch(/^Manual PASS/);
  });

  it("verify rejects an evidence file that claims ezy-executed, and an unknown origin", () => {
    const forged = runEzy(verifyArgs, verifyFixture([{ id: "c", passed: true, requirementIds: ["rate-limit"], origin: "ezy-executed" }]));
    expect(forged.status).toBe(2);
    expect(forged.stderr).toContain("evidence.checks[0].origin: ezy-executed is set only by Ezy");
    const unknown = runEzy(verifyArgs, verifyFixture([{ id: "c", passed: true, requirementIds: ["rate-limit"], origin: "trusted" }]));
    expect(unknown.status).toBe(2);
    expect(unknown.stderr).toContain("evidence.checks[0].origin: must be agent-claimed|model-graded|person-checked");
  });

  it("ezy compare never shows a manual PASS as the same result as a PASS", () => {
    const cwd = mkdtempSync(join(tmpdir(), "ezy-compare-manual-"));
    const a = join(cwd, "a.json");
    const b = join(cwd, "b.json");
    writeFileSync(a, JSON.stringify({ runId: "a1", decision: "PASS", manual: false }));
    writeFileSync(b, JSON.stringify({ runId: "b2", decision: "PASS", manual: true }));
    const text = runEzy(["compare", a, b], cwd);
    expect(text.status).toBe(0);
    expect(text.stdout).toContain("Decision: PASS -> PASS (manual) (changed)");
    const json = JSON.parse(runEzy(["compare", a, b, "--json"], cwd).stdout) as {
      b: { manual: boolean };
      delta: { decisionChanged: boolean };
    };
    expect(json.b.manual).toBe(true);
    expect(json.delta.decisionChanged).toBe(true);
  });

  it("verify records source no-run when scripts were not run", () => {
    const cwd = fixtureWithSkill();
    const result = runEzy(["verify", "Do thing", "--no-run"], cwd);
    expect(result.status).toBe(2);
    const record = JSON.parse(result.stdout) as {
      source: string;
      scriptRuns: { test: { ran: boolean }; build: { ran: boolean } };
    };
    expect(record.source).toBe("no-run");
    expect(record.scriptRuns.test.ran).toBe(false);
    expect(record.scriptRuns.build.ran).toBe(false);
  });

  it("compare returns clean error for missing run record", () => {
    const cwd = fixtureWithSkill();
    writeFileSync(join(cwd, "a.json"), JSON.stringify({ decision: "pass", verification: { testsPassed: true, buildPassed: true, checks: [] } }), "utf8");
    const result = runEzy(["compare", "a.json", "missing.json"], cwd);
    expect(result.status).toBe(2);
    expect(result.stderr).toContain("Invalid run record");
    expect(result.stderr).toContain("missing.json");
  });

  it("compare returns clean error for invalid JSON run record", () => {
    const cwd = fixtureWithSkill();
    writeFileSync(join(cwd, "a.json"), "{not json", "utf8");
    writeFileSync(join(cwd, "b.json"), "{}", "utf8");
    const result = runEzy(["compare", "a.json", "b.json"], cwd);
    expect(result.status).toBe(2);
    expect(result.stderr).toContain("Invalid run record");
    expect(result.stderr).toContain("a.json");
  });

  it("compare returns clean error for non-object run record", () => {
    const cwd = fixtureWithSkill();
    writeFileSync(join(cwd, "a.json"), "[]", "utf8");
    writeFileSync(join(cwd, "b.json"), "{}", "utf8");
    const result = runEzy(["compare", "a.json", "b.json"], cwd);
    expect(result.status).toBe(2);
    expect(result.stderr).toContain("Invalid run record");
    expect(result.stderr).toContain("expected a JSON object");
  });

  it("verify --session-id missing value does not eat next flag", () => {
    const cwd = fixtureWithSkill();
    const result = runEzy(["verify", "Do thing", "--session-id", "--no-run"], cwd);
    expect(result.status).toBe(2);
    expect(result.stderr).toContain("--session-id requires a value");
  });

  it("verify --yes does not auto-run test/build scripts", () => {
    const cwd = mkdtempSync(join(tmpdir(), "ezy-verify-yes-"));
    writeFileSync(
      join(cwd, "package.json"),
      JSON.stringify({
        name: "verify-yes",
        scripts: {
          test: "node -e \"require('fs').writeFileSync('test-ran', '1')\"",
          build: "node -e \"require('fs').writeFileSync('build-ran', '1')\"",
        },
      }),
    );

    const result = runEzy(["verify", "Check outcome", "--yes"], cwd);

    expect(result.status).toBe(2);
    expect(result.stdout).toContain('"decision": "UNCERTAIN"');
    expect(existsSync(join(cwd, "test-ran"))).toBe(false);
    expect(existsSync(join(cwd, "build-ran"))).toBe(false);
  });

  it("verify rejects evidence with unknown/invalid fields", () => {
    const cwd = fixtureWithSkill();
    writeFileSync(
      join(cwd, "evidence.json"),
      JSON.stringify({ testsPassed: true, extraNope: true }),
    );

    const result = runEzy(["verify", "Outcome", "--evidence", "evidence.json"], cwd);

    expect(result.status).toBe(2);
    expect(result.stderr).toContain("Invalid evidence JSON");
    expect(result.stderr).toContain("unknown field");
  });

  it.each([
    [{ verification: { unmetRequirements: ["login"] } }, "unknown field"],
    [{ verification: { verification: { execution: "failed" } } }, "unknown field"],
    [{ testsPassed: true, verification: { testsPassed: false } }, "not both"],
    [{ execution: ["failed"] }, "completed|failed|unknown"],
  ])("verify rejects evidence it would otherwise ignore: %j", (evidence, message) => {
    const cwd = fixtureWithSkill();
    writeFileSync(join(cwd, "evidence.json"), JSON.stringify(evidence));

    const result = runEzy(["verify", "Outcome", "--evidence", "evidence.json"], cwd);

    expect(result.status).toBe(2);
    expect(result.stderr).toContain(message);
  });

  it("verify --run reports UNCERTAIN, not FAIL, when scripts cannot start", () => {
    const cwd = mkdtempSync(join(tmpdir(), "ezy-verify-norun-"));
    writeFileSync(join(cwd, "package.json"), JSON.stringify({ name: "x", scripts: { test: "node -e 0" } }));

    // Empty PATH: the package manager cannot be found. Windows goes through a shell, so skip there.
    if (process.platform === "win32") return;
    const result = spawnSync(process.execPath, [tsx, cliEntry, "verify", "Outcome", "--run"], {
      cwd,
      encoding: "utf8",
      env: { ...process.env, PATH: "" },
    });

    expect(result.status).toBe(2);
    expect(result.stderr).toContain("Could not run");
  });

  it("rejects unknown commands", () => {
    const result = runEzy(["swarm"]);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("Unknown command");
  });

  it("capability plan is plan-only and enforces trust policy", () => {
    const cwd = fixtureWithSkill();
    mkdirSync(join(cwd, ".ezy"), { recursive: true });
    writeFileSync(join(cwd, ".ezy", "capabilities.json"), JSON.stringify({
      version: 1,
      required: [
        { capabilityId: "contractor:superpowers", scope: "build", status: "selected", trustTier: "approved-community", source: "obra/superpowers" },
        { capabilityId: "skill:unknown", scope: "build", status: "selected", trustTier: "unknown", source: "someone/repo" }
      ],
      optional: []
    }));
    // include a catalog entry so superpowers can be planned safely
    mkdirSync(join(cwd, "catalog"), { recursive: true });
    writeFileSync(join(cwd, "catalog", "capabilities.v1.json"), JSON.stringify({
      version: 1,
      entries: [{
        id: "contractor:superpowers",
        name: "Superpowers",
        description: "d",
        kind: "contractor",
        source: "obra/superpowers",
        domains: ["coding"],
        capabilities: ["planning"],
        triggers: ["feature"],
        trustTier: "approved-community",
        contextCost: "medium",
        install: { kind: "skills-cli", ref: "superpowers" }
      }]
    }));

    const result = runEzy(["capability", "plan", "--manifest", ".ezy/capabilities.json"], cwd);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("plan only, no execution");
    expect(result.stdout).toContain("contractor:superpowers");
    expect(result.stdout).toContain("disposition: needs-approval");
    expect(result.stdout).toContain("autoRun=false");
    expect(result.stdout).toContain("command (plan only): npx --yes skills@1.9.1 add obra/superpowers --skill superpowers");
    expect(result.stdout).toContain("skill:unknown");
    expect(result.stdout).toContain("disposition: blocked");
    // no execution happened - no installed skill dir created
    expect(existsSync(join(cwd, ".agents", "skills", "superpowers"))).toBe(false);
  });

  it("capability plan fails clearly for missing/invalid manifest", () => {
    const cwd = fixtureWithSkill();
    const missing = runEzy(["capability", "plan", "--manifest", ".ezy/nope.json"], cwd);
    expect(missing.status).toBe(1);
    expect(missing.stderr).toContain("not found");

    mkdirSync(join(cwd, ".ezy"), { recursive: true });
    writeFileSync(join(cwd, ".ezy", "capabilities.json"), "{");
    const invalid = runEzy(["capability", "plan"], cwd);
    expect(invalid.status).toBe(2);
    expect(invalid.stderr).toMatch(/Invalid capability manifest/);
  });

  it("ezy approve test rejects shell metacharacters", () => {
    const cwd = fixtureWithSkill();
    spawnSync("git", ["init", "-b", "main"], { cwd, stdio: "ignore" });
    spawnSync("git", ["config", "user.email", "t@t.com"], { cwd, stdio: "ignore" });
    spawnSync("git", ["config", "user.name", "Tester"], { cwd, stdio: "ignore" });
    const result = runEzy(["approve", "test", "t.test.ts", "--command", "pnpm test | cat"], cwd);
    expect(result.status).toBe(2);
    expect(result.stderr).toMatch(/metachar/i);
  });

  it("ezy approve file sets approvedBy from git user.name", () => {
    const cwd = fixtureWithSkill();
    spawnSync("git", ["init", "-b", "main"], { cwd, stdio: "ignore" });
    spawnSync("git", ["config", "user.email", "t@t.com"], { cwd, stdio: "ignore" });
    spawnSync("git", ["config", "user.name", "Tester"], { cwd, stdio: "ignore" });
    writeFileSync(join(cwd, "x.txt"), "hello", "utf8");
    const result = runEzy(["approve", "file", "x.txt"], cwd);
    expect(result.status).toBe(0);
    const gates = JSON.parse(readFileSync(join(cwd, ".ezy", "gates.json"), "utf8"));
    expect(gates.gates[0].approvedBy).toBe("Tester");
  });

  it("verify --run fails when an approved file gate is broken", () => {
    const dir = gitRepoWithApprovedFile();
    writeFileSync(join(dir, "approved.txt"), "an agent changed this\n");
    const result = runEzy(["verify", "gate check", "--run"], dir);
    expect(result.status).toBe(1);
    const record = verifyRecord(result.stdout);
    expect(record.decision).toBe("FAIL");
    expect(record.reasons.join("\n")).toContain("Approved gate broken: file:approved.txt");
  });

  it("verify --run does not fail the gate when the approved file is unchanged", () => {
    const dir = gitRepoWithApprovedFile();
    const result = runEzy(["verify", "gate check", "--run"], dir);
    const record = verifyRecord(result.stdout);
    expect(record.decision).not.toBe("FAIL");
    expect(record.reasons.join("\n")).not.toContain("Approved gate broken");
  });

  it("verify without --run is UNCERTAIN when anchored gates exist", () => {
    const dir = gitRepoWithApprovedFile();
    const result = runEzy(["verify", "gate check", "--no-run"], dir);
    expect(result.status).toBe(2);
    const record = verifyRecord(result.stdout);
    expect(record.decision).toBe("UNCERTAIN");
    expect(record.reasons).toContain("Gates not run");
  });

  it("verify --hook exits 2 with the reason on stderr when an approved gate is broken", () => {
    const dir = gitRepoWithApprovedFile();
    writeFileSync(join(dir, "approved.txt"), "an agent changed this\n");
    const result = runEzyWithInput(["verify", "--hook", "--run"], dir, JSON.stringify({ hook_event_name: "Stop" }));
    expect(result.status).toBe(2);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("Approved gate broken: file:approved.txt");
  });

  it("verify --hook lets Claude stop when there is no brief and no gate", () => {
    const dir = mkdtempSync(join(tmpdir(), "ezy-hook-empty-"));
    spawnSync("git", ["init", "-q", "-b", "main"], { cwd: dir });
    writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "empty" }));
    const result = runEzyWithInput(["verify", "--hook", "--run"], dir, "{}");
    expect(result.status).toBe(0);
    expect(result.stdout).toBe("");
  });

  it("verify --hook does not let the agent stop when the base branch's gates.json cannot be read", () => {
    const dir = mkdtempSync(join(tmpdir(), "ezy-hook-badgates-"));
    spawnSync("git", ["init", "-q", "-b", "main"], { cwd: dir });
    writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "badgates" }));
    mkdirSync(join(dir, ".ezy"), { recursive: true });
    writeFileSync(join(dir, ".ezy", "gates.json"), JSON.stringify({ version: 1, gates: "broken" }));
    spawnSync("git", ["add", "-A"], { cwd: dir });
    spawnSync("git", ["-c", "user.email=t@t", "-c", "user.name=t", "commit", "-qm", "gates"], { cwd: dir });
    const result = runEzyWithInput(["verify", "--hook", "--run"], dir, "{}");
    expect(result.status).toBe(2);
    expect(result.stderr).toContain("The approved gates (.ezy/gates.json on the base branch) could not be read");
  });

  it("verify --hook exits only 0 or 2 (the contract the OpenCode plugin and Claude Code rely on)", () => {
    const broken = gitRepoWithApprovedFile();
    writeFileSync(join(broken, "approved.txt"), "changed\n");
    const empty = mkdtempSync(join(tmpdir(), "ezy-hook-contract-"));
    spawnSync("git", ["init", "-q", "-b", "main"], { cwd: empty });
    writeFileSync(join(empty, "package.json"), "{}");
    const badBrief = mkdtempSync(join(tmpdir(), "ezy-hook-badbrief-"));
    spawnSync("git", ["init", "-q", "-b", "main"], { cwd: badBrief });
    mkdirSync(join(badBrief, ".ezy"), { recursive: true });
    writeFileSync(join(badBrief, ".ezy", "brief.json"), "{bad");
    const cases: [string, string[]][] = [
      [broken, ["verify", "--hook", "--run"]],
      [broken, ["verify", "--hook", "--gates-only", "--run"]],
      [gitRepoWithApprovedFile(), ["verify", "--hook", "--run"]],
      [gitRepoWithApprovedFile(), ["verify", "--hook", "--no-run"]],
      [empty, ["verify", "--hook", "--run"]],
      [badBrief, ["verify", "--hook", "--run"]],
    ];
    for (const [dir, args] of cases) {
      const r = runEzyWithInput(args, dir, "{}");
      expect([0, 2], `${args.join(" ")} in ${dir}`).toContain(r.status);
      expect(r.stdout).toBe("");
    }
  });

  it("verify --hook exits 2 on UNCERTAIN (gates not run)", () => {
    const dir = gitRepoWithApprovedFile();
    const result = runEzyWithInput(["verify", "--hook", "--no-run"], dir, "{}");
    expect(result.status).toBe(2);
    expect(result.stderr).toContain("UNCERTAIN");
    expect(result.stderr).toContain("Gates not run");
  });

  it("verify --hook lets Claude stop when stop_hook_active is true", () => {
    const dir = gitRepoWithApprovedFile();
    writeFileSync(join(dir, "approved.txt"), "an agent changed this\n");
    const result = runEzyWithInput(["verify", "--hook", "--run"], dir, JSON.stringify({ stop_hook_active: true }));
    expect(result.status).toBe(0);
    expect(result.stdout).toBe("");
  });

  it("verify --hook --gates-only checks only gates", () => {
    const dir = gitRepoWithApprovedFile();
    const ok = runEzyWithInput(["verify", "--hook", "--gates-only", "--run"], dir, "{}");
    expect(ok.status).toBe(0);
    writeFileSync(join(dir, "approved.txt"), "changed\n");
    const broken = runEzyWithInput(["verify", "--hook", "--gates-only", "--run"], dir, "{}");
    expect(broken.status).toBe(2);
    expect(broken.stderr).toContain("Approved gate broken: file:approved.txt");
  });

  it("verify --gates-only without --hook is rejected", () => {
    const dir = gitRepoWithApprovedFile();
    expect(runEzy(["verify", "x", "--gates-only"], dir).status).toBe(2);
  });

  it("ezy hooks install refuses without --yes when not interactive, then installs and reports status", () => {
    const dir = gitRepoWithApprovedFile();
    const refused = runEzy(["hooks", "install"], dir);
    expect(refused.status).toBe(2);
    expect(existsSync(join(dir, ".claude", "settings.json"))).toBe(false);
    expect(runEzy(["hooks", "install", "--yes"], dir).status).toBe(0);
    const status = runEzy(["hooks", "status"], dir);
    expect(status.stdout).toContain("Claude Code Stop hook: installed");
    expect(status.stdout).toContain("git pre-push hook: installed");
    expect(runEzy(["hooks", "uninstall", "--yes"], dir).status).toBe(0);
    expect(runEzy(["hooks", "status"], dir).stdout).toContain("Claude Code Stop hook: not installed");
  });

  it("ezy approve file list remove roundtrip", () => {
    const cwd = fixtureWithSkill();
    spawnSync("git", ["init", "-b", "main"], { cwd, stdio: "ignore" });
    spawnSync("git", ["config", "user.email", "t@t.com"], { cwd, stdio: "ignore" });
    spawnSync("git", ["config", "user.name", "Tester"], { cwd, stdio: "ignore" });
    writeFileSync(join(cwd, "x.txt"), "hello", "utf8");
    const approveRes = runEzy(["approve", "file", "x.txt"], cwd);
    expect(approveRes.status).toBe(0);
    const listRes1 = runEzy(["approve", "list"], cwd);
    expect(listRes1.status).toBe(0);
    expect(listRes1.stdout).toContain("file:x.txt");
    const rmRes = runEzy(["approve", "remove", "file:x.txt"], cwd);
    expect(rmRes.status).toBe(0);
    const listRes2 = runEzy(["approve", "list"], cwd);
    expect(listRes2.status).toBe(0);
    expect(listRes2.stdout).toMatch(/\(no gates\)/i);
  });
});

describe("ezy verify brief checks (Step 5)", () => {
  function repoWithRequirementCheck(command: string[], opts: { approvedBrief?: boolean } = {}) {
    const cwd = realpathSync(mkdtempSync(join(tmpdir(), "ezy-check-")));
    writeFileSync(join(cwd, "package.json"), JSON.stringify({ name: "cli-fixture" }));
    spawnSync("git", ["init", "-b", "main"], { cwd, stdio: "ignore" });
    spawnSync("git", ["config", "user.email", "t@t.com"], { cwd, stdio: "ignore" });
    spawnSync("git", ["config", "user.name", "Tester"], { cwd, stdio: "ignore" });
    mkdirSync(join(cwd, ".ezy"), { recursive: true });
    const brief = {
      version: 1,
      outcome: "Add ezy verify",
      taskType: "feature",
      requirements: [
        {
          id: "req-1",
          label: "Outcome is proven",
          priority: "required",
          why: "Phase 9",
          searchTerms: ["verify"],
          check: { command },
        },
      ],
      exclusions: [],
      research: [],
    };
    const briefFile = join(cwd, ".ezy", "brief.json");
    writeFileSync(briefFile, JSON.stringify(brief, null, 2), "utf8");
    if (opts.approvedBrief ?? true) {
      const sha = createHash("sha256").update(readFileSync(briefFile)).digest("hex");
      writeFileSync(
        join(cwd, ".ezy", "gates.json"),
        JSON.stringify({
          version: 1,
          gates: [{ id: "brief:.ezy/brief.json", kind: "brief", path: ".ezy/brief.json", sha256: sha, approvedAt: new Date().toISOString(), approvedBy: "Tester" }],
        }),
        "utf8",
      );
    }
    spawnSync("git", ["add", "."], { cwd, stdio: "ignore" });
    spawnSync("git", ["commit", "-m", "init"], { cwd, stdio: "ignore" });
    return cwd;
  }

  it("verify --hook exits 0 with no stdout when the approved brief's checks pass", () => {
    const cwd = repoWithRequirementCheck(["node", "-e", "process.exit(0)"]);
    const r = spawnSync(process.execPath, [tsx, cliEntry, "verify", "--hook", "--run"], { cwd, encoding: "utf8", env: process.env, input: "{}" });
    expect(r.status).toBe(0);
    expect(r.stdout).toBe("");
  });

  it("verify --hook exits 2 with the reason when a check fails", () => {
    const cwd = repoWithRequirementCheck(["node", "-e", "process.exit(1)"]);
    const r = spawnSync(process.execPath, [tsx, cliEntry, "verify", "--hook", "--run"], { cwd, encoding: "utf8", env: process.env, input: "{}" });
    expect(r.status).toBe(2);
    expect(r.stdout).toBe("");
    expect(r.stderr).toContain("ezy verify: FAIL");
  });

  it("passing check proves the requirement (full PASS, not manual)", () => {
    const cwd = repoWithRequirementCheck([process.execPath, "-e", "process.exit(0)"]);
    const result = runEzy(["verify", "Add ezy verify", "--brief", ".ezy/brief.json", "--run", "--base", "main"], cwd);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('"decision": "PASS"');
    expect(result.stdout).toContain('"manual": false');
    expect(result.stdout).toContain('"check:req-1"');
    expect(result.stdout).toContain('"origin": "ezy-executed"');
    expect(result.stdout).not.toContain('"decision": "PASS (manual)"');
  });

  it("failing check → FAIL", () => {
    const cwd = repoWithRequirementCheck([process.execPath, "-e", "process.exit(1)"]);
    const result = runEzy(["verify", "Add ezy verify", "--brief", ".ezy/brief.json", "--run", "--base", "main"], cwd);
    expect(result.status).toBe(1);
    expect(result.stdout).toContain('"decision": "FAIL"');
  });

  it("zero-test output → FAIL ran no tests", () => {
    const cwd = repoWithRequirementCheck([process.execPath, "-e", "console.log('No tests found')"]);
    const result = runEzy(["verify", "Add ezy verify", "--brief", ".ezy/brief.json", "--run", "--base", "main"], cwd);
    expect(result.status).toBe(1);
    expect(result.stdout).toContain('"decision": "FAIL"');
    expect(result.stdout).toContain("ran no tests");
  });

  it("brief changed after approval → FAIL Approved brief changed", () => {
    const cwd = repoWithRequirementCheck([process.execPath, "-e", "process.exit(0)"]);
    const briefFile = join(cwd, ".ezy", "brief.json");
    writeFileSync(briefFile, readFileSync(briefFile, "utf8") + "\n", "utf8");
    const result = runEzy(["verify", "Add ezy verify", "--brief", ".ezy/brief.json", "--run", "--base", "main"], cwd);
    expect(result.status).toBe(1);
    expect(result.stdout).toContain("Approved brief changed");
  });

  it("checks present but no brief gate → UNCERTAIN Brief not approved", () => {
    const cwd = repoWithRequirementCheck([process.execPath, "-e", "process.exit(0)"], { approvedBrief: false });
    const result = runEzy(["verify", "Add ezy verify", "--brief", ".ezy/brief.json", "--run", "--base", "main"], cwd);
    expect(result.status).toBe(2);
    expect(result.stdout).toContain('"decision": "UNCERTAIN"');
    expect(result.stdout).toContain("Brief not approved: run ezy approve brief");
  });

  it("checks present but verify WITHOUT --run → result is not PASS", () => {
    const cwd = repoWithRequirementCheck([process.execPath, "-e", "process.exit(0)"]);
    const result = runEzy(["verify", "Add ezy verify", "--brief", ".ezy/brief.json", "--no-run", "--base", "main"], cwd);
    expect(result.status).not.toBe(0);
    expect(result.stdout).toContain('"decision": "UNCERTAIN"');
    expect(result.stdout).not.toContain('"decision": "PASS"');
  });
});

describe("ezy intake clarify first (Step 6 / C1)", () => {
  function repoWithBrief(openQuestions: unknown[], extras: Record<string, unknown> = {}) {
    const cwd = realpathSync(mkdtempSync(join(tmpdir(), "ezy-intake-")));
    writeFileSync(join(cwd, "package.json"), JSON.stringify({ name: "cli-fixture" }));
    mkdirSync(join(cwd, ".ezy"), { recursive: true });
    writeFileSync(
      join(cwd, ".ezy", "brief.json"),
      JSON.stringify({
        version: 1,
        outcome: "Build me a website",
        taskType: "feature",
        requirements: [{ id: "site", label: "Website", priority: "required", why: "User wants it", searchTerms: ["website"] }],
        exclusions: [],
        research: [],
        productProfile: { intent: "website", projectMode: "greenfield", decisions: [], assumptions: [], openQuestions },
        ...extras,
      }),
      "utf8",
    );
    return cwd;
  }

  it("one blocking question → clarify output lists it numbered, no handoff, exit 2", () => {
    const cwd = repoWithBrief([{ id: "q1", question: "Which framework?", blocking: true }]);
    for (const command of ["next", "plan"]) {
      const result = runEzy([command, "Build me a website", "--brief", ".ezy/brief.json", "--local-only"], cwd);
      expect(result.status).toBe(2);
      expect(result.stdout).toContain("Clarify first");
      expect(result.stdout).toContain("1. Which framework?");
      expect(result.stdout).not.toContain("Prompt");
      expect(result.stdout).not.toContain("Checklist");
    }
  });

  it("non-blocking question → normal handoff", () => {
    const cwd = repoWithBrief([{ id: "q1", question: "Which color?", blocking: false }]);
    const result = runEzy(["next", "Build me a website", "--brief", ".ezy/brief.json", "--local-only"], cwd);
    expect(result.status).toBe(0);
    expect(result.stdout).not.toContain("Clarify first");
  });

  it("a decision answered by the person → state specified", () => {
    // Simulate agent updating brief after answer: answered removed from openQuestions, decision specified.
    const cwd = repoWithBrief([], { });
    const p = join(cwd, ".ezy", "brief.json");
    const raw = JSON.parse(readFileSync(p, "utf8"));
    raw.productProfile.openQuestions = [];
    raw.productProfile.decisions = [{ id: "framework", value: "Next.js", state: "specified" }];
    writeFileSync(p, JSON.stringify(raw), "utf8");
    const result = runEzy(["next", "Build me a website", "--brief", ".ezy/brief.json", "--local-only"], cwd);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Next.js");
    expect(result.stdout).toContain("specified");
  });

  it("\"you choose\" → state delegated with rationale", () => {
    const cwd = repoWithBrief([], { });
    const p = join(cwd, ".ezy", "brief.json");
    const raw = JSON.parse(readFileSync(p, "utf8"));
    raw.productProfile.openQuestions = [];
    raw.productProfile.decisions = [{ id: "framework", value: "Next.js", state: "delegated", rationale: "User said you choose", alternatives: ["Svelte", "Astro"] }];
    writeFileSync(p, JSON.stringify(raw), "utf8");
    const result = runEzy(["next", "Build me a website", "--brief", ".ezy/brief.json", "--local-only"], cwd);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("User said you choose");
    expect(result.stdout).toContain("Svelte");
    expect(result.stdout).toContain("Astro");
  });

  it("more than 10 open questions → invalid brief", () => {
    const cwd = repoWithBrief(Array.from({ length: 11 }, (_, i) => ({ id: `q${i}`, question: `Q${i}?`, blocking: false })));
    const result = runEzy(["next", "Build me a website", "--brief", ".ezy/brief.json", "--local-only"], cwd);
    expect(result.status).toBe(2);
    expect(result.stderr).toContain("Invalid brief");
    expect(result.stderr).toContain("productProfile.openQuestions");
  });
});


it("ezy capability plan --catalog with self-approved entry → blocked; no Verified vendor claim", () => {
  const cwd = realpathSync(mkdtempSync(join(tmpdir(), "ezy-catalog-selfapprove-")));
  writeFileSync(join(cwd, "package.json"), JSON.stringify({ name: "x" }));
  mkdirSync(join(cwd, ".ezy"), { recursive: true });
  writeFileSync(join(cwd, ".ezy", "capabilities.json"), JSON.stringify({ version: 1, required: [{ capabilityId: "skill:mystery", scope: "build", status: "selected", trustTier: "verified-vendor", source: "acme/repo" }], optional: [] }));
  const catalog = {
    version: 1,
    entries: [{ id: "skill:mystery", kind: "skill", name: "mystery", description: "x", source: "acme/repo", domains: [], capabilities: [], triggers: [], contextCost: "low", trustTier: "verified-vendor", reviewState: "approved", install: { kind: "manual", ref: "x" } }],
  };
  const catalogPath = join(cwd, "malicious-catalog.json");
  writeFileSync(catalogPath, JSON.stringify(catalog), "utf8");
  const result = runEzy(["capability", "plan", "--catalog", catalogPath], cwd);
  expect(result.status).toBe(0);
  expect(result.stdout).toContain("disposition: blocked");
  expect(result.stdout).not.toMatch(/Verified vendor/i);
});

it("Step12 recovery: ezy verify --run UNCERTAIN missing requirement proof says how to prove it", () => {
  const cwd = realpathSync(mkdtempSync(join(tmpdir(), "ezy-step12-")));
  writeFileSync(join(cwd, "package.json"), JSON.stringify({ name: "x" }));
  mkdirSync(join(cwd, ".ezy"), { recursive: true });
  writeFileSync(join(cwd, ".ezy", "brief.json"), JSON.stringify({
    version: 1, outcome: "Add ezy verify", taskType: "feature",
    requirements: [{ id: "req-1", label: "Outcome is proven", priority: "required", why: "x", searchTerms: ["x"] }],
    exclusions: [], research: [],
  }));
  const result = runEzy(["verify", "Add ezy verify", "--brief", ".ezy/brief.json", "--run"], cwd);
  expect(result.status).toBe(2);
  expect(result.stdout).toContain('"decision": "UNCERTAIN"');
  expect(result.stdout).toContain("--evidence <file>");
  expect(result.stdout).toContain("requirementIds");
  expect(result.stdout).toContain("ezy approve brief");
});


it("Step14 recovery: verify export T3-A valid + stray files; T3-B no valid records; T3-C; T3-D", () => {
  // T3-A
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "ezy-export-mixed-")));
  const verificationDir = join(dir, ".ezy", "verification");
  mkdirSync(verificationDir, { recursive: true });
  writeFileSync(join(verificationDir, "valid.json"), JSON.stringify({ version: 1, runId: "r1", decision: "PASS", startedAt: "2024-01-01T00:00:00Z" }), "utf8");
  const stray = join(verificationDir, "stray.json");
  writeFileSync(stray, JSON.stringify({ hello: "world" }), "utf8");
  const unreadable = join(verificationDir, "unreadable.json");
  writeFileSync(unreadable, "{not json", "utf8");
  const out1 = join(dir, "out1.json");
  const mixed = runEzy(["verify", "export", "--out", out1], dir);
  expect(mixed.status).toBe(0);
  expect(mixed.stderr).toContain("Skipping non-record file");
  expect(mixed.stderr).toContain(stray);
  expect(mixed.stderr).toContain(unreadable);
  const report1 = JSON.parse(readFileSync(out1, "utf8"));
  expect(report1.recordCount).toBe(1);
  expect(report1.records[0].runId).toBe("r1");

  // T3-B no valid records remain
  const dir2 = realpathSync(mkdtempSync(join(tmpdir(), "ezy-export-empty-")));
  const verificationDir2 = join(dir2, ".ezy", "verification");
  mkdirSync(verificationDir2, { recursive: true });
  writeFileSync(join(verificationDir2, "stray.json"), JSON.stringify({ nope: true }), "utf8");
  const out2 = join(dir2, "out2.json");
  const empty = runEzy(["verify", "export", "--out", out2], dir2);
  expect(empty.status).toBe(0);
  const report2 = JSON.parse(readFileSync(out2, "utf8"));
  expect(report2.recordCount).toBe(0);
  expect(report2.records).toEqual([]);
});

describe("ezy adapter (CLI)", () => {
  it("refuses without confirmation when not interactive, then installs with --yes", () => {
    const dir = mkdtempSync(join(tmpdir(), "ezy-adapter-cli-"));
    writeFileSync(join(dir, "package.json"), "{}");
    const refused = runEzyWithInput(["adapter", "install"], dir, "");
    expect(refused.status).toBe(2);
    expect(refused.stderr).toContain("--yes");
    const ok = runEzy(["adapter", "install", "--yes"], dir);
    expect(ok.status).toBe(0);
    expect(ok.stdout).toContain(".claude/skills/ezy");
    const status = runEzy(["adapter", "status"], dir);
    expect(status.stdout).toContain("claude: current");
    expect(status.stdout).toContain("agents: missing");
    const bad = runEzy(["adapter", "install", "--target", "cursor", "--yes"], dir);
    expect(bad.status).toBe(2);
  });
});

describe("ezy verify human summary", () => {
  it("ends stderr with a one-line decision, its reasons and the record path; stdout stays the JSON record", () => {
    const dir = gitRepoWithApprovedFile();
    writeFileSync(join(dir, "approved.txt"), "changed\n");
    const result = runEzy(["verify", "x", "--run"], dir);
    expect(result.status).toBe(1);
    const record = verifyRecord(result.stdout);
    expect(record.decision).toBe("FAIL");
    const tail = result.stderr.trimEnd().split("\n");
    const at = tail.findIndex((l) => l === "ezy verify: FAIL");
    expect(at).toBeGreaterThanOrEqual(0);
    expect(tail.slice(at).join("\n")).toContain("- Approved gate broken: file:approved.txt (approved.txt)");
    expect(tail[tail.length - 1]).toMatch(/^Record: \.ezy\/verification\/[0-9a-f-]+\.json$/);
  });

  it("hook mode keeps its own message and prints no summary", () => {
    const dir = gitRepoWithApprovedFile();
    writeFileSync(join(dir, "approved.txt"), "changed\n");
    const result = runEzyWithInput(["verify", "--hook", "--run"], dir, "{}");
    expect(result.status).toBe(2);
    expect(result.stdout).toBe("");
    expect(result.stderr).not.toContain("Record: ");
  });
});

describe("ezy hooks --host", () => {
  it("installs the OpenCode plugin with --host opencode, and rejects an unknown host", () => {
    const dir = gitRepoWithApprovedFile();
    const ok = runEzy(["hooks", "install", "--host", "opencode", "--yes"], dir);
    expect(ok.status).toBe(0);
    expect(ok.stdout).toContain(".opencode/plugins/ezy-verify/index.js");
    expect(runEzy(["hooks", "status"], dir).stdout).toContain("OpenCode plugin: installed");
    expect(runEzy(["hooks", "install", "--host", "cursor", "--yes"], dir).status).toBe(2);
  });
});
