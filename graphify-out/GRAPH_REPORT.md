# Graph Report - make-it-ezy  (2026-12-11)

## Corpus Check
- 218 files · ~135,611 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 5, .mdc 1)

## Summary
- 1523 nodes · 3174 edges · 131 communities (87 shown, 44 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 38 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `65e162b3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- capability-manifest.ts
- capability-catalog.ts
- title
- package.json
- plan.ts
- Pilot 2: does Ezy stop rework? (declared 2026-12-10; kit in `benchmarks/pilot-2/`)
- cli.test.ts
- brain.ts
- README.md
- cli/src/index.ts
- requirements.ts
- analyze
- recommend.ts
- tokens.mjs
- core/src/index.ts
- hooks.ts
- cli/package.json
- adapter.ts
- handoff.test.ts
- check
- updates
- inspect-skill.ts
- steps
- lifecycle-types.ts
- core/package.json
- Make It Ezy — Agent Operating Guide
- Changelog
- brief.ts
- evaluateOutcome
- handoff.ts
- ref_node_url
- Builder Skill Router (Make It Ezy dev)
- publish
- release-please
- changelog
- with
- make-it-ezy-final_e397e695.md
- Contributing
- ref_node_fs
- compilerOptions
- permissions
- What's Changed
- lifecycle.ts
- Decision: Verify, brief and project memory
- golden.test.ts
- Archive index
- release-please.yml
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
- host-skills.ts
- MVP Specification
- always-on.ts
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
- cli/src/select.ts
- Releases
- install.test.ts
- search.ts
- verify.ts
- analyze.ts
- Roadmap
- CI before push
- vitest
- Bounded `ezy verify` outcome evidence slice
- link-builder-skills.mjs
- prepare-package.mjs
- shop.ts
- compilerOptions
- PULL_REQUEST_TEMPLATE.md
- stripe-subscriptions/project/package.json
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
1. `vitest` - 56 edges
2. `main()` - 37 edges
3. `sanitizeText()` - 32 edges
4. `findProjectRoot()` - 32 edges
5. `handleVerify()` - 26 edges
6. `planOutcome()` - 25 edges
7. `MVP Specification` - 24 edges
8. `searchSkills()` - 22 edges
9. `tokenizeQuery()` - 20 edges
10. `analyzeProject()` - 18 edges

## Surprising Connections (you probably didn't know these)
- `A. Skill sources (provider-agnostic, optional)` --references--> `SkillSource`  [INFERRED]
  docs/decisions/DECISION-CAPABILITY-SYSTEM.md → packages/core/src/skill-source.ts
- `D. Project manifest and provisioning` --references--> `buildCapabilityProvisionPlan()`  [INFERRED]
  docs/decisions/DECISION-CAPABILITY-SYSTEM.md → packages/core/src/capability-provision.ts
- `C. Trust and provenance` --references--> `isContractorTrustRoutable()`  [INFERRED]
  docs/decisions/DECISION-CAPABILITY-SYSTEM.md → packages/core/src/contractors.ts
- `Strict handoff (`ezy next --prompt-only`)` --references--> `readAnchoredGates()`  [INFERRED]
  docs/MVP-SPECIFICATION.md → packages/core/src/gates.ts
- `B. Windows` --references--> `runSpawn()`  [INFERRED]
  docs/decisions/DECISION-PLATFORM-AND-RELEASE.md → packages/core/src/install.ts

## Import Cycles
- None detected.

## Communities (131 total, 44 thin omitted)

### Community 0 - "capability-manifest.ts"
Cohesion: 0.21
Nodes (21): D. Project manifest and provisioning, asEnum(), asOptEnum(), asOptString(), asOptStringArray(), asString(), EXEC_KINDS, isRecord() (+13 more)

### Community 1 - "capability-catalog.ts"
Cohesion: 0.09
Nodes (38): 1) Curated skill content (`catalog/skills/`), 2) Capability metadata index (`catalog/capabilities.v1.json`), Catalog, asEnum(), asOptBool(), asOptEnum(), asOptNumber(), asOptString() (+30 more)

### Community 2 - "title"
Cohesion: 0.09
Nodes (21): GH_REPO, GH_TOKEN, PR, TITLE, jobs, title, name, on (+13 more)

### Community 3 - "package.json"
Cohesion: 0.06
Nodes (39): description, devDependencies, eslint@^10.16.0, @eslint/js@^10.0.1, globals@^17.14.0, tsx@^4.19.3, @types/node@^22.13.10, typescript@^5.8.2 (+31 more)

### Community 4 - "plan.ts"
Cohesion: 0.12
Nodes (23): handleCapability(), Brief, loadDefaultCapabilityCatalog(), buildProjectSummary(), emptyReport(), PlanOptions, planOutcome(), decide() (+15 more)

### Community 5 - "Pilot 2: does Ezy stop rework? (declared 2026-12-10; kit in `benchmarks/pilot-2/`)"
Cohesion: 0.18
Nodes (11): Arms, Benchmark pilot protocol, Fairness and leaks, Fix loop (counts rework), Pilot 1 result (2026-12-09, closed), Pilot 2: does Ezy stop rework? (declared 2026-12-10; kit in `benchmarks/pilot-2/`), Pre-registered reading (fixed before run 1), Repeats and order (+3 more)

### Community 6 - "cli.test.ts"
Cohesion: 0.15
Nodes (5): cliEntry, gitRepoWithApprovedFile(), repoRoot, runEzy(), tsx

### Community 7 - "brain.ts"
Cohesion: 0.14
Nodes (30): assertSize(), brainPath(), buildLastPlanDigest(), cleanLastPlan(), cleanNullable(), cleanProject(), cleanText(), cleanTextList() (+22 more)

### Community 8 - "README.md"
Cohesion: 0.20
Nodes (8): Current scope, Current status, Development, Documentation map, For AI agents working in this repository, How it works, License, Quick start

### Community 9 - "cli/src/index.ts"
Cohesion: 0.12
Nodes (27): appendInstallHandoff(), EvidenceFileCheck, extractBriefPath(), GitAttribution, handleInstall(), InstallArgs, isReviewedInstallSource(), loadBriefOrFail() (+19 more)

### Community 10 - "requirements.ts"
Cohesion: 0.08
Nodes (34): CapabilityMatch, extractCapabilities(), extractCapabilityMatches(), LEXICON, LexiconEntry, baseSkipHints(), DOMAIN_LABELS, extractRequirements() (+26 more)

### Community 11 - "analyze"
Cohesion: 0.08
Nodes (24): if, name, permissions, runs-on, steps, timeout-minutes, jobs, analyze (+16 more)

### Community 12 - "recommend.ts"
Cohesion: 0.39
Nodes (3): notNeededForQuery(), reasonFor(), recommendSkills()

### Community 13 - "tokens.mjs"
Cohesion: 0.20
Nodes (9): bashMentions, dir, files, models, seen, skillReads, skillsInvoked, superpowers (+1 more)

### Community 14 - "core/src/index.ts"
Cohesion: 0.16
Nodes (25): CapabilityCatalogEntryV1, CapabilityManifestBindings, CapabilityManifestExecutionProfile, CapabilityManifestProject, CapabilityManifestRef, CapabilityManifestStatus, CapabilityManifestTrustTier, CapabilityManifestV1 (+17 more)

### Community 15 - "hooks.ts"
Cohesion: 0.16
Nodes (28): addEzyClaudeHooks(), addEzyPrePush(), backup(), claudeHooksInstalled(), has(), EZY_STOP_COMMAND, EZY_SUBAGENT_STOP_COMMAND, gitHooksDir() (+20 more)

### Community 16 - "cli/package.json"
Cohesion: 0.10
Nodes (20): bin, ezy, description, devDependencies, @make-it-ezy/core@workspace:*, engines, node, files (+12 more)

### Community 17 - "adapter.ts"
Cohesion: 0.27
Nodes (12): ADAPTER_TARGETS, AdapterInstallResult, AdapterState, adapterStatus(), state(), AdapterTarget, adapterTargetDir(), installAdapter() (+4 more)

### Community 19 - "check"
Cohesion: 0.07
Nodes (33): name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress, group (+25 more)

### Community 20 - "updates"
Cohesion: 0.20
Nodes (9): patterns, actions, interval, updates, directory, groups, package-ecosystem, schedule (+1 more)

### Community 21 - "inspect-skill.ts"
Cohesion: 0.14
Nodes (19): InspectOptions, inspectSkill(), empty(), listSkillFiles(), walk(), LockEntry, resolveLocalSkillDir(), scanFindings() (+11 more)

### Community 22 - "steps"
Cohesion: 0.19
Nodes (14): GH_REPO, GH_TOKEN, NODE_AUTH_TOKEN, TAG, TARBALL, steps, steps, steps (+6 more)

### Community 23 - "lifecycle-types.ts"
Cohesion: 0.17
Nodes (11): CheckOrigin, ClarificationQuestion, EvidenceAggregate, IntentIntake, LifecycleDecision, OutcomeVerification, SkillEvaluation, SkillEvaluationInput (+3 more)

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
Cohesion: 0.11
Nodes (38): A3. Done-when checks (implements A1 slice 2), compact(), DECISION_STATES, formatBriefInstructions(), isInvisible(), isRecord(), KNOWN_KEYS, loadBrief() (+30 more)

### Community 28 - "evaluateOutcome"
Cohesion: 0.22
Nodes (8): 4. Product truth, Runtime layout, Lifecycle contracts, Approved next work (owner decisions, 2026-12-08), Current state (2026-12-11), Next up, Release coordination, evaluateOutcome()

### Community 29 - "handoff.ts"
Cohesion: 0.11
Nodes (26): appendWorkflowToPrompt(), BASE_NOTES, BuildHandoffOptions, buildPrompt(), dedupeItems(), escapeShellishDoubleQuoted(), HandoffItemInput, isAvailableLocalHit() (+18 more)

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

### Community 39 - "compilerOptions"
Cohesion: 0.05
Nodes (35): compilerOptions, composite, outDir, rootDir, exclude, extends, include, references (+27 more)

### Community 40 - "permissions"
Cohesion: 0.33
Nodes (7): permissions, contents, issues, packages, pull-requests, permissions, permissions

### Community 41 - "What's Changed"
Cohesion: 0.29
Nodes (6): 0.1.8 (2026-12-07), ⚠️ Breaking changes, Dependencies, Features, Fixes, What's Changed

### Community 42 - "lifecycle.ts"
Cohesion: 0.39
Nodes (7): B. Improvement proposals and golden validation, aggregateEvidence(), buildIntentIntake(), composeSkillSpec(), evaluateSkillCandidate(), proposeImprovement(), Shared evidence and self-improvement

### Community 43 - "Decision: Verify, brief and project memory"
Cohesion: 0.17
Nodes (12): A1. Check origin (amends A), A2. Golden gates (amends A), A. Requirement evidence for `ezy verify`, B. Retry and resume, C1. Prompt Master + Grill Me in intake (implements C for #88), C. Clarification and build profile, D. Git as shared memory, Decision: Verify, brief and project memory (+4 more)

### Community 44 - "golden.test.ts"
Cohesion: 0.25
Nodes (4): cases, Expectation, goldenDir, tempDirs

### Community 45 - "Archive index"
Cohesion: 0.33
Nodes (6): 2026-12-08 docs consolidation (recover from `c9610be`), 2026-12-10 vision consolidation (recover from this branch's parent), 2026-12-11 runbook close-out (recover from `a830b4e`), Archive index, Earlier removals, Superseded audits

### Community 46 - "release-please.yml"
Cohesion: 0.33
Nodes (5): jobs, name, on, push, branches

### Community 51 - "contractors.ts"
Cohesion: 0.15
Nodes (16): A. Skill sources (provider-agnostic, optional), B. Catalog V1 schema, C. Trust and provenance, Decision: Capability system, E. External security-reviewer skills, BUILTIN_CONTRACTORS, Contractor, DEEP_RESEARCH_CONTRACTOR (+8 more)

### Community 53 - "tag"
Cohesion: 0.33
Nodes (6): tag, workflow_dispatch, description, required, type, inputs

### Community 54 - "polish-notes"
Cohesion: 0.33
Nodes (6): polish-notes, if, name, needs, runs-on, timeout-minutes

### Community 55 - "runSpawn"
Cohesion: 0.28
Nodes (6): A. Agent bootstrap, B. Windows, C. Single public package, Decision: Platform, bootstrap and distribution, CappedOutput, runSpawn()

### Community 56 - "findProjectRoot"
Cohesion: 0.12
Nodes (18): asRecord(), handleCompare(), pick(), handleRules(), handleVerify(), handleVerifyExport(), hasPackageScript(), readHookInput() (+10 more)

### Community 57 - "host-skills.ts"
Cohesion: 0.44
Nodes (8): contractorUnitSkills(), buildWorkflow(), ContractorAvailability, contractorAvailability(), contractorRequiredSkills(), isGlobalSkill(), parseHostSkills(), missingContractorSkills()

### Community 58 - "MVP Specification"
Cohesion: 0.09
Nodes (23): Brief clarification and decomposition (R12/R13 minimal slice), Broker workflow — first slice, Current CLI behavior, Distribution, `ezy adapter`, `ezy approve`, `ezy capability plan`, `ezy compare` (+15 more)

### Community 59 - "always-on.ts"
Cohesion: 0.29
Nodes (4): ALWAYS_ON_FILE, AlwaysOn, skillAvailability(), noHost

### Community 60 - "Long-term architecture"
Cohesion: 0.10
Nodes (20): Composition principle, Conceptual layers, Destination, Evolution order, Evolution rule, Final principle, Home Ezy Node, How a feature earns its place (+12 more)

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
Cohesion: 0.23
Nodes (14): BEGIN_MARKER, END_MARKER, isErrnoException(), renderDoNotChange(), renderRulesList(), renderRulesSyncBlock(), replaceMarkedBlock(), RulesSyncError (+6 more)

### Community 66 - "gates.ts"
Cohesion: 0.10
Nodes (21): captureGitAttribution(), gitText(), handleApprove(), readGatesFileSafe(), Strict handoff (`ezy next --prompt-only`), branchChangeNote(), CappedOutput, Gate (+13 more)

### Community 67 - "release-please-config.test.ts"
Cohesion: 0.20
Nodes (8): cliPackage, config, corePackage, manifest, PackageJson, ReleasePleaseConfig, repoRoot, rootPackage

### Community 68 - "install.ts"
Cohesion: 0.15
Nodes (22): findBuiltinContractor(), isInstallableSource(), buildCommand(), buildContractorPreview(), buildInstallPreview(), BuildInstallPreviewOptions, displayCommand(), INSTALL_MAX_OUTPUT_BYTES (+14 more)

### Community 69 - "release-please-config.json"
Cohesion: 0.40
Nodes (4): include-component-in-tag, packages, release-type, $schema

### Community 70 - "ensure-graphify.mjs"
Cohesion: 0.73
Nodes (4): commandSucceeds(), ensureGraphify(), hasGraphify(), main()

### Community 71 - "update.ts"
Cohesion: 0.17
Nodes (20): handleUpdate(), handleVersion(), buildEzyUpdatePlan(), compareIdentifiers(), compareVersions(), detectEzyUpdateMode(), EzyUpdateCommand, EzyUpdateMode (+12 more)

### Community 72 - "cli/src/select.ts"
Cohesion: 0.29
Nodes (3): resolveInstallTarget(), SelectChoice, selectWithArrows()

### Community 73 - "Releases"
Cohesion: 0.33
Nodes (6): Changelog, CI and releases, Gates on every PR and push to `main`, Maintainer checklist, Publishing, Releases

### Community 75 - "search.ts"
Cohesion: 0.07
Nodes (50): defaultDoctorSources(), DoctorOptions, runDoctor(), sourceStatusToDoctorStatus(), makeSource(), tryVersion(), errText(), failureResult() (+42 more)

### Community 76 - "verify.ts"
Cohesion: 0.40
Nodes (4): OutcomeEvaluation, OutcomeEvaluationInput, evaluateVerification(), requirements

### Community 77 - "analyze.ts"
Cohesion: 0.17
Nodes (15): AnalyzeOptions, analyzeProject(), allDeps(), detectFrameworks(), hasDep(), PackageJsonLike, readPackageJson(), detectPackageManager() (+7 more)

### Community 78 - "Roadmap"
Cohesion: 0.40
Nodes (5): Adding roadmap work, Deliberately not current, Ideas (not approved), Phases, Roadmap

### Community 79 - "CI before push"
Cohesion: 0.40
Nodes (4): CI before push, Do not, Gate (must match `.github/workflows/ci.yml`), Procedure

### Community 81 - "Bounded `ezy verify` outcome evidence slice"
Cohesion: 0.67
Nodes (3): Bounded `ezy verify` outcome evidence slice, ImprovementProposal, SharedEvidenceEvent

### Community 82 - "link-builder-skills.mjs"
Cohesion: 0.32
Nodes (7): ensureAgentSymlink(), globalSkills, isLink(), linkDir(), localSkills, lock, repoRoot

### Community 83 - "prepare-package.mjs"
Cohesion: 0.11
Nodes (17): adapterDst, adapterSrc, bundledCore, catalogDst, catalogSrc, coreDist, distDir, entry (+9 more)

### Community 84 - "shop.ts"
Cohesion: 0.22
Nodes (5): CheckoutOptions, CheckoutResult, Product, SHIPPING_FEE, Shop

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
Cohesion: 0.18
Nodes (7): here, main(), repoRoot, runTest(), scoreResults(), repoRoot, score

### Community 108 - "Make It Ezy (agent adapter)"
Cohesion: 0.25
Nodes (7): Empty / new folders, Examples, Grill me (intake), Make It Ezy (agent adapter), Procedure, Resolve the CLI, Trust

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
Cohesion: 0.18
Nodes (11): Architecture: how Make It Ezy works, Capability model, Contractors and workflow, Discovery sources, Division of responsibility, Flow, One sentence, Principles (+3 more)

### Community 177 - "Security Model"
Cohesion: 0.22
Nodes (9): Install gate (Phase 4 — partial), License caution (snapshot 2026-11-05), Risk levels, Safety review pass (skills, catalog entries, manifests), Security Model, Threats, Trust posture, Trust principles (+1 more)

## Knowledge Gaps
- **44 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `capability-manifest.ts`, `capability-catalog.ts`, `package.json`, `plan.ts`, `cli.test.ts`, `brain.ts`, `cli/src/index.ts`, `requirements.ts`, `recommend.ts`, `core/src/index.ts`, `hooks.ts`, `handoff.test.ts`, `inspect-skill.ts`, `brief.ts`, `ref_node_url`, `ref_node_fs`, `lifecycle.ts`, `golden.test.ts`, `contractors.ts`, `always-on.ts`, `install-plan-once.test.ts`, `rules-sync.ts`, `release-please-config.test.ts`, `ensure-graphify.mjs`, `install.test.ts`, `search.ts`, `verify.ts`, `shop.ts`, `ref_node_child_process`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Should `capability-catalog.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08668076109936575 - nodes in this community are weakly interconnected._
- **Why does `evaluateOutcome()` connect `evaluateOutcome` to `Bounded `ezy verify` outcome evidence slice`, `lifecycle.ts`, `verify.ts`, `core/src/index.ts`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Should `title` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `release-please.yml` to `publish`, `release-please`, `polish-notes`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05975609756097561 - nodes in this community are weakly interconnected._
- **Should `plan.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1164021164021164 - nodes in this community are weakly interconnected._