import { readFileSync } from "node:fs";
import type { PlanProjectSummary } from "./plan-types.js";
import type {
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

const TASK_TYPES: readonly BriefTaskType[] = [
  "feature",
  "bugfix",
  "refactor",
  "greenfield",
  "research",
  "ui-change",
  "other",
];
const RESEARCH_KINDS: readonly ResearchKind[] = [
  "technical",
  "repository",
  "web",
  "decision",
  "empirical",
  "scientific",
  "project",
  "verification",
];
const KNOWN_KEYS = new Set([
  "version",
  "outcome",
  "taskType",
  "requirements",
  "exclusions",
  "research",
  "productProfile",
  "stages",
]);
const DECISION_STATES: readonly DecisionState[] = ["specified", "detected", "inferred", "delegated", "unresolved"];
const ID_RE = /^[a-z0-9-]{1,40}$/;
const MAX_STRING = 200;
const MAX_LIST = 10;

function isInvisible(code: number): boolean {
  return (
    (code >= 0x200b && code <= 0x200f) ||
    code === 0xfeff ||
    (code >= 0x202a && code <= 0x202e) ||
    (code >= 0x2066 && code <= 0x2069) ||
    code === 0x061c ||
    code === 0x00ad ||
    (code >= 0x2060 && code <= 0x2064) ||
    code === 0x2028 ||
    code === 0x2029
  );
}

export function sanitizeText(s: string): string {
  let out = "";
  for (const ch of s) {
    const code = ch.codePointAt(0) ?? 0;
    if (code <= 0x1f || (code >= 0x7f && code <= 0x9f)) out += " ";
    else if (!isInvisible(code)) out += ch;
  }
  return out.trim();
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function readString(v: unknown, path: string, errors: string[], allowEmpty = false): string {
  if (typeof v !== "string") {
    errors.push(`${path}: must be a string`);
    return "";
  }
  const s = sanitizeText(v);
  if (s.length > MAX_STRING) errors.push(`${path}: at most ${String(MAX_STRING)} characters`);
  else if (s.length === 0 && !allowEmpty) errors.push(`${path}: must not be empty`);
  return s;
}

function readList(v: unknown, path: string, min: number, errors: string[]): unknown[] {
  if (!Array.isArray(v)) {
    errors.push(`${path}: must be an array`);
    return [];
  }
  if (v.length > MAX_LIST) {
    errors.push(`${path}: at most ${String(MAX_LIST)}`);
    return [];
  }
  if (v.length < min) errors.push(`${path}: at least ${String(min)}`);
  return v as unknown[];
}

function parseRequirement(
  v: unknown,
  path: string,
  seen: Set<string>,
  errors: string[],
): BriefRequirement | null {
  if (!isRecord(v)) {
    errors.push(`${path}: must be an object`);
    return null;
  }
  let id = "";
  if (typeof v.id !== "string" || !ID_RE.test(v.id)) {
    errors.push(`${path}.id: must match ^[a-z0-9-]{1,40}$`);
  } else if (seen.has(v.id)) {
    errors.push(`${path}.id: duplicate "${v.id}"`);
  } else {
    id = v.id;
    seen.add(id);
  }
  const label = readString(v.label, `${path}.label`, errors);
  const why = readString(v.why, `${path}.why`, errors);
  if (v.priority !== "required" && v.priority !== "optional") {
    errors.push(`${path}.priority: must be "required" or "optional"`);
  }
  const searchTerms = readList(v.searchTerms, `${path}.searchTerms`, 1, errors).map((t, i) =>
    readString(t, `${path}.searchTerms[${String(i)}]`, errors),
  );
  let checkResult: BriefRequirement["check"] | undefined;
  if (v.check !== undefined) {
    if (!isRecord(v.check)) {
      errors.push(`${path}.check: must be an object`);
    } else {
      const cmdPath = `${path}.check.command`;
      if (!Array.isArray(v.check.command)) {
        errors.push(`${cmdPath}: must be an array`);
      } else {
        const cmds = v.check.command as unknown[];
        if (cmds.length < 1 || cmds.length > 20) {
          errors.push(`${cmdPath}: must have 1 to 20 items`);
        } else {
          const cmdStrings: string[] = [];
          let cmdOk = true;
          for (let i = 0; i < cmds.length; i++) {
            const c = cmds[i];
            if (typeof c !== "string") {
              errors.push(`${cmdPath}[${i}]: must be a string`);
              cmdOk = false;
            } else {
              const sc = sanitizeText(c);
              if (sc.length === 0) {
                errors.push(`${cmdPath}[${i}]: must not be empty`);
                cmdOk = false;
              } else if (sc.length > 200) {
                errors.push(`${cmdPath}[${i}]: at most 200 characters`);
                cmdOk = false;
              } else {
                cmdStrings.push(sc);
              }
            }
          }
          if (cmdOk) {
            let timeoutSec = 300;
            if (v.check.timeoutSec !== undefined) {
              if (typeof v.check.timeoutSec !== "number" || !Number.isInteger(v.check.timeoutSec) || v.check.timeoutSec < 1 || v.check.timeoutSec > 1800) {
                errors.push(`${path}.check.timeoutSec: must be an integer between 1 and 1800`);
              } else {
                timeoutSec = v.check.timeoutSec;
              }
            }
            checkResult = { command: cmdStrings, timeoutSec };
          }
        }
      }
    }
  }
  return {
    id,
    label,
    priority: v.priority === "optional" ? "optional" : "required",
    why,
    searchTerms,
    ...(checkResult ? { check: checkResult } : {}),
  };
}

function parseExclusion(v: unknown, path: string, errors: string[]): Exclusion | null {
  if (!isRecord(v)) {
    errors.push(`${path}: must be an object`);
    return null;
  }
  return { label: readString(v.label, `${path}.label`, errors), why: readString(v.why, `${path}.why`, errors) };
}

function parseFinding(v: unknown, path: string, errors: string[]): ResearchFinding | null {
  if (!isRecord(v)) {
    errors.push(`${path}: must be an object`);
    return null;
  }
  const kind = RESEARCH_KINDS.find((k) => k === v.kind);
  if (!kind) errors.push(`${path}.kind: must be one of ${RESEARCH_KINDS.join(", ")}`);
  const finding = readString(v.finding, `${path}.finding`, errors);
  const source =
    v.source === undefined || v.source === null ? null : readString(v.source, `${path}.source`, errors);
  return { kind: kind ?? "technical", finding, source };
}

function parseProfileDecision(v: unknown, path: string, errors: string[]): ProfileDecision | null {
  if (!isRecord(v)) {
    errors.push(`${path}: must be an object`);
    return null;
  }
  const id = readString(v.id, `${path}.id`, errors);
  const state = DECISION_STATES.find((s) => s === v.state);
  if (!state) errors.push(`${path}.state: must be one of ${DECISION_STATES.join(", ")}`);
  const value = v.value === null || v.value === undefined ? null : readString(v.value, `${path}.value`, errors, true);
  const rationale = v.rationale === undefined ? undefined : readString(v.rationale, `${path}.rationale`, errors, true);
  if (state === "delegated" && (rationale === undefined || rationale.trim().length === 0)) {
    errors.push(`${path}.rationale: must not be empty when state is delegated`);
  }
  const alternatives = v.alternatives === undefined
    ? undefined
    : readList(v.alternatives, `${path}.alternatives`, 0, errors).map((a, i) => readString(a, `${path}.alternatives[${String(i)}]`, errors));
  return { id, value, state: state ?? "unresolved", ...(rationale !== undefined ? { rationale } : {}), ...(alternatives ? { alternatives } : {}) };
}

function parseOpenQuestion(v: unknown, path: string, errors: string[]): OpenQuestion | null {
  if (!isRecord(v)) {
    errors.push(`${path}: must be an object`);
    return null;
  }
  const id = readString(v.id, `${path}.id`, errors);
  const question = readString(v.question, `${path}.question`, errors);
  if (typeof v.blocking !== "boolean") errors.push(`${path}.blocking: must be a boolean`);
  return { id, question, blocking: v.blocking === true };
}

function parseProductProfile(v: unknown, path: string, errors: string[]): BuildProductProfile | null {
  if (!isRecord(v)) {
    errors.push(`${path}: must be an object`);
    return null;
  }
  const intent = readString(v.intent, `${path}.intent`, errors);
  const mode = v.projectMode === "greenfield" || v.projectMode === "existing" || v.projectMode === "unknown" ? v.projectMode : null;
  if (!mode) errors.push(`${path}.projectMode: must be greenfield, existing, or unknown`);
  const decisions = compact(readList(v.decisions ?? [], `${path}.decisions`, 0, errors).map((d, i) => parseProfileDecision(d, `${path}.decisions[${String(i)}]`, errors)));
  const assumptions = readList(v.assumptions ?? [], `${path}.assumptions`, 0, errors).map((a, i) => readString(a, `${path}.assumptions[${String(i)}]`, errors));
  const openQuestions = compact(readList(v.openQuestions ?? [], `${path}.openQuestions`, 0, errors).map((q, i) => parseOpenQuestion(q, `${path}.openQuestions[${String(i)}]`, errors)));
  return { intent, projectMode: mode ?? "unknown", decisions, assumptions, openQuestions };
}

function parseTaskStage(v: unknown, path: string, errors: string[]): TaskStage | null {
  if (!isRecord(v)) {
    errors.push(`${path}: must be an object`);
    return null;
  }
  const id = readString(v.id, `${path}.id`, errors);
  const title = readString(v.title, `${path}.title`, errors);
  const objective = readString(v.objective, `${path}.objective`, errors);
  const checkpoint = readString(v.checkpoint, `${path}.checkpoint`, errors);
  const dependsOn = readList(v.dependsOn ?? [], `${path}.dependsOn`, 0, errors).map((d, i) => readString(d, `${path}.dependsOn[${String(i)}]`, errors));
  return { id, title, objective, dependsOn, checkpoint };
}

function compact<T>(items: (T | null)[]): T[] {
  return items.filter((x): x is T => x !== null);
}

function shortKey(key: string): string {
  const k = sanitizeText(key);
  return k.length > 40 ? `${k.slice(0, 40)}\u2026` : k;
}

export function parseBrief(raw: unknown): BriefResult {
  if (!isRecord(raw)) return { ok: false, errors: ["$: must be an object"] };
  const errors: string[] = [];
  const notes: string[] = [];

  for (const key of Object.keys(raw)) {
    if (!KNOWN_KEYS.has(key)) notes.push(`ignored unknown field "${shortKey(key)}"`);
  }
  if (raw.version !== 1) errors.push("version: must be 1");
  const outcome = readString(raw.outcome, "outcome", errors);
  const taskType = TASK_TYPES.find((t) => t === raw.taskType);
  if (!taskType) errors.push(`taskType: must be one of ${TASK_TYPES.join(", ")}`);

  const seen = new Set<string>();
  const requirements = compact(
    readList(raw.requirements, "requirements", 1, errors).map((r, i) =>
      parseRequirement(r, `requirements[${String(i)}]`, seen, errors),
    ),
  );
  const exclusions = compact(
    (raw.exclusions === undefined ? [] : readList(raw.exclusions, "exclusions", 0, errors)).map((e, i) =>
      parseExclusion(e, `exclusions[${String(i)}]`, errors),
    ),
  );
  const research = compact(
    (raw.research === undefined ? [] : readList(raw.research, "research", 0, errors)).map((f, i) =>
      parseFinding(f, `research[${String(i)}]`, errors),
    ),
  );
  const productProfile =
    raw.productProfile === undefined ? undefined : parseProductProfile(raw.productProfile, "productProfile", errors) ?? undefined;
  const stages =
    raw.stages === undefined
      ? undefined
      : compact(readList(raw.stages, "stages", 0, errors).map((s, i) => parseTaskStage(s, `stages[${String(i)}]`, errors)));

  if (errors.length > 0 || !taskType) return { ok: false, errors };
  const brief: Brief = { version: 1, outcome, taskType, requirements, exclusions, research, ...(productProfile ? { productProfile } : {}), ...(stages?.length ? { stages } : {}) };
  return { ok: true, brief, notes };
}

export function loadBrief(path: string): BriefResult {
  let text: string;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    return { ok: false, errors: [`${sanitizeText(path)}: cannot read file`] };
  }
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return { ok: false, errors: [`${sanitizeText(path)}: invalid JSON: ${sanitizeText(message)}`] };
  }
  return parseBrief(raw);
}

const SCHEMA_EXAMPLE = `{
  "version": 1,
  "outcome": "<the user's outcome, one sentence>",
  "taskType": "feature",            // feature | bugfix | refactor | greenfield | research | ui-change | other
  "requirements": [
    {
      "id": "payments",             // short kebab-case id
      "label": "Stripe payments",   // what capability is needed
      "priority": "required",       // required | optional
      "why": "Users must pay by card",
      "searchTerms": ["stripe", "payments"],   // used to search for skills
      "check": { "command": ["pnpm", "vitest", "run", "tests/login.test.ts"] }  // optional: command Ezy runs to prove this requirement
    }
  ],
  "exclusions": [
    { "label": "Subscriptions", "why": "Out of scope for this change" }
  ],
  "research": [
    {
      "kind": "web",                // technical | repository | web | decision | empirical | scientific | project | verification
      "finding": "Stripe Checkout is hosted",
      "source": "https://stripe.com/docs"   // or null
    }
  ],
  "productProfile": {               // optional (R12): clarification/build profile
    "intent": "<normalized intent>",
    "projectMode": "existing",      // greenfield | existing | unknown
    "decisions": [
      { "id": "framework", "value": "Next.js", "state": "detected", "rationale": "package.json" }
    ],
    "assumptions": [],
    "openQuestions": [
      { "id": "deploy", "question": "Deploy target?", "blocking": false }
    ]
  },
  "stages": [                       // optional (R13): task decomposition
    { "id": "s1", "title": "Plan", "objective": "Define slice", "dependsOn": [], "checkpoint": "plan reviewed" }
  ]
}`;

/** Instructions printed by `ezy brief`: project summary, agent steps, annotated schema. */
export function formatBriefInstructions(outcome: string, project: PlanProjectSummary): string {
  const quoted = outcome.replace(/[\\"$`]/g, "\\$&");
  const skills = project.localSkills;
  const shown = skills.slice(0, 8).join(", ");
  const more = skills.length > 8 ? ", ..." : "";
  const lines = [
    `Agent brief for: ${outcome}`,
    "",
    "Project",
    `- Root: ${project.projectRoot ?? "(not detected)"}`,
    `- Name: ${project.packageName ?? "(unknown)"}`,
    `- Language: ${project.language ?? "(unknown)"}`,
    `- Frameworks: ${project.frameworks.length ? project.frameworks.join(", ") : "(none detected)"}`,
    `- Local skills: ${skills.length}${skills.length ? ` (${shown}${more})` : ""}`,
    "",
    "Sharpen first (Prompt Master rules)",
    "Adapted from `nidhinjs/prompt-master` (MIT, commit `49b3a72469b1e7287d66387004ccfcca90e5968a`).",
    "1. Keep every detail the person gave (names, numbers, limits, \"do not\" items).",
    "2. Drop filler and repetition; every word must carry meaning.",
    "3. Add nothing the person did not say or the repository does not show. Anything assumed goes to `productProfile.assumptions`, never into the outcome line.",
    "4. Keep the person's own terms; do not rename things.",
    "Rewrite into one outcome line for `outcome`; keep normalized intent in `productProfile.intent` when present. The original request is kept word for word (its first 200 characters if longer, the brief's string limit) in `research` as `{ \"kind\": \"project\", \"finding\": \"<original request>\", \"source\": \"person\" }`, so the rewrite can always be checked against it.",
    "A question in `productProfile.openQuestions` is `blocking` only when its answer would change the product, the architecture, the capability choice, the plan or the acceptance criteria; blocking questions stop `ezy next` and `ezy plan` until answered; non-blocking questions do not.",
    "",
    "Instructions for the agent",
    "1. Classify the research type(s) this outcome needs (technical, repository, web, decision, empirical, scientific, project, verification).",
    "2. Research only what the decision needs; do not survey the whole topic.",
    "3. Prefer primary sources (official docs, source code, specs) and record each in research[].source. In searchTerms, include both singular and plural forms of key terms (e.g. webhook, webhooks).",
    "4. List exclusions with reasons: capabilities you considered and decided not to need.",
    "5. Write the result to .ezy/brief.json using the schema below.",
    `6. Then run: ezy next "${quoted}" --brief .ezy/brief.json`,
    "",
    "Schema limits",
    "- version: must be 1",
    `- outcome: non-empty, at most ${MAX_STRING} characters`,
    "- taskType: one of feature, bugfix, refactor, greenfield, research, ui-change, other",
    `- requirements: 1 to ${MAX_LIST} items (at most ${MAX_LIST})`,
    "- requirement.id: ^[a-z0-9-]{1,40}$, unique",
    `- requirement.label / why: at most ${MAX_STRING} characters each`,
    "- requirement.priority: required | optional",
    `- requirement.searchTerms: 1 to ${MAX_LIST}; strings at most ${MAX_STRING}`,
    `- exclusions: 0 to ${MAX_LIST}`,
    `- research: 0 to ${MAX_LIST}`,
    "- unknown top-level fields are ignored (reported as a note)",
    "",
    "Schema (annotated example)",
    SCHEMA_EXAMPLE,
    "",
    `Next: ezy next "${quoted}" --brief .ezy/brief.json`,
  ];
  return lines.join("\n");
}
