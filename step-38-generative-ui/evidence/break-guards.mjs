// Step 38: removes each guard of the dashboard, one at a time, runs its tests in a copy, and says which test noticed.
//   cd venture/product && node ../../step-38-generative-ui/evidence/break-guards.mjs [words in a break's name]
// A guard whose removal no test notices is reported as NOT CAUGHT, and the exit code is 1.
import { execFile } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const TOOL = "src/tools/dashboard.ts", BUILD = "src/dashboard/build.ts", LAYOUT = "src/dashboard/layout.ts", SERVER = "src/mcp/server.ts", INDEX = "src/tools/index.ts", SAY = "src/dashboard/say.ts", ASK = "src/books/ask.ts";
const BREAKS = [
  ["a client that is not theirs is no longer refused by the dashboard", TOOL, "if (named?.some((c) => !mine.includes(c)))", "if (false as boolean)"],
  ["a client that is not theirs is dropped in silence instead of refusing the screen", TOOL, "const named = \"clientId\" in p ? [p.clientId] : p.clients;", "const named = \"clientId\" in p ? [p.clientId].filter((c) => mine.includes(c)) : (p.clients?.filter((c) => mine.includes(c)) ?? null);"],
  ["the role is read from the sign-in, not our records", TOOL, "!may(member.roles, \"show_dashboard\")", "!may(person.roles, \"show_dashboard\")"],
  ["a person with no client gets an empty board", TOOL, "if (!mine.length)", "if (false as boolean)"],
  ["the shared tools stop checking the person's assignment AND the dashboard does too", [[TOOL, "if (named?.some((c) => !mine.includes(c)))", "if (false as boolean)"], [INDEX, "if (ctx.speaker && typeof named === \"string\" && !(await", "if (false && ctx.speaker && typeof named === \"string\" && !(await"]]],
  ["extra fields from the model are let through", LAYOUT, "part: z.literal(\"figure\"), show: Show, cost: CostName, clientId: ClientId, period: Period,\n  })", "part: z.literal(\"figure\"), show: Show, cost: CostName, clientId: ClientId, period: Period,\n  }).loose()"],
  ["any words are taken as the data to show", LAYOUT, "show: z.literal(\"month_progress\")", "show: z.string() as never"],
  ["a cost with a figure that has none is ignored", TOOL, "if (p.cost !== \"all\" && p.show !== \"spend\")", "if (false as boolean)"],
  ["long periods across clients are allowed", TOOL, "monthsIn(p.period) > MAX_MONTHS_ACROSS", "(false as boolean)"],
  ["a client that could not be read shows as zero", BUILD, "amount: null, currency: null, share: null, problem: `No figure: ${cut(r.text)}`, notes: [] };\n      });", "amount: \"0.00\", currency: \"USD\", share: null, problem: null, notes: [] };\n      });"],
  ["two currencies are ranked together", BUILD, "if (!mixed) drawn(rows)", "drawn(rows)"],
  ["the note that a month is still open is lost", BUILD, "notes: r.books ? [...r.books.behind, ...r.books.notes].map((n) => cut(n)) : [] });\n    }", "notes: [] });\n    }"],
  ["a list is cut without saying so", BUILD, "...(short ? [", "...(false as boolean ? ["],
  ["a list is not cut at all", BUILD, "items: items.slice(0, ITEMS_MAX)", "items"],
  ["the text answer leaves out the notes", SAY, "return [...lines, ...p.notes].join", "return [...lines].join"],
  ["a viewer gets the suppliers' names", ASK, "if (totalsOnly) return { suppliers: null, unnamed: \"0.00\" };", ""],
  ["one supplier written two ways is two rows", ASK, "Map.groupBy(lines, (l) => party(l.vendor))", "Map.groupBy(lines, (l) => l.vendor ?? \"\")"],
  ["spending that names no supplier is left out in silence", BUILD, "toCents(unnamed) !== 0n", "(false as boolean)"],
  ["the ranking hides that there are more", BUILD, "...(rest.length ? [", "...(false as boolean ? ["],
  ["the warning about a supplier's spelling is lost", BUILD, "...(p.by === \"suppliers\" ? [\"Names", "...(false as boolean ? [\"Names"],
  ["a month that could not be read shows as zero in the trend", BUILD, "label: monthWords(m), amount: r.books?.total ?? null", "label: monthWords(m), amount: r.books?.total ?? \"0.00\""],
  ["a loss is drawn as a small gain", BUILD, "most > 0n && toCents(r.amount) >= 0n", "true"],
  ["a trend may be a single month", TOOL, "p.part === \"trend\" && monthsIn(p.period) < 2", "(false as boolean)"],
  ["a count without every client is called complete", BUILD, "whole: seen.length === read.length && !p.more", "whole: true"],
  ["no client read shows as zero open", BUILD, "total: seen.length ? total : null", "total"],
  ["cash carries the first account's currency", ASK, "if (!inOne(cash)) return no(MIXED);", ""],
  ["a late month's unconfirmed source is lost in a trend", BUILD, "one || n !== r.books!.source", "n !== r.books!.source"],
  ["months in two currencies are drawn together", BUILD, "rows: mixed ? rows : drawn(rows)", "rows: drawn(rows)"],
  ["a row carries every payment behind its warning", BUILD, "const kept = notes.filter((n) => !n.startsWith(\"- \"));", "const kept = notes;"],
  ["new documents look as if they belong to the month", BUILD, "counts.some((c) => c?.untouched)", "(false as boolean)"],
  ["a screen of any size is sent, with notes of any length", [[TOOL, "+ 2 * size(JSON.stringify(text)) > MOST_BYTES", "+ 2 * size(JSON.stringify(text)) > Infinity"], ["src/dashboard/view.ts", "most = 300", "most = 1e9"]]],
  ["the screen's file is not served", SERVER, "text: SCREENS.dashboard ?? \"\"", "text: \"\""],
];
// Each break is made in a copy of the product in a temporary folder, never in the real files. Two copies run side by side.
const LANES = 2;
const COPIED = ["src", "test", "evals", "scripts", "docs", "web/screens", "web/src", "package.json", "tsconfig.json", "vitest.config.ts", "cloudflare.config.ts", "wrangler.config.ts"];
const only = process.argv[2];
const todo = BREAKS.map((b, i) => ({ b, i })).filter(({ b }) => !only || new RegExp(only).test(b[0]));
const said = [];
async function lane() {
  const root = mkdtempSync(path.join(tmpdir(), "guards-"));
  const at = path.join(root, "venture", "product");
  try {
    for (const f of COPIED) if (existsSync(f)) cpSync(f, path.join(at, f), { recursive: true });
    if (existsSync("../ksor")) cpSync("../ksor", path.join(root, "venture/ksor"), { recursive: true, filter: (f) => !f.includes("node_modules") });
    symlinkSync(path.resolve("node_modules"), path.join(at, "node_modules"));
    for (let next = todo.shift(); next; next = todo.shift()) said[next.i] = await tryBreak(at, next.b);
  } finally { rmSync(root, { recursive: true, force: true }); }
}
async function tryBreak(at, [name, ...rest]) {
  const edits = Array.isArray(rest[0]) ? rest[0] : [rest];
  const was = new Map();
  try {
    for (const [file, from, to] of edits) {
      const text = readFileSync(path.join(at, file), "utf8");
      if (!was.has(file)) was.set(file, text);
      if (text.split(from).length !== 2) throw new Error(`${name}: the guard was not found once in ${file}`);
      writeFileSync(path.join(at, file), text.replace(from, () => to));
    }
    const failed = await failures(at, name);
    console.error(`done: ${name}`);
    return { name, failed };
  } finally { for (const [file, text] of was) writeFileSync(path.join(at, file), text); }
}
async function failures(at, name) {
  const out = await new Promise((done) => execFile("npx", ["vitest", "run", "test/dashboard", "--reporter=json"], { cwd: at, encoding: "utf8", maxBuffer: 1 << 28 }, (_e, stdout) => done(stdout)));
  const report = JSON.parse(out.slice(out.indexOf('{"numTotalTestSuites"'), out.lastIndexOf("}") + 1));
  const tests = report.testResults.flatMap((t) => t.assertionResults);
  if (tests.length < 40) throw new Error(`${name}: only ${tests.length} tests ran`);
  return tests.filter((t) => t.status === "failed").map((t) => t.title);
}
const count = todo.length;
// Unbroken first: a copy whose tests already fail would call every guard caught.
const start = todo.shift();
{
  const first = { b: ["nothing is removed", "src/dashboard/say.ts", "export const dashboardText", "export const dashboardText"], i: BREAKS.length };
  todo.unshift(first, start);
}
await Promise.all(Array.from({ length: LANES }, lane));
const [whole] = said.splice(BREAKS.length, 1);
if (whole.failed.length) { console.log(`The copy's own tests fail before anything is removed: ${whole.failed.join("; ")}`); process.exit(1); }
console.log("ok         nothing removed: every test passes");
for (const r of said.filter(Boolean)) console.log(`${r.failed.length ? "caught    " : "NOT CAUGHT"} ${r.name}${r.failed.map((f) => `\n             - ${f}`).join("")}`);
const caught = said.filter((r) => r?.failed.length).length;
console.log(`\n${caught} of ${count} caught.`);
process.exit(caught === count ? 0 : 1);
