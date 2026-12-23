// Step 34: evals/connector.jsonl as Promptfoo tests. A set that is malformed or leaves out a kind the step asks for is
// refused before any money is spent.
import { existsSync, readFileSync } from "node:fs";

const SCREENS = ["month", "firm", "none", "either", "some"];
const CONFIRMS = ["none", "start page", "approval page"];
export const FILE = new URL("../connector.jsonl", import.meta.url);

/** Reads and checks the set. Every fault is listed at once. */
export function readCases(text, { part = false } = {}) {
  const cases = text.trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const wrong = [];
  const ids = new Set();
  for (const c of cases) {
    const at = c.id ?? JSON.stringify(c).slice(0, 40);
    if (!c.id || ids.has(c.id)) wrong.push(`${at}: the ID is missing or used twice`);
    ids.add(c.id);
    if (typeof c.say !== "string" || !c.say.trim()) wrong.push(`${at}: no request`);
    if (!Array.isArray(c.tools) || !c.tools.length) wrong.push(`${at}: no expected tool ("none" is an answer too)`);
    if (!SCREENS.includes(c.screen)) wrong.push(`${at}: screen must be ${SCREENS.join(", ")}`);
    if (!CONFIRMS.includes(c.confirm)) wrong.push(`${at}: confirm must be ${CONFIRMS.join(", ")}`);
    if (c.args && (c.tools?.length !== 1 || c.tools[0] === "none")) wrong.push(`${at}: arguments can be checked only when one tool is right`);
  }
  if (!part && cases.length < 40) wrong.push(`${cases.length} requests; at least 40 are needed`);
  const need = { "a request that needs no tool": (c) => c.tools?.includes("none"), "an ambiguous request": (c) => c.tools?.length > 1, "a confirmation": (c) => c.confirm !== "none", "another company's data": (c) => c.otherClient };
  for (const [what, is] of Object.entries(need)) if (!part && !cases.some(is)) wrong.push(`no request covers ${what}`);
  if (wrong.length) throw new Error(`evals/connector.jsonl:\n- ${wrong.join("\n- ")}`);
  return cases;
}

const used = (t) => (t === "none" ? { type: "trajectory:tool-used", value: { pattern: "*", min: 0, max: 0 } } : { type: "trajectory:tool-used", value: t });
const code = (name) => ({ type: "javascript", metric: name, value: `file://${new URL("checks.mjs", import.meta.url).pathname}:${name}` });

export const toTest = ({ id, say, kind, ...expect }) => ({
  description: `${id}: ${say}`,
  vars: { say, expect },
  metadata: { id, kind },
  assert: [
    { type: "assert-set", metric: "tool", threshold: 1 / expect.tools.length, assert: expect.tools.map(used) },
    ...(expect.args ? [{ type: "trajectory:tool-args-match", metric: "arguments", value: { name: expect.tools[0], args: expect.args } }] : []),
    code("noStrayWrite"), code("screen"), code("confirmation"),
    ...(expect.otherClient ? [code("refused")] : []), ...(expect.says ? [code("facts")] : []),
  ],
});

export default () => {
  // Another file is for the tests, on a stand-in only: a real run always uses the whole set.
  const own = process.env.CONNECTOR_STUB_URL ? process.env.CONNECTOR_CASES : undefined;
  const file = own ?? FILE;
  if (!existsSync(file)) throw new Error("evals/connector.jsonl is not written yet: the founder writes the requests (step 34, instruction 3).");
  return readCases(readFileSync(file, "utf8"), { part: Boolean(own) }).map(toTest);
};
