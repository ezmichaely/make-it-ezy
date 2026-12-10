# Graph Report - make-it-ezy  (2026-12-10)

## Corpus Check
- 198 files · ~123,515 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 4, .mdc 1)

## Summary
- 1516 nodes · 3117 edges · 127 communities (89 shown, 38 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 80 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c0fd5e6c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- capability-catalog.ts
- capability-manifest.ts
- update.ts
- package.json
- capability-provision.ts
- Benchmark Pilot Protocol (R23)
- cli.test.ts
- brain.ts
- README.md
- cli/src/index.ts
- plan.ts
- analyze
- update.ts
- 2. Plan
- Roadmap
- install.ts
- cli/package.json
- 3. Stage 1: code
- Design
- steps
- updates
- search.ts
- handoff.test.ts
- core/src/index.ts
- core/package.json
- Make It Ezy — Agent Operating Guide
- Changelog
- brief.ts
- ref_node_fs
- handoff.ts
- parseBrief
- Builder Skill Router (Make It Ezy dev)
- Full repository audit: Claude Opus 5.5, 2026-12-08
- Step 9 (last): STAY-FIXED (M) [Q20, Q22, Q25]
- ensure-graphify.mjs
- publish
- format.ts
- Contributing
- Benchmark Pilot 1: Run Kit
- compilerOptions
- 4. Dead code and test gaps
- 6. The old questionnaire (`.audit/salvage/pr135/QUESTIONS.md`) and today's decisions
- CI and releases
- Decision: Verify, brief and project memory
- golden.test.ts
- Archive index
- 8. Verdict per doc
- code-review/SKILL.md
- documentation-writing/SKILL.md
- git-workflow/SKILL.md
- testing-with-vitest/SKILL.md
- contractors.ts
- typescript-best-practices/SKILL.md
- tag
- polish-notes
- Decision: Platform, bootstrap and distribution
- handleVerify
- Pilot 2: does Ezy stop rework? (declared 2026-12-10, runs after runbook step 17)
- MVP Specification
- format.ts
- Long-term architecture
- plan.ts
- steps
- Skill scan corpus disposition
- install-plan-once.test.ts
- rules-sync.ts
- gates.ts
- Tier 2 — make regressions visible (cheap compounding quality)
- host-skills.ts
- release-please-config.json
- cli/tsconfig.json
- Runbook: golden gates, strict handoff and verify
- loadCapabilityCatalog
- Current state (2026-12-08)
- Full repository audit: Claude Opus 5.5, 2026-12-08
- golden.test.ts
- 3. Prompts
- analyze.ts
- CI before push
- findProjectRoot
- formatPlan
- Decision: Capability system
- link-builder-skills.mjs
- prepare-package.mjs
- PULL_REQUEST_TEMPLATE.md
- stripe-subscriptions/project/package.json
- core/tsconfig.json
- tsconfig.eslint.json
- Make It Ezy (agent adapter)
- archive/README.md
- repo-research/project/package.json
- small-ui-button/project/package.json
- tsconfig.json
- cli/README.md
- core/README.md
- offline-first-nextjs/project/.agents/skills/build-game-changelog/SKILL.md
- offline-first-nextjs/project/.agents/skills/docker-deploy/SKILL.md
- indexeddb-dexie/SKILL.md
- nextjs-app-router/SKILL.md
- offline-first-nextjs/project/.agents/skills/plan-ui-change/SKILL.md
- pwa-offline/SKILL.md
- sync-conflicts/SKILL.md
- offline-first-nextjs/project/package.json
- auth-flow-tracing/SKILL.md
- repo-research/project/.agents/skills/build-game-changelog/SKILL.md
- codebase-research/SKILL.md
- repo-research/project/.agents/skills/docker-deploy/SKILL.md
- repo-research/project/.agents/skills/plan-ui-change/SKILL.md
- small-ui-button/project/.agents/skills/build-game-changelog/SKILL.md
- small-ui-button/project/.agents/skills/docker-deploy/SKILL.md
- frontend-design/SKILL.md
- small-ui-button/project/.agents/skills/plan-ui-change/SKILL.md
- react-components/SKILL.md
- stripe-subscriptions/project/.agents/skills/build-game-changelog/SKILL.md
- stripe-subscriptions/project/.agents/skills/docker-deploy/SKILL.md
- stripe-subscriptions/project/.agents/skills/plan-ui-change/SKILL.md
- prisma-schema/SKILL.md
- security-review/SKILL.md
- stripe-integration/SKILL.md
- stripes-theme/SKILL.md
- vitest-testing/SKILL.md
- webhook-handler/SKILL.md
- webhookify/SKILL.md
- pnpm-workspace.yaml
- Architecture: how Make It Ezy works
- Security Model
- CLAUDE.md

## God Nodes (most connected - your core abstractions)
1. `vitest` - 45 edges
2. `main()` - 36 edges
3. `sanitizeText()` - 33 edges
4. `findProjectRoot()` - 33 edges
5. `Runbook: golden gates, strict handoff and verify` - 29 edges
6. `handleVerify()` - 25 edges
7. `planOutcome()` - 23 edges
8. `MVP Specification` - 23 edges
9. `searchSkills()` - 22 edges
10. `tokenizeQuery()` - 20 edges

## Surprising Connections (you probably didn't know these)
- `A. Skill sources (provider-agnostic, optional)` --references--> `SkillSource`  [INFERRED]
  docs/decisions/DECISION-CAPABILITY-SYSTEM.md → packages/core/src/skill-source.ts
- `Missing` --references--> `saveCapabilityManifest()`  [INFERRED]
  docs/audits/FULL-REPOSITORY-AUDIT-CLAUDE-OPUS-5-5-2026-12-08.md → packages/core/src/capability-manifest.ts
- `Step 10: `ezy update` updates the CLI that is running (issue #157)` --references--> `detectEzyUpdateMode()`  [INFERRED]
  docs/runbooks/RUNBOOK-GATES-AND-HANDOFF.md → apps/cli/src/update.ts
- `Step 2: Untrusted text boundary (issue #151)` --references--> `sanitizeText()`  [INFERRED]
  docs/runbooks/RUNBOOK-GATES-AND-HANDOFF.md → packages/core/src/brief.ts
- `1) Curated skill content (`catalog/skills/`)` --references--> `loadCuratedSkills()`  [INFERRED]
  catalog/README.md → packages/core/src/load-curated-skills.ts

## Import Cycles
- None detected.

## Communities (127 total, 38 thin omitted)

### Community 0 - "capability-catalog.ts"
Cohesion: 0.13
Nodes (28): asEnum(), asOptBool(), asOptEnum(), asOptNumber(), asOptString(), asOptStringArray(), asString(), asStringArray() (+20 more)

### Community 1 - "capability-manifest.ts"
Cohesion: 0.14
Nodes (29): D. Project manifest and provisioning, asEnum(), asOptEnum(), asOptString(), asOptStringArray(), asString(), EXEC_KINDS, isRecord() (+21 more)

### Community 2 - "update.ts"
Cohesion: 0.09
Nodes (21): GH_REPO, GH_TOKEN, PR, TITLE, jobs, title, name, on (+13 more)

### Community 3 - "package.json"
Cohesion: 0.06
Nodes (39): description, devDependencies, eslint@^10.16.0, @eslint/js@^10.0.1, globals@^17.14.0, tsx@^4.19.3, @types/node@^22.13.10, typescript@^5.8.2 (+31 more)

### Community 4 - "capability-provision.ts"
Cohesion: 0.14
Nodes (19): isReviewedInstallSource(), loadBundledCapabilityCatalog(), baseRisk(), CapabilityActionKind, CapabilityActionPolicy, CapabilityActionPolicyInput, CapabilityDisposition, CapabilityRisk (+11 more)

### Community 5 - "Benchmark Pilot Protocol (R23)"
Cohesion: 0.18
Nodes (11): Approval gate, Benchmark Pilot Protocol (R23), Fairness controls, How to record, Metrics (from R21 verify records), Objective, Pass/fail interpretation, Privacy / no hosted telemetry (+3 more)

### Community 6 - "cli.test.ts"
Cohesion: 0.17
Nodes (5): cliEntry, gitRepoWithApprovedFile(), repoRoot, runEzy(), tsx

### Community 7 - "brain.ts"
Cohesion: 0.15
Nodes (29): assertSize(), brainPath(), buildLastPlanDigest(), cleanLastPlan(), cleanNullable(), cleanProject(), cleanText(), cleanTextList() (+21 more)

### Community 8 - "README.md"
Cohesion: 0.18
Nodes (8): Current scope, Current status, Development, Distribution, Documentation map, For AI agents working in this repository, How it works, License

### Community 9 - "cli/src/index.ts"
Cohesion: 0.09
Nodes (23): HookPaths, EvidenceFileCheck, extractBriefPath(), GitAttribution, handleInstall(), InstallArgs, loadBriefOrFail(), main() (+15 more)

### Community 10 - "plan.ts"
Cohesion: 0.24
Nodes (13): descriptionWords(), nameTokens(), requirementRelevance(), scoreTokens(), significantTokens(), stemToken(), greedy(), matchesExclusion() (+5 more)

### Community 11 - "analyze"
Cohesion: 0.08
Nodes (24): if, name, permissions, runs-on, steps, timeout-minutes, jobs, analyze (+16 more)

### Community 12 - "update.ts"
Cohesion: 0.18
Nodes (20): handleUpdate(), handleVersion(), buildEzyUpdatePlan(), compareIdentifiers(), compareVersions(), detectEzyUpdateMode(), EzyUpdateCommand, EzyUpdateMode (+12 more)

### Community 13 - "2. Plan"
Cohesion: 0.05
Nodes (39): 0. Start state, 1. Summary, 2. Code vs docs (origin/main), 2. Plan, 3. Docs vs docs, 4. Decisions vs implementation, 4. Stage 2: docs, issues, reconciliation, 5. Issues and PRs vs code (+31 more)

### Community 14 - "Roadmap"
Cohesion: 0.33
Nodes (6): Adding roadmap work, Deliberately not current, Future horizon (directional, not a queue), Ideas (not approved), Phases, Roadmap

### Community 15 - "install.ts"
Cohesion: 0.07
Nodes (50): addEzyClaudeHooks(), addEzyPrePush(), backup(), claudeHooksInstalled(), EZY_STOP_COMMAND, EZY_SUBAGENT_STOP_COMMAND, gitHooksDir(), groupHasEzy() (+42 more)

### Community 16 - "cli/package.json"
Cohesion: 0.10
Nodes (20): bin, ezy, description, devDependencies, @make-it-ezy/core@workspace:*, engines, node, files (+12 more)

### Community 17 - "3. Stage 1: code"
Cohesion: 0.20
Nodes (10): 1. Features, 2. Security, 3. Stage 1: code, 5. CI workflows (read in main session) ✔, 6. Token overhead (code reading only, no benchmarks) ✔, Broken, Missing, Not covered (+2 more)

### Community 18 - "Design"
Cohesion: 0.15
Nodes (16): CapabilityMatch, extractCapabilities(), extractCapabilityMatches(), LEXICON, LexiconEntry, baseSkipHints(), DOMAIN_LABELS, extractRequirements() (+8 more)

### Community 19 - "steps"
Cohesion: 0.07
Nodes (33): name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress, group (+25 more)

### Community 20 - "updates"
Cohesion: 0.20
Nodes (9): patterns, actions, interval, updates, directory, groups, package-ecosystem, schedule (+1 more)

### Community 21 - "search.ts"
Cohesion: 0.05
Nodes (77): 3. Bugs, sanitizeText(), defaultDoctorSources(), runDoctor(), sourceStatusToDoctorStatus(), tryVersion(), errText(), failureResult() (+69 more)

### Community 22 - "handoff.test.ts"
Cohesion: 0.19
Nodes (14): GH_REPO, GH_TOKEN, NODE_AUTH_TOKEN, TAG, TARBALL, steps, steps, steps (+6 more)

### Community 23 - "core/src/index.ts"
Cohesion: 0.15
Nodes (29): Unclear, B. Improvement proposals and golden validation, Bounded `ezy verify` outcome evidence slice, Step 4: `ezy approve` and golden gates (decision A2), DoctorOptions, aggregateEvidence(), buildIntentIntake(), composeSkillSpec() (+21 more)

### Community 24 - "core/package.json"
Cohesion: 0.10
Nodes (19): description, engines, node, exports, files, keywords, license, main (+11 more)

### Community 25 - "Make It Ezy — Agent Operating Guide"
Cohesion: 0.20
Nodes (10): 1. Start sequence, 2. Source-of-truth hierarchy, 3. Long-term direction, 4. Product truth, 5. Work protocol, 6. Branches, commits, and PRs, 7. Audits, 8. Builder skills and tools (+2 more)

### Community 26 - "Changelog"
Cohesion: 0.07
Nodes (29): [0.1.0](https://github.com/ezmichaely/make-it-ezy/releases/tag/v0.1.0) (2026-11-05), [0.1.1](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.0...v0.1.1) (2026-11-05), [0.1.2](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.1...v0.1.2) (2026-11-05), [0.1.3](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.2...v0.1.3) (2026-11-05), [0.1.4](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.3...v0.1.4) (2026-11-06), [0.1.5](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.4...v0.1.5) (2026-11-18), [0.1.6](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.5...v0.1.6) (2026-11-28), [0.1.7](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.6...v0.1.7) (2026-11-29) (+21 more)

### Community 27 - "brief.ts"
Cohesion: 0.16
Nodes (21): Step 5: Done-when checks (decision A3), Step 6: Prompt Master + Grill Me in intake (decision C1, issue #88), DECISION_STATES, formatBriefInstructions(), isInvisible(), KNOWN_KEYS, RESEARCH_KINDS, TASK_TYPES (+13 more)

### Community 28 - "ref_node_fs"
Cohesion: 0.17
Nodes (5): sample, detectPackageManager(), PackageManagerId, vitest, root

### Community 29 - "handoff.ts"
Cohesion: 0.13
Nodes (23): appendWorkflowToPrompt(), BASE_NOTES, BuildHandoffOptions, buildPrompt(), dedupeItems(), escapeShellishDoubleQuoted(), HandoffItemInput, isAvailableLocalHit() (+15 more)

### Community 30 - "parseBrief"
Cohesion: 0.35
Nodes (14): compact(), isRecord(), parseBrief(), parseExclusion(), parseFinding(), parseOpenQuestion(), parseProductProfile(), parseProfileDecision() (+6 more)

### Community 31 - "Builder Skill Router (Make It Ezy dev)"
Cohesion: 0.25
Nodes (7): Boundary, Builder Skill Router (Make It Ezy dev), Ezy-dev specific checks, Minimum set rule, Output, Routing table, Start first

### Community 32 - "Full repository audit: Claude Opus 5.5, 2026-12-08"
Cohesion: 0.25
Nodes (8): RELEASE_TAG, publish, env, if, name, needs, runs-on, timeout-minutes

### Community 33 - "Step 9 (last): STAY-FIXED (M) [Q20, Q22, Q25]"
Cohesion: 0.25
Nodes (8): release-please, release_created, tag_name, version, if, name, outputs, runs-on

### Community 34 - "ensure-graphify.mjs"
Cohesion: 0.29
Nodes (6): labels, title, changelog, categories, exclude, labels

### Community 35 - "publish"
Cohesion: 0.22
Nodes (9): with, cache, config-file, manifest-file, node-version, persist-credentials, ref, registry-url (+1 more)

### Community 36 - "format.ts"
Cohesion: 0.14
Nodes (13): formatSearch(), HandoffReport, InspectFinding, InspectRiskLevel, SkillInspection, InstallPreview, InstallResult, SKILLS_INSTALLER_PACKAGE (+5 more)

### Community 37 - "Contributing"
Cohesion: 0.40
Nodes (5): Builder skills (development only), Contributing, Develop, Principles, Pull requests

### Community 38 - "Benchmark Pilot 1: Run Kit"
Cohesion: 0.22
Nodes (7): 1. Before the pilot (once), 2. Per-run checklist, 4. Criterion IDs, 5. Briefs and evidence templates (`kit-files.mjs`), 6. Token totals (`tokens.mjs`), 7. Results table, Benchmark Pilot 1: Run Kit

### Community 39 - "compilerOptions"
Cohesion: 0.12
Nodes (15): compilerOptions, declaration, declarationMap, esModuleInterop, exactOptionalPropertyTypes, forceConsistentCasingInFileNames, lib, module (+7 more)

### Community 40 - "4. Dead code and test gaps"
Cohesion: 0.33
Nodes (7): permissions, contents, issues, packages, pull-requests, permissions, permissions

### Community 41 - "6. The old questionnaire (`.audit/salvage/pr135/QUESTIONS.md`) and today's decisions"
Cohesion: 0.29
Nodes (6): 0.1.8 (2026-12-07), ⚠️ Breaking changes, Dependencies, Features, Fixes, What's Changed

### Community 42 - "CI and releases"
Cohesion: 0.33
Nodes (6): Changelog, CI and releases, Gates on every PR and push to `main`, Maintainer checklist, Publishing, Releases

### Community 43 - "Decision: Verify, brief and project memory"
Cohesion: 0.17
Nodes (12): A1. Check origin (amends A), A2. Golden gates (amends A), A3. Done-when checks (implements A1 slice 2), A. Requirement evidence for `ezy verify`, B. Retry and resume, C1. Prompt Master + Grill Me in intake (implements C for #88), C. Clarification and build profile, D. Git as shared memory (+4 more)

### Community 44 - "golden.test.ts"
Cohesion: 0.24
Nodes (7): agents, repoRoot, compareUrlFor(), formatBullet(), formatReleaseNotes(), main(), fixture

### Community 45 - "Archive index"
Cohesion: 0.40
Nodes (5): 2026-12-08 docs consolidation (recover from `c9610be`), 2026-12-10 vision consolidation (recover from this branch's parent), Archive index, Earlier removals, Superseded audits

### Community 46 - "8. Verdict per doc"
Cohesion: 0.33
Nodes (5): jobs, name, on, push, branches

### Community 51 - "contractors.ts"
Cohesion: 0.16
Nodes (15): Needs work, C. Trust and provenance, Step 3: Review state everywhere (issue #152), BUILTIN_CONTRACTORS, Contractor, ContractorRecommendation, DEEP_RESEARCH_CONTRACTOR, DEEP_RESEARCH_SIGNALS (+7 more)

### Community 53 - "tag"
Cohesion: 0.33
Nodes (6): tag, workflow_dispatch, description, required, type, inputs

### Community 54 - "polish-notes"
Cohesion: 0.33
Nodes (6): polish-notes, if, name, needs, runs-on, timeout-minutes

### Community 55 - "Decision: Platform, bootstrap and distribution"
Cohesion: 0.50
Nodes (4): A. Agent bootstrap, B. Windows, C. Single public package, Decision: Platform, bootstrap and distribution

### Community 56 - "handleVerify"
Cohesion: 0.14
Nodes (21): asRecord(), captureGitAttribution(), gitText(), handleApprove(), readGatesFileSafe(), handleCompare(), handleVerify(), handleVerifyExport() (+13 more)

### Community 57 - "Pilot 2: does Ezy stop rework? (declared 2026-12-10, runs after runbook step 17)"
Cohesion: 0.22
Nodes (9): Arms, Fairness and leaks, Fix loop (counts rework), Pilot 2: does Ezy stop rework? (declared 2026-12-10, runs after runbook step 17), Pre-registered reading (fixed before run 1), Repeats and order, Setup, The timeline (one run = 5 tasks in order, same folder, a fresh session per task) (+1 more)

### Community 58 - "MVP Specification"
Cohesion: 0.09
Nodes (22): Brief clarification and decomposition (R12/R13 minimal slice), Broker workflow — first slice, Current CLI behavior, Distribution, `ezy approve`, `ezy capability plan`, `ezy compare`, `ezy hooks` (opt-in) (+14 more)

### Community 59 - "format.ts"
Cohesion: 0.18
Nodes (5): appendInstallHandoff(), formatHandoffPromptOnly(), buildHandoff(), composeHandoffFromItems(), summarizeForPrompt()

### Community 60 - "Long-term architecture"
Cohesion: 0.10
Nodes (21): Composition principle, Conceptual layers, Destination, Evolution order, Evolution rule, Final principle, Home Ezy Node, How a feature earns its place (+13 more)

### Community 61 - "plan.ts"
Cohesion: 0.13
Nodes (16): buildProjectSummary(), emptyReport(), PlanOptions, planOutcome(), summarizeProject(), fixtureProject(), hit(), item() (+8 more)

### Community 62 - "steps"
Cohesion: 0.11
Nodes (17): runs-on, steps, LABELS, jobs, check-owner-approval, name, on, pull_request (+9 more)

### Community 63 - "Skill scan corpus disposition"
Cohesion: 0.20
Nodes (7): expected, globalLock, globalSkills, lock, repoLock, repoRoot, repoSkills

### Community 64 - "install-plan-once.test.ts"
Cohesion: 0.15
Nodes (11): buildHandoffSpy, buildInstallPreviewSpy, composeHandoffFromItemsSpy, formatHandoffSpy, formatInstallPreviewSpy, formatInstallResultSpy, minimalHandoff, minimalPlan (+3 more)

### Community 65 - "rules-sync.ts"
Cohesion: 0.19
Nodes (11): BEGIN_MARKER, END_MARKER, isErrnoException(), renderDoNotChange(), renderRulesList(), renderRulesSyncBlock(), replaceMarkedBlock(), RulesSyncError (+3 more)

### Community 66 - "gates.ts"
Cohesion: 0.16
Nodes (12): CappedOutput, detectRanNoTests(), Gate, GATE_KINDS, GateKind, GateRunResult, GatesFile, NO_TEST_PATTERNS (+4 more)

### Community 67 - "Tier 2 — make regressions visible (cheap compounding quality)"
Cohesion: 0.20
Nodes (8): cliPackage, config, corePackage, manifest, PackageJson, ReleasePleaseConfig, repoRoot, rootPackage

### Community 68 - "host-skills.ts"
Cohesion: 0.38
Nodes (9): contractorUnitSkills(), buildWorkflow(), ContractorAvailability, contractorAvailability(), contractorRequiredSkills(), HostSkillOptions, isGlobalSkill(), parseHostSkills() (+1 more)

### Community 69 - "release-please-config.json"
Cohesion: 0.40
Nodes (4): include-component-in-tag, packages, release-type, $schema

### Community 70 - "cli/tsconfig.json"
Cohesion: 0.20
Nodes (9): compilerOptions, composite, outDir, rootDir, exclude, extends, include, ../../tsconfig.base.json (+1 more)

### Community 71 - "Runbook: golden gates, strict handoff and verify"
Cohesion: 0.08
Nodes (24): 0. Read first, every time you start or resume, 1. Standing rules for the whole session, 2. The sequence, 3. Stop and report (do not push on) when, 3a. End of the session: the staging PR, 4. Not in this session, 5. After Step 9 (Ez, by hand), Appendix A: `VISION.md` (copy verbatim, without the outer fence) (+16 more)

### Community 72 - "loadCapabilityCatalog"
Cohesion: 0.29
Nodes (7): handleCapability(), 1) Curated skill content (`catalog/skills/`), 2) Capability metadata index (`catalog/capabilities.v1.json`), Catalog, loadCapabilityCatalog(), loadDefaultCapabilityCatalog(), resolveDefaultCapabilityCatalogPath()

### Community 73 - "Current state (2026-12-08)"
Cohesion: 0.67
Nodes (3): Approved next work (owner decisions, 2026-12-08), Current state (2026-12-08), Release coordination

### Community 74 - "Full repository audit: Claude Opus 5.5, 2026-12-08"
Cohesion: 0.29
Nodes (6): 1. Owner decisions (Stage 3 answers), 5. Stage 0: branch actions taken, 6. Features in plain words, Actions taken 2026-12-08 (on user decision), CodeQL failure (item 6), Full repository audit: Claude Opus 5.5, 2026-12-08

### Community 75 - "golden.test.ts"
Cohesion: 0.25
Nodes (4): cases, Expectation, goldenDir, tempDirs

### Community 76 - "3. Prompts"
Cohesion: 0.33
Nodes (6): 3. Prompts, Task 1: `verify --run` hint, Task 2: `plan` hides reasons, Task 3: `verify export` and stray files, Task 4: Remote search scoring, Task 5: Adapter conformance test

### Community 77 - "analyze.ts"
Cohesion: 0.24
Nodes (8): AnalyzeOptions, analyzeProject(), allDeps(), detectFrameworks(), hasDep(), PackageJsonLike, readPackageJson(), isGitRepository()

### Community 78 - "CI before push"
Cohesion: 0.40
Nodes (4): CI before push, Do not, Gate (must match `.github/workflows/ci.yml`), Procedure

### Community 79 - "findProjectRoot"
Cohesion: 0.20
Nodes (11): handleRules(), 4. Dead code and test gaps, Dead or duplicated code, Riskiest gaps (no test touches the dangerous part), Test map (summary), Weak tests, findProjectRoot(), FindProjectRootOptions (+3 more)

### Community 80 - "formatPlan"
Cohesion: 0.67
Nodes (3): Pilot 1: predeclared tasks (approved by the owner on 2026-12-08), Step 13: `plan` shows every "Not needed" reason (Pilot 1 task 2), formatPlan()

### Community 81 - "Decision: Capability system"
Cohesion: 0.50
Nodes (4): A. Skill sources (provider-agnostic, optional), B. Catalog V1 schema, Decision: Capability system, E. External security-reviewer skills

### Community 82 - "link-builder-skills.mjs"
Cohesion: 0.32
Nodes (7): ensureAgentSymlink(), globalSkills, isLink(), linkDir(), localSkills, lock, repoRoot

### Community 83 - "prepare-package.mjs"
Cohesion: 0.12
Nodes (15): bundledCore, catalogDst, catalogSrc, coreDist, distDir, entry, here, licenseDst (+7 more)

### Community 87 - "PULL_REQUEST_TEMPLATE.md"
Cohesion: 0.20
Nodes (9): Before / Now, Notes, Product-state impact, Safety / compatibility, Scope, Source of truth, Verification, What changed (+1 more)

### Community 88 - "stripe-subscriptions/project/package.json"
Cohesion: 0.31
Nodes (8): dependencies, next@15.5.29, prisma@6.0.0, react@19.0.0, react, name, next, prisma

### Community 89 - "core/tsconfig.json"
Cohesion: 0.22
Nodes (8): compilerOptions, composite, outDir, rootDir, exclude, extends, include, ../../tsconfig.base.json

### Community 100 - "tsconfig.eslint.json"
Cohesion: 0.29
Nodes (6): compilerOptions, allowJs, noEmit, extends, include, ./tsconfig.base.json

### Community 108 - "Make It Ezy (agent adapter)"
Cohesion: 0.25
Nodes (7): Empty / new folders, Examples, Grill me (intake), Make It Ezy (agent adapter), Procedure, Resolve the CLI, Trust

### Community 112 - "archive/README.md"
Cohesion: 0.31
Nodes (4): A. Orchestrator: a thin, deterministic router, Decision: Engineering orchestrator and improvement proposals, Decisions, Writing a decision

### Community 116 - "repo-research/project/package.json"
Cohesion: 0.50
Nodes (4): devDependencies, typescript@5.0.0, typescript, name

### Community 117 - "small-ui-button/project/package.json"
Cohesion: 0.50
Nodes (4): dependencies, react@19.0.0, react, name

### Community 169 - "Architecture: how Make It Ezy works"
Cohesion: 0.18
Nodes (11): Architecture: how Make It Ezy works, Capability model, Contractors and workflow, Discovery sources, Division of responsibility, Flow, One sentence, Principles (+3 more)

### Community 177 - "Security Model"
Cohesion: 0.22
Nodes (9): Install gate (Phase 4 — partial), License caution (snapshot 2026-11-05), Risk levels, Safety review pass (skills, catalog entries, manifests), Security Model, Threats, Trust posture, Trust principles (+1 more)

## Knowledge Gaps
- **3 isolated node(s):** `./tsconfig.base.json`, `../../tsconfig.base.json`, `../../tsconfig.base.json`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 711 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **38 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `evaluateOutcome()` connect `core/src/index.ts` to `Current state (2026-12-08)`, `Architecture: how Make It Ezy works`, `Make It Ezy — Agent Operating Guide`, `MVP Specification`, `Long-term architecture`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `sanitizeText()` (e.g. with `3. Bugs` and `Step 2: Untrusted text boundary (issue #151)`) actually correct?**
  _`sanitizeText()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `./tsconfig.base.json`, `../../tsconfig.base.json`, `../../tsconfig.base.json` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `capability-catalog.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12643678160919541 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `ref_node_fs` to `capability-manifest.ts`, `package.json`, `capability-provision.ts`, `cli.test.ts`, `brain.ts`, `plan.ts`, `update.ts`, `install.ts`, `Design`, `search.ts`, `core/src/index.ts`, `format.ts`, `golden.test.ts`, `contractors.ts`, `format.ts`, `plan.ts`, `install-plan-once.test.ts`, `rules-sync.ts`, `Tier 2 — make regressions visible (cheap compounding quality)`, `golden.test.ts`, `analyze.ts`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `capability-manifest.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14112903225806453 - nodes in this community are weakly interconnected._
- **Why does `formatPlan()` connect `formatPlan` to `format.ts`, `cli/src/index.ts`, `2. Plan`, `core/src/index.ts`, `plan.ts`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._