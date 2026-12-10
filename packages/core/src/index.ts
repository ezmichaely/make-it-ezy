export { analyzeProject } from "./analyze.js";
export type { AnalyzeOptions } from "./analyze.js";
export { runDoctor } from "./doctor.js";
export type { DoctorOptions } from "./doctor.js";
export { detectPackageManager } from "./detect-package-manager.js";
export { detectFrameworks, readPackageJson } from "./detect-frameworks.js";
export { findProjectRoot } from "./find-project-root.js";
export { isGitRepository } from "./is-git-repo.js";
export {
  formatAnalysis,
  formatDoctor,
  formatInspect,
  formatHandoff,
  formatHandoffPromptOnly,
  formatInstallPreview,
  formatInstallResult,
  formatPlan,
  formatRecommend,
  formatSearch,
} from "./format.js";
export { buildHandoff, composeHandoffFromItems } from "./handoff.js";
export type { BuildHandoffOptions, HandoffItemInput } from "./handoff.js";
export type { HandoffReport, HandoffSkill } from "./handoff-types.js";
export { searchSkills } from "./search.js";
export type { SkillSource, SourceDiscoverOptions, SourceResult, SourceState } from "./skill-source.js";
export { sourceStateFromHttp } from "./skill-source.js";
export { SkillsShSource } from "./skills-sh-source.js";
export { GitHubSkillSource } from "./github-skill-source.js";
export type { SearchOptions } from "./search.js";
export { recommendSkills } from "./recommend.js";
export type { RecommendItem, RecommendReport } from "./recommend-types.js";
export { extractCapabilities } from "./capabilities.js";
export { extractRequirements } from "./requirements.js";
export { buildProjectSummary, planOutcome, preferRecommendItem } from "./plan.js";
export type {
  CapabilityDecision,
  PlanProjectSummary,
  PlanReport,
  Requirement,
} from "./plan-types.js";
export {
  BUILTIN_CONTRACTORS,
  DEEP_RESEARCH_CONTRACTOR,
  contractorUnitSkills,
  findBuiltinContractor,
  isContractorTrustRoutable,
  isDeepResearchIntent,
  routeContractors,
  SUPERPOWERS_CONTRACTOR,
  type Contractor,
  type ContractorRecommendation,
  type RouteContractorsOptions,
} from "./contractors.js";
export {
  contractorAvailability,
  contractorRequiredSkills,
  parseHostSkills,
  type ContractorAvailability,
  type HostSkillOptions,
} from "./host-skills.js";
export {
  buildInstallPreview,
  isContractorInstalledLocally,
  isSkillInstalledLocally,
  missingContractorSkills,
  runInstall,
} from "./install.js";
export type { InstallPreview, InstallResult } from "./install-types.js";
export { inspectSkill } from "./inspect-skill.js";
export type { InspectOptions } from "./inspect-skill.js";
export { loadLocalSkills, loadSkillsLock } from "./load-local-skills.js";
export { searchSkillsSh } from "./search-remote.js";
export { parseSkillFrontmatter } from "./parse-skill-frontmatter.js";
export {
  STOPWORDS,
  nameTokens,
  requirementRelevance,
  scoreSkillText,
  significantTokens,
  tokenizeQuery,
} from "./score-skill.js";
export type { SearchReport, SkillHit, SkillSourceKind } from "./search-types.js";
export type {
  InspectFinding,
  InspectRiskLevel,
  SkillInspection,
} from "./inspect-types.js";
export type {
  Confidence,
  DetectedItem,
  DoctorCheck,
  DoctorReport,
  ProjectAnalysis,
} from "./types.js";
export {
  brainPath,
  buildLastPlanDigest,
  computeFingerprint,
  formatBrainEnrichInstructions,
  formatBrainHuman,
  isBrainStale,
  loadBrainFile,
  mergeBrainMachine,
  parseAgentSlice,
  persistBrainAfterPlan,
  refreshBrainProject,
  saveBrainFile,
} from "./brain.js";
export type {
  AgentSliceResult,
  BrainAgentSlice,
  BrainFile,
  BrainLastPlan,
  BrainProject,
} from "./brain-types.js";
export { formatBriefInstructions, loadBrief, parseBrief, sanitizeText } from "./brief.js";
export type {
  Brief,
  BriefRequirement,
  BriefResult,
  BriefTaskType,
  BuildProductProfile,
  DecisionState,
  Exclusion,
  OpenQuestion,
  ProfileDecision,
  ResearchFinding,
  ResearchKind,
  TaskStage,
} from "./brief-types.js";
export {
  coverageReason,
  matchesExclusion,
  preferHit,
  scoreCandidates,
  selectCapabilities,
} from "./select.js";
export type { Candidate, Selection } from "./select.js";
export {
  aggregateEvidence,
  buildIntentIntake,
  composeSkillSpec,
  evaluateOutcome,
  evaluateSkillCandidate,
  proposeImprovement,
} from "./lifecycle.js";
export { evaluateVerification } from "./verify.js";
export {
  loadCapabilityCatalog,
  loadDefaultCapabilityCatalog,
  loadBundledCapabilityCatalog,
  parseCapabilityCatalog,
  queryCapabilityCatalog,
  resolveDefaultCapabilityCatalogPath,
} from "./capability-catalog.js";
export type {
  CapabilityCatalogEntryV1,
  CapabilityCatalogQuery,
  CapabilityCatalogQueryResult,
  CapabilityCatalogV1,
  CapabilityInstall,
  CapabilityKind,
  CostClass,
  TrustTier,
} from "./capability-catalog-types.js";
export {
  loadCapabilityManifest,
  parseCapabilityManifest,
  saveCapabilityManifest,
  validateCapabilityManifest,
} from "./capability-manifest.js";
export type {
  CapabilityManifestBindings,
  CapabilityManifestExecutionProfile,
  CapabilityManifestProject,
  CapabilityManifestRef,
  CapabilityManifestStatus,
  CapabilityManifestTrustTier,
  CapabilityManifestV1,
  CapabilityScope,
} from "./capability-manifest-types.js";

export {
  evaluateCapabilityActionPolicy,
  evaluateManifestRefPolicy,
} from "./capability-policy.js";
export type {
  CapabilityDisposition,
  CapabilityActionKind,
  CapabilityActionPolicy,
  CapabilityActionPolicyInput,
  CapabilityRisk,
} from "./capability-policy.js";

export { buildCapabilityProvisionPlan } from "./capability-provision.js";
export type {
  BuildProvisionPlanOptions,
  CapabilityProvisionPlan,
  ProvisionAction,
} from "./capability-provision.js";
export type {
  CheckOrigin,
  ClarificationQuestion,
  EvidenceAggregate,
  ImprovementProposal,
  IntentIntake,
  LifecycleDecision,
  OutcomeEvaluation,
  OutcomeEvaluationInput,
  OutcomeVerification,
  SharedEvidenceEvent,
  SkillEvaluation,
  SkillEvaluationInput,
  SkillReviewState,
  SkillSpec,
} from "./lifecycle-types.js";
export { parseGates, readAnchoredGates, runGate, sha256File, runArgv, detectRanNoTests } from "./gates.js";
export { ALWAYS_ON_FILE, readAlwaysOn, skillAvailability } from "./always-on.js";
export type { AlwaysOn } from "./always-on.js";
export type { Gate, GatesFile, GateKind, GateRunResult, RunArgvResult } from "./gates.js";
