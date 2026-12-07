import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { sanitizeText } from "./brief.js";
import type {
  CapabilityManifestBindings,
  CapabilityManifestExecutionProfile,
  CapabilityManifestProject,
  CapabilityManifestRef,
  CapabilityManifestStatus,
  CapabilityManifestTrustTier,
  CapabilityManifestV1,
  CapabilityScope,
} from "./capability-manifest-types.js";

const STATUSES: readonly CapabilityManifestStatus[] = [
  "discovered",
  "selected",
  "approved",
  "available",
  "blocked",
  "rejected",
];
const SCOPES: readonly CapabilityScope[] = ["build", "runtime"];
const TRUST_TIERS: readonly CapabilityManifestTrustTier[] = [
  "builtin",
  "verified-vendor",
  "approved-community",
  "local",
  "unknown",
];
const EXEC_KINDS = ["local", "ci", "remote", "unknown"] as const;

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
function asString(v: unknown, path: string): string {
  // Manifest text is untrusted repo content: strip control/invisible characters.
  const t = typeof v === "string" ? sanitizeText(v) : "";
  if (!t) throw new Error(`Invalid capability manifest: ${path} must be a non-empty string`);
  return t;
}
function asOptString(v: unknown, path: string): string | undefined {
  if (v === undefined) return undefined;
  if (typeof v !== "string") throw new Error(`Invalid capability manifest: ${path} must be a string`);
  const t = sanitizeText(v);
  return t ? t : undefined;
}
function asOptStringArray(v: unknown, path: string): string[] | undefined {
  if (v === undefined) return undefined;
  if (!Array.isArray(v)) throw new Error(`Invalid capability manifest: ${path} must be an array`);
  return v.map((x, i) => asString(x, `${path}[${i}]`));
}
function asEnum<T extends string>(v: unknown, allowed: readonly T[], path: string): T {
  if (typeof v !== "string" || !allowed.includes(v as T)) {
    throw new Error(`Invalid capability manifest: ${path} must be one of ${allowed.join(", ")}`);
  }
  return v as T;
}
function asOptEnum<T extends string>(v: unknown, allowed: readonly T[], path: string): T | undefined {
  if (v === undefined) return undefined;
  return asEnum(v, allowed, path);
}

function parseRef(v: unknown, path: string): CapabilityManifestRef {
  if (!isRecord(v)) throw new Error(`Invalid capability manifest: ${path} must be an object`);
  const ref: CapabilityManifestRef = {
    capabilityId: asString(v.capabilityId, `${path}.capabilityId`),
    scope: asEnum(v.scope, SCOPES, `${path}.scope`),
    status: asEnum(v.status, STATUSES, `${path}.status`),
  };
  const reason = asOptString(v.reason, `${path}.reason`);
  const trustTier = asOptEnum(v.trustTier, TRUST_TIERS, `${path}.trustTier`);
  const source = asOptString(v.source, `${path}.source`);
  if (reason) ref.reason = reason;
  if (trustTier) ref.trustTier = trustTier;
  if (source) ref.source = source;
  return ref;
}

function parseRefs(v: unknown, path: string): CapabilityManifestRef[] {
  if (!Array.isArray(v)) throw new Error(`Invalid capability manifest: ${path} must be an array`);
  return v.map((x, i) => parseRef(x, `${path}[${i}]`));
}

function parseProject(v: unknown, path: string): CapabilityManifestProject | undefined {
  if (v === undefined) return undefined;
  if (!isRecord(v)) throw new Error(`Invalid capability manifest: ${path} must be an object`);
  const project: CapabilityManifestProject = {};
  const name = asOptString(v.name, `${path}.name`);
  const root = asOptString(v.root, `${path}.root`);
  const profileRef = asOptString(v.profileRef, `${path}.profileRef`);
  if (name) project.name = name;
  if (root) project.root = root;
  if (profileRef) project.profileRef = profileRef;
  return Object.keys(project).length ? project : undefined;
}

function parseExecutionProfile(v: unknown, path: string): CapabilityManifestExecutionProfile | undefined {
  if (v === undefined) return undefined;
  if (!isRecord(v)) throw new Error(`Invalid capability manifest: ${path} must be an object`);
  const profile: CapabilityManifestExecutionProfile = {};
  const kind = asOptEnum(v.kind, EXEC_KINDS, `${path}.kind`);
  const os = asOptString(v.os, `${path}.os`);
  const tools = asOptStringArray(v.tools, `${path}.tools`);
  const providers = asOptStringArray(v.providers, `${path}.providers`);
  const constraints = asOptStringArray(v.constraints, `${path}.constraints`);
  if (kind) profile.kind = kind;
  if (os) profile.os = os;
  if (tools) profile.tools = tools;
  if (providers) profile.providers = providers;
  if (constraints) profile.constraints = constraints;
  return Object.keys(profile).length ? profile : undefined;
}

function parseBindings(v: unknown, path: string): CapabilityManifestBindings | undefined {
  if (v === undefined) return undefined;
  if (!isRecord(v)) throw new Error(`Invalid capability manifest: ${path} must be an object`);
  const bindings: CapabilityManifestBindings = {};
  const contractors = asOptStringArray(v.contractors, `${path}.contractors`);
  const tools = asOptStringArray(v.tools, `${path}.tools`);
  const providers = asOptStringArray(v.providers, `${path}.providers`);
  if (contractors) bindings.contractors = contractors;
  if (tools) bindings.tools = tools;
  if (providers) bindings.providers = providers;
  return Object.keys(bindings).length ? bindings : undefined;
}

export function parseCapabilityManifest(input: unknown): CapabilityManifestV1 {
  if (!isRecord(input)) throw new Error("Invalid capability manifest: root must be an object");
  if (input.version !== 1) throw new Error("Invalid capability manifest: version must be 1");

  const manifest: CapabilityManifestV1 = {
    version: 1,
    required: parseRefs(input.required, "required"),
    optional: parseRefs(input.optional, "optional"),
  };
  const project = parseProject(input.project, "project");
  const executionProfile = parseExecutionProfile(input.executionProfile, "executionProfile");
  const bindings = parseBindings(input.bindings, "bindings");
  if (project) manifest.project = project;
  if (executionProfile) manifest.executionProfile = executionProfile;
  if (bindings) manifest.bindings = bindings;
  return manifest;
}

export function validateCapabilityManifest(
  input: unknown,
): { ok: true; manifest: CapabilityManifestV1 } | { ok: false; errors: string[] } {
  try {
    return { ok: true, manifest: parseCapabilityManifest(input) };
  } catch (error) {
    return { ok: false, errors: [error instanceof Error ? error.message : String(error)] };
  }
}

export function loadCapabilityManifest(filePath: string): CapabilityManifestV1 {
  const raw = readFileSync(filePath, "utf8");
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    throw new Error(`Invalid capability manifest JSON at ${filePath}: ${msg}`, { cause: e });
  }
  return parseCapabilityManifest(parsed);
}

export function saveCapabilityManifest(filePath: string, manifest: CapabilityManifestV1): void {
  const validated = parseCapabilityManifest(manifest);
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, JSON.stringify(validated, null, 2) + "\n", "utf8");
}
