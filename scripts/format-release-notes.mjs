#!/usr/bin/env node
// Polish GitHub-generated release notes (release-please `changelog-type: github`) into the
// project's changelog style. Line-based and idempotent; touches only the generated shapes:
//   * fix(verify): text by @user in https://github.com/o/r/pull/12  ->  * **verify:** text ([#12](…))
//   ## 0.1.8 (2026-12-08)  ->  ## [0.1.8](…/compare/v0.1.7...v0.1.8) (2026-12-08)
// and drops "## What's Changed", "## New Contributors", the generator comment and "**Full Changelog**".
// Usage: node scripts/format-release-notes.mjs <file>   (rewrites the file in place)
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const BULLET_RE = /^\* (.+?) by @[\w.[\]-]+ in (https:\/\/github\.com\/[^/\s]+\/[^/\s]+\/pull\/(\d+))\s*$/;
const CONVENTIONAL_RE = /^[a-z]+(?:\(([^)]+)\))?!?: (.+)$/;
const PLAIN_HEADER_RE = /^## (\d+\.\d+\.\d+[^\s]*) \(([^)]+)\)\s*$/;
const FULL_CHANGELOG_RE = /^\*\*Full Changelog\*\*: (https:\/\/github\.com\/\S+\/compare\/\S+)\s*$/;

function formatBullet(line) {
  const m = BULLET_RE.exec(line);
  if (!m) return line;
  const [, title, url, number] = m;
  const c = CONVENTIONAL_RE.exec(title);
  const text = c ? (c[1] ? `**${c[1]}:** ${c[2]}` : c[2]) : title;
  return `* ${text} ([#${number}](${url}))`;
}

/** Compare URL from the "Full Changelog" line of the section starting at `start`. */
function compareUrlFor(lines, start) {
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i];
    if (/^## /.test(line) && !/^## (What's Changed|New Contributors)/.test(line)) return null;
    if (line.trim() === "---") return null;
    const m = FULL_CHANGELOG_RE.exec(line);
    if (m) return m[1];
  }
  return null;
}

export function formatReleaseNotes(input) {
  const lines = input.split("\n");
  const out = [];
  let inContributors = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (inContributors) {
      if (line.startsWith("* ") || line.trim() === "") continue;
      inContributors = false;
    }
    if (line.startsWith("<!-- Release notes generated")) continue;
    if (line.trim() === "## What's Changed") continue;
    if (line.trim() === "## New Contributors") {
      inContributors = true;
      continue;
    }
    if (FULL_CHANGELOG_RE.test(line)) continue;

    const header = PLAIN_HEADER_RE.exec(line);
    if (header) {
      const url = compareUrlFor(lines, i);
      out.push(url ? `## [${header[1]}](${url}) (${header[2]})` : line);
      continue;
    }
    if (line.startsWith("### ") && out.length > 0 && out[out.length - 1].trim() !== "") out.push("");
    out.push(formatBullet(line));
  }
  // Collapse runs of more than two blank lines left by removed lines.
  return out.join("\n").replace(/\n{4,}/g, "\n\n\n");
}

export function main(argv = process.argv.slice(2)) {
  const file = argv[0];
  if (!file) {
    console.error("Usage: format-release-notes.mjs <file>");
    return 2;
  }
  const before = readFileSync(file, "utf8");
  const after = formatReleaseNotes(before);
  if (after !== before) writeFileSync(file, after);
  console.log(after === before ? "unchanged" : "formatted");
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main();
}
