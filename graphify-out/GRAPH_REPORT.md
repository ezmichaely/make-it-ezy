# Graph Report - make-it-ezy  (2026-12-11)

## Corpus Check
- 214 files · ~132,607 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 5, .mdc 1)

## Summary
- 1493 nodes · 3088 edges · 133 communities (91 shown, 42 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 38 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `60f741d6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- capability-catalog.ts
- core/src/select.ts
- title
- package.json
- core/src/index.ts
- Pilot 2: does Ezy stop rework? (declared 2026-12-10; kit in `benchmarks/pilot-2/`)
- cli.test.ts
- brain.ts
- README.md
- cli/src/index.ts
- requirements.ts
- analyze
- ref_node_os
- tokens.mjs
- Roadmap
- hooks.ts
- cli/package.json
- Make It Ezy — Vision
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
- plan.ts
- handoff.ts
- ref_node_url
- Builder Skill Router (Make It Ezy dev)
- publish
- release-please
- changelog
- with
- make-it-ezy-final_e397e695.md
- Contributing
- sanitizeText
- compilerOptions
- permissions
- What's Changed
- CI before push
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
- handleVerify
- searchSkills
- MVP Specification
- install.test.ts
- Long-term architecture
- prepare.mjs
- steps
- bootstrap-global-skills.mjs
- install-plan-once.test.ts
- rules-sync.ts
- gates.ts
- release-please-config.test.ts
- install.ts
- release-please-config.json
- ensure-graphify.mjs
- update.ts
- loadBundledCapabilityCatalog
- Releases
- findProjectRoot
- search.ts
- evaluateOutcome
- ref_node_fs
- github-skill-source.test.ts
- ref_node_path
- vitest
- Decision: Capability system
- link-builder-skills.mjs
- prepare-package.mjs
- shop.ts
- search-remote.ts
- compilerOptions
- PULL_REQUEST_TEMPLATE.md
- stripe-subscriptions/project/package.json
- resolveInstallTarget
- app/package.json
- ref_node_child_process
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
1. `vitest` - 54 edges
2. `main()` - 36 edges
3. `sanitizeText()` - 32 edges
4. `findProjectRoot()` - 31 edges
5. `handleVerify()` - 26 edges
6. `planOutcome()` - 25 edges
7. `MVP Specification` - 23 edges
8. `searchSkills()` - 22 edges
9. `tokenizeQuery()` - 20 edges
10. `analyzeProject()` - 18 edges

## Surprising Connections (you probably didn't know these)
- `C. Trust and provenance` --references--> `isContractorTrustRoutable()`  [INFERRED]
  docs/decisions/DECISION-CAPABILITY-SYSTEM.md → packages/core/src/contractors.ts
- `Next up` --references--> `evaluateOutcome()`  [INFERRED]
  docs/ROADMAP.md → packages/core/src/lifecycle.ts
- `1) Curated skill content (`catalog/skills/`)` --references--> `loadCuratedSkills()`  [INFERRED]
  catalog/README.md → packages/core/src/load-curated-skills.ts
- `A. Skill sources (provider-agnostic, optional)` --references--> `SkillSource`  [INFERRED]
  docs/decisions/DECISION-CAPABILITY-SYSTEM.md → packages/core/src/skill-source.ts
- `A3. Done-when checks (implements A1 slice 2)` --references--> `BriefRequirement`  [INFERRED]
  docs/decisions/DECISION-VERIFY-AND-BRIEF.md → packages/core/src/brief-types.ts

## Import Cycles
- None detected.

## Communities (133 total, 42 thin omitted)

### Community 0 - "capability-catalog.ts"
Cohesion: 0.05
Nodes (71): D. Project manifest and provisioning, asEnum(), asOptBool(), asOptEnum(), asOptNumber(), asOptString(), asOptStringArray(), asString() (+63 more)

### Community 1 - "core/src/select.ts"
Cohesion: 0.21
Nodes (13): descriptionWords(), nameTokens(), requirementRelevance(), scoreSkillText(), scoreTokens(), significantTokens(), stemToken(), tokenizeQuery() (+5 more)

### Community 2 - "title"
Cohesion: 0.09
Nodes (21): GH_REPO, GH_TOKEN, PR, TITLE, jobs, title, name, on (+13 more)

### Community 3 - "package.json"
Cohesion: 0.06
Nodes (39): description, devDependencies, eslint@^10.16.0, @eslint/js@^10.0.1, globals@^17.14.0, tsx@^4.19.3, @types/node@^22.13.10, typescript@^5.8.2 (+31 more)

### Community 4 - "core/src/index.ts"
Cohesion: 0.24
Nodes (13): BuildProductProfile, Exclusion, ResearchFinding, TaskStage, ContractorRecommendation, HandoffReport, HandoffSkill, CapabilityDecision (+5 more)

### Community 5 - "Pilot 2: does Ezy stop rework? (declared 2026-12-10; kit in `benchmarks/pilot-2/`)"
Cohesion: 0.18
Nodes (11): Arms, Benchmark pilot protocol, Fairness and leaks, Fix loop (counts rework), Pilot 1 result (2026-12-09, closed), Pilot 2: does Ezy stop rework? (declared 2026-12-10; kit in `benchmarks/pilot-2/`), Pre-registered reading (fixed before run 1), Repeats and order (+3 more)

### Community 6 - "cli.test.ts"
Cohesion: 0.15
Nodes (5): cliEntry, gitRepoWithApprovedFile(), repoRoot, runEzy(), tsx

### Community 7 - "brain.ts"
Cohesion: 0.14
Nodes (27): assertSize(), brainPath(), buildLastPlanDigest(), cleanLastPlan(), cleanNullable(), cleanProject(), cleanText(), cleanTextList() (+19 more)

### Community 8 - "README.md"
Cohesion: 0.20
Nodes (8): Current scope, Current status, Development, Distribution, Documentation map, For AI agents working in this repository, How it works, License

### Community 9 - "cli/src/index.ts"
Cohesion: 0.12
Nodes (32): appendInstallHandoff(), EvidenceFileCheck, GitAttribution, handleInstall(), handleUpdate(), InstallArgs, loadBriefOrFail(), main() (+24 more)

### Community 10 - "requirements.ts"
Cohesion: 0.11
Nodes (20): CapabilityMatch, extractCapabilities(), extractCapabilityMatches(), LEXICON, LexiconEntry, baseSkipHints(), DOMAIN_LABELS, extractRequirements() (+12 more)

### Community 11 - "analyze"
Cohesion: 0.08
Nodes (24): if, name, permissions, runs-on, steps, timeout-minutes, jobs, analyze (+16 more)

### Community 12 - "ref_node_os"
Cohesion: 0.27
Nodes (3): notNeededForQuery(), reasonFor(), recommendSkills()

### Community 13 - "tokens.mjs"
Cohesion: 0.20
Nodes (9): bashMentions, dir, files, models, seen, skillReads, skillsInvoked, superpowers (+1 more)

### Community 14 - "Roadmap"
Cohesion: 0.20
Nodes (10): Adding roadmap work, Approved next work (owner decisions, 2026-12-08), Current state (2026-12-11), Deliberately not current, Ideas (not approved), Next up, Phases, Release coordination (+2 more)

### Community 15 - "hooks.ts"
Cohesion: 0.16
Nodes (28): addEzyClaudeHooks(), addEzyPrePush(), backup(), claudeHooksInstalled(), has(), EZY_STOP_COMMAND, EZY_SUBAGENT_STOP_COMMAND, gitHooksDir() (+20 more)

### Community 16 - "cli/package.json"
Cohesion: 0.10
Nodes (20): bin, ezy, description, devDependencies, @make-it-ezy/core@workspace:*, engines, node, files (+12 more)

### Community 17 - "Make It Ezy — Vision"
Cohesion: 0.25
Nodes (8): Evolution order, How a feature earns its place, Make It Ezy — Vision, Must not / must protect, North star, Principles, Reference projects, The vision, piece by piece

### Community 18 - "host-skills.ts"
Cohesion: 0.44
Nodes (8): contractorUnitSkills(), buildWorkflow(), ContractorAvailability, contractorAvailability(), contractorRequiredSkills(), isGlobalSkill(), parseHostSkills(), missingContractorSkills()

### Community 19 - "check"
Cohesion: 0.07
Nodes (33): name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress, group (+25 more)

### Community 20 - "updates"
Cohesion: 0.20
Nodes (9): patterns, actions, interval, updates, directory, groups, package-ecosystem, schedule (+1 more)

### Community 21 - "github-skill-source.ts"
Cohesion: 0.21
Nodes (14): errText(), failureResult(), FetchOutcome, GitHubSkillSource, GitHubSkillSourceOptions, invalidJsonResult(), isSkillMdPath(), parseJsonObject() (+6 more)

### Community 22 - "steps"
Cohesion: 0.19
Nodes (14): GH_REPO, GH_TOKEN, NODE_AUTH_TOKEN, TAG, TARBALL, steps, steps, steps (+6 more)

### Community 23 - "lifecycle.ts"
Cohesion: 0.16
Nodes (17): Bounded `ezy verify` outcome evidence slice, CheckOrigin, ClarificationQuestion, EvidenceAggregate, ImprovementProposal, IntentIntake, LifecycleDecision, OutcomeEvaluation (+9 more)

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
Cohesion: 0.16
Nodes (27): compact(), DECISION_STATES, formatBriefInstructions(), isRecord(), KNOWN_KEYS, loadBrief(), parseBrief(), parseExclusion() (+19 more)

### Community 28 - "plan.ts"
Cohesion: 0.14
Nodes (18): normTokens(), queryCapabilityCatalog(), emptyReport(), PlanOptions, planOutcome(), decide(), toItem(), preferRecommendItem() (+10 more)

### Community 29 - "handoff.ts"
Cohesion: 0.11
Nodes (25): appendWorkflowToPrompt(), BASE_NOTES, BuildHandoffOptions, buildPrompt(), dedupeItems(), escapeShellishDoubleQuoted(), HandoffItemInput, isAvailableLocalHit() (+17 more)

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

### Community 36 - "make-it-ezy-final_e397e695.md"
Cohesion: 0.29
Nodes (6): Sheet: Master TODO, Sheet: Meta-Skills, Sheet: Progress, Sheet: Research Notes, Sheet: RESEARCH PROMPT, Sheet: Skill Inventory

### Community 37 - "Contributing"
Cohesion: 0.40
Nodes (5): Builder skills (development only), Contributing, Develop, Principles, Pull requests

### Community 38 - "sanitizeText"
Cohesion: 0.13
Nodes (21): isInvisible(), sanitizeText(), shortKey(), InspectOptions, inspectSkill(), empty(), listSkillFiles(), walk() (+13 more)

### Community 39 - "compilerOptions"
Cohesion: 0.05
Nodes (35): compilerOptions, composite, outDir, rootDir, exclude, extends, include, references (+27 more)

### Community 40 - "permissions"
Cohesion: 0.33
Nodes (7): permissions, contents, issues, packages, pull-requests, permissions, permissions

### Community 41 - "What's Changed"
Cohesion: 0.29
Nodes (6): 0.1.8 (2026-12-07), ⚠️ Breaking changes, Dependencies, Features, Fixes, What's Changed

### Community 42 - "CI before push"
Cohesion: 0.40
Nodes (4): CI before push, Do not, Gate (must match `.github/workflows/ci.yml`), Procedure

### Community 43 - "Decision: Verify, brief and project memory"
Cohesion: 0.17
Nodes (12): A1. Check origin (amends A), A2. Golden gates (amends A), A3. Done-when checks (implements A1 slice 2), A. Requirement evidence for `ezy verify`, B. Retry and resume, C1. Prompt Master + Grill Me in intake (implements C for #88), C. Clarification and build profile, D. Git as shared memory (+4 more)

### Community 44 - "golden.test.ts"
Cohesion: 0.25
Nodes (4): cases, Expectation, goldenDir, tempDirs

### Community 45 - "Archive index"
Cohesion: 0.33
Nodes (6): 2026-12-08 docs consolidation (recover from `c9610be`), 2026-12-10 vision consolidation (recover from this branch's parent), 2026-12-11 runbook close-out (recover from `a830b4e`), Archive index, Earlier removals, Superseded audits

### Community 46 - "release-please.yml"
Cohesion: 0.33
Nodes (5): jobs, name, on, push, branches

### Community 51 - "handoff.test.ts"
Cohesion: 0.13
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
Cohesion: 0.12
Nodes (17): asRecord(), captureGitAttribution(), extractBriefPath(), gitText(), handleApprove(), readGatesFileSafe(), handleCompare(), pick() (+9 more)

### Community 57 - "searchSkills"
Cohesion: 0.13
Nodes (18): cachedHits(), CachedSourceHits, isValidHit(), loadSearchCache(), normalizeQuery(), prune(), rememberHits(), sanitizeCachedHits() (+10 more)

### Community 58 - "MVP Specification"
Cohesion: 0.09
Nodes (22): Brief clarification and decomposition (R12/R13 minimal slice), Broker workflow — first slice, Current CLI behavior, Distribution, `ezy approve`, `ezy capability plan`, `ezy compare`, `ezy hooks` (opt-in) (+14 more)

### Community 59 - "install.test.ts"
Cohesion: 0.15
Nodes (9): planForRef(), findBuiltinContractor(), isInstallableSource(), installableContractor(), installerEnv(), runInstall(), FakeChild, validateInstallSkillName() (+1 more)

### Community 60 - "Long-term architecture"
Cohesion: 0.17
Nodes (12): Composition principle, Conceptual layers, Destination, Evolution rule, Final principle, Home Ezy Node, Integrations, Long-term architecture (+4 more)

### Community 61 - "prepare.mjs"
Cohesion: 0.47
Nodes (5): appSource, here, main(), run(), shellQuote()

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
Cohesion: 0.22
Nodes (11): BEGIN_MARKER, END_MARKER, isErrnoException(), renderDoNotChange(), renderRulesList(), renderRulesSyncBlock(), replaceMarkedBlock(), RulesSyncError (+3 more)

### Community 66 - "gates.ts"
Cohesion: 0.13
Nodes (20): runGatesOnlyHook(), Strict handoff (`ezy next --prompt-only`), branchChangeNote(), CappedOutput, detectRanNoTests(), Gate, GATE_KINDS, GateKind (+12 more)

### Community 67 - "release-please-config.test.ts"
Cohesion: 0.20
Nodes (8): cliPackage, config, corePackage, manifest, PackageJson, ReleasePleaseConfig, repoRoot, rootPackage

### Community 68 - "install.ts"
Cohesion: 0.17
Nodes (13): Contractor, buildCommand(), buildContractorPreview(), BuildInstallPreviewOptions, displayCommand(), INSTALL_MAX_OUTPUT_BYTES, INSTALL_TIMEOUT_MS, INSTALLER_ENV_ALLOW (+5 more)

### Community 69 - "release-please-config.json"
Cohesion: 0.40
Nodes (4): include-component-in-tag, packages, release-type, $schema

### Community 70 - "ensure-graphify.mjs"
Cohesion: 0.73
Nodes (4): commandSucceeds(), ensureGraphify(), hasGraphify(), main()

### Community 71 - "update.ts"
Cohesion: 0.20
Nodes (18): handleVersion(), buildEzyUpdatePlan(), compareIdentifiers(), compareVersions(), detectEzyUpdateMode(), EzyUpdateCommand, EzyUpdateMode, EzyUpdatePlan (+10 more)

### Community 72 - "loadBundledCapabilityCatalog"
Cohesion: 0.24
Nodes (9): handleCapability(), isReviewedInstallSource(), 1) Curated skill content (`catalog/skills/`), 2) Capability metadata index (`catalog/capabilities.v1.json`), Catalog, loadBundledCapabilityCatalog(), loadCapabilityCatalog(), loadDefaultCapabilityCatalog() (+1 more)

### Community 73 - "Releases"
Cohesion: 0.33
Nodes (6): Changelog, CI and releases, Gates on every PR and push to `main`, Maintainer checklist, Publishing, Releases

### Community 74 - "findProjectRoot"
Cohesion: 0.60
Nodes (5): handleRules(), findProjectRoot(), buildInstallPreview(), isSkillInstalledLocally(), skillsDir()

### Community 75 - "search.ts"
Cohesion: 0.20
Nodes (15): defaultDoctorSources(), DoctorOptions, runDoctor(), sourceStatusToDoctorStatus(), makeSource(), tryVersion(), SearchReport, SkillHit (+7 more)

### Community 76 - "evaluateOutcome"
Cohesion: 0.16
Nodes (12): 4. Product truth, Runtime layout, A. Orchestrator: a thin, deterministic router, B. Improvement proposals and golden validation, Decision: Engineering orchestrator and improvement proposals, Lifecycle contracts, aggregateEvidence(), composeSkillSpec() (+4 more)

### Community 77 - "ref_node_fs"
Cohesion: 0.16
Nodes (10): AnalyzeOptions, allDeps(), detectFrameworks(), hasDep(), PackageJsonLike, readPackageJson(), detectPackageManager(), PackageManagerId (+2 more)

### Community 78 - "github-skill-source.test.ts"
Cohesion: 0.50
Nodes (3): jsonResponse(), router(), impl()

### Community 79 - "ref_node_path"
Cohesion: 0.19
Nodes (8): resolveDefaultCapabilityCatalogPath(), FindProjectRootOptions, hasProjectMarker(), hasWorkspaceSkillsRoot(), MARKERS, loadCuratedSkills(), resolveCuratedCatalogDir(), skillDirsFromCatalog()

### Community 80 - "vitest"
Cohesion: 0.19
Nodes (3): repoRoot, vitest, root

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

### Community 85 - "search-remote.ts"
Cohesion: 0.24
Nodes (6): errText(), isExactRemoteSkillMatch(), RemoteFailure, RemoteSearchResult, searchSkillsSh(), SkillsShHit

### Community 86 - "compilerOptions"
Cohesion: 0.25
Nodes (7): compilerOptions, module, moduleResolution, noEmit, strict, target, include

### Community 87 - "PULL_REQUEST_TEMPLATE.md"
Cohesion: 0.20
Nodes (9): Before / Now, Notes, Product-state impact, Safety / compatibility, Scope, Source of truth, Verification, What changed (+1 more)

### Community 88 - "stripe-subscriptions/project/package.json"
Cohesion: 0.31
Nodes (8): dependencies, next@15.5.29, prisma@6.0.0, react@19.0.0, react, name, next, prisma

### Community 91 - "app/package.json"
Cohesion: 0.29
Nodes (6): name, private, scripts, test, type, version

### Community 93 - "ref_node_child_process"
Cohesion: 0.20
Nodes (7): here, main(), repoRoot, runTest(), scoreResults(), repoRoot, score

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
Cohesion: 0.18
Nodes (11): Architecture: how Make It Ezy works, Capability model, Contractors and workflow, Discovery sources, Division of responsibility, Flow, One sentence, Principles (+3 more)

### Community 177 - "Security Model"
Cohesion: 0.22
Nodes (9): Install gate (Phase 4 — partial), License caution (snapshot 2026-11-05), Risk levels, Safety review pass (skills, catalog entries, manifests), Security Model, Threats, Trust posture, Trust principles (+1 more)

## Knowledge Gaps
- **42 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `capability-catalog.ts`, `core/src/select.ts`, `package.json`, `core/src/index.ts`, `cli.test.ts`, `brain.ts`, `requirements.ts`, `ref_node_os`, `hooks.ts`, `lifecycle.ts`, `brief.ts`, `plan.ts`, `ref_node_url`, `sanitizeText`, `golden.test.ts`, `handoff.test.ts`, `searchSkills`, `install.test.ts`, `install-plan-once.test.ts`, `rules-sync.ts`, `gates.ts`, `release-please-config.test.ts`, `ensure-graphify.mjs`, `update.ts`, `search.ts`, `evaluateOutcome`, `ref_node_fs`, `github-skill-source.test.ts`, `ref_node_path`, `shop.ts`, `search-remote.ts`?**
  _High betweenness centrality (0.102) - this node is a cross-community bridge._
- **Should `capability-catalog.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05189873417721519 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `release-please.yml` to `publish`, `release-please`, `polish-notes`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `title` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Why does `evaluateOutcome()` connect `evaluateOutcome` to `handleVerify`, `core/src/index.ts`, `Roadmap`, `lifecycle.ts`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05975609756097561 - nodes in this community are weakly interconnected._
- **Should `brain.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14408602150537633 - nodes in this community are weakly interconnected._