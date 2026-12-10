# Graph Report - make-it-ezy  (2026-12-10)

## Corpus Check
- 213 files · ~125,651 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 4, .mdc 1)

## Summary
- 1572 nodes · 3191 edges · 139 communities (97 shown, 42 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 80 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `37871677`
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
- 4. Stage 2: docs, issues, reconciliation
- Roadmap
- hooks.ts
- cli/package.json
- 3. Stage 1: code
- Design
- steps
- updates
- github-skill-source.ts
- handoff.test.ts
- core/src/index.ts
- core/package.json
- Make It Ezy — Agent Operating Guide
- Changelog
- brief.ts
- score-skill.ts
- handoff.ts
- parseBrief
- Builder Skill Router (Make It Ezy dev)
- Full repository audit: Claude Opus 5.5, 2026-12-08
- Step 9 (last): STAY-FIXED (M) [Q20, Q22, Q25]
- ensure-graphify.mjs
- publish
- core/src/index.ts
- Contributing
- inspect-skill.ts
- compilerOptions
- 4. Dead code and test gaps
- 6. The old questionnaire (`.audit/salvage/pr135/QUESTIONS.md`) and today's decisions
- CI.md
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
- runSpawn
- handleVerify
- search.ts
- MVP Specification
- install.test.ts
- Long-term architecture
- plan.test.ts
- steps
- Skill scan corpus disposition
- install-plan-once.test.ts
- rules-sync.ts
- gates.ts
- Tier 2 — make regressions visible (cheap compounding quality)
- install.ts
- release-please-config.json
- cli/tsconfig.json
- Runbook: golden gates, strict handoff and verify
- loadCapabilityCatalog
- buildIntentIntake
- Full repository audit: Claude Opus 5.5, 2026-12-08
- doctor.ts
- evaluateOutcome
- ref_node_fs
- 2. Plan
- findProjectRoot
- vitest
- Decision: Capability system
- link-builder-skills.mjs
- prepare-package.mjs
- shop.ts
- search-types.ts
- compilerOptions
- PULL_REQUEST_TEMPLATE.md
- stripe-subscriptions/project/package.json
- core/tsconfig.json
- sanitizeText
- app/package.json
- parseCapabilityManifest
- score.mjs
- ensure-graphify.mjs
- 1. Features
- formatBriefInstructions
- app/AGENTS.md
- pilot-2/README.md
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
1. `vitest` - 52 edges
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
- `Archive text that can mislead an agent` --references--> `TrustTier`  [INFERRED]
  docs/audits/FULL-REPOSITORY-AUDIT-CLAUDE-OPUS-5-5-2026-12-08.md → packages/core/src/capability-catalog-types.ts
- `A. Skill sources (provider-agnostic, optional)` --references--> `SkillSource`  [INFERRED]
  docs/decisions/DECISION-CAPABILITY-SYSTEM.md → packages/core/src/skill-source.ts
- `Missing` --references--> `saveCapabilityManifest()`  [INFERRED]
  docs/audits/FULL-REPOSITORY-AUDIT-CLAUDE-OPUS-5-5-2026-12-08.md → packages/core/src/capability-manifest.ts
- `1) Curated skill content (`catalog/skills/`)` --references--> `loadCuratedSkills()`  [INFERRED]
  catalog/README.md → packages/core/src/load-curated-skills.ts
- `C. Trust and provenance` --references--> `isContractorTrustRoutable()`  [INFERRED]
  docs/decisions/DECISION-CAPABILITY-SYSTEM.md → packages/core/src/contractors.ts

## Import Cycles
- None detected.

## Communities (139 total, 42 thin omitted)

### Community 0 - "capability-catalog.ts"
Cohesion: 0.13
Nodes (27): asEnum(), asOptBool(), asOptEnum(), asOptNumber(), asOptString(), asOptStringArray(), asString(), asStringArray() (+19 more)

### Community 1 - "capability-manifest.ts"
Cohesion: 0.16
Nodes (23): asEnum(), asOptEnum(), asOptString(), asOptStringArray(), asString(), EXEC_KINDS, isRecord(), parseBindings() (+15 more)

### Community 2 - "update.ts"
Cohesion: 0.09
Nodes (21): GH_REPO, GH_TOKEN, PR, TITLE, jobs, title, name, on (+13 more)

### Community 3 - "package.json"
Cohesion: 0.06
Nodes (39): description, devDependencies, eslint@^10.16.0, @eslint/js@^10.0.1, globals@^17.14.0, tsx@^4.19.3, @types/node@^22.13.10, typescript@^5.8.2 (+31 more)

### Community 4 - "capability-provision.ts"
Cohesion: 0.15
Nodes (18): Step 3: Review state everywhere (issue #152), loadBundledCapabilityCatalog(), baseRisk(), CapabilityActionKind, CapabilityActionPolicy, CapabilityActionPolicyInput, CapabilityDisposition, CapabilityRisk (+10 more)

### Community 5 - "Benchmark Pilot Protocol (R23)"
Cohesion: 0.05
Nodes (36): 1. Before the pilot (once), 2. Per-run checklist, 3. Prompts, 4. Criterion IDs, 5. Briefs and evidence templates (`kit-files.mjs`), 6. Token totals (`tokens.mjs`), 7. Results table, Benchmark Pilot 1: Run Kit (+28 more)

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
Nodes (22): HookPaths, captureGitAttribution(), EvidenceFileCheck, extractBriefPath(), GitAttribution, gitText(), handleInstall(), handleUpdate() (+14 more)

### Community 10 - "plan.ts"
Cohesion: 0.19
Nodes (17): buildProjectSummary(), emptyReport(), PlanOptions, planOutcome(), preferRecommendItem(), summarizeProject(), Requirement, nameTokens() (+9 more)

### Community 11 - "analyze"
Cohesion: 0.08
Nodes (24): if, name, permissions, runs-on, steps, timeout-minutes, jobs, analyze (+16 more)

### Community 12 - "update.ts"
Cohesion: 0.18
Nodes (19): handleVersion(), buildEzyUpdatePlan(), compareIdentifiers(), compareVersions(), detectEzyUpdateMode(), EzyUpdateCommand, EzyUpdateMode, EzyUpdatePlan (+11 more)

### Community 13 - "4. Stage 2: docs, issues, reconciliation"
Cohesion: 0.12
Nodes (16): 0. Start state, 1. Summary, 2. Code vs docs (origin/main), 3. Docs vs docs, 4. Stage 2: docs, issues, reconciliation, 6. The old questionnaire (`.audit/salvage/pr135/QUESTIONS.md`) and today's decisions, 6a. Is "63/63 resolved" true?, 6b. Old answers that conflict (+8 more)

### Community 14 - "Roadmap"
Cohesion: 0.33
Nodes (6): Adding roadmap work, Deliberately not current, Future horizon (directional, not a queue), Ideas (not approved), Phases, Roadmap

### Community 15 - "hooks.ts"
Cohesion: 0.17
Nodes (26): addEzyClaudeHooks(), addEzyPrePush(), backup(), claudeHooksInstalled(), EZY_STOP_COMMAND, EZY_SUBAGENT_STOP_COMMAND, gitHooksDir(), groupHasEzy() (+18 more)

### Community 16 - "cli/package.json"
Cohesion: 0.10
Nodes (20): bin, ezy, description, devDependencies, @make-it-ezy/core@workspace:*, engines, node, files (+12 more)

### Community 17 - "3. Stage 1: code"
Cohesion: 0.20
Nodes (10): 2. Security, 3. Bugs, 3. Stage 1: code, 4. Dead code and test gaps, 5. CI workflows (read in main session) ✔, Dead or duplicated code, Not covered, Riskiest gaps (no test touches the dangerous part) (+2 more)

### Community 18 - "Design"
Cohesion: 0.20
Nodes (12): baseSkipHints(), DOMAIN_LABELS, extractRequirements(), FRONTEND_IDS, FRONTEND_KEEP, hasFrontendStack(), isSmallUiChange(), RequirementsResult (+4 more)

### Community 19 - "steps"
Cohesion: 0.07
Nodes (33): name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress, group (+25 more)

### Community 20 - "updates"
Cohesion: 0.20
Nodes (9): patterns, actions, interval, updates, directory, groups, package-ecosystem, schedule (+1 more)

### Community 21 - "github-skill-source.ts"
Cohesion: 0.17
Nodes (16): errText(), failureResult(), FetchOutcome, GitHubSkillSource, GitHubSkillSourceOptions, invalidJsonResult(), isSkillMdPath(), parseJsonObject() (+8 more)

### Community 22 - "handoff.test.ts"
Cohesion: 0.19
Nodes (14): GH_REPO, GH_TOKEN, NODE_AUTH_TOKEN, TAG, TARBALL, steps, steps, steps (+6 more)

### Community 23 - "core/src/index.ts"
Cohesion: 0.17
Nodes (17): Bounded `ezy verify` outcome evidence slice, ClarificationQuestion, EvidenceAggregate, ImprovementProposal, IntentIntake, LifecycleDecision, OutcomeEvaluation, OutcomeEvaluationInput (+9 more)

### Community 24 - "core/package.json"
Cohesion: 0.10
Nodes (19): description, engines, node, exports, files, keywords, license, main (+11 more)

### Community 25 - "Make It Ezy — Agent Operating Guide"
Cohesion: 0.22
Nodes (9): 1. Start sequence, 2. Source-of-truth hierarchy, 3. Long-term direction, 5. Work protocol, 6. Branches, commits, and PRs, 7. Audits, 8. Builder skills and tools, 9. Commands (+1 more)

### Community 26 - "Changelog"
Cohesion: 0.07
Nodes (29): [0.1.0](https://github.com/ezmichaely/make-it-ezy/releases/tag/v0.1.0) (2026-11-05), [0.1.1](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.0...v0.1.1) (2026-11-05), [0.1.2](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.1...v0.1.2) (2026-11-05), [0.1.3](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.2...v0.1.3) (2026-11-05), [0.1.4](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.3...v0.1.4) (2026-11-06), [0.1.5](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.4...v0.1.5) (2026-11-18), [0.1.6](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.5...v0.1.6) (2026-11-28), [0.1.7](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.6...v0.1.7) (2026-11-29) (+21 more)

### Community 27 - "brief.ts"
Cohesion: 0.15
Nodes (22): DECISION_STATES, KNOWN_KEYS, RESEARCH_KINDS, TASK_TYPES, Brief, BriefRequirement, BriefResult, BriefTaskType (+14 more)

### Community 28 - "score-skill.ts"
Cohesion: 0.13
Nodes (20): CapabilityMatch, extractCapabilities(), extractCapabilityMatches(), LEXICON, LexiconEntry, notNeededForQuery(), reasonFor(), recommendSkills() (+12 more)

### Community 29 - "handoff.ts"
Cohesion: 0.13
Nodes (25): appendInstallHandoff(), appendWorkflowToPrompt(), BASE_NOTES, buildHandoff(), BuildHandoffOptions, buildPrompt(), composeHandoffFromItems(), dedupeItems() (+17 more)

### Community 30 - "parseBrief"
Cohesion: 0.45
Nodes (12): compact(), isRecord(), parseBrief(), parseExclusion(), parseFinding(), parseOpenQuestion(), parseProductProfile(), parseProfileDecision() (+4 more)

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

### Community 36 - "core/src/index.ts"
Cohesion: 0.17
Nodes (17): formatAnalysis(), formatDoctor(), formatHandoff(), formatHandoffPromptOnly(), formatInspect(), formatInstallPreview(), formatInstallResult(), formatRecommend() (+9 more)

### Community 37 - "Contributing"
Cohesion: 0.33
Nodes (5): Builder skills (development only), Contributing, Develop, Principles, Pull requests

### Community 38 - "inspect-skill.ts"
Cohesion: 0.16
Nodes (17): InspectOptions, inspectSkill(), listSkillFiles(), LockEntry, resolveLocalSkillDir(), scanFindings(), InspectFinding, InspectRiskLevel (+9 more)

### Community 39 - "compilerOptions"
Cohesion: 0.12
Nodes (15): compilerOptions, declaration, declarationMap, esModuleInterop, exactOptionalPropertyTypes, forceConsistentCasingInFileNames, lib, module (+7 more)

### Community 40 - "4. Dead code and test gaps"
Cohesion: 0.33
Nodes (7): permissions, contents, issues, packages, pull-requests, permissions, permissions

### Community 41 - "6. The old questionnaire (`.audit/salvage/pr135/QUESTIONS.md`) and today's decisions"
Cohesion: 0.29
Nodes (6): 0.1.8 (2026-12-07), ⚠️ Breaking changes, Dependencies, Features, Fixes, What's Changed

### Community 42 - "CI.md"
Cohesion: 0.17
Nodes (10): Changelog, CI and releases, Gates on every PR and push to `main`, Maintainer checklist, Publishing, Releases, CI before push, Do not (+2 more)

### Community 43 - "Decision: Verify, brief and project memory"
Cohesion: 0.17
Nodes (12): A1. Check origin (amends A), A2. Golden gates (amends A), A3. Done-when checks (implements A1 slice 2), A. Requirement evidence for `ezy verify`, B. Retry and resume, C1. Prompt Master + Grill Me in intake (implements C for #88), C. Clarification and build profile, D. Git as shared memory (+4 more)

### Community 44 - "golden.test.ts"
Cohesion: 0.13
Nodes (11): cases, Expectation, goldenDir, tempDirs, agents, repoRoot, compareUrlFor(), formatBullet() (+3 more)

### Community 45 - "Archive index"
Cohesion: 0.40
Nodes (5): 2026-12-08 docs consolidation (recover from `c9610be`), 2026-12-10 vision consolidation (recover from this branch's parent), Archive index, Earlier removals, Superseded audits

### Community 46 - "8. Verdict per doc"
Cohesion: 0.33
Nodes (5): jobs, name, on, push, branches

### Community 51 - "contractors.ts"
Cohesion: 0.14
Nodes (10): BUILTIN_CONTRACTORS, DEEP_RESEARCH_CONTRACTOR, DEEP_RESEARCH_SIGNALS, isContractorTrustRoutable(), isDeepResearchIntent(), ROUTABLE_TRUST_TIERS, routeContractors(), RouteContractorsOptions (+2 more)

### Community 53 - "tag"
Cohesion: 0.33
Nodes (6): tag, workflow_dispatch, description, required, type, inputs

### Community 54 - "polish-notes"
Cohesion: 0.33
Nodes (6): polish-notes, if, name, needs, runs-on, timeout-minutes

### Community 55 - "runSpawn"
Cohesion: 0.28
Nodes (6): A. Agent bootstrap, B. Windows, C. Single public package, Decision: Platform, bootstrap and distribution, CappedOutput, runSpawn()

### Community 56 - "handleVerify"
Cohesion: 0.19
Nodes (14): asRecord(), handleApprove(), readGatesFileSafe(), handleCompare(), handleVerify(), handleVerifyExport(), hasPackageScript(), readHookInput() (+6 more)

### Community 57 - "search.ts"
Cohesion: 0.19
Nodes (18): cachedHits(), CachedSourceHits, isValidHit(), loadSearchCache(), normalizeQuery(), prune(), rememberHits(), sanitizeCachedHits() (+10 more)

### Community 58 - "MVP Specification"
Cohesion: 0.10
Nodes (21): Brief clarification and decomposition (R12/R13 minimal slice), Broker workflow — first slice, Current CLI behavior, Distribution, `ezy approve`, `ezy capability plan`, `ezy compare`, `ezy hooks` (opt-in) (+13 more)

### Community 59 - "install.test.ts"
Cohesion: 0.12
Nodes (9): appSource, here, main(), run(), shellQuote(), repoRoot, score, fakeChild() (+1 more)

### Community 60 - "Long-term architecture"
Cohesion: 0.10
Nodes (20): Composition principle, Conceptual layers, Destination, Evolution order, Evolution rule, Final principle, Home Ezy Node, How a feature earns its place (+12 more)

### Community 61 - "plan.test.ts"
Cohesion: 0.38
Nodes (4): fixtureProject(), hit(), item(), stripeFixture()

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
Cohesion: 0.12
Nodes (19): runGatesOnlyHook(), Strict handoff (`ezy next --prompt-only`), branchChangeNote(), CappedOutput, detectRanNoTests(), Gate, GATE_KINDS, GateKind (+11 more)

### Community 67 - "Tier 2 — make regressions visible (cheap compounding quality)"
Cohesion: 0.20
Nodes (8): cliPackage, config, corePackage, manifest, PackageJson, ReleasePleaseConfig, repoRoot, rootPackage

### Community 68 - "install.ts"
Cohesion: 0.12
Nodes (30): Contractor, contractorUnitSkills(), findBuiltinContractor(), buildWorkflow(), ContractorAvailability, contractorAvailability(), contractorRequiredSkills(), HostSkillOptions (+22 more)

### Community 69 - "release-please-config.json"
Cohesion: 0.40
Nodes (4): include-component-in-tag, packages, release-type, $schema

### Community 70 - "cli/tsconfig.json"
Cohesion: 0.20
Nodes (9): compilerOptions, composite, outDir, rootDir, exclude, extends, include, ../../tsconfig.base.json (+1 more)

### Community 71 - "Runbook: golden gates, strict handoff and verify"
Cohesion: 0.09
Nodes (22): 0. Read first, every time you start or resume, 1. Standing rules for the whole session, 2. The sequence, 3. Stop and report (do not push on) when, 3a. End of the session: the staging PR, 4. Not in this session, 5. After Step 9 (Ez, by hand), Appendix A: `VISION.md` (copy verbatim, without the outer fence) (+14 more)

### Community 72 - "loadCapabilityCatalog"
Cohesion: 0.21
Nodes (10): handleCapability(), 1) Curated skill content (`catalog/skills/`), 2) Capability metadata index (`catalog/capabilities.v1.json`), Catalog, loadCapabilityCatalog(), loadDefaultCapabilityCatalog(), normTokens(), queryCapabilityCatalog() (+2 more)

### Community 73 - "buildIntentIntake"
Cohesion: 0.25
Nodes (8): 7. Ideas from old docs (captured before any deletion), Archive text that can mislead an agent, Features that exist only in old docs (not in code), Step 7: Lifecycle integration and clarify (L) [Q9, Q10, Q12], Approved next work (owner decisions, 2026-12-08), Current state (2026-12-08), Release coordination, buildIntentIntake()

### Community 74 - "Full repository audit: Claude Opus 5.5, 2026-12-08"
Cohesion: 0.33
Nodes (6): 1. Owner decisions (Stage 3 answers), 5. Stage 0: branch actions taken, 6. Features in plain words, Actions taken 2026-12-08 (on user decision), CodeQL failure (item 6), Full repository audit: Claude Opus 5.5, 2026-12-08

### Community 75 - "doctor.ts"
Cohesion: 0.26
Nodes (11): defaultDoctorSources(), DoctorOptions, runDoctor(), sourceStatusToDoctorStatus(), tryVersion(), SkillSource, SourceDiscoverOptions, SourceResult (+3 more)

### Community 76 - "evaluateOutcome"
Cohesion: 0.17
Nodes (15): 4. Product truth, Runtime layout, 4. Decisions vs implementation, 5. Issues and PRs vs code, Unclear, A. Orchestrator: a thin, deterministic router, B. Improvement proposals and golden validation, Decision: Engineering orchestrator and improvement proposals (+7 more)

### Community 77 - "ref_node_fs"
Cohesion: 0.14
Nodes (11): AnalyzeOptions, analyzeProject(), allDeps(), detectFrameworks(), hasDep(), PackageJsonLike, readPackageJson(), detectPackageManager() (+3 more)

### Community 78 - "2. Plan"
Cohesion: 0.13
Nodes (15): 2. Plan, 9a. Branch rule: declined [Q25], 9b. Doc cap of 30, enforced by CI [Q20], 9c. Agent rule block, 9d. Dependabot, 9e. Required checks [Q22], CUT (has not earned its place), Step 1: Branch cleanup (S) (+7 more)

### Community 79 - "findProjectRoot"
Cohesion: 0.31
Nodes (6): handleRules(), findProjectRoot(), FindProjectRootOptions, hasProjectMarker(), hasWorkspaceSkillsRoot(), MARKERS

### Community 81 - "Decision: Capability system"
Cohesion: 0.40
Nodes (5): A. Skill sources (provider-agnostic, optional), B. Catalog V1 schema, C. Trust and provenance, Decision: Capability system, E. External security-reviewer skills

### Community 82 - "link-builder-skills.mjs"
Cohesion: 0.32
Nodes (7): ensureAgentSymlink(), globalSkills, isLink(), linkDir(), localSkills, lock, repoRoot

### Community 83 - "prepare-package.mjs"
Cohesion: 0.12
Nodes (15): bundledCore, catalogDst, catalogSrc, coreDist, distDir, entry, here, licenseDst (+7 more)

### Community 84 - "shop.ts"
Cohesion: 0.22
Nodes (5): CheckoutOptions, CheckoutResult, Product, SHIPPING_FEE, Shop

### Community 85 - "search-types.ts"
Cohesion: 0.36
Nodes (6): loadCuratedSkills(), resolveCuratedCatalogDir(), skillDirsFromCatalog(), SearchReport, SkillHit, SkillSourceKind

### Community 86 - "compilerOptions"
Cohesion: 0.25
Nodes (7): compilerOptions, module, moduleResolution, noEmit, strict, target, include

### Community 87 - "PULL_REQUEST_TEMPLATE.md"
Cohesion: 0.20
Nodes (9): Before / Now, Notes, Product-state impact, Safety / compatibility, Scope, Source of truth, Verification, What changed (+1 more)

### Community 88 - "stripe-subscriptions/project/package.json"
Cohesion: 0.31
Nodes (8): dependencies, next@15.5.29, prisma@6.0.0, react@19.0.0, react, name, next, prisma

### Community 89 - "core/tsconfig.json"
Cohesion: 0.22
Nodes (8): compilerOptions, composite, outDir, rootDir, exclude, extends, include, ../../tsconfig.base.json

### Community 90 - "sanitizeText"
Cohesion: 0.29
Nodes (6): Step 2: Untrusted text boundary (issue #151), isInvisible(), loadBrief(), sanitizeText(), shortKey(), errorsOf()

### Community 91 - "app/package.json"
Cohesion: 0.29
Nodes (6): name, private, scripts, test, type, version

### Community 92 - "parseCapabilityManifest"
Cohesion: 0.57
Nodes (6): D. Project manifest and provisioning, loadCapabilityManifest(), parseCapabilityManifest(), saveCapabilityManifest(), sample, validateCapabilityManifest()

### Community 93 - "score.mjs"
Cohesion: 0.47
Nodes (5): here, main(), repoRoot, runTest(), scoreResults()

### Community 94 - "ensure-graphify.mjs"
Cohesion: 0.73
Nodes (4): commandSucceeds(), ensureGraphify(), hasGraphify(), main()

### Community 95 - "1. Features"
Cohesion: 0.40
Nodes (5): 1. Features, Broken, Missing, Needs work, Solid

### Community 96 - "formatBriefInstructions"
Cohesion: 0.50
Nodes (4): 6. Token overhead (code reading only, no benchmarks) ✔, Step 5: Done-when checks (decision A3), Step 6: Prompt Master + Grill Me in intake (decision C1, issue #88), formatBriefInstructions()

### Community 100 - "tsconfig.eslint.json"
Cohesion: 0.29
Nodes (6): compilerOptions, allowJs, noEmit, extends, include, ./tsconfig.base.json

### Community 108 - "Make It Ezy (agent adapter)"
Cohesion: 0.25
Nodes (7): Empty / new folders, Examples, Grill me (intake), Make It Ezy (agent adapter), Procedure, Resolve the CLI, Trust

### Community 116 - "repo-research/project/package.json"
Cohesion: 0.50
Nodes (4): devDependencies, typescript@5.0.0, typescript, name

### Community 117 - "small-ui-button/project/package.json"
Cohesion: 0.50
Nodes (4): dependencies, react@19.0.0, react, name

### Community 169 - "Architecture: how Make It Ezy works"
Cohesion: 0.20
Nodes (10): Architecture: how Make It Ezy works, Capability model, Contractors and workflow, Discovery sources, Division of responsibility, Flow, One sentence, Principles (+2 more)

### Community 177 - "Security Model"
Cohesion: 0.22
Nodes (9): Install gate (Phase 4 — partial), License caution (snapshot 2026-11-05), Risk levels, Safety review pass (skills, catalog entries, manifests), Security Model, Threats, Trust posture, Trust principles (+1 more)

## Knowledge Gaps
- **3 isolated node(s):** `./tsconfig.base.json`, `../../tsconfig.base.json`, `../../tsconfig.base.json`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 744 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **42 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `package.json`, `capability-provision.ts`, `cli.test.ts`, `brain.ts`, `plan.ts`, `hooks.ts`, `Design`, `github-skill-source.ts`, `core/src/index.ts`, `score-skill.ts`, `core/src/index.ts`, `inspect-skill.ts`, `golden.test.ts`, `contractors.ts`, `search.ts`, `install.test.ts`, `plan.test.ts`, `install-plan-once.test.ts`, `rules-sync.ts`, `Tier 2 — make regressions visible (cheap compounding quality)`, `loadCapabilityCatalog`, `doctor.ts`, `evaluateOutcome`, `ref_node_fs`, `findProjectRoot`, `shop.ts`, `search-types.ts`, `sanitizeText`, `parseCapabilityManifest`, `ensure-graphify.mjs`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **What connects `./tsconfig.base.json`, `../../tsconfig.base.json`, `../../tsconfig.base.json` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `capability-catalog.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1330049261083744 - nodes in this community are weakly interconnected._
- **Why does `evaluateOutcome()` connect `evaluateOutcome` to `handleVerify`, `buildIntentIntake`, `core/src/index.ts`, `core/src/index.ts`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `update.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Why does `formatPlan()` connect `Benchmark Pilot Protocol (R23)` to `cli/src/index.ts`, `core/src/index.ts`, `4. Stage 2: docs, issues, reconciliation`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05975609756097561 - nodes in this community are weakly interconnected._