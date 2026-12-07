import { existsSync, lstatSync, mkdirSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const globalRoot =
  process.env.BUILDER_SKILLS_HOME?.trim() ||
  join(homedir(), ".local", "share", "make-it-ezy-builder-skills");
const globalSkills = join(globalRoot, ".agents", "skills");
const localSkills = join(repoRoot, ".agents", "skills");
const lock = JSON.parse(readFileSync(join(repoRoot, "skills-lock.json"), "utf8"));

if (!existsSync(globalSkills)) {
  console.error(
    `Missing global builder skills at ${globalSkills}. Run: pnpm skills:global`,
  );
  process.exit(1);
}

mkdirSync(join(repoRoot, ".agents"), { recursive: true });

// Only symlinks are ever removed. Real skill folders (e.g. installed by `ezy install`
// or kept by hand) are left alone and reported.
if (existsSync(localSkills) && lstatSync(localSkills).isSymbolicLink()) {
  rmSync(localSkills);
}
mkdirSync(localSkills, { recursive: true });

const isLink = (path) => {
  try {
    return lstatSync(path).isSymbolicLink();
  } catch {
    return false;
  }
};

const linkDir = (name, target) => {
  const link = join(localSkills, name);
  if (isLink(link)) {
    rmSync(link);
  } else if (existsSync(link)) {
    console.warn(`skip ${name}: ${link} is a real folder, not a link; left unchanged`);
    return;
  }
  symlinkSync(target, link, "dir");
};

for (const name of Object.keys(lock.skills)) {
  const target = join(globalSkills, name);
  if (!existsSync(target)) {
    console.error(`Global skill missing: ${name}. Run: pnpm skills:global`);
    process.exit(1);
  }
  linkDir(name, target);
}

for (const name of ["ezy", "ci-before-push", "builder-skill-router"]) {
  const src = join(repoRoot, "skills", name);
  if (!existsSync(src)) {
    console.warn(`skip ${name}: ${src} not found`);
    continue;
  }
  linkDir(name, src);
}

const ensureAgentSymlink = (dir) => {
  const linkPath = join(repoRoot, dir, "skills");
  mkdirSync(join(repoRoot, dir), { recursive: true });
  if (isLink(linkPath)) return;
  if (existsSync(linkPath)) {
    console.warn(`skip ${dir}/skills: real folder (personal skills?); not replaced with a link`);
    return;
  }
  symlinkSync("../.agents/skills", linkPath);
};

ensureAgentSymlink(".cursor");
ensureAgentSymlink(".claude");

console.log(`Linked .agents/skills → ${globalSkills} (+ repo-owned skills)`);