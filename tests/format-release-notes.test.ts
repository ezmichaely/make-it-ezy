import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { formatReleaseNotes } from "../scripts/format-release-notes.mjs";

const fixture = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "fixtures", "release-pr-body.md"),
  "utf8",
);

describe("formatReleaseNotes", () => {
  const out = formatReleaseNotes(fixture);

  it("links the version header to the compare view", () => {
    expect(out).toContain("## [0.1.8](https://github.com/ezmichaely/make-it-ezy/compare/v0.1.7...v0.1.8) (");
  });

  it("drops authors, generator boilerplate and the Full Changelog line", () => {
    expect(out).not.toMatch(/ by @/);
    expect(out).not.toContain("## What's Changed");
    expect(out).not.toContain("<!-- Release notes generated");
    expect(out).not.toContain("**Full Changelog**");
  });

  it("turns PR lines into scoped entries with a PR link", () => {
    expect(out).toContain(
      "* **cli:** add ezy update and ezy version ([#92](https://github.com/ezmichaely/make-it-ezy/pull/92))",
    );
    expect(out).toContain("([#140](https://github.com/ezmichaely/make-it-ezy/pull/140))");
  });

  it("keeps the release-please preamble and footer", () => {
    expect(out.startsWith(":robot: I have created a release")).toBe(true);
    expect(out).toContain("This PR was generated with [Release Please]");
  });

  it("is idempotent", () => {
    expect(formatReleaseNotes(out)).toBe(out);
  });

  it("leaves a header alone when its section has no compare link, and drops New Contributors", () => {
    const input = [
      "## 0.2.0 (2027-01-01)",
      "## What's Changed",
      "* feat: add a thing by @someone in https://github.com/o/r/pull/7",
      "* plain title by @dependabot[bot] in https://github.com/o/r/pull/8",
      "## New Contributors",
      "* @someone made their first contribution in https://github.com/o/r/pull/7",
      "",
    ].join("\n");
    const result = formatReleaseNotes(input);
    expect(result).toContain("## 0.2.0 (2027-01-01)");
    expect(result).toContain("* add a thing ([#7](https://github.com/o/r/pull/7))");
    expect(result).toContain("* plain title ([#8](https://github.com/o/r/pull/8))");
    expect(result).not.toContain("first contribution");
  });
});
