# Graph Report - make-it-ezy  (2026-12-11)

## Corpus Check
- 224 files · ~116,383 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 4, .mdc 1)

## Summary
- 1619 nodes · 3317 edges · 131 communities (89 shown, 42 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 52 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `68f65583`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- capability-catalog.ts
- capability-manifest.ts
- update.ts
- package.json
- plan.ts
- Benchmark Pilot Protocol (R23)
- cli.test.ts
- brain.ts
- README.md
- plan.test.ts
- cli/src/index.ts
- analyze
- sanitizeText
- 6. The old questionnaire (`.audit/salvage/pr135/QUESTIONS.md`) and today's decisions
- capability-provision.ts
- hooks.ts
- cli/package.json
- 3. Stage 1: code
- requirements.ts
- steps
- updates
- load-local-skills.ts
- handoff.test.ts
- core/src/index.ts
- core/package.json
- Make It Ezy — Agent Operating Guide
- Changelog
- score-skill.ts
- ref_node_fs
- handoff.ts
- ref_node_url
- Builder Skill Router (Make It Ezy dev)
- Full repository audit: Claude Opus 5.5, 2026-12-08
- Step 9 (last): STAY-FIXED (M) [Q20, Q22, Q25]
- ensure-graphify.mjs
- publish
- Full repository audit — code vs docs, issues and bugs
- Contributing
- ref_node_fs
- compilerOptions
- 4. Dead code and test gaps
- 6. The old questionnaire (`.audit/salvage/pr135/QUESTIONS.md`) and today's decisions
- AGENTS.md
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
- findProjectRoot
- brief.ts
- MVP Specification
- install.ts
- Long-term architecture
- prepare.mjs
- steps
- Skill scan corpus disposition
- install-plan-once.test.ts
- rules-sync.ts
- gates.ts
- Tier 2 — make regressions visible (cheap compounding quality)
- capability-manifest.ts
- release-please-config.json
- ensure-graphify.mjs
- Runbook: golden gates, strict handoff and verify
- confirmYesNo
- Releases
- Full repository audit: Claude Opus 5.5, 2026-12-08
- doctor.ts
- host-skills.ts
- analyze.ts
- Roadmap
- findProjectRoot
- vitest
- runSpawn
- link-builder-skills.mjs
- prepare-package.mjs
- shop.ts
- pilot-2-kit.test.ts
- compilerOptions
- PULL_REQUEST_TEMPLATE.md
- stripe-subscriptions/project/package.json
- Decision: Capability system
- app/package.json
- score.mjs
- app/AGENTS.md
- pilot-2/README.md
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
- CLAUDE.md

## God Nodes (most connected - your core abstractions)
1. `vitest` - 59 edges
2. `main()` - 38 edges
3. `findProjectRoot()` - 33 edges
4. `sanitizeText()` - 32 edges
5. `planOutcome()` - 25 edges
6. `handleVerify()` - 25 edges
7. `MVP Specification` - 24 edges
8. `searchSkills()` - 22 edges
9. `tokenizeQuery()` - 20 edges
10. `analyzeProject()` - 18 edges

## Surprising Connections (you probably didn't know these)
- `A. Skill sources (provider-agnostic, optional)` --references--> `SkillSource`  [INFERRED]
  docs/decisions/DECISION-CAPABILITY-SYSTEM.md → packages/core/src/skill-source.ts
- `1) Curated skill content (`catalog/skills/`)` --references--> `loadCuratedSkills()`  [INFERRED]
  catalog/README.md → packages/core/src/load-curated-skills.ts
- `4. Product truth` --references--> `evaluateOutcome()`  [INFERRED]
  AGENTS.md → packages/core/src/lifecycle.ts
- `Runtime layout` --references--> `evaluateOutcome()`  [INFERRED]
  docs/architecture/ARCHITECTURE.md → packages/core/src/lifecycle.ts
- `Verified consistent (checked, no finding)` --references--> `evaluateOutcome()`  [INFERRED]
  docs/audits/FULL-REPOSITORY-AUDIT-MIMO-V2-6-FLASH-2026-12-11.md → packages/core/src/lifecycle.ts

## Import Cycles
- None detected.

## Communities (131 total, 42 thin omitted)

### Community 0 - "capability-catalog.ts"
Cohesion: 0.22
Nodes (13): errText(), failureResult(), FetchOutcome, GitHubSkillSourceOptions, invalidJsonResult(), isSkillMdPath(), parseJsonObject(), parseRepoQuery() (+5 more)

### Community 1 - "capability-manifest.ts"
Cohesion: 0.12
Nodes (28): handleCapability(), 1) Curated skill content (`catalog/skills/`), 2) Capability metadata index (`catalog/capabilities.v1.json`), Catalog, asEnum(), asOptBool(), asOptEnum(), asOptNumber() (+20 more)

### Community 2 - "update.ts"
Cohesion: 0.09
Nodes (21): GH_REPO, GH_TOKEN, PR, TITLE, jobs, title, name, on (+13 more)

### Community 3 - "package.json"
Cohesion: 0.06
Nodes (39): description, devDependencies, eslint@^10.16.0, @eslint/js@^10.0.1, globals@^17.14.0, tsx@^4.19.3, @types/node@^22.13.10, typescript@^5.8.2 (+31 more)

### Community 4 - "plan.ts"
Cohesion: 0.15
Nodes (19): buildProjectSummary(), emptyReport(), PlanOptions, planOutcome(), decide(), toItem(), summarizeProject(), CapabilityDecision (+11 more)

### Community 5 - "Benchmark Pilot Protocol (R23)"
Cohesion: 0.18
Nodes (11): Arms, Benchmark pilot protocol, Fairness and leaks, Fix loop (counts rework), Pilot 1 result (2026-12-09, closed), Pilot 2: does Ezy stop rework? (declared 2026-12-10; kit in `benchmarks/pilot-2/`), Pre-registered reading (fixed before run 1), Repeats and order (+3 more)

### Community 6 - "cli.test.ts"
Cohesion: 0.17
Nodes (5): cliEntry, gitRepoWithApprovedFile(), repoRoot, runEzy(), tsx

### Community 7 - "brain.ts"
Cohesion: 0.09
Nodes (40): main(), assertSize(), brainPath(), buildLastPlanDigest(), cleanLastPlan(), cleanNullable(), cleanProject(), cleanText() (+32 more)

### Community 8 - "README.md"
Cohesion: 0.19
Nodes (8): Current scope, Current status, Development, Documentation map, For AI agents working in this repository, How it works, License, Quick start

### Community 9 - "plan.test.ts"
Cohesion: 0.15
Nodes (12): fixtureProject(), hit(), item(), stripeFixture(), notNeededForQuery(), reasonFor(), recommendSkills(), RecommendItem (+4 more)

### Community 10 - "cli/src/index.ts"
Cohesion: 0.04
Nodes (15): appendInstallHandoff(), EvidenceFileCheck, extractBriefPath(), GitAttribution, handleInstall(), InstallArgs, noteOnline(), parseInstallArgs() (+7 more)

### Community 11 - "analyze"
Cohesion: 0.08
Nodes (24): if, name, permissions, runs-on, steps, timeout-minutes, jobs, analyze (+16 more)

### Community 12 - "sanitizeText"
Cohesion: 0.20
Nodes (11): InspectOptions, inspectSkill(), listSkillFiles(), walk(), LockEntry, resolveLocalSkillDir(), scanFindings(), InspectFinding (+3 more)

### Community 13 - "6. The old questionnaire (`.audit/salvage/pr135/QUESTIONS.md`) and today's decisions"
Cohesion: 0.20
Nodes (9): bashMentions, dir, files, models, seen, skillReads, skillsInvoked, superpowers (+1 more)

### Community 14 - "capability-provision.ts"
Cohesion: 0.13
Nodes (29): isReviewedInstallSource(), loadBundledCapabilityCatalog(), CapabilityCatalogEntryV1, CapabilityCatalogQuery, CapabilityCatalogQueryResult, CapabilityCatalogV1, CapabilityInstall, CapabilityKind (+21 more)

### Community 15 - "hooks.ts"
Cohesion: 0.11
Nodes (36): addEzyClaudeHooks(), addEzyPrePush(), backup(), claudeHooksInstalled(), EZY_STOP_COMMAND, EZY_SUBAGENT_STOP_COMMAND, gitHooksDir(), groupHasEzy() (+28 more)

### Community 16 - "cli/package.json"
Cohesion: 0.10
Nodes (20): bin, ezy, description, devDependencies, @make-it-ezy/core@workspace:*, engines, node, files (+12 more)

### Community 17 - "3. Stage 1: code"
Cohesion: 0.29
Nodes (11): ADAPTER_TARGETS, AdapterInstallResult, AdapterState, adapterStatus(), AdapterTarget, adapterTargetDir(), installAdapter(), isSymlink() (+3 more)

### Community 18 - "requirements.ts"
Cohesion: 0.13
Nodes (17): CapabilityMatch, extractCapabilities(), extractCapabilityMatches(), LEXICON, LexiconEntry, baseSkipHints(), DOMAIN_LABELS, extractRequirements() (+9 more)

### Community 19 - "steps"
Cohesion: 0.07
Nodes (33): name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress, group (+25 more)

### Community 20 - "updates"
Cohesion: 0.20
Nodes (9): patterns, actions, interval, updates, directory, groups, package-ecosystem, schedule (+1 more)

### Community 21 - "load-local-skills.ts"
Cohesion: 0.20
Nodes (10): loadCuratedSkills(), resolveCuratedCatalogDir(), skillDirsFromCatalog(), loadLocalSkills(), loadSkillsLock(), normalizeSkillsLock(), SkillsLock, parseSkillFrontmatter() (+2 more)

### Community 22 - "handoff.test.ts"
Cohesion: 0.19
Nodes (14): GH_REPO, GH_TOKEN, NODE_AUTH_TOKEN, TAG, TARBALL, steps, steps, steps (+6 more)

### Community 23 - "core/src/index.ts"
Cohesion: 0.10
Nodes (30): B. Improvement proposals and golden validation, Bounded `ezy verify` outcome evidence slice, Approved next work (owner decisions, 2026-12-08), Current state (2026-12-11), Next up, Release coordination, aggregateEvidence(), buildIntentIntake() (+22 more)

### Community 24 - "core/package.json"
Cohesion: 0.10
Nodes (19): description, engines, node, exports, files, keywords, license, main (+11 more)

### Community 25 - "Make It Ezy — Agent Operating Guide"
Cohesion: 0.20
Nodes (10): 1. Start sequence, 2. Source-of-truth hierarchy, 3. Long-term direction, 4. Product truth, 5. Work protocol, 6. Branches, commits, and PRs, 7. Audits, 8. Builder skills and tools (+2 more)

### Community 26 - "Changelog"
Cohesion: 0.06
Nodes (34): [0.1.0](https://github.com/ezmichaely/make-it-ezy/releases/tag/v0.1.0) (2026-11-05), [0.1.1](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.0...v0.1.1) (2026-11-05), [0.1.2](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.1...v0.1.2) (2026-11-05), [0.1.3](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.2...v0.1.3) (2026-11-05), [0.1.4](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.3...v0.1.4) (2026-11-06), [0.1.5](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.4...v0.1.5) (2026-11-18), [0.1.6](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.5...v0.1.6) (2026-11-28), [0.1.7](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.6...v0.1.7) (2026-11-29) (+26 more)

### Community 27 - "score-skill.ts"
Cohesion: 0.22
Nodes (14): descriptionWords(), nameTokens(), requirementRelevance(), scoreSkillText(), scoreTokens(), significantTokens(), stemToken(), tokenizeQuery() (+6 more)

### Community 28 - "ref_node_fs"
Cohesion: 0.18
Nodes (4): sample, PackageManagerId, root, repoRoot

### Community 29 - "handoff.ts"
Cohesion: 0.09
Nodes (34): B2. Handoff drops the whole `DO NOT CHANGE` section (and its stop-and-ask warning) when the base ref can't be resolved — medium, FACT (re-verified), readAlwaysOn(), skillAvailability(), noHost, appendWorkflowToPrompt(), BASE_NOTES, buildHandoff(), BuildHandoffOptions (+26 more)

### Community 30 - "ref_node_url"
Cohesion: 0.24
Nodes (7): agents, repoRoot, compareUrlFor(), formatBullet(), formatReleaseNotes(), main(), fixture

### Community 31 - "Builder Skill Router (Make It Ezy dev)"
Cohesion: 0.22
Nodes (8): 1. Workflow skills, 2. Review by risk, Boundary, Builder Skill Router (Make It Ezy dev), Ezy-dev specific checks, Minimum set rule, Output, Start first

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

### Community 36 - "Full repository audit — code vs docs, issues and bugs"
Cohesion: 0.05
Nodes (39): A1. Spec's "Available commands" list omits four shipped commands — medium, line-evidence, A2. `ezy compare` rejects unknown flags with exit 1, spec says 2 — medium, FACT (re-verified live), A3. Unknown/missing subcommands: exit 2 in some commands, 1 in others — medium, FACT (re-verified live), A4–A16 spot-check — **every one reproduced** (no systematic over-calling), As-corrected tally (2026-12-11), B10 (home-directory project detection) — **confirmed, reproduced**, B1. An unresolvable `--base` silently disables gate enforcement — verify can PASS with zero gates run — medium, FACT (re-verified), B6 (unquoted `--brief` in FINISH) — **confirmed, reproduced** (+31 more)

### Community 37 - "Contributing"
Cohesion: 0.33
Nodes (6): Builder skills (development only), Contributing, Develop, Dogfooding: build Ezy with Ezy, Principles, Pull requests

### Community 38 - "ref_node_fs"
Cohesion: 0.19
Nodes (7): repoRoot, score, findProjectRoot(), FindProjectRootOptions, hasProjectMarker(), hasWorkspaceSkillsRoot(), MARKERS

### Community 39 - "compilerOptions"
Cohesion: 0.05
Nodes (35): compilerOptions, composite, outDir, rootDir, exclude, extends, include, references (+27 more)

### Community 40 - "4. Dead code and test gaps"
Cohesion: 0.33
Nodes (7): permissions, contents, issues, packages, pull-requests, permissions, permissions

### Community 41 - "6. The old questionnaire (`.audit/salvage/pr135/QUESTIONS.md`) and today's decisions"
Cohesion: 0.29
Nodes (6): 0.1.8 (2026-12-07), ⚠️ Breaking changes, Dependencies, Features, Fixes, What's Changed

### Community 42 - "AGENTS.md"
Cohesion: 0.20
Nodes (14): cachedHits(), CachedSourceHits, isValidHit(), loadSearchCache(), normalizeQuery(), prune(), rememberHits(), sanitizeCachedHits() (+6 more)

### Community 43 - "Decision: Verify, brief and project memory"
Cohesion: 0.15
Nodes (13): A1. Check origin (amends A), A2. Golden gates (amends A), A3. Done-when checks (implements A1 slice 2), A. Requirement evidence for `ezy verify`, B. Retry and resume, C1. Prompt Master + Grill Me in intake (implements C for #88), C. Clarification and build profile, D. Git as shared memory (+5 more)

### Community 44 - "golden.test.ts"
Cohesion: 0.25
Nodes (4): cases, Expectation, goldenDir, tempDirs

### Community 45 - "Archive index"
Cohesion: 0.33
Nodes (6): 2026-12-08 docs consolidation (recover from `c9610be`), 2026-12-10 vision consolidation (recover from this branch's parent), 2026-12-11 runbook close-out (recover from `a830b4e`), Archive index, Earlier removals, Superseded audits

### Community 46 - "8. Verdict per doc"
Cohesion: 0.33
Nodes (5): jobs, name, on, push, branches

### Community 51 - "contractors.ts"
Cohesion: 0.11
Nodes (14): C. Trust and provenance, BUILTIN_CONTRACTORS, Contractor, DEEP_RESEARCH_CONTRACTOR, DEEP_RESEARCH_SIGNALS, findBuiltinContractor(), isContractorTrustRoutable(), isDeepResearchIntent() (+6 more)

### Community 53 - "tag"
Cohesion: 0.33
Nodes (6): tag, workflow_dispatch, description, required, type, inputs

### Community 54 - "polish-notes"
Cohesion: 0.33
Nodes (6): polish-notes, if, name, needs, runs-on, timeout-minutes

### Community 55 - "runSpawn"
Cohesion: 0.50
Nodes (4): A. Agent bootstrap, B. Windows, C. Single public package, Decision: Platform, bootstrap and distribution

### Community 56 - "findProjectRoot"
Cohesion: 0.26
Nodes (11): asRecord(), captureGitAttribution(), gitText(), handleCompare(), handleVerify(), handleVerifyExport(), hasPackageScript(), readHookInput() (+3 more)

### Community 57 - "brief.ts"
Cohesion: 0.12
Nodes (38): loadBriefOrFail(), compact(), DECISION_STATES, formatBriefInstructions(), isInvisible(), isRecord(), KNOWN_KEYS, loadBrief() (+30 more)

### Community 58 - "MVP Specification"
Cohesion: 0.05
Nodes (42): source(), Install gate (Phase 4 — partial), License caution (snapshot 2026-11-05), Risk levels, Safety review pass (skills, catalog entries, manifests), Security Model, Threats, Trust posture (+34 more)

### Community 59 - "install.ts"
Cohesion: 0.13
Nodes (21): planForRef(), buildCommand(), buildContractorPreview(), buildInstallPreview(), BuildInstallPreviewOptions, displayCommand(), INSTALL_MAX_OUTPUT_BYTES, INSTALL_TIMEOUT_MS (+13 more)

### Community 60 - "Long-term architecture"
Cohesion: 0.10
Nodes (20): Composition principle, Conceptual layers, Destination, Evolution order, Evolution rule, Final principle, Home Ezy Node, How a feature earns its place (+12 more)

### Community 61 - "prepare.mjs"
Cohesion: 0.47
Nodes (5): appSource, here, main(), run(), shellQuote()

### Community 62 - "steps"
Cohesion: 0.11
Nodes (17): runs-on, steps, LABELS, jobs, check-owner-approval, name, on, pull_request (+9 more)

### Community 63 - "Skill scan corpus disposition"
Cohesion: 0.20
Nodes (7): expected, globalLock, globalSkills, lock, repoLock, repoRoot, repoSkills

### Community 64 - "install-plan-once.test.ts"
Cohesion: 0.17
Nodes (11): buildHandoffSpy, buildInstallPreviewSpy, composeHandoffFromItemsSpy, formatHandoffSpy, formatInstallPreviewSpy, formatInstallResultSpy, minimalHandoff, minimalPlan (+3 more)

### Community 65 - "rules-sync.ts"
Cohesion: 0.27
Nodes (10): handleRules(), BEGIN_MARKER, END_MARKER, isErrnoException(), renderDoNotChange(), renderRulesList(), renderRulesSyncBlock(), replaceMarkedBlock() (+2 more)

### Community 66 - "gates.ts"
Cohesion: 0.11
Nodes (23): handleApprove(), readGatesFileSafe(), runGatesOnlyHook(), Core vs spec/decisions (`B`), Strict handoff (`ezy next --prompt-only`), branchChangeNote(), CappedOutput, detectRanNoTests() (+15 more)

### Community 67 - "Tier 2 — make regressions visible (cheap compounding quality)"
Cohesion: 0.20
Nodes (8): cliPackage, config, corePackage, manifest, PackageJson, ReleasePleaseConfig, repoRoot, rootPackage

### Community 68 - "capability-manifest.ts"
Cohesion: 0.14
Nodes (29): D. Project manifest and provisioning, asEnum(), asOptEnum(), asOptString(), asOptStringArray(), asString(), EXEC_KINDS, isRecord() (+21 more)

### Community 69 - "release-please-config.json"
Cohesion: 0.40
Nodes (4): include-component-in-tag, packages, release-type, $schema

### Community 70 - "ensure-graphify.mjs"
Cohesion: 0.73
Nodes (4): commandSucceeds(), ensureGraphify(), hasGraphify(), main()

### Community 71 - "Runbook: golden gates, strict handoff and verify"
Cohesion: 0.20
Nodes (18): handleVersion(), buildEzyUpdatePlan(), compareIdentifiers(), compareVersions(), detectEzyUpdateMode(), EzyUpdateCommand, EzyUpdateMode, EzyUpdatePlan (+10 more)

### Community 72 - "confirmYesNo"
Cohesion: 0.14
Nodes (11): handleUpdate(), resolveInstallTarget(), confirmYesNo(), SelectChoice, selectWithArrows(), render(), runEzyUpdateCommand(), CLI vs spec (`A`) (+3 more)

### Community 73 - "Releases"
Cohesion: 0.33
Nodes (6): Changelog, CI and releases, Gates on every PR and push to `main`, Maintainer checklist, Publishing, Releases

### Community 74 - "Full repository audit: Claude Opus 5.5, 2026-12-08"
Cohesion: 0.50
Nodes (3): jsonResponse(), router(), impl()

### Community 75 - "doctor.ts"
Cohesion: 0.17
Nodes (17): defaultDoctorSources(), DoctorOptions, runDoctor(), sourceStatusToDoctorStatus(), makeSource(), tryVersion(), GitHubSkillSource, defaultSources() (+9 more)

### Community 76 - "host-skills.ts"
Cohesion: 0.28
Nodes (11): ALWAYS_ON_FILE, AlwaysOn, contractorUnitSkills(), buildWorkflow(), ContractorAvailability, contractorAvailability(), contractorRequiredSkills(), HostSkillOptions (+3 more)

### Community 77 - "analyze.ts"
Cohesion: 0.23
Nodes (9): AnalyzeOptions, analyzeProject(), allDeps(), detectFrameworks(), hasDep(), PackageJsonLike, readPackageJson(), detectPackageManager() (+1 more)

### Community 78 - "Roadmap"
Cohesion: 0.40
Nodes (5): Adding roadmap work, Deliberately not current, Ideas (not approved), Phases, Roadmap

### Community 79 - "findProjectRoot"
Cohesion: 0.40
Nodes (4): CI before push, Do not, Gate (must match `.github/workflows/ci.yml`), Procedure

### Community 82 - "link-builder-skills.mjs"
Cohesion: 0.32
Nodes (7): ensureAgentSymlink(), globalSkills, isLink(), linkDir(), localSkills, lock, repoRoot

### Community 83 - "prepare-package.mjs"
Cohesion: 0.11
Nodes (17): adapterDst, adapterSrc, bundledCore, catalogDst, catalogSrc, coreDist, distDir, entry (+9 more)

### Community 84 - "shop.ts"
Cohesion: 0.22
Nodes (5): CheckoutOptions, CheckoutResult, Product, SHIPPING_FEE, Shop

### Community 85 - "pilot-2-kit.test.ts"
Cohesion: 0.33
Nodes (3): pilotRoot, repoRoot, vitestMjs

### Community 86 - "compilerOptions"
Cohesion: 0.25
Nodes (7): compilerOptions, module, moduleResolution, noEmit, strict, target, include

### Community 87 - "PULL_REQUEST_TEMPLATE.md"
Cohesion: 0.20
Nodes (9): Before / Now, Notes, Product-state impact, Safety / compatibility, Scope, Source of truth, Verification, What changed (+1 more)

### Community 88 - "stripe-subscriptions/project/package.json"
Cohesion: 0.31
Nodes (8): dependencies, next@15.5.29, prisma@6.0.0, react@19.0.0, react, name, next, prisma

### Community 89 - "Decision: Capability system"
Cohesion: 0.50
Nodes (4): A. Skill sources (provider-agnostic, optional), B. Catalog V1 schema, Decision: Capability system, E. External security-reviewer skills

### Community 91 - "app/package.json"
Cohesion: 0.29
Nodes (6): name, private, scripts, test, type, version

### Community 93 - "score.mjs"
Cohesion: 0.47
Nodes (5): here, main(), repoRoot, runTest(), scoreResults()

### Community 112 - "archive/README.md"
Cohesion: 0.29
Nodes (4): A. Orchestrator: a thin, deterministic router, Decision: Engineering orchestrator and improvement proposals, Decisions, Writing a decision

### Community 116 - "repo-research/project/package.json"
Cohesion: 0.50
Nodes (4): devDependencies, typescript@5.0.0, typescript, name

### Community 117 - "small-ui-button/project/package.json"
Cohesion: 0.50
Nodes (4): dependencies, react@19.0.0, react, name

### Community 169 - "Architecture: how Make It Ezy works"
Cohesion: 0.17
Nodes (12): Architecture: how Make It Ezy works, Capability model, Contractors and workflow, Discovery sources, Division of responsibility, Flow, One sentence, Principles (+4 more)

## Knowledge Gaps
- **42 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `package.json`, `plan.ts`, `cli.test.ts`, `brain.ts`, `plan.test.ts`, `sanitizeText`, `capability-provision.ts`, `hooks.ts`, `3. Stage 1: code`, `requirements.ts`, `load-local-skills.ts`, `core/src/index.ts`, `score-skill.ts`, `ref_node_fs`, `handoff.ts`, `ref_node_url`, `ref_node_fs`, `AGENTS.md`, `golden.test.ts`, `contractors.ts`, `brief.ts`, `install.ts`, `install-plan-once.test.ts`, `rules-sync.ts`, `gates.ts`, `Tier 2 — make regressions visible (cheap compounding quality)`, `capability-manifest.ts`, `ensure-graphify.mjs`, `Runbook: golden gates, strict handoff and verify`, `Full repository audit: Claude Opus 5.5, 2026-12-08`, `doctor.ts`, `analyze.ts`, `shop.ts`, `pilot-2-kit.test.ts`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `capability-manifest.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12183908045977011 - nodes in this community are weakly interconnected._
- **Why does `evaluateOutcome()` connect `core/src/index.ts` to `Full repository audit — code vs docs, issues and bugs`, `Architecture: how Make It Ezy works`, `capability-provision.ts`, `Make It Ezy — Agent Operating Guide`, `MVP Specification`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `update.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Why does `source()` connect `MVP Specification` to `3. Stage 1: code`, `core/src/index.ts`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05975609756097561 - nodes in this community are weakly interconnected._
- **Should `plan.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14666666666666667 - nodes in this community are weakly interconnected._