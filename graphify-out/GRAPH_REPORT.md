# Graph Report - host-skill-detection  (2026-12-08)

## Corpus Check
- 189 files · ~89,706 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 5, .mdc 1)

## Summary
- 1310 nodes · 2691 edges · 108 communities (69 shown, 39 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 57 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b22caeb1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- capability-catalog.ts
- capability-manifest.ts
- title
- package.json
- capability-policy.ts
- Benchmark Pilot Protocol (R23)
- cli.test.ts
- brain.ts
- README.md
- Make It Ezy — Future Ecosystem
- handoff.ts
- analyze
- cli/src/index.ts
- 4. Stage 2: docs, issues, reconciliation
- Roadmap
- core/src/index.ts
- cli/package.json
- 2. Plan
- requirements.ts
- check
- updates
- search.ts
- steps
- lifecycle.ts
- core/package.json
- Make It Ezy — Agent Operating Guide
- Changelog
- brief.ts
- ref_node_fs
- analyze.ts
- buildIntentIntake
- Builder Skill Router (Make It Ezy dev)
- publish
- release-please
- changelog
- with
- install.ts
- CI before push
- Contributing
- compilerOptions
- permissions
- What's Changed
- Releases
- Decision: Verify, brief and project memory
- ref_node_url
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
- Decision: Platform, bootstrap and distribution
- MVP Specification
- bootstrap-global-skills.mjs
- install-plan-once.test.ts
- release-please-config.test.ts
- release-please-config.json
- cli/tsconfig.json
- evaluateOutcome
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
1. `vitest` - 42 edges
2. `main()` - 33 edges
3. `findProjectRoot()` - 29 edges
4. `sanitizeText()` - 28 edges
5. `planOutcome()` - 23 edges
6. `searchSkills()` - 22 edges
7. `tokenizeQuery()` - 20 edges
8. `MVP Specification` - 19 edges
9. `analyzeProject()` - 18 edges
10. `handleInstall()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Archive text that can mislead an agent` --references--> `TrustTier`  [INFERRED]
  docs/audits/FULL-REPOSITORY-AUDIT-CLAUDE-OPUS-5-5-2026-12-08.md → packages/core/src/capability-catalog-types.ts
- `Missing` --references--> `saveCapabilityManifest()`  [INFERRED]
  docs/audits/FULL-REPOSITORY-AUDIT-CLAUDE-OPUS-5-5-2026-12-08.md → packages/core/src/capability-manifest.ts
- `Needs work` --references--> `routeContractors()`  [INFERRED]
  docs/audits/FULL-REPOSITORY-AUDIT-CLAUDE-OPUS-5-5-2026-12-08.md → packages/core/src/contractors.ts
- `Broken` --references--> `findProjectRoot()`  [INFERRED]
  docs/audits/FULL-REPOSITORY-AUDIT-CLAUDE-OPUS-5-5-2026-12-08.md → packages/core/src/find-project-root.ts
- `Weak tests` --references--> `findProjectRoot()`  [INFERRED]
  docs/audits/FULL-REPOSITORY-AUDIT-CLAUDE-OPUS-5-5-2026-12-08.md → packages/core/src/find-project-root.ts

## Import Cycles
- None detected.

## Communities (108 total, 39 thin omitted)

### Community 0 - "capability-catalog.ts"
Cohesion: 0.12
Nodes (30): handleCapability(), 1) Curated skill content (`catalog/skills/`), 2) Capability metadata index (`catalog/capabilities.v1.json`), Catalog, asEnum(), asOptBool(), asOptEnum(), asOptNumber() (+22 more)

### Community 1 - "capability-manifest.ts"
Cohesion: 0.14
Nodes (29): D. Project manifest and provisioning, asEnum(), asOptEnum(), asOptString(), asOptStringArray(), asString(), EXEC_KINDS, isRecord() (+21 more)

### Community 2 - "title"
Cohesion: 0.09
Nodes (21): GH_REPO, GH_TOKEN, PR, TITLE, jobs, title, name, on (+13 more)

### Community 3 - "package.json"
Cohesion: 0.06
Nodes (39): description, devDependencies, eslint@^10.16.0, @eslint/js@^10.0.1, globals@^17.14.0, tsx@^4.19.3, @types/node@^22.13.10, typescript@^5.8.2 (+31 more)

### Community 4 - "capability-policy.ts"
Cohesion: 0.23
Nodes (10): baseRisk(), CapabilityActionKind, CapabilityActionPolicy, CapabilityActionPolicyInput, CapabilityDisposition, CapabilityRisk, evaluateCapabilityActionPolicy(), evaluateManifestRefPolicy() (+2 more)

### Community 5 - "Benchmark Pilot Protocol (R23)"
Cohesion: 0.17
Nodes (11): Approval gate, Benchmark Pilot Protocol (R23), Fairness controls, How to record, Metrics (from R21 verify records), Objective, Pass/fail interpretation, Privacy / no hosted telemetry (+3 more)

### Community 6 - "cli.test.ts"
Cohesion: 0.33
Nodes (3): cliEntry, repoRoot, tsx

### Community 7 - "brain.ts"
Cohesion: 0.11
Nodes (34): assertSize(), brainPath(), buildLastPlanDigest(), cleanLastPlan(), cleanNullable(), cleanProject(), cleanText(), cleanTextList() (+26 more)

### Community 8 - "README.md"
Cohesion: 0.18
Nodes (8): Current scope, Current status, Development, Distribution, Documentation map, For AI agents working in this repository, How it works, License

### Community 9 - "Make It Ezy — Future Ecosystem"
Cohesion: 0.17
Nodes (12): Composition principle, Conceptual layers, Destination, Evolution rule, Final principle, Home Ezy Node, Integrations, Make It Ezy — Future Ecosystem (+4 more)

### Community 10 - "handoff.ts"
Cohesion: 0.05
Nodes (59): analyzeProject(), Exclusion, ResearchFinding, ContractorRecommendation, cases, Expectation, goldenDir, tempDirs (+51 more)

### Community 11 - "analyze"
Cohesion: 0.08
Nodes (24): if, name, permissions, runs-on, steps, timeout-minutes, jobs, analyze (+16 more)

### Community 12 - "cli/src/index.ts"
Cohesion: 0.05
Nodes (73): appendInstallHandoff(), asRecord(), captureGitAttribution(), extractBriefPath(), GitAttribution, gitText(), handleCompare(), handleInstall() (+65 more)

### Community 13 - "4. Stage 2: docs, issues, reconciliation"
Cohesion: 0.14
Nodes (14): 0. Start state, 1. Summary, 3. Docs vs docs, 4. Stage 2: docs, issues, reconciliation, 6. The old questionnaire (`.audit/salvage/pr135/QUESTIONS.md`) and today's decisions, 6a. Is "63/63 resolved" true?, 6b. Old answers that conflict, 6c. Old MASTER-AUDIT findings (RT-01..30) (+6 more)

### Community 14 - "Roadmap"
Cohesion: 0.33
Nodes (6): Adding roadmap work, Deliberately not current, Future horizon (directional, not a queue), Ideas (not approved), Phases, Roadmap

### Community 15 - "core/src/index.ts"
Cohesion: 0.17
Nodes (16): CapabilityCatalogEntryV1, CapabilityCatalogQuery, CapabilityCatalogQueryResult, CapabilityInstall, CapabilityKind, CostClass, DoctorOptions, InspectFinding (+8 more)

### Community 16 - "cli/package.json"
Cohesion: 0.10
Nodes (20): bin, ezy, description, devDependencies, @make-it-ezy/core@workspace:*, engines, node, files (+12 more)

### Community 17 - "2. Plan"
Cohesion: 0.06
Nodes (35): 1. Features, 1. Owner decisions (Stage 3 answers), 2. Plan, 2. Security, 3. Stage 1: code, 4. Dead code and test gaps, 5. CI workflows (read in main session) ✔, 5. Stage 0: branch actions taken (+27 more)

### Community 18 - "requirements.ts"
Cohesion: 0.13
Nodes (17): CapabilityMatch, extractCapabilities(), extractCapabilityMatches(), LEXICON, LexiconEntry, baseSkipHints(), DOMAIN_LABELS, extractRequirements() (+9 more)

### Community 19 - "check"
Cohesion: 0.07
Nodes (33): name, runs-on, steps, strategy, timeout-minutes, concurrency, cancel-in-progress, group (+25 more)

### Community 20 - "updates"
Cohesion: 0.20
Nodes (9): patterns, actions, interval, updates, directory, groups, package-ecosystem, schedule (+1 more)

### Community 21 - "search.ts"
Cohesion: 0.05
Nodes (74): 3. Bugs, sanitizeText(), defaultDoctorSources(), runDoctor(), sourceStatusToDoctorStatus(), tryVersion(), errText(), failureResult() (+66 more)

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
Nodes (9): 1. Start sequence, 2. Source-of-truth hierarchy, 3. Long-term architecture compass, 5. Work protocol, 6. Branches, commits, and PRs, 7. Audits, 8. Builder skills and tools, 9. Commands (+1 more)

### Community 26 - "Changelog"
Cohesion: 0.07
Nodes (29): [0.1.0](https://github.com/ezmichaely/make-it-ezy/releases/tag/v0.1.0) (2026-11-05), [0.1.1](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.0...v0.1.1) (2026-11-05), [0.1.2](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.1...v0.1.2) (2026-11-05), [0.1.3](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.2...v0.1.3) (2026-11-05), [0.1.4](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.3...v0.1.4) (2026-11-06), [0.1.5](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.4...v0.1.5) (2026-11-18), [0.1.6](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.5...v0.1.6) (2026-11-28), [0.1.7](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.6...v0.1.7) (2026-11-29) (+21 more)

### Community 27 - "brief.ts"
Cohesion: 0.14
Nodes (30): compact(), DECISION_STATES, isInvisible(), isRecord(), KNOWN_KEYS, loadBrief(), parseBrief(), parseExclusion() (+22 more)

### Community 28 - "ref_node_fs"
Cohesion: 0.22
Nodes (5): detectPackageManager(), PackageManagerId, agents, repoRoot, root

### Community 29 - "analyze.ts"
Cohesion: 0.27
Nodes (7): AnalyzeOptions, allDeps(), detectFrameworks(), hasDep(), PackageJsonLike, readPackageJson(), isGitRepository()

### Community 30 - "buildIntentIntake"
Cohesion: 0.25
Nodes (8): 7. Ideas from old docs (captured before any deletion), Archive text that can mislead an agent, Features that exist only in old docs (not in code), Step 7: Lifecycle integration and clarify (L) [Q9, Q10, Q12], Approved next work (owner decisions, 2026-12-08), Current state (2026-12-08), Release coordination, buildIntentIntake()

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

### Community 36 - "install.ts"
Cohesion: 0.08
Nodes (29): buildCapabilityProvisionPlan(), BuildProvisionPlanOptions, byId(), CapabilityProvisionPlan, planForRef(), ProvisionAction, buildCommand(), buildInstallPreview() (+21 more)

### Community 37 - "CI before push"
Cohesion: 0.40
Nodes (4): CI before push, Do not, Gate (must match `.github/workflows/ci.yml`), Procedure

### Community 38 - "Contributing"
Cohesion: 0.40
Nodes (5): Builder skills (development only), Contributing, Develop, Principles, Pull requests

### Community 39 - "compilerOptions"
Cohesion: 0.12
Nodes (15): compilerOptions, declaration, declarationMap, esModuleInterop, exactOptionalPropertyTypes, forceConsistentCasingInFileNames, lib, module (+7 more)

### Community 40 - "permissions"
Cohesion: 0.33
Nodes (7): permissions, contents, issues, packages, pull-requests, permissions, permissions

### Community 41 - "What's Changed"
Cohesion: 0.29
Nodes (6): 0.1.8 (2026-12-07), ⚠️ Breaking changes, Dependencies, Features, Fixes, What's Changed

### Community 42 - "Releases"
Cohesion: 0.33
Nodes (6): Changelog, CI and releases, Gates on every PR and push to `main`, Maintainer checklist, Publishing, Releases

### Community 43 - "Decision: Verify, brief and project memory"
Cohesion: 0.40
Nodes (5): A. Requirement evidence for `ezy verify`, B. Retry and resume, C. Clarification and build profile, D. Git as shared memory, Decision: Verify, brief and project memory

### Community 44 - "ref_node_url"
Cohesion: 0.43
Nodes (5): compareUrlFor(), formatBullet(), formatReleaseNotes(), main(), fixture

### Community 45 - "Archive index"
Cohesion: 0.50
Nodes (4): 2026-12-08 docs consolidation (recover from `c9610be`), Archive index, Earlier removals, Superseded audits

### Community 46 - "release-please.yml"
Cohesion: 0.33
Nodes (5): jobs, name, on, push, branches

### Community 51 - "contractors.ts"
Cohesion: 0.14
Nodes (17): A. Skill sources (provider-agnostic, optional), B. Catalog V1 schema, C. Trust and provenance, Decision: Capability system, E. External security-reviewer skills, TrustTier, BUILTIN_CONTRACTORS, Contractor (+9 more)

### Community 53 - "tag"
Cohesion: 0.33
Nodes (6): tag, workflow_dispatch, description, required, type, inputs

### Community 54 - "polish-notes"
Cohesion: 0.33
Nodes (6): polish-notes, if, name, needs, runs-on, timeout-minutes

### Community 55 - "Decision: Platform, bootstrap and distribution"
Cohesion: 0.50
Nodes (4): A. Agent bootstrap, B. Windows, C. Single public package, Decision: Platform, bootstrap and distribution

### Community 58 - "MVP Specification"
Cohesion: 0.11
Nodes (18): Brief clarification and decomposition (R12/R13 minimal slice), Broker workflow — first slice, Current CLI behavior, Distribution, `ezy capability plan`, `ezy compare`, `ezy update` + `ezy version`, `ezy verify export` (+10 more)

### Community 63 - "bootstrap-global-skills.mjs"
Cohesion: 0.20
Nodes (7): expected, globalLock, globalSkills, lock, repoLock, repoRoot, repoSkills

### Community 64 - "install-plan-once.test.ts"
Cohesion: 0.15
Nodes (11): buildHandoffSpy, buildInstallPreviewSpy, composeHandoffFromItemsSpy, formatHandoffSpy, formatInstallPreviewSpy, formatInstallResultSpy, minimalHandoff, minimalPlan (+3 more)

### Community 67 - "release-please-config.test.ts"
Cohesion: 0.20
Nodes (8): cliPackage, config, corePackage, manifest, PackageJson, ReleasePleaseConfig, repoRoot, rootPackage

### Community 69 - "release-please-config.json"
Cohesion: 0.40
Nodes (4): include-component-in-tag, packages, release-type, $schema

### Community 70 - "cli/tsconfig.json"
Cohesion: 0.20
Nodes (9): compilerOptions, composite, outDir, rootDir, exclude, extends, include, ../../tsconfig.base.json (+1 more)

### Community 73 - "evaluateOutcome"
Cohesion: 0.17
Nodes (15): 4. Product truth, Runtime layout, Shared evidence and self-improvement, 4. Decisions vs implementation, 5. Issues and PRs vs code, Unclear, A. Orchestrator: a thin, deterministic router, B. Improvement proposals and golden validation (+7 more)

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
Nodes (8): dependencies, next@15.5.29, prisma@6.0.0, react@19.0.0, react, name, next, prisma

### Community 89 - "core/tsconfig.json"
Cohesion: 0.22
Nodes (8): compilerOptions, composite, outDir, rootDir, exclude, extends, include, ../../tsconfig.base.json

### Community 100 - "tsconfig.eslint.json"
Cohesion: 0.29
Nodes (6): compilerOptions, allowJs, noEmit, extends, include, ./tsconfig.base.json

### Community 108 - "Make It Ezy (agent adapter)"
Cohesion: 0.29
Nodes (6): Empty / new folders, Examples, Make It Ezy (agent adapter), Procedure, Resolve the CLI, Trust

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
- **3 isolated node(s):** `../../tsconfig.base.json`, `../../tsconfig.base.json`, `./tsconfig.base.json`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 607 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **39 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `handoff.ts` to `capability-catalog.ts`, `capability-manifest.ts`, `package.json`, `capability-policy.ts`, `cli.test.ts`, `brain.ts`, `cli/src/index.ts`, `requirements.ts`, `search.ts`, `lifecycle.ts`, `brief.ts`, `ref_node_fs`, `analyze.ts`, `install.ts`, `ref_node_url`, `contractors.ts`, `install-plan-once.test.ts`, `release-please-config.test.ts`, `evaluateOutcome`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **What connects `../../tsconfig.base.json`, `../../tsconfig.base.json`, `./tsconfig.base.json` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `capability-catalog.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11553030303030302 - nodes in this community are weakly interconnected._
- **Why does `evaluateOutcome()` connect `evaluateOutcome` to `core/src/index.ts`, `buildIntentIntake`, `lifecycle.ts`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `capability-manifest.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14112903225806453 - nodes in this community are weakly interconnected._
- **Why does `Make It Ezy — Future Ecosystem` connect `Make It Ezy — Future Ecosystem` to `README.md`, `evaluateOutcome`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `title` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._