# Graph Report - make-it-ezy  (2026-12-11)

## Corpus Check
- 218 files · ~158,575 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 5, .mdc 1)

## Summary
- 1616 nodes · 3285 edges · 134 communities (92 shown, 42 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 83 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a830b4ea`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- capability-catalog.ts
- capability-manifest.ts
- title
- package.json
- core/src/index.ts
- Benchmark Pilot Protocol (R23)
- cli.test.ts
- brain.ts
- README.md
- cli/src/index.ts
- requirements.ts
- analyze
- plan.ts
- 4. Stage 2: docs, issues, reconciliation
- buildIntentIntake
- hooks.ts
- cli/package.json
- 3. Stage 1: code
- host-skills.ts
- check
- updates
- github-skill-source.ts
- steps
- lifecycle.ts
- core/package.json
- Make It Ezy — Agent Operating Guide
- Changelog
- brief.ts
- plan.test.ts
- handoff.ts
- ref_node_url
- Builder Skill Router (Make It Ezy dev)
- publish
- release-please
- changelog
- with
- evaluateOutcome
- sanitizeText
- load-local-skills.ts
- compilerOptions
- permissions
- What's Changed
- AGENTS.md
- Decision: Verify, brief and project memory
- golden.test.ts
- Archive index
- release-please.yml
- code-review/SKILL.md
- documentation-writing/SKILL.md
- git-workflow/SKILL.md
- testing-with-vitest/SKILL.md
- handoff.test.ts
- typescript-best-practices/SKILL.md
- tag
- polish-notes
- runSpawn
- asRecord
- search.ts
- MVP Specification
- adapter.ts
- Long-term architecture
- ref_node_child_process
- steps
- bootstrap-global-skills.mjs
- install-plan-once.test.ts
- rules-sync.ts
- handleVerify
- release-please-config.test.ts
- install.ts
- release-please-config.json
- handleApprove
- Runbook: golden gates, strict handoff and verify
- Make It Ezy — Vision
- Releases
- Full repository audit: Claude Opus 5.5, 2026-12-08
- make-it-ezy-final_e397e695.md
- lifecycle.test.ts
- ref_node_fs
- 2. Plan
- findProjectRoot
- vitest
- Decision: Capability system
- link-builder-skills.mjs
- prepare-package.mjs
- shop.ts
- core/src/select.ts
- compilerOptions
- PULL_REQUEST_TEMPLATE.md
- stripe-subscriptions/project/package.json
- load-curated-skills.ts
- ensure-graphify.mjs
- app/package.json
- score.mjs
- app/AGENTS.md
- pilot-2/README.md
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
1. `vitest` - 55 edges
2. `main()` - 37 edges
3. `sanitizeText()` - 34 edges
4. `findProjectRoot()` - 34 edges
5. `Runbook: golden gates, strict handoff and verify` - 29 edges
6. `handleVerify()` - 26 edges
7. `planOutcome()` - 25 edges
8. `MVP Specification` - 24 edges
9. `searchSkills()` - 22 edges
10. `tokenizeQuery()` - 20 edges

## Surprising Connections (you probably didn't know these)
- `Step 2: Untrusted text boundary (issue #151)` --references--> `sanitizeText()`  [INFERRED]
  docs/runbooks/RUNBOOK-GATES-AND-HANDOFF.md → packages/core/src/brief.ts
- `Archive text that can mislead an agent` --references--> `TrustTier`  [INFERRED]
  docs/audits/FULL-REPOSITORY-AUDIT-CLAUDE-OPUS-5-5-2026-12-08.md → packages/core/src/capability-catalog-types.ts
- `Missing` --references--> `saveCapabilityManifest()`  [INFERRED]
  docs/audits/FULL-REPOSITORY-AUDIT-CLAUDE-OPUS-5-5-2026-12-08.md → packages/core/src/capability-manifest.ts
- `Broken` --references--> `findProjectRoot()`  [INFERRED]
  docs/audits/FULL-REPOSITORY-AUDIT-CLAUDE-OPUS-5-5-2026-12-08.md → packages/core/src/find-project-root.ts
- `Weak tests` --references--> `findProjectRoot()`  [INFERRED]
  docs/audits/FULL-REPOSITORY-AUDIT-CLAUDE-OPUS-5-5-2026-12-08.md → packages/core/src/find-project-root.ts

## Import Cycles
- None detected.

## Communities (134 total, 42 thin omitted)

### Community 0 - "capability-catalog.ts"
Cohesion: 0.11
Nodes (31): CUT (has not earned its place), asEnum(), asOptBool(), asOptEnum(), asOptNumber(), asOptString(), asOptStringArray(), asString() (+23 more)

### Community 1 - "capability-manifest.ts"
Cohesion: 0.21
Nodes (21): D. Project manifest and provisioning, asEnum(), asOptEnum(), asOptString(), asOptStringArray(), asString(), EXEC_KINDS, isRecord() (+13 more)

### Community 2 - "title"
Cohesion: 0.09
Nodes (21): GH_REPO, GH_TOKEN, PR, TITLE, jobs, title, name, on (+13 more)

### Community 3 - "package.json"
Cohesion: 0.06
Nodes (39): description, devDependencies, eslint@^10.16.0, @eslint/js@^10.0.1, globals@^17.14.0, tsx@^4.19.3, @types/node@^22.13.10, typescript@^5.8.2 (+31 more)

### Community 4 - "core/src/index.ts"
Cohesion: 0.09
Nodes (40): handleCapability(), 1) Curated skill content (`catalog/skills/`), 2) Capability metadata index (`catalog/capabilities.v1.json`), Catalog, Step 3: Review state everywhere (issue #152), loadBundledCapabilityCatalog(), loadCapabilityCatalog(), loadDefaultCapabilityCatalog() (+32 more)

### Community 5 - "Benchmark Pilot Protocol (R23)"
Cohesion: 0.06
Nodes (33): 1. Before the pilot (once), 2. Per-run checklist, 3. Prompts, 4. Criterion IDs, 5. Briefs and evidence templates (`kit-files.mjs`), 6. Token totals (`tokens.mjs`), 7. Results table, Benchmark Pilot 1: Run Kit (+25 more)

### Community 6 - "cli.test.ts"
Cohesion: 0.15
Nodes (5): cliEntry, gitRepoWithApprovedFile(), repoRoot, runEzy(), tsx

### Community 7 - "brain.ts"
Cohesion: 0.15
Nodes (29): assertSize(), brainPath(), buildLastPlanDigest(), cleanLastPlan(), cleanNullable(), cleanProject(), cleanText(), cleanTextList() (+21 more)

### Community 8 - "README.md"
Cohesion: 0.19
Nodes (8): Current scope, Current status, Development, Distribution, Documentation map, For AI agents working in this repository, How it works, License

### Community 9 - "cli/src/index.ts"
Cohesion: 0.12
Nodes (29): EvidenceFileCheck, extractBriefPath(), GitAttribution, handleInstall(), handleUpdate(), InstallArgs, isReviewedInstallSource(), loadBriefOrFail() (+21 more)

### Community 10 - "requirements.ts"
Cohesion: 0.11
Nodes (21): CapabilityMatch, extractCapabilities(), extractCapabilityMatches(), LEXICON, LexiconEntry, baseSkipHints(), DOMAIN_LABELS, extractRequirements() (+13 more)

### Community 11 - "analyze"
Cohesion: 0.08
Nodes (24): if, name, permissions, runs-on, steps, timeout-minutes, jobs, analyze (+16 more)

### Community 12 - "plan.ts"
Cohesion: 0.15
Nodes (14): buildProjectSummary(), emptyReport(), PlanOptions, planOutcome(), decide(), toItem(), preferRecommendItem(), summarizeProject() (+6 more)

### Community 13 - "4. Stage 2: docs, issues, reconciliation"
Cohesion: 0.14
Nodes (14): 0. Start state, 1. Summary, 3. Docs vs docs, 4. Stage 2: docs, issues, reconciliation, 6. The old questionnaire (`.audit/salvage/pr135/QUESTIONS.md`) and today's decisions, 6a. Is "63/63 resolved" true?, 6b. Old answers that conflict, 6c. Old MASTER-AUDIT findings (RT-01..30) (+6 more)

### Community 14 - "buildIntentIntake"
Cohesion: 0.14
Nodes (14): 7. Ideas from old docs (captured before any deletion), Archive text that can mislead an agent, Features that exist only in old docs (not in code), Step 7: Lifecycle integration and clarify (L) [Q9, Q10, Q12], Adding roadmap work, Approved next work (owner decisions, 2026-12-08), Current state (2026-12-11), Deliberately not current (+6 more)

### Community 15 - "hooks.ts"
Cohesion: 0.16
Nodes (28): addEzyClaudeHooks(), addEzyPrePush(), backup(), claudeHooksInstalled(), has(), EZY_STOP_COMMAND, EZY_SUBAGENT_STOP_COMMAND, gitHooksDir() (+20 more)

### Community 16 - "cli/package.json"
Cohesion: 0.10
Nodes (20): bin, ezy, description, devDependencies, @make-it-ezy/core@workspace:*, engines, node, files (+12 more)

### Community 17 - "3. Stage 1: code"
Cohesion: 0.12
Nodes (16): 1. Features, 2. Security, 3. Bugs, 3. Stage 1: code, 4. Dead code and test gaps, 5. CI workflows (read in main session) ✔, 6. Token overhead (code reading only, no benchmarks) ✔, Broken (+8 more)

### Community 18 - "host-skills.ts"
Cohesion: 0.38
Nodes (9): contractorUnitSkills(), buildWorkflow(), ContractorAvailability, contractorAvailability(), contractorRequiredSkills(), HostSkillOptions, isGlobalSkill(), parseHostSkills() (+1 more)

### Community 19 - "check"
Cohesion: 0.07
Nodes (33): name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress, group (+25 more)

### Community 20 - "updates"
Cohesion: 0.20
Nodes (9): patterns, actions, interval, updates, directory, groups, package-ecosystem, schedule (+1 more)

### Community 21 - "github-skill-source.ts"
Cohesion: 0.07
Nodes (44): defaultDoctorSources(), DoctorOptions, runDoctor(), sourceStatusToDoctorStatus(), makeSource(), tryVersion(), errText(), failureResult() (+36 more)

### Community 22 - "steps"
Cohesion: 0.19
Nodes (14): GH_REPO, GH_TOKEN, NODE_AUTH_TOKEN, TAG, TARBALL, steps, steps, steps (+6 more)

### Community 23 - "lifecycle.ts"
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
Cohesion: 0.17
Nodes (20): DECISION_STATES, KNOWN_KEYS, RESEARCH_KINDS, TASK_TYPES, Brief, BriefRequirement, BriefResult, BriefTaskType (+12 more)

### Community 28 - "plan.test.ts"
Cohesion: 0.16
Nodes (13): resolveInstallTarget(), fixtureProject(), hit(), item(), stripeFixture(), notNeededForQuery(), reasonFor(), recommendSkills() (+5 more)

### Community 29 - "handoff.ts"
Cohesion: 0.13
Nodes (25): appendInstallHandoff(), appendWorkflowToPrompt(), BASE_NOTES, buildHandoff(), buildPrompt(), composeHandoffFromItems(), dedupeItems(), escapeShellishDoubleQuoted() (+17 more)

### Community 30 - "ref_node_url"
Cohesion: 0.24
Nodes (7): agents, repoRoot, compareUrlFor(), formatBullet(), formatReleaseNotes(), main(), fixture

### Community 31 - "Builder Skill Router (Make It Ezy dev)"
Cohesion: 0.25
Nodes (7): Boundary, Builder Skill Router (Make It Ezy dev), Ezy-dev specific checks, Minimum set rule, Output, Routing table, Start first

### Community 32 - "publish"
Cohesion: 0.25
Nodes (8): RELEASE_TAG, publish, env, if, name, needs, runs-on, timeout-minutes

### Community 33 - "release-please"
Cohesion: 0.25
Nodes (8): release-please, release_created, tag_name, version, if, name, outputs, runs-on

### Community 34 - "changelog"
Cohesion: 0.29
Nodes (6): labels, title, changelog, categories, exclude, labels

### Community 35 - "with"
Cohesion: 0.22
Nodes (9): with, cache, config-file, manifest-file, node-version, persist-credentials, ref, registry-url (+1 more)

### Community 36 - "evaluateOutcome"
Cohesion: 0.40
Nodes (4): 4. Product truth, Runtime layout, Lifecycle contracts, evaluateOutcome()

### Community 37 - "sanitizeText"
Cohesion: 0.20
Nodes (20): Step 5: Done-when checks (decision A3), Step 6: Prompt Master + Grill Me in intake (decision C1, issue #88), compact(), formatBriefInstructions(), isInvisible(), isRecord(), loadBrief(), parseBrief() (+12 more)

### Community 38 - "load-local-skills.ts"
Cohesion: 0.48
Nodes (4): loadLocalSkills(), loadSkillsLock(), normalizeSkillsLock(), SkillsLock

### Community 39 - "compilerOptions"
Cohesion: 0.05
Nodes (35): compilerOptions, composite, outDir, rootDir, exclude, extends, include, references (+27 more)

### Community 40 - "permissions"
Cohesion: 0.33
Nodes (7): permissions, contents, issues, packages, pull-requests, permissions, permissions

### Community 41 - "What's Changed"
Cohesion: 0.29
Nodes (6): 0.1.8 (2026-12-07), ⚠️ Breaking changes, Dependencies, Features, Fixes, What's Changed

### Community 42 - "AGENTS.md"
Cohesion: 0.17
Nodes (9): Builder skills (development only), Contributing, Develop, Principles, Pull requests, CI before push, Do not, Gate (must match `.github/workflows/ci.yml`) (+1 more)

### Community 43 - "Decision: Verify, brief and project memory"
Cohesion: 0.17
Nodes (12): A1. Check origin (amends A), A2. Golden gates (amends A), A3. Done-when checks (implements A1 slice 2), A. Requirement evidence for `ezy verify`, B. Retry and resume, C1. Prompt Master + Grill Me in intake (implements C for #88), C. Clarification and build profile, D. Git as shared memory (+4 more)

### Community 44 - "golden.test.ts"
Cohesion: 0.18
Nodes (5): cases, Expectation, goldenDir, tempDirs, PlanReport

### Community 45 - "Archive index"
Cohesion: 0.40
Nodes (5): 2026-12-08 docs consolidation (recover from `c9610be`), 2026-12-10 vision consolidation (recover from this branch's parent), Archive index, Earlier removals, Superseded audits

### Community 46 - "release-please.yml"
Cohesion: 0.33
Nodes (5): jobs, name, on, push, branches

### Community 51 - "handoff.test.ts"
Cohesion: 0.11
Nodes (14): Needs work, C. Trust and provenance, BUILTIN_CONTRACTORS, Contractor, DEEP_RESEARCH_CONTRACTOR, DEEP_RESEARCH_SIGNALS, isContractorTrustRoutable(), isDeepResearchIntent() (+6 more)

### Community 53 - "tag"
Cohesion: 0.33
Nodes (6): tag, workflow_dispatch, description, required, type, inputs

### Community 54 - "polish-notes"
Cohesion: 0.33
Nodes (6): polish-notes, if, name, needs, runs-on, timeout-minutes

### Community 56 - "asRecord"
Cohesion: 0.20
Nodes (8): asRecord(), handleCompare(), pick(), handleVerifyExport(), hasPackageScript(), readHookInput(), readJsonFile(), validateVerifyEvidence()

### Community 57 - "search.ts"
Cohesion: 0.15
Nodes (18): cachedHits(), CachedSourceHits, isValidHit(), loadSearchCache(), normalizeQuery(), prune(), rememberHits(), sanitizeCachedHits() (+10 more)

### Community 58 - "MVP Specification"
Cohesion: 0.09
Nodes (23): Brief clarification and decomposition (R12/R13 minimal slice), Broker workflow — first slice, Current CLI behavior, Distribution, `ezy adapter`, `ezy approve`, `ezy capability plan`, `ezy compare` (+15 more)

### Community 59 - "adapter.ts"
Cohesion: 0.23
Nodes (12): ADAPTER_TARGETS, AdapterInstallResult, AdapterState, adapterStatus(), state(), AdapterTarget, adapterTargetDir(), installAdapter() (+4 more)

### Community 60 - "Long-term architecture"
Cohesion: 0.17
Nodes (12): Composition principle, Conceptual layers, Destination, Evolution rule, Final principle, Home Ezy Node, Integrations, Long-term architecture (+4 more)

### Community 61 - "ref_node_child_process"
Cohesion: 0.20
Nodes (7): appSource, here, main(), run(), shellQuote(), repoRoot, score

### Community 62 - "steps"
Cohesion: 0.11
Nodes (17): runs-on, steps, LABELS, jobs, check-owner-approval, name, on, pull_request (+9 more)

### Community 63 - "bootstrap-global-skills.mjs"
Cohesion: 0.20
Nodes (7): expected, globalLock, globalSkills, lock, repoLock, repoRoot, repoSkills

### Community 64 - "install-plan-once.test.ts"
Cohesion: 0.17
Nodes (11): buildHandoffSpy, buildInstallPreviewSpy, composeHandoffFromItemsSpy, formatHandoffSpy, formatInstallPreviewSpy, formatInstallResultSpy, minimalHandoff, minimalPlan (+3 more)

### Community 65 - "rules-sync.ts"
Cohesion: 0.17
Nodes (12): BEGIN_MARKER, END_MARKER, isErrnoException(), renderDoNotChange(), renderRulesList(), renderRulesSyncBlock(), replaceMarkedBlock(), RulesSyncError (+4 more)

### Community 66 - "handleVerify"
Cohesion: 0.13
Nodes (20): handleVerify(), runGatesOnlyHook(), runPackageScript(), Strict handoff (`ezy next --prompt-only`), branchChangeNote(), CappedOutput, detectRanNoTests(), Gate (+12 more)

### Community 67 - "release-please-config.test.ts"
Cohesion: 0.20
Nodes (8): cliPackage, config, corePackage, manifest, PackageJson, ReleasePleaseConfig, repoRoot, rootPackage

### Community 68 - "install.ts"
Cohesion: 0.12
Nodes (22): findBuiltinContractor(), buildCommand(), buildContractorPreview(), buildInstallPreview(), BuildInstallPreviewOptions, displayCommand(), INSTALL_MAX_OUTPUT_BYTES, INSTALL_TIMEOUT_MS (+14 more)

### Community 69 - "release-please-config.json"
Cohesion: 0.40
Nodes (4): include-component-in-tag, packages, release-type, $schema

### Community 70 - "handleApprove"
Cohesion: 0.25
Nodes (8): captureGitAttribution(), gitText(), handleApprove(), readGatesFileSafe(), Step 4: `ezy approve` and golden gates (decision A2), isRecord(), parseGates(), CheckOrigin

### Community 71 - "Runbook: golden gates, strict handoff and verify"
Cohesion: 0.07
Nodes (42): handleVersion(), buildEzyUpdatePlan(), compareIdentifiers(), compareVersions(), detectEzyUpdateMode(), EzyUpdateCommand, EzyUpdateMode, EzyUpdatePlan (+34 more)

### Community 72 - "Make It Ezy — Vision"
Cohesion: 0.25
Nodes (8): Evolution order, How a feature earns its place, Make It Ezy — Vision, Must not / must protect, North star, Principles, Reference projects, The vision, piece by piece

### Community 73 - "Releases"
Cohesion: 0.33
Nodes (6): Changelog, CI and releases, Gates on every PR and push to `main`, Maintainer checklist, Publishing, Releases

### Community 74 - "Full repository audit: Claude Opus 5.5, 2026-12-08"
Cohesion: 0.29
Nodes (6): 1. Owner decisions (Stage 3 answers), 5. Stage 0: branch actions taken, 6. Features in plain words, Actions taken 2026-12-08 (on user decision), CodeQL failure (item 6), Full repository audit: Claude Opus 5.5, 2026-12-08

### Community 75 - "make-it-ezy-final_e397e695.md"
Cohesion: 0.29
Nodes (6): Sheet: Master TODO, Sheet: Meta-Skills, Sheet: Progress, Sheet: Research Notes, Sheet: RESEARCH PROMPT, Sheet: Skill Inventory

### Community 76 - "lifecycle.test.ts"
Cohesion: 0.23
Nodes (11): 4. Decisions vs implementation, 5. Issues and PRs vs code, Unclear, A. Orchestrator: a thin, deterministic router, B. Improvement proposals and golden validation, Decision: Engineering orchestrator and improvement proposals, aggregateEvidence(), composeSkillSpec() (+3 more)

### Community 77 - "ref_node_fs"
Cohesion: 0.17
Nodes (11): AnalyzeOptions, analyzeProject(), allDeps(), detectFrameworks(), hasDep(), PackageJsonLike, readPackageJson(), detectPackageManager() (+3 more)

### Community 78 - "2. Plan"
Cohesion: 0.14
Nodes (14): 2. Plan, 9a. Branch rule: declined [Q25], 9b. Doc cap of 30, enforced by CI [Q20], 9c. Agent rule block, 9d. Dependabot, 9e. Required checks [Q22], Step 1: Branch cleanup (S), Step 2: Finish, sync docs and merge PR #139 (M) [Q2–Q6] (+6 more)

### Community 79 - "findProjectRoot"
Cohesion: 0.31
Nodes (6): handleRules(), findProjectRoot(), FindProjectRootOptions, hasProjectMarker(), hasWorkspaceSkillsRoot(), MARKERS

### Community 81 - "Decision: Capability system"
Cohesion: 0.50
Nodes (4): A. Skill sources (provider-agnostic, optional), B. Catalog V1 schema, Decision: Capability system, E. External security-reviewer skills

### Community 82 - "link-builder-skills.mjs"
Cohesion: 0.32
Nodes (7): ensureAgentSymlink(), globalSkills, isLink(), linkDir(), localSkills, lock, repoRoot

### Community 83 - "prepare-package.mjs"
Cohesion: 0.11
Nodes (17): adapterDst, adapterSrc, bundledCore, catalogDst, catalogSrc, coreDist, distDir, entry (+9 more)

### Community 84 - "shop.ts"
Cohesion: 0.22
Nodes (5): CheckoutOptions, CheckoutResult, Product, SHIPPING_FEE, Shop

### Community 85 - "core/src/select.ts"
Cohesion: 0.19
Nodes (16): descriptionWords(), nameTokens(), requirementRelevance(), scoreSkillText(), scoreTokens(), significantTokens(), stemToken(), tokenizeQuery() (+8 more)

### Community 86 - "compilerOptions"
Cohesion: 0.25
Nodes (7): compilerOptions, module, moduleResolution, noEmit, strict, target, include

### Community 87 - "PULL_REQUEST_TEMPLATE.md"
Cohesion: 0.20
Nodes (9): Before / Now, Notes, Product-state impact, Safety / compatibility, Scope, Source of truth, Verification, What changed (+1 more)

### Community 88 - "stripe-subscriptions/project/package.json"
Cohesion: 0.31
Nodes (8): dependencies, next@15.5.29, prisma@6.0.0, react@19.0.0, react, name, next, prisma

### Community 89 - "load-curated-skills.ts"
Cohesion: 0.60
Nodes (3): loadCuratedSkills(), resolveCuratedCatalogDir(), skillDirsFromCatalog()

### Community 90 - "ensure-graphify.mjs"
Cohesion: 0.73
Nodes (4): commandSucceeds(), ensureGraphify(), hasGraphify(), main()

### Community 91 - "app/package.json"
Cohesion: 0.29
Nodes (6): name, private, scripts, test, type, version

### Community 93 - "score.mjs"
Cohesion: 0.47
Nodes (5): here, main(), repoRoot, runTest(), scoreResults()

### Community 108 - "Make It Ezy (agent adapter)"
Cohesion: 0.25
Nodes (7): Empty / new folders, Examples, Grill me (intake), Make It Ezy (agent adapter), Procedure, Resolve the CLI, Trust

### Community 112 - "archive/README.md"
Cohesion: 0.24
Nodes (6): A. Agent bootstrap, B. Windows, C. Single public package, Decision: Platform, bootstrap and distribution, Decisions, Writing a decision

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
- **42 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `capability-catalog.ts`, `capability-manifest.ts`, `package.json`, `core/src/index.ts`, `cli.test.ts`, `brain.ts`, `requirements.ts`, `plan.ts`, `hooks.ts`, `github-skill-source.ts`, `lifecycle.ts`, `plan.test.ts`, `ref_node_url`, `sanitizeText`, `load-local-skills.ts`, `golden.test.ts`, `handoff.test.ts`, `search.ts`, `adapter.ts`, `install-plan-once.test.ts`, `rules-sync.ts`, `handleVerify`, `release-please-config.test.ts`, `install.ts`, `Runbook: golden gates, strict handoff and verify`, `lifecycle.test.ts`, `ref_node_fs`, `findProjectRoot`, `shop.ts`, `core/src/select.ts`, `load-curated-skills.ts`, `ensure-graphify.mjs`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Should `capability-catalog.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11229946524064172 - nodes in this community are weakly interconnected._
- **Why does `evaluateOutcome()` connect `evaluateOutcome` to `core/src/index.ts`, `handleApprove`, `lifecycle.test.ts`, `buildIntentIntake`, `lifecycle.ts`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `title` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `release-please.yml` to `publish`, `release-please`, `polish-notes`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05975609756097561 - nodes in this community are weakly interconnected._
- **Should `core/src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0927536231884058 - nodes in this community are weakly interconnected._