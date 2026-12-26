// Step 45: takes out each safety check of the freed worker, one at a time, and shows that a test fails. Four copies of the
// product in temporary folders share the work. Nothing is sent anywhere, and no AI is asked.
// Run from venture/product:  node ../../step-45-your-moat/evidence/freed-worker/break-freed.mjs
import { spawn } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";

const P = "src/draft/propose.ts", E = "src/draft/entry.ts", D = "src/dsor/door.ts", M = "src/books/month-entries.ts", T = "src/tools/index.ts", V = "src/platform/definitions.ts";
/** What is broken, where, from, to, and part of the title of a test that must fail. */
const BREAKS = [
  ["debits may differ from credits (the door still stops it, so the words are what fails)", P, 'if (total("debit") !== total("credit"))', "if (false)", "lines that don't balance"],
  ["an account the client doesn't have", P, "if (unknown) return", "if (false) return", "an account the client doesn't have"],
  ["a day outside the month", P, "!e.date.startsWith(`${r.month}-`)", "false", "a day outside the month"],
  ["a rule nobody approved", P, "if (!deps.isAdmitted(e.ruleId))", "if (false)", "a rule nobody approved"],
  ["a line of zero", P, "|| toCents(l.amount) <= 0n)", ")", "a line of zero"],
  ["a document we never received", P, "if (!document) return no(", "if (!document) return drafted(", "a document we never received", [P, "const no = (say: string): ProposeResult => ({ ok: false, say });", "const no = (say: string): ProposeResult => ({ ok: false, say });\n  const drafted = (_: string): ProposeResult => ({ ok: true, proposals: [], chart: [] });"]],
  ["the same entry twice in one call", P, ".size !== of) return", ".size < 0) return", "the same entry given twice"],
  ["entries are proposed before all are checked", P, "if (e.lines.length < 2", "if (i === 0 && of > 1) await deps.door.propose(caller, { entry: { subject: `s`, clientId: r.clientId, month: r.month, date: e.date, memo: `m`, currency: `USD`, lines: e.lines.map((l) => ({ account: l.account, amount: l.side === `credit` ? `-${l.amount}` : l.amount })), ruleId: e.ruleId, rulebookVersion: deps.rulebookVersion }, idempotencyKey: `early` });\n    if (e.lines.length < 2", "a mistake in the last entry"],
  ["a document already drafted is not looked for", P, 'if ("stop" in before) return no(before.stop);', 'if ("stop" in before) before = { at: new Map() };', "other figures", [P, "const before = await standing();", "let before = await standing();"], [P, "subject: subjectOf(r.sha256, i + 1),", "subject: subjectOf(r.sha256, i + 1) + r.attemptId,"]],
  ["an extra entry is let in after the document is finished", P, "(p.forReviewer?.part?.of ?? 1) !== of || ", "", "one more entry"],
  ["draft_entry doesn't see a second entry that waits", E, "p.entry.subject?.startsWith(`${subject}#`) || ", "", "can't both record"],
  ["the first entry has a subject of its own, unlike draft_entry's", P, 'n === 1 ? "" : `#${n}`', "`#${n}`", "both are called at the same moment"],
  ["a judgement rides in the batch", D, 'if (req.forReviewer?.ownDecision) reasons.push("accounting_judgement");', "", "each waiting for its own decision"],
  ["low confidence is not told", P, "given.confidence >= Number(needed) ? []", "true ? []", "low confidence"],
  ["the working is written into the client's books", P, "memo: `${e.vendor", "memo: `${e.working ?? \"\"}${e.vendor", "never get them"],
  ["what is already booked is not told", P, "toCents(b.amount) === toCents(l.amount)", "false", "the same line already in the books"],
  ["the booked entries are read past the door", M, "if (!read.ok) return { ok: false, say: read.message };", "if (!read.ok) return { ok: true, text: `Nothing` };", "TENANT: a client the AI is not assigned to"],
  ["the connector gets the freed tool", T, "startMonth, sendFeedbackTool, searchDocumentsTool] as ToolDef[]", "startMonth, sendFeedbackTool, searchDocumentsTool, proposeEntriesTool] as ToolDef[]", "the connector's tools have none"],
  ["the worker's contract doesn't list the new tool", V, '"read_rules", "propose_entries", "answer', '"read_rules", "answer', "exactly the tools each place had"],
];
const TESTS = ["test/propose-entries.test.ts", "test/platform/governed-worker.test.ts"];

const run = (dir) => new Promise((done) => {
  let out = "";
  const p = spawn("npx", ["vitest", "run", "--reporter=verbose", ...TESTS], { cwd: dir });
  p.stdout.on("data", (d) => (out += d));
  p.stderr.resume();
  p.on("close", (code) => done({ code, failed: out.split("\n").filter((l) => /^\s*×/.test(l)) }));
});
const lines = new Array(BREAKS.length);
let next = 0;
async function worker() {
  const dir = mkdtempSync(join(tmpdir(), "break-freed-"));
  cpSync(".", dir, { recursive: true, filter: (p) => !["node_modules", ".dev.vars", ".wrangler", "dist"].includes(basename(p)) });
  symlinkSync(resolve("node_modules"), join(dir, "node_modules"));
  while (next < BREAKS.length) {
    const i = next++;
    const [name, file, from, to, check, ...also] = BREAKS[i];
    const whole = new Map();
    for (const [f, a, b] of [[file, from, to], ...also]) {
      const text = readFileSync(join(dir, f), "utf8");
      if (!whole.has(f)) whole.set(f, text);
      if (text.split(a).length !== 2) throw new Error(`"${name}": the text to break is not there exactly once in ${f}`);
      writeFileSync(join(dir, f), text.replace(a, () => b));
    }
    const r = await run(dir);
    const ok = r.code !== 0 && r.failed.some((l) => l.includes(check));
    lines[i] = `${ok ? "caught" : "MISSED"}  ${name} (${r.failed.length} failed)`;
    for (const [f, text] of whole) writeFileSync(join(dir, f), text);
  }
  rmSync(dir, { recursive: true, force: true });
}
await Promise.all(Array.from({ length: 4 }, worker));
const caught = lines.filter((l) => l.startsWith("caught")).length;
console.log([...lines, `${caught} of ${BREAKS.length} caught`].join("\n"));
process.exit(caught === BREAKS.length ? 0 : 1);

// Assumed by Claude: None.
