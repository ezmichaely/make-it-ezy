import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { resolveCuratedCatalogDir } from "./load-curated-skills.js";
import { STOPWORDS, tokenizeQuery } from "./score-skill.js";
import { sanitizeText } from "./brief.js";
import type {
  CapabilityCatalogEntryV1,
  CapabilityCatalogQuery,
  CapabilityCatalogQueryResult,
  CapabilityCatalogV1,
  CapabilityInstall,
  CapabilityKind,
  CostClass,
  TrustTier,
} from "./capability-catalog-types.js";

const KINDS: readonly CapabilityKind[] = ["skill", "contractor", "reviewer", "workflow", "tool", "mcp", "model-provider", "runtime"];
const TRUST_TIERS: readonly TrustTier[] = ["builtin", "verified-vendor", "approved-community", "local", "unknown"];
const COST_CLASSES: readonly CostClass[] = ["low", "medium", "high", "unknown"];
const REVIEW_STATES = ["unreviewed", "reviewed", "approved", "rejected"] as const;
const VERIFICATION = ["unknown", "self-reported", "tested", "verified"] as const;
const FRESHNESS = ["current", "stale", "unknown"] as const;
const INSTALL_KINDS = ["none", "skills-cli", "manual", "builtin"] as const;

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
function asString(v: unknown, path: string): string {
  if (typeof v !== "string") throw new Error(`Invalid catalog: ${path} must be a non-empty string`);
  const s = sanitizeText(v);
  if (!s) throw new Error(`Invalid catalog: ${path} must be a non-empty string`);
  return s;
}
function asOptString(v: unknown, path: string): string | undefined {
  if (v === undefined) return undefined;
  if (typeof v !== "string") throw new Error(`Invalid catalog: ${path} must be a string`);
  const s = sanitizeText(v);
  return s ? s : undefined;
}
function asStringArray(v: unknown, path: string): string[] {
  if (!Array.isArray(v)) throw new Error(`Invalid catalog: ${path} must be an array`);
  return v.map((x, i) => asString(x, `${path}[${i}]`));
}
function asOptStringArray(v: unknown, path: string): string[] | undefined {
  if (v === undefined) return undefined;
  return asStringArray(v, path);
}
function asEnum<T extends string>(v: unknown, allowed: readonly T[], path: string): T {
  if (typeof v !== "string" || !allowed.includes(v as T)) {
    throw new Error(`Invalid catalog: ${path} must be one of ${allowed.join(", ")}`);
  }
  return v as T;
}
function asOptEnum<T extends string>(v: unknown, allowed: readonly T[], path: string): T | undefined {
  if (v === undefined) return undefined;
  return asEnum(v, allowed, path);
}
function asOptBool(v: unknown, path: string): boolean | undefined {
  if (v === undefined) return undefined;
  if (typeof v !== "boolean") throw new Error(`Invalid catalog: ${path} must be a boolean`);
  return v;
}
function asOptNumber(v: unknown, path: string): number | undefined {
  if (v === undefined) return undefined;
  if (typeof v !== "number" || !Number.isFinite(v) || v < 0) throw new Error(`Invalid catalog: ${path} must be a non-negative number`);
  return v;
}
function parseInstall(v: unknown, path: string): CapabilityInstall | undefined {
  if (v === undefined) return undefined;
  if (!isRecord(v)) throw new Error(`Invalid catalog: ${path} must be an object`);
  const kind = asEnum(v.kind, INSTALL_KINDS, `${path}.kind`);
  const ref = asOptString(v.ref, `${path}.ref`);
  return ref ? { kind, ref } : { kind };
}

function parseEntry(v: unknown, index: number): CapabilityCatalogEntryV1 {
  const path = `entries[${index}]`;
  if (!isRecord(v)) throw new Error(`Invalid catalog: ${path} must be an object`);
  const entry: CapabilityCatalogEntryV1 = {
    id: asString(v.id, `${path}.id`),
    name: asString(v.name, `${path}.name`),
    description: asString(v.description, `${path}.description`),
    kind: asEnum(v.kind, KINDS, `${path}.kind`),
    source: asString(v.source, `${path}.source`),
    domains: asStringArray(v.domains, `${path}.domains`),
    capabilities: asStringArray(v.capabilities, `${path}.capabilities`),
    triggers: asStringArray(v.triggers, `${path}.triggers`),
    trustTier: asEnum(v.trustTier, TRUST_TIERS, `${path}.trustTier`),
    contextCost: asEnum(v.contextCost, COST_CLASSES, `${path}.contextCost`),
  };
  const maintainer = asOptString(v.maintainer, `${path}.maintainer`);
  const official = asOptBool(v.official, `${path}.official`);
  const license = asOptString(v.license, `${path}.license`);
  const version = asOptString(v.version, `${path}.version`);
  const updatedAt = asOptString(v.updatedAt, `${path}.updatedAt`);
  const taskTypes = asOptStringArray(v.taskTypes, `${path}.taskTypes`);
  const hosts = asOptStringArray(v.hosts, `${path}.hosts`);
  const requires = asOptStringArray(v.requires, `${path}.requires`);
  const install = parseInstall(v.install, `${path}.install`);
  const ownsWorkflow = asOptBool(v.ownsWorkflow, `${path}.ownsWorkflow`);
  const reviewState = asOptEnum(v.reviewState, REVIEW_STATES, `${path}.reviewState`);
  const securityNotes = asOptStringArray(v.securityNotes, `${path}.securityNotes`);
  const tokenCostEstimate = asOptNumber(v.tokenCostEstimate, `${path}.tokenCostEstimate`);
  const expectedOutputs = asOptStringArray(v.expectedOutputs, `${path}.expectedOutputs`);
  const verificationStatus = asOptEnum(v.verificationStatus, VERIFICATION, `${path}.verificationStatus`);
  const freshness = asOptEnum(v.freshness, FRESHNESS, `${path}.freshness`);
  if (maintainer) entry.maintainer = maintainer;
  if (official !== undefined) entry.official = official;
  if (license) entry.license = license;
  if (version) entry.version = version;
  if (updatedAt) entry.updatedAt = updatedAt;
  if (taskTypes) entry.taskTypes = taskTypes;
  if (hosts) entry.hosts = hosts;
  if (requires) entry.requires = requires;
  if (install) entry.install = install;
  if (ownsWorkflow !== undefined) entry.ownsWorkflow = ownsWorkflow;
  if (reviewState) entry.reviewState = reviewState;
  if (securityNotes) entry.securityNotes = securityNotes;
  if (tokenCostEstimate !== undefined) entry.tokenCostEstimate = tokenCostEstimate;
  if (expectedOutputs) entry.expectedOutputs = expectedOutputs;
  if (verificationStatus) entry.verificationStatus = verificationStatus;
  if (freshness) entry.freshness = freshness;
  return entry;
}

export function parseCapabilityCatalog(input: unknown): CapabilityCatalogV1 {
  if (!isRecord(input)) throw new Error("Invalid catalog: root must be an object");
  if (input.version !== 1) throw new Error("Invalid catalog: version must be 1");
  if (!Array.isArray(input.entries)) throw new Error("Invalid catalog: entries must be an array");
  const ids = new Set<string>();
  const entries = input.entries.map((v, i) => {
    const entry = parseEntry(v, i);
    if (ids.has(entry.id)) throw new Error(`Invalid catalog: duplicate id ${entry.id}`);
    ids.add(entry.id);
    return entry;
  });
  return { version: 1, entries };
}

export function loadCapabilityCatalog(filePath: string): CapabilityCatalogV1 {
  const raw = readFileSync(filePath, "utf8");
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    throw new Error(`Invalid catalog JSON at ${filePath}: ${msg}`, { cause: e });
  }
  return parseCapabilityCatalog(parsed);
}

function normTokens(values: string[]): Set<string> {
  const out = new Set<string>();
  for (const v of values) for (const t of tokenizeQuery(v)) if (!STOPWORDS.has(t)) out.add(t);
  return out;
}

/**
 * Default capability catalog: a project's own `catalog/capabilities.v1.json` wins;
 * otherwise the catalog bundled with make-it-ezy (same lookup as curated skills).
 */
export function resolveDefaultCapabilityCatalogPath(projectRoot: string | null): string | null {
  if (projectRoot) {
    const candidate = join(projectRoot, "catalog", "capabilities.v1.json");
    if (existsSync(candidate)) return candidate;
  }
  const bundledDir = resolveCuratedCatalogDir();
  if (!bundledDir) return null;
  const bundled = join(bundledDir, "capabilities.v1.json");
  return existsSync(bundled) ? bundled : null;
}

export function loadDefaultCapabilityCatalog(projectRoot: string | null): CapabilityCatalogV1 | null {
  const path = resolveDefaultCapabilityCatalogPath(projectRoot);
  if (!path) return null;
  try {
    return loadCapabilityCatalog(path);
  } catch (err) {
    // stderr only, so --json output stays clean and `plan` keeps working.
    console.error(`Warning: ignoring broken capability catalog ${path}: ${err instanceof Error ? err.message : String(err)}`);
    return null;
  }
}

/**
 * The catalog shipped with the package only. Review/trust gates must use this: a project's own
 * `catalog/capabilities.v1.json` is repo content and could mark any source as reviewed.
 */
export function loadBundledCapabilityCatalog(): CapabilityCatalogV1 | null {
  const dir = resolveCuratedCatalogDir();
  if (!dir) return null;
  const path = join(dir, "capabilities.v1.json");
  if (!existsSync(path)) return null;
  try {
    return loadCapabilityCatalog(path);
  } catch {
    return null;
  }
}

export function queryCapabilityCatalog(
  entries: CapabilityCatalogEntryV1[],
  query: CapabilityCatalogQuery = {},
): CapabilityCatalogQueryResult[] {
  const limit = Math.max(0, Math.floor(query.limit ?? 20));
  const qTokens = normTokens(query.text ? [query.text] : []);
  const domainFilter = query.domains?.length ? new Set(query.domains.map((d) => d.toLowerCase())) : null;

  const results: CapabilityCatalogQueryResult[] = [];
  for (const entry of entries) {
    if (query.kind && entry.kind !== query.kind) continue;
    if (query.trustTier && entry.trustTier !== query.trustTier) continue;
    if (domainFilter && !entry.domains.some((d) => domainFilter.has(d.toLowerCase()))) continue;

    const matched: string[] = [];
    let score = 0;
    if (qTokens.size === 0) {
      score = 1;
    } else {
      const fields: [string[], number][] = [
        [entry.triggers, 5],
        [entry.capabilities, 4],
        [entry.domains, 3],
        [entry.taskTypes ?? [], 3],
        [[entry.name], 2],
        [[entry.description], 1],
        [[entry.id, entry.kind], 1],
      ];
      for (const [values, weight] of fields) {
        const tokens = normTokens(values);
        for (const t of qTokens) {
          if (tokens.has(t)) {
            score += weight;
            if (!matched.includes(t)) matched.push(t);
          }
        }
      }
      if (score === 0) continue;
    }
    results.push({ entry, score, matched });
  }

  results.sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id));
  return results.slice(0, limit);
}
