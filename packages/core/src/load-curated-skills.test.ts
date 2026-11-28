import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadCuratedSkills, resolveCuratedCatalogDir } from "./load-curated-skills.js";

describe("loadCuratedSkills", () => {
  it("discovers reviewed skills from a catalog dir", () => {
    const dir = mkdtempSync(join(tmpdir(), "catalog-"));
    const skillDir = join(dir, "demo-skill");
    mkdirSync(skillDir);
    writeFileSync(join(skillDir, "SKILL.md"), "---\nname: demo-skill\ndescription: A demo skill.\n---\n");
    const hits = loadCuratedSkills("demo", dir);
    expect(hits).toHaveLength(1);
    expect(hits[0]?.name).toBe("demo-skill");
    expect(hits[0]?.sourceKind).toBe("curated");
    rmSync(dir, { recursive: true, force: true });
  });

  it("returns [] when catalog dir missing", () => {
    expect(loadCuratedSkills("anything", "/no/such/catalog")).toEqual([]);
  });
});

describe("resolveCuratedCatalogDir", () => {
  it("honors MAKE_IT_EZY_CATALOG_DIR", () => {
    const dir = mkdtempSync(join(tmpdir(), "catalog-env-"));
    process.env.MAKE_IT_EZY_CATALOG_DIR = dir;
    expect(resolveCuratedCatalogDir()).toBe(dir);
    delete process.env.MAKE_IT_EZY_CATALOG_DIR;
    rmSync(dir, { recursive: true, force: true });
  });
});
