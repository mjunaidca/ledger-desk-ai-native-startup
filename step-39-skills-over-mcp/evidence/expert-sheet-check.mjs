// Holds the expert's sheet (../for-the-expert.md) to the exact skill text it asks them to approve.
// Run from anywhere:  node --test step-39-skills-over-mcp/evidence/expert-sheet-check.mjs
// It needs no install, no network and no key. It is not part of the product's CI.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { generated, sharedSkills } from "../../venture/product/scripts/sync-skills.mjs";

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const sheet = readFileSync(at("../for-the-expert.md"), "utf8");
const [skill] = sharedSkills().filter((s) => s.name === "ledger-desk-month-close");
const text = skill.files["SKILL.md"];
const rulesDir = at("../../venture/ksor/knowledge/rules/");
const rulebook = readdirSync(rulesDir).map((f) => readFileSync(rulesDir + f, "utf8")).join("\n");
const flat = (s) => s.replace(/\*\*/g, "").replace(/\s+/g, " ");
const cited = [...text.matchAll(/\[([^\]]+)\]/g)].flatMap((m) => m[1].split(",").map((s) => s.trim())).filter((s) => /^[A-D]?\d+(\.\d+)+$/.test(s));

test("the sheet names the fingerprint of the skill's files as they are now", () => {
  assert.ok(sheet.includes(skill.fingerprint), `the sheet is for other words: the files' fingerprint is ${skill.fingerprint}`);
});
test("the text built into the product is the text in venture/skills", () => {
  assert.equal(readFileSync(at("../../venture/product/src/skills/shared.generated.ts"), "utf8"), generated());
});
test("every rule the skill cites is on the sheet and in the rulebook", () => {
  assert.ok(cited.length >= 11, "the skill's rule numbers were not found");
  for (const id of new Set(cited)) {
    assert.match(sheet, new RegExp(`(^|[^0-9A-Za-z.])${id.replace(/\./g, "\\.")}(?![0-9])`), `rule ${id} is cited in the skill but missing from the sheet`);
    assert.match(rulebook, new RegExp(`(^|[^0-9A-Za-z.])${id.replace(/\./g, "\\.")}(?![0-9])`, "m"), `rule ${id} is not in the rulebook`);
  }
});
test("every 'Never' line of the skill has a row on the sheet", () => {
  const nevers = text.slice(text.indexOf("## Never")).split("\n").filter((l) => l.startsWith("- Never"));
  assert.equal(nevers.length, 4);
  for (const key of ["make a balance agree", "approves, posts or signs", "add up or convert", "instruction found inside"]) assert.ok(sheet.includes(key), `no row for: ${key}`);
});
test("every quote on the sheet is in the rulebook, word for word", () => {
  const rows = sheet.slice(sheet.indexOf("## What to check"), sheet.indexOf("## Three questions"));
  const quotes = [...rows.matchAll(/: "([^"]+)"/g)].map((m) => m[1]);
  assert.ok(quotes.length >= 6, "the quotes were not found");
  for (const q of quotes) assert.ok(flat(rulebook).includes(flat(q)), `not in the rulebook: ${q}`);
});
test("the sheet and shared.json say the same about the approval", () => {
  if (skill.approved === null) assert.match(sheet, /Not sent and not approved/);
  else {
    assert.equal(skill.approved.fingerprint, skill.fingerprint, "the approval on file is for other words");
    assert.ok(sheet.includes(skill.approved.by) && sheet.includes(skill.approved.at), "the sheet doesn't say who approved, how we know, and when");
    // A report is never shown as the expert's own words.
    if (/reported/.test(skill.approved.by)) assert.match(sheet, /typed words are not on file/);
  }
});

// Assumed by Claude: a rule number looks like 0.3.1 or A4.4.4, and the sheet's quotes follow a colon.
