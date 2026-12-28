// node --test check.test.mjs     Builds the package in a temporary folder, breaks one thing at a time and expects it to be noticed.
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { assemble } from "./build.mjs";
import { check } from "./check.mjs";

function built(change = () => {}) {
  const dir = mkdtempSync(join(tmpdir(), "chatgpt-package-"));
  try {
    assemble(dir);
    const edit = (f, how) => { const j = JSON.parse(readFileSync(join(dir, f), "utf8")); how(j); writeFileSync(join(dir, f), JSON.stringify(j)); };
    change({ dir, plugin: (how) => edit("plugin.json", (j) => how(j.extensions["com.openai"], j)), mcp: (how) => edit("mcp.json", (j) => how(j.mcpServers["ledger-desk"], j)) });
    return check(dir);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

test("the package keeps OpenAI's written limits, and says what is owed", () => {
  const r = built();
  assert.deepEqual(r.wrong, []);
  assert.deepEqual(r.owed.map((o) => o.split(":")[0]), ["review.demo_recording_url", "publication.countries"]);
});

test("it has the same version and address as the Claude plugin", () => {
  const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), "utf8"));
  assert.equal(read("plugin.json").version, read("../plugin/.claude-plugin/plugin.json").version);
  assert.equal(read("mcp.json").mcpServers["ledger-desk"].url, read("../plugin/.mcp.json").mcpServers["ledger-desk"].url);
});

test("every tool a test names is one the connector lists", () => {
  const listed = readFileSync(new URL("../product/src/mcp/server.ts", import.meta.url), "utf8");
  const cases = JSON.parse(readFileSync(new URL("plugin.json", import.meta.url), "utf8")).extensions["com.openai"].review.test_cases.positive;
  for (const c of cases) for (const t of c.tools_triggered.split(", ")) assert.match(listed, new RegExp(`\\b${t}\\b`));
});

const breaks = {
  "a subtitle over 30 characters": ["shortDescription", (b) => b.plugin((o) => { o.interface.shortDescription = "Month-end close for accounting firms"; })],
  "a page without https": ["supportURL", (b) => b.plugin((o) => { o.interface.supportURL = "http://example.com"; })],
  "four starter prompts": ["defaultPrompt", (b) => b.plugin((o) => { o.interface.defaultPrompt.push("One more"); })],
  "a missing icon": ["logo", (b) => rmSync(join(b.dir, "assets/icon.png"))],
  "a missing first-steps skill": ["onboardingSkill", (b) => rmSync(join(b.dir, "skills/get-started"), { recursive: true })],
  "only four tests that should work": ["five tests", (b) => b.plugin((o) => { o.review.test_cases.positive.pop(); })],
  "a test without its tools": ["five tests", (b) => b.plugin((o) => { delete o.review.test_cases.positive[0].tools_triggered; })],
  "two tests that should be refused": ["three tests", (b) => b.plugin((o) => { o.review.test_cases.negative.pop(); })],
  "a reviewer's sign-in in the package": ["test_credentials", (b) => b.plugin((o) => { o.review.test_credentials = {}; })],
  "a header on the server": ["no headers", (b) => b.mcp((s) => { s.headers = { a: "b" }; })],
  "a second server": ["exactly one server", (b) => b.mcp((_s, j) => { j.mcpServers.other = j.mcpServers["ledger-desk"]; })],
  "another way to sign in": ["cimd", (b) => b.mcp((s) => { s.extensions["com.openai"].auth.client.mode = "dcr"; })],
  "an environment file": ["may not be", (b) => writeFileSync(join(b.dir, ".env"), "")],
};
for (const [name, [words, how]] of Object.entries(breaks)) test(`it notices ${name}`, () => {
  const { wrong } = built(how);
  assert.ok(wrong.some((w) => w.includes(words)), `not noticed: ${JSON.stringify(wrong)}`);
});

// Assumed by Claude: None
