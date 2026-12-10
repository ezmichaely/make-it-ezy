// Token totals and skill trace for one Claude Code session (moved from the Pilot 1 kit, used there on 2026-12-09).
// Usage: node benchmarks/pilot-2/tokens.mjs <session .jsonl>   (includes the session's subagents/*.jsonl)
// Input = input_tokens + cache_creation_input_tokens + cache_read_input_tokens; output = output_tokens; each message id counted once.
import { readFileSync, readdirSync, existsSync } from "node:fs";
const main = process.argv[2];
const dir = main.replace(/\.jsonl$/, "/subagents");
const files = [main, ...(existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".jsonl")).map((f) => `${dir}/${f}`) : [])];
const seen = new Set(); const t = { input: 0, cacheWrite: 0, cacheRead: 0, output: 0 }; const models = new Set();
const skillReads = new Set(); const skillsInvoked = new Set(); const bashMentions = new Set();
let first = null, last = null;
for (const f of files) for (const line of readFileSync(f, "utf8").split("\n")) {
  if (!line.trim()) continue;
  let e; try { e = JSON.parse(line); } catch { continue; }
  if (e.timestamp && f === main) { first ??= e.timestamp; last = e.timestamp; }
  const m = e.message; const u = m?.usage;
  for (const c of Array.isArray(m?.content) ? m.content : []) {
    if (c?.type !== "tool_use") continue;
    const i = c.input ?? {};
    if (c.name === "Read" && /SKILL\.md$/.test(i.file_path ?? "")) skillReads.add(i.file_path);
    if (c.name === "Bash") for (const p of String(i.command ?? "").match(/[\w.\/~@:+-]*SKILL\.md/g) ?? []) bashMentions.add(p);
    if (c.name === "Skill" && i.skill) skillsInvoked.add(i.skill);
  }
  if (!u || !m.id || seen.has(m.id)) continue;
  seen.add(m.id); if (m.model) models.add(m.model);
  t.input += u.input_tokens ?? 0; t.cacheWrite += u.cache_creation_input_tokens ?? 0;
  t.cacheRead += u.cache_read_input_tokens ?? 0; t.output += u.output_tokens ?? 0;
}
const tokenInput = t.input + t.cacheWrite + t.cacheRead;
const superpowers = [...skillReads, ...skillsInvoked, ...bashMentions].filter((s) => /superpowers/i.test(s));
console.log(JSON.stringify({ files: files.length, messages: seen.size, models: [...models], ...t,
  minutes: first ? Math.round((Date.parse(last) - Date.parse(first)) / 600) / 100 : null,
  skillReads: [...skillReads].sort(), skillsInvoked: [...skillsInvoked].sort(), bashMentions: [...bashMentions].sort(), superpowers }, null, 2));
console.log(`--token-input ${tokenInput} --token-output ${t.output} --total-tokens ${tokenInput + t.output}`);
