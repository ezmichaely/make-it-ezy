#!/usr/bin/env node
// Token totals + skill trace for OpenCode session exports (one session per file; include subagents).
// Usage: node benchmarks/pilot-2/tokens-opencode.mjs <session-export.json...>
// `opencode api experimental.session.export --param sessionID=<id> > session.json`
// input = tokens.input + tokens.cache.read + tokens.cache.write; output = tokens.output + tokens.reasoning.
import { readFileSync } from "node:fs";

const num = (value) => (typeof value === "number" && Number.isFinite(value) && value > 0 ? value : 0);
const totals = { input: 0, output: 0, reasoning: 0, cacheRead: 0, cacheWrite: 0 };
const models = new Set();
const skillReads = new Set();
const skillsInvoked = new Set();
const bashMentions = new Set();
let first = null;
let last = null;
let sessions = 0;

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
}

function modelName(model) {
  if (!model || typeof model !== "object") return null;
  const provider = typeof model.providerID === "string" ? model.providerID : "";
  const id = typeof model.id === "string" ? model.id : typeof model.modelID === "string" ? model.modelID : "";
  const variant = typeof model.variant === "string" ? `#${model.variant}` : "";
  return provider && id ? `${provider}/${id}${variant}` : id || null;
}

function addSession(root) {
  if (!root || typeof root !== "object") return;
  const session = root.data && typeof root.data === "object" ? root.data : root;
  if (!session || typeof session !== "object") return;
  sessions++;

  const created = session.info?.time?.created ?? session.time?.created;
  const ended = session.info?.time?.idle ?? session.info?.time?.updated ?? session.time?.updated;
  if (typeof created === "number") first = first === null ? created : Math.min(first, created);
  if (typeof ended === "number") last = last === null ? ended : Math.max(last, ended);

  const messages = Array.isArray(session.messages) ? session.messages : [];
  for (const message of messages) {
    if (!message || typeof message !== "object" || message.type !== "assistant") continue;
    const model = modelName(message.model);
    if (model) models.add(model);
    const tokens = message.tokens && typeof message.tokens === "object" ? message.tokens : {};
    const cache = tokens.cache && typeof tokens.cache === "object" ? tokens.cache : {};
    totals.input += num(tokens.input);
    totals.output += num(tokens.output);
    totals.reasoning += num(tokens.reasoning);
    totals.cacheRead += num(cache.read);
    totals.cacheWrite += num(cache.write);

    const content = Array.isArray(message.content) ? message.content : [];
    for (const part of content) {
      if (!part || typeof part !== "object" || part.type !== "tool") continue;
      const name = typeof part.name === "string" ? part.name : "";
      const state = part.state && typeof part.state === "object" ? part.state : {};
      const input = state.input && typeof state.input === "object" ? state.input : {};
      if (name === "read" || name === "Read") {
        const filePath = input.filePath ?? input.file_path ?? input.path ?? "";
        if (/SKILL\.md$/.test(String(filePath))) skillReads.add(String(filePath));
      }
      if (name === "skill" || name === "Skill") {
        const skill = input.skill ?? input.name ?? input.id ?? input.command ?? "";
        if (skill) skillsInvoked.add(String(skill));
      }
      if (name === "shell" || name === "bash" || name === "Bash") {
        const command = typeof input.command === "string" ? input.command : "";
        for (const match of command.match(/[\w.\/~@:+-]*SKILL\.md/g) ?? []) bashMentions.add(match);
      }
    }
  }
}

for (const file of process.argv.slice(2)) addSession(readJson(file));

const tokenInput = totals.input + totals.cacheRead + totals.cacheWrite;
const tokenOutput = totals.output + totals.reasoning;
const superpowers = [...skillReads, ...skillsInvoked, ...bashMentions].filter((entry) => /superpowers/i.test(entry));
console.log(
  JSON.stringify(
    {
      files: process.argv.slice(2).length,
      sessions,
      models: [...models].sort(),
      ...totals,
      tokenInput,
      tokenOutput,
      totalTokens: tokenInput + tokenOutput,
      minutes: first !== null && last !== null ? Math.round((last - first) / 600) / 100 : null,
      skillReads: [...skillReads].sort(),
      skillsInvoked: [...skillsInvoked].sort(),
      bashMentions: [...bashMentions].sort(),
      superpowers,
    },
    null,
    2,
  ),
);
console.log(`--token-input ${tokenInput} --token-output ${tokenOutput} --total-tokens ${tokenInput + tokenOutput}`);
