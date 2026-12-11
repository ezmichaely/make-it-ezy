import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { expect, it } from "vitest";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const script = join(repoRoot, "benchmarks", "pilot-2", "tokens-opencode.mjs");

function runTokens(session: unknown): { json: Record<string, unknown>; args: string } {
  const dir = mkdtempSync(join(tmpdir(), "pilot2-opencode-tokens-"));
  const file = join(dir, "session.json");
  writeFileSync(file, JSON.stringify(session));
  const result = spawnSync(process.execPath, [script, file], { cwd: repoRoot, encoding: "utf8" });
  expect(result.error).toBeUndefined();
  expect(result.status, result.stderr).toBe(0);
  const lines = result.stdout.trim().split("\n");
  const args = lines.pop() ?? "";
  return { json: JSON.parse(lines.join("\n")) as Record<string, unknown>, args };
}

it("counts OpenCode assistant tokens, cache, reasoning, model, and skills without trusting session totals", () => {
  const result = runTokens({
    data: {
      info: { time: { created: 1000, idle: 1600 }, tokens: { input: 99999 } },
      messages: [
        { type: "user", content: [] },
        {
          type: "assistant",
          model: { providerID: "opencode", id: "seaglass-alpha-free", variant: "max" },
          tokens: { input: 10, output: 2, reasoning: 3, cache: { read: 5, write: 1 } },
          content: [
            { type: "tool", name: "read", state: { input: { filePath: "/x/superpowers/SKILL.md" } } },
            { type: "tool", name: "skill", state: { input: { id: "karpathy-guidelines" } } },
          ],
        },
        {
          type: "assistant",
          model: { providerID: "opencode", id: "seaglass-alpha-free", variant: "max" },
          tokens: { input: 20, output: 4, reasoning: 6, cache: { read: 7, write: 2 } },
          content: [{ type: "tool", name: "shell", state: { input: { command: "cat /x/SKILL.md" } } }],
        },
      ],
    },
  });

  expect(result.json).toMatchObject({
    sessions: 1,
    models: ["opencode/seaglass-alpha-free#max"],
    input: 30,
    output: 6,
    reasoning: 9,
    cacheRead: 12,
    cacheWrite: 3,
    tokenInput: 45,
    tokenOutput: 15,
    totalTokens: 60,
    minutes: 0.01,
    skillReads: ["/x/superpowers/SKILL.md"],
    skillsInvoked: ["karpathy-guidelines"],
    bashMentions: ["/x/SKILL.md"],
    superpowers: ["/x/superpowers/SKILL.md"],
  });
  expect(result.args).toBe("--token-input 45 --token-output 15 --total-tokens 60");
});
