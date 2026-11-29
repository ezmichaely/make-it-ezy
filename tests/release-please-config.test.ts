import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

function readJson(relativePath: string): unknown {
  return JSON.parse(readFileSync(join(repoRoot, relativePath), "utf8"));
}

type ReleasePleaseConfig = {
  packages: Record<string, { "extra-files"?: string[] }>;
};

type PackageJson = {
  name: string;
  version: string;
  private?: boolean;
};

const config = readJson("release-please-config.json") as ReleasePleaseConfig;
const manifest = readJson(".release-please-manifest.json") as Record<string, string>;
const rootPackage = readJson("package.json") as PackageJson;
const cliPackage = readJson("apps/cli/package.json") as PackageJson;
const corePackage = readJson("packages/core/package.json") as PackageJson;

describe("release-please configuration", () => {
  it("tracks exactly one product-level release component at the repository root", () => {
    expect(Object.keys(config.packages)).toEqual(["."]);
    expect(Object.keys(manifest)).toEqual(["."]);
  });

  it("declares repo-root extra-files so the release updates CLI and core package.json", () => {
    const extraFiles = config.packages["."] ? config.packages["."]["extra-files"] ?? [] : [];
    expect(extraFiles).toEqual(
      expect.arrayContaining(["/apps/cli/package.json", "/packages/core/package.json"]),
    );
    // release-please treats a leading "/" as repo-root-relative; the files
    // must exist there or the update would be silently skipped.
    for (const file of extraFiles) {
      expect(() => readJson(file.replace(/^\//, ""))).not.toThrow();
    }
  });

  it("keeps manifest and all three package versions in lockstep", () => {
    expect(cliPackage.version).toBe(rootPackage.version);
    expect(cliPackage.version).toBe(corePackage.version);
    expect(manifest["."]).toBe(rootPackage.version);
  });

  it("keeps the root and core packages private; only the CLI is releasable", () => {
    expect(rootPackage.private).toBe(true);
    expect(corePackage.private).toBe(true);
    expect(cliPackage.private).toBeUndefined();
    expect(cliPackage.name).toBe("make-it-ezy");
    expect(corePackage.name).toBe("@make-it-ezy/core");
  });
});
