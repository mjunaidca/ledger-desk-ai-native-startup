// Step 40: the plugin is a free door. Its files hold no price, rule, client data or key, its one server is our own
// connector, and its commands name only tools that connector has.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { fingerprintOf, sharedSkills } from "../../scripts/sync-skills.mjs";

const ROOT = join(import.meta.dirname, "../../../plugin");
const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [relative(ROOT, join(dir, f))]));
const read = (f: string) => readFileSync(join(ROOT, f), "utf8");
const SERVER = readFileSync(join(import.meta.dirname, "../../src/mcp/server.ts"), "utf8") + ["index", "firm", "feedback", "dashboard", "search"].map((f) => readFileSync(join(import.meta.dirname, `../../src/tools/${f}.ts`), "utf8")).join("\n");

describe("the plugin", () => {
  it("holds only its manifest, its connector, its commands and its papers", () => {
    const extra = files(ROOT).filter((f) => !/^(\.claude-plugin\/(plugin\.json|icon\.png)|\.mcp\.json|README\.md|CHANGELOG\.md|LICENSE|commands\/[a-z-]+\.md|skills\/(get-started|ledger-desk-month-close)\/SKILL\.md)$/.test(f));
    expect(extra).toEqual([]);
  });
  it("has one server, our production connector, and no header or key", () => {
    expect(JSON.parse(read(".mcp.json"))).toEqual({ mcpServers: { "ledger-desk": { type: "http", url: "https://ledger-desk-prod.mr-junaid-ca.workers.dev/mcp" } } });
  });
  it("shows no price, no email and nothing shaped like a key", () => {
    for (const f of files(ROOT).filter((x) => !x.endsWith(".png"))) expect(read(f), f).not.toMatch(/\$\d|free trial|[\w.]+@[\w.]+\.\w|sk[-_][A-Za-z0-9]{8}/i);
  });
  it("its commands name only tools the connector has, and none that starts, drafts, approves or signs", () => {
    const commands = files(ROOT).filter((f) => f.startsWith("commands/"));
    expect(commands.sort()).toEqual(["commands/close-status.md", "commands/open-questions.md"]);
    for (const f of commands) for (const [, tool] of read(f).matchAll(/`([a-z]+_[a-z_]+)`/g)) {
      expect(SERVER, `${f}: ${tool}`).toContain(`name: "${tool}"`);
      expect(["my_clients", "what_needs_me", "answer_question"], f).toContain(tool);
    }
  });
  it("its setup skill names only real tools, starts nothing unasked, and approves nothing", () => {
    const skill = read("skills/get-started/SKILL.md");
    const tools = [...skill.matchAll(/`([a-z]+_[a-z_]+)`/g)].map((m) => m[1]);
    expect(new Set(tools)).toEqual(new Set(["my_clients", "try_sample_client", "what_needs_me", "start_month", "answer_question"]));
    for (const t of tools) expect(SERVER, t).toContain(`name: "${t}"`);
    expect(skill).toMatch(/^---\nname: get-started\ndescription: .{40,1024}\n---\n/);
    for (const t of ["try_sample_client", "start_month"]) expect(skill).toContain(`Wait for their yes, then call \`${t}\``);
    expect(skill).toContain("You can't approve or sign");
  });
  it("the month-close guide in it is the exact text the expert approved, and names only real tools", () => {
    const guide = sharedSkills().find((s) => s.name === "ledger-desk-month-close");
    // An approval taken back takes the guide out of the plugin too.
    expect(guide?.approved, "The approval was taken back: take the guide out of venture/plugin and give the plugin a new version.").toBeTruthy();
    const words = read("skills/ledger-desk-month-close/SKILL.md");
    expect(fingerprintOf({ "SKILL.md": words })).toBe(guide!.approved!.fingerprint);
    for (const [, tool] of words.matchAll(/`([a-z]+_[a-z_]+)`/g)) expect(SERVER, tool).toContain(`name: "${tool}"`);
  });
  it("its version is in the changelog", () => {
    expect(read("CHANGELOG.md")).toContain(`## ${(JSON.parse(read(".claude-plugin/plugin.json")) as { version: string }).version}`);
  });
});

// Assumed by Claude: the connector's address in the test is production's, so a plugin pointed at staging fails here on purpose.
