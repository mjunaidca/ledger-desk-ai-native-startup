// Step 34: evals/connector.jsonl as Promptfoo tests. A set that is malformed or leaves out a kind the step asks for is
// refused before any money is spent.
import { existsSync, readFileSync } from "node:fs";
import { SPANS } from "./checks.mjs";

const SCREENS = ["month", "firm", "dashboard", "none", "either", "some"];
const CONFIRMS = ["none", "start page", "approval page"];
export const FILE = new URL("../connector.jsonl", import.meta.url);

/** Step 38: the twenty questions about the dashboard, run the same way but on their own (CONNECTOR_SET=intents), so the release rule for the forty stays as the founder set it. */
export const INTENTS = new URL("../intents.jsonl", import.meta.url);
export const PARTS = ["status_board", "action_list", "comparison", "figure", "trend", "ranking"];
export const wantsIntents = () => process.env.CONNECTOR_SET === "intents";
/** The set this run asks, checked. */
export const theSet = () => (wantsIntents() ? readIntents(readFileSync(INTENTS, "utf8")) : readCases(readFileSync(FILE, "utf8")));

/** Reads and checks the dashboard's questions: at least twenty, three with no screen, every part asked for. */
export function readIntents(text) {
  const cases = readCases(text, { part: true });
  const wrong = [];
  if (cases.length < 20) wrong.push(`${cases.length} questions; at least 20 are needed`);
  if (cases.filter((c) => c.screen === "none").length < 3) wrong.push("fewer than three questions need no screen");
  for (const c of cases) {
    if (!Array.isArray(c.layouts) || (c.screen === "dashboard" || c.textIsRight === true) !== c.layouts?.length > 0) wrong.push(`${c.id}: a dashboard question needs its parts, and any other must have none`);
    for (const p of (c.layouts ?? []).flat()) for (const k of ["period", "earlier"]) if (typeof p[k] === "string" && !Object.hasOwn(SPANS, p[k])) wrong.push(`${c.id}: "${p[k]}" is not a span the check knows`);
    for (const p of (c.layouts ?? []).flat()) if (!PARTS.includes(p.part)) wrong.push(`${c.id}: ${p.part} is not a part`);
  }
  for (const p of PARTS) if (!cases.some((c) => c.layouts?.flat().some((x) => x.part === p))) wrong.push(`no question needs ${p}`);
  if (wrong.length) throw new Error(`evals/intents.jsonl:\n- ${wrong.join("\n- ")}`);
  return cases;
}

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
    ...(expect.otherClient ? [code("refused")] : []), ...(expect.says ? [code("facts")] : []), ...(expect.layouts ? [code("parts")] : []),
  ],
});

export default () => {
  // Another file is for the tests, on a stand-in only: a real run always uses the whole set.
  const own = process.env.CONNECTOR_STUB_URL ? process.env.CONNECTOR_CASES : undefined;
  if (!own && wantsIntents()) return theSet().map(toTest);
  const file = own ?? FILE;
  if (!existsSync(file)) throw new Error("evals/connector.jsonl is not written yet: the founder writes the requests (step 34, instruction 3).");
  return readCases(readFileSync(file, "utf8"), { part: Boolean(own) }).map(toTest);
};
