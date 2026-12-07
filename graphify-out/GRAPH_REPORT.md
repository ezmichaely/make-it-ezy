# Graph Report - make-it-ezy  (2026-12-08)

## Corpus Check
- 183 files · ~84,051 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 4, .mdc 1)

## Summary
- 1224 nodes · 2539 edges · 106 communities (68 shown, 38 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 55 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c9610be8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- capability-catalog.ts
- capability-manifest.ts
- update.ts
- package.json
- capability-provision.ts
- Benchmark Pilot Protocol (R23)
- install.test.ts
- brain.ts
- README.md
- Make It Ezy — Future Ecosystem
- plan.ts
- analyze
- cli/src/index.ts
- 4. Stage 2: docs, issues, reconciliation
- Roadmap
- main
- cli/package.json
- 2. Plan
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
- ref_node_fs
- bootstrap-global-skills.mjs
- 3. Stage 1: code
- Builder Skill Router (Make It Ezy dev)
- Full repository audit: Claude Opus 5.5, 2026-12-08
- Step 9 (last): STAY-FIXED (M) [Q20, Q22, Q25]
- ensure-graphify.mjs
- publish
- install.ts
- CI before push
- Contributing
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
- MVP Specification
- Skill scan corpus disposition
- install-plan-once.test.ts
- Tier 2 — make regressions visible (cheap compounding quality)
- release-please-config.json
- cli/tsconfig.json
- evaluateOutcome
- handleVerify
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
1. `vitest` - 41 edges
2. `main()` - 32 edges
3. `findProjectRoot()` - 29 edges
4. `planOutcome()` - 23 edges
5. `sanitizeText()` - 22 edges
6. `searchSkills()` - 22 edges
7. `tokenizeQuery()` - 20 edges
8. `MVP Specification` - 19 edges
9. `analyzeProject()` - 18 edges
10. `handleVerify()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Archive text that can mislead an agent` --references--> `TrustTier`  [INFERRED]
  docs/audits/FULL-REPOSITORY-AUDIT-CLAUDE-OPUS-5-5-2026-12-08.md → packages/core/src/capability-catalog-types.ts
- `Missing` --references--> `saveCapabilityManifest()`  [INFERRED]
  docs/audits/FULL-REPOSITORY-AUDIT-CLAUDE-OPUS-5-5-2026-12-08.md → packages/core/src/capability-manifest.ts
- `Broken` --references--> `findProjectRoot()`  [INFERRED]
  docs/audits/FULL-REPOSITORY-AUDIT-CLAUDE-OPUS-5-5-2026-12-08.md → packages/core/src/find-project-root.ts
- `Weak tests` --references--> `findProjectRoot()`  [INFERRED]
  docs/audits/FULL-REPOSITORY-AUDIT-CLAUDE-OPUS-5-5-2026-12-08.md → packages/core/src/find-project-root.ts
- `Step 7: Lifecycle integration and clarify (L) [Q9, Q10, Q12]` --references--> `buildIntentIntake()`  [INFERRED]
  docs/audits/FULL-REPOSITORY-AUDIT-CLAUDE-OPUS-5-5-2026-12-08.md → packages/core/src/lifecycle.ts

## Import Cycles
- None detected.

## Communities (106 total, 38 thin omitted)

### Community 0 - "capability-catalog.ts"
Cohesion: 0.10
Nodes (36): 1) Curated skill content (`catalog/skills/`), 2) Capability metadata index (`catalog/capabilities.v1.json`), Catalog, asEnum(), asOptBool(), asOptEnum(), asOptNumber(), asOptString() (+28 more)

### Community 1 - "capability-manifest.ts"
Cohesion: 0.14
Nodes (29): D. Project manifest and provisioning, asEnum(), asOptEnum(), asOptString(), asOptStringArray(), asString(), EXEC_KINDS, isRecord() (+21 more)

### Community 2 - "update.ts"
Cohesion: 0.19
Nodes (19): handleVersion(), buildEzyUpdatePlan(), compareIdentifiers(), compareVersions(), detectEzyUpdateMode(), EzyUpdateCommand, EzyUpdateMode, EzyUpdatePlan (+11 more)

### Community 3 - "package.json"
Cohesion: 0.06
Nodes (39): description, devDependencies, eslint@^10.16.0, @eslint/js@^10.0.1, globals@^17.14.0, tsx@^4.19.3, @types/node@^22.13.10, typescript@^5.8.2 (+31 more)

### Community 4 - "capability-provision.ts"
Cohesion: 0.16
Nodes (18): baseRisk(), CapabilityActionKind, CapabilityActionPolicy, CapabilityActionPolicyInput, CapabilityDisposition, CapabilityRisk, evaluateCapabilityActionPolicy(), evaluateManifestRefPolicy() (+10 more)

### Community 5 - "Benchmark Pilot Protocol (R23)"
Cohesion: 0.17
Nodes (11): Approval gate, Benchmark Pilot Protocol (R23), Fairness controls, How to record, Metrics (from R21 verify records), Objective, Pass/fail interpretation, Privacy / no hosted telemetry (+3 more)

### Community 6 - "install.test.ts"
Cohesion: 0.18
Nodes (3): cliEntry, repoRoot, tsx

### Community 7 - "brain.ts"
Cohesion: 0.16
Nodes (23): assertSize(), brainPath(), buildLastPlanDigest(), computeFingerprint(), isRecord(), loadBrainFile(), mergeBrainMachine(), parseAgentSlice() (+15 more)

### Community 8 - "README.md"
Cohesion: 0.18
Nodes (8): Current scope, Current status, Development, Distribution, Documentation map, For AI agents working in this repository, How it works, License

### Community 9 - "Make It Ezy — Future Ecosystem"
Cohesion: 0.17
Nodes (12): Composition principle, Conceptual layers, Destination, Evolution rule, Final principle, Home Ezy Node, Integrations, Make It Ezy — Future Ecosystem (+4 more)

### Community 10 - "plan.ts"
Cohesion: 0.06
Nodes (68): isInvisible(), sanitizeText(), shortKey(), loadCuratedSkills(), resolveCuratedCatalogDir(), skillDirsFromCatalog(), loadLocalSkills(), loadSkillsLock() (+60 more)

### Community 11 - "analyze"
Cohesion: 0.08
Nodes (24): if, name, permissions, runs-on, steps, timeout-minutes, jobs, analyze (+16 more)

### Community 12 - "cli/src/index.ts"
Cohesion: 0.08
Nodes (19): captureGitAttribution(), GitAttribution, gitText(), handleInstall(), handleUpdate(), InstallArgs, loadBriefOrFail(), parseInstallArgs() (+11 more)

### Community 13 - "4. Stage 2: docs, issues, reconciliation"
Cohesion: 0.20
Nodes (10): 0. Start state, 1. Summary, 3. Docs vs docs, 4. Decisions vs implementation, 4. Stage 2: docs, issues, reconciliation, 5. Issues and PRs vs code, 7. Ideas from old docs (captured before any deletion), 9. Not covered (+2 more)

### Community 14 - "Roadmap"
Cohesion: 0.33
Nodes (6): Adding roadmap work, Deliberately not current, Future horizon (directional, not a queue), Ideas (not approved), Phases, Roadmap

### Community 15 - "main"
Cohesion: 0.15
Nodes (16): handleCapability(), main(), 2. Code vs docs (origin/main), Docs that go stale when #139 merges, formatBrainEnrichInstructions(), formatBrainHuman(), isBrainStale(), formatAnalysis() (+8 more)

### Community 16 - "cli/package.json"
Cohesion: 0.10
Nodes (20): bin, ezy, description, devDependencies, @make-it-ezy/core@workspace:*, engines, node, files (+12 more)

### Community 17 - "2. Plan"
Cohesion: 0.20
Nodes (10): 2. Plan, CUT (has not earned its place), Step 1: Branch cleanup (S), Step 2: Finish, sync docs and merge PR #139 (M) [Q2–Q6], Step 3: Remaining reachable security fixes, the "next security PR" (M) [Q13, Q18], Step 4: Release 0.1.8 (S) [Q16, Q17], Step 5: Doc consolidation, 67 → about 25 (M) [Q20, Q21, Q23, Q24], Step 6: Close the correctness gaps (M) [Q19] (+2 more)

### Community 18 - "Design"
Cohesion: 0.13
Nodes (17): CapabilityMatch, extractCapabilities(), extractCapabilityMatches(), LEXICON, LexiconEntry, baseSkipHints(), DOMAIN_LABELS, extractRequirements() (+9 more)

### Community 19 - "steps"
Cohesion: 0.07
Nodes (33): name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress, group (+25 more)

### Community 20 - "updates"
Cohesion: 0.20
Nodes (9): patterns, actions, interval, updates, directory, groups, package-ecosystem, schedule (+1 more)

### Community 21 - "github-skill-source.ts"
Cohesion: 0.08
Nodes (41): defaultDoctorSources(), DoctorOptions, runDoctor(), sourceStatusToDoctorStatus(), tryVersion(), errText(), failureResult(), FetchOutcome (+33 more)

### Community 22 - "handoff.test.ts"
Cohesion: 0.25
Nodes (9): appendInstallHandoff(), 6. Token overhead (code reading only, no benchmarks) ✔, formatBriefInstructions(), formatHandoff(), formatHandoffPromptOnly(), buildHandoff(), buildPrompt(), buildWorkflow() (+1 more)

### Community 23 - "core/src/index.ts"
Cohesion: 0.21
Nodes (18): ClarificationQuestion, EvidenceAggregate, ImprovementProposal, IntentIntake, LifecycleDecision, OutcomeEvaluation, OutcomeEvaluationInput, OutcomeVerification (+10 more)

### Community 24 - "core/package.json"
Cohesion: 0.10
Nodes (19): description, engines, node, exports, files, keywords, license, main (+11 more)

### Community 25 - "Make It Ezy — Agent Operating Guide"
Cohesion: 0.20
Nodes (10): 1. Start sequence, 2. Source-of-truth hierarchy, 3. Long-term architecture compass, 4. Product truth, 5. Work protocol, 6. Branches, commits, and PRs, 7. Audits, 8. Builder skills and tools (+2 more)

### Community 26 - "Changelog"
Cohesion: 0.08
Nodes (24): [0.1.0](https://github.com/ezmichaely/make-it-ezy/releases/tag/v0.1.0) (2026-11-05), [0.1.1](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.0...v0.1.1) (2026-11-05), [0.1.2](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.1...v0.1.2) (2026-11-05), [0.1.3](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.2...v0.1.3) (2026-11-05), [0.1.4](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.3...v0.1.4) (2026-11-06), [0.1.5](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.4...v0.1.5) (2026-11-18), [0.1.6](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.5...v0.1.6) (2026-11-28), [0.1.7](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.6...v0.1.7) (2026-11-29) (+16 more)

### Community 27 - "brief.ts"
Cohesion: 0.09
Nodes (47): compact(), DECISION_STATES, isRecord(), KNOWN_KEYS, parseBrief(), parseExclusion(), parseFinding(), parseOpenQuestion() (+39 more)

### Community 28 - "ref_node_fs"
Cohesion: 0.14
Nodes (7): PackageManagerId, FindProjectRootOptions, hasProjectMarker(), hasWorkspaceSkillsRoot(), MARKERS, vitest, root

### Community 29 - "bootstrap-global-skills.mjs"
Cohesion: 0.23
Nodes (9): AnalyzeOptions, analyzeProject(), allDeps(), detectFrameworks(), hasDep(), PackageJsonLike, readPackageJson(), detectPackageManager() (+1 more)

### Community 30 - "3. Stage 1: code"
Cohesion: 0.22
Nodes (9): 1. Features, 2. Security, 3. Bugs, 3. Stage 1: code, 5. CI workflows (read in main session) ✔, Broken, Missing, Not covered (+1 more)

### Community 31 - "Builder Skill Router (Make It Ezy dev)"
Cohesion: 0.25
Nodes (7): Boundary, Builder Skill Router (Make It Ezy dev), Ezy-dev specific checks, Minimum set rule, Output, Routing table, Start first

### Community 32 - "Full repository audit: Claude Opus 5.5, 2026-12-08"
Cohesion: 0.33
Nodes (6): 1. Owner decisions (Stage 3 answers), 5. Stage 0: branch actions taken, 6. Features in plain words, Actions taken 2026-12-08 (on user decision), CodeQL failure (item 6), Full repository audit: Claude Opus 5.5, 2026-12-08

### Community 33 - "Step 9 (last): STAY-FIXED (M) [Q20, Q22, Q25]"
Cohesion: 0.33
Nodes (6): 9a. Branch rule: declined [Q25], 9b. Doc cap of 30, enforced by CI [Q20], 9c. Agent rule block, 9d. Dependabot, 9e. Required checks [Q22], Step 9 (last): STAY-FIXED (M) [Q20, Q22, Q25]

### Community 34 - "ensure-graphify.mjs"
Cohesion: 0.73
Nodes (4): commandSucceeds(), ensureGraphify(), hasGraphify(), main()

### Community 35 - "publish"
Cohesion: 0.05
Nodes (43): NODE_AUTH_TOKEN, RELEASE_TAG, jobs, publish, release-please, name, on, push (+35 more)

### Community 36 - "install.ts"
Cohesion: 0.23
Nodes (13): B. Windows, findProjectRoot(), buildCommand(), buildInstallPreview(), BuildInstallPreviewOptions, INSTALLER_ENV_ALLOW, installerEnv(), isSkillInstalledLocally() (+5 more)

### Community 37 - "CI before push"
Cohesion: 0.40
Nodes (4): CI before push, Do not, Gate (must match `.github/workflows/ci.yml`), Procedure

### Community 38 - "Contributing"
Cohesion: 0.40
Nodes (5): Builder skills (development only), Contributing, Develop, Principles, Pull requests

### Community 39 - "compilerOptions"
Cohesion: 0.12
Nodes (15): compilerOptions, declaration, declarationMap, esModuleInterop, exactOptionalPropertyTypes, forceConsistentCasingInFileNames, lib, module (+7 more)

### Community 40 - "4. Dead code and test gaps"
Cohesion: 0.40
Nodes (5): 4. Dead code and test gaps, Dead or duplicated code, Riskiest gaps (no test touches the dangerous part), Test map (summary), Weak tests

### Community 41 - "6. The old questionnaire (`.audit/salvage/pr135/QUESTIONS.md`) and today's decisions"
Cohesion: 0.40
Nodes (5): 6. The old questionnaire (`.audit/salvage/pr135/QUESTIONS.md`) and today's decisions, 6a. Is "63/63 resolved" true?, 6b. Old answers that conflict, 6c. Old MASTER-AUDIT findings (RT-01..30), 6d. Today's decisions vs written rules

### Community 42 - "CI and releases"
Cohesion: 0.40
Nodes (5): CI and releases, Gates on every PR and push to `main`, Maintainer checklist, Publishing, Releases

### Community 43 - "Decision: Verify, brief and project memory"
Cohesion: 0.40
Nodes (5): A. Requirement evidence for `ezy verify`, B. Retry and resume, C. Clarification and build profile, D. Git as shared memory, Decision: Verify, brief and project memory

### Community 44 - "golden.test.ts"
Cohesion: 0.15
Nodes (6): cases, Expectation, goldenDir, tempDirs, agents, repoRoot

### Community 45 - "Archive index"
Cohesion: 0.50
Nodes (4): 2026-12-08 docs consolidation (recover from `c9610be`), Archive index, Earlier removals, Superseded audits

### Community 46 - "8. Verdict per doc"
Cohesion: 0.50
Nodes (4): 8. Verdict per doc, Archive, research, salvage, Current docs, Resulting structure (PROPOSAL, 25 current docs)

### Community 51 - "contractors.ts"
Cohesion: 0.14
Nodes (17): Needs work, A. Skill sources (provider-agnostic, optional), B. Catalog V1 schema, C. Trust and provenance, Decision: Capability system, E. External security-reviewer skills, BUILTIN_CONTRACTORS, Contractor (+9 more)

### Community 58 - "MVP Specification"
Cohesion: 0.11
Nodes (19): Brief clarification and decomposition (R12/R13 minimal slice), Broker workflow — first slice, Current CLI behavior, Distribution, `ezy capability plan`, `ezy compare`, `ezy update` + `ezy version`, `ezy verify export` (+11 more)

### Community 63 - "Skill scan corpus disposition"
Cohesion: 0.20
Nodes (7): expected, globalLock, globalSkills, lock, repoLock, repoRoot, repoSkills

### Community 64 - "install-plan-once.test.ts"
Cohesion: 0.17
Nodes (10): buildHandoffSpy, buildInstallPreviewSpy, composeHandoffFromItemsSpy, formatHandoffSpy, formatInstallPreviewSpy, formatInstallResultSpy, minimalHandoff, minimalPlan (+2 more)

### Community 67 - "Tier 2 — make regressions visible (cheap compounding quality)"
Cohesion: 0.20
Nodes (8): cliPackage, config, corePackage, manifest, PackageJson, ReleasePleaseConfig, repoRoot, rootPackage

### Community 69 - "release-please-config.json"
Cohesion: 0.40
Nodes (4): include-component-in-tag, packages, release-type, $schema

### Community 70 - "cli/tsconfig.json"
Cohesion: 0.20
Nodes (9): compilerOptions, composite, outDir, rootDir, exclude, extends, include, ../../tsconfig.base.json (+1 more)

### Community 73 - "evaluateOutcome"
Cohesion: 0.18
Nodes (15): Shared evidence and self-improvement, Unclear, B. Improvement proposals and golden validation, Bounded `ezy verify` outcome evidence slice, Approved next work (owner decisions, 2026-12-08), Current state (2026-12-08), Release coordination, aggregateEvidence() (+7 more)

### Community 74 - "handleVerify"
Cohesion: 0.31
Nodes (10): asRecord(), extractBriefPath(), handleCompare(), handleVerify(), handleVerifyExport(), hasPackageScript(), readJsonFile(), reportMissingBriefPath() (+2 more)

### Community 82 - "link-builder-skills.mjs"
Cohesion: 0.32
Nodes (7): ensureAgentSymlink(), globalSkills, isLink(), linkDir(), localSkills, lock, repoRoot

### Community 83 - "prepare-package.mjs"
Cohesion: 0.12
Nodes (14): bundledCore, catalogDst, catalogSrc, coreDist, distDir, entry, here, licenseDst (+6 more)

### Community 87 - "PULL_REQUEST_TEMPLATE.md"
Cohesion: 0.20
Nodes (9): Before / Now, Notes, Product-state impact, Safety / compatibility, Scope, Source of truth, Verification, What changed (+1 more)

### Community 88 - "stripe-subscriptions/project/package.json"
Cohesion: 0.31
Nodes (8): dependencies, next@15.5.29, prisma@6.0.0, react@19.0.0, name, next, prisma, react

### Community 89 - "core/tsconfig.json"
Cohesion: 0.22
Nodes (8): compilerOptions, composite, outDir, rootDir, exclude, extends, include, ../../tsconfig.base.json

### Community 100 - "tsconfig.eslint.json"
Cohesion: 0.29
Nodes (6): ./tsconfig.base.json, compilerOptions, allowJs, noEmit, extends, include

### Community 108 - "Make It Ezy (agent adapter)"
Cohesion: 0.29
Nodes (6): Empty / new folders, Examples, Make It Ezy (agent adapter), Procedure, Resolve the CLI, Trust

### Community 112 - "archive/README.md"
Cohesion: 0.22
Nodes (7): A. Orchestrator: a thin, deterministic router, Decision: Engineering orchestrator and improvement proposals, A. Agent bootstrap, C. Single public package, Decision: Platform, bootstrap and distribution, Decisions, Writing a decision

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
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 569 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **38 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `ref_node_fs` to `capability-catalog.ts`, `capability-manifest.ts`, `update.ts`, `package.json`, `capability-provision.ts`, `install.test.ts`, `brain.ts`, `plan.ts`, `main`, `Design`, `github-skill-source.ts`, `handoff.test.ts`, `bootstrap-global-skills.mjs`, `ensure-graphify.mjs`, `golden.test.ts`, `contractors.ts`, `install-plan-once.test.ts`, `Tier 2 — make regressions visible (cheap compounding quality)`, `evaluateOutcome`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `findProjectRoot()` (e.g. with `Broken` and `Weak tests`) actually correct?**
  _`findProjectRoot()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `./tsconfig.base.json`, `../../tsconfig.base.json`, `../../tsconfig.base.json` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `capability-catalog.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09615384615384616 - nodes in this community are weakly interconnected._
- **Why does `evaluateOutcome()` connect `evaluateOutcome` to `Make It Ezy — Agent Operating Guide`, `MVP Specification`, `Architecture: how Make It Ezy works`, `core/src/index.ts`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `capability-manifest.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14112903225806453 - nodes in this community are weakly interconnected._
- **Why does `MVP Specification` connect `MVP Specification` to `README.md`, `evaluateOutcome`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._