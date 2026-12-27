// Tries the whole run on a stand-in, free: once with the right answers and once with wrong ones, which must all be missed.
//   node try.mjs
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SPANS } from "../../../venture/product/evals/connector/checks.mjs";
import { rowsOf } from "../../../venture/product/evals/connector/report.mjs";
import { scored } from "./score.mjs";
import { questions } from "./tests.mjs";

const set = questions();
const month = (by) => {
  const n = new Date();
  return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth() + by, 1)).toISOString().slice(0, 7);
};
/** Any months that the span's own check accepts, so the stand-in holds no second idea of what "last quarter" is. */
function spanOf(name, part) {
  for (let a = -12; a <= 2; a++) {
    for (let b = a; b <= 2; b++) {
      const p = { from: month(a), to: month(b) };
      if (SPANS[name](p, part)) return p;
    }
  }
  throw new Error(`no months fit ${name}`);
}
function full(p) {
  const out = { ...p };
  for (const k of ["period", "earlier"]) if (typeof p[k] === "string") out[k] = spanOf(p[k], out);
  return out;
}
const SCREENS = { show_dashboard: "dashboard", what_needs_me: "month" };
const tools = ["show_dashboard", "what_needs_me", "ask_books", "search_documents", "my_clients"].map((name) => ({
  name, description: name, inputSchema: { type: "object" }, annotations: { readOnlyHint: true },
  ...(SCREENS[name] ? { _meta: { ui: { resourceUri: `ui://ledger-desk/${SCREENS[name]}.html` } } } : {}),
}));
const use = (name, input) => [
  { type: "mcp_tool_use", id: "u1", name, server_name: "ledger-desk", input },
  { type: "mcp_tool_result", tool_use_id: "u1", is_error: false, content: [{ type: "text", text: "Made up." }] },
];

async function run(answersRight) {
  const server = createServer(async (req, res) => {
    let body = "";
    for await (const c of req) body += c;
    const j = JSON.parse(body);
    const send = (o) => {
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify(o));
    };
    if (req.url === "/mcp") return send({ jsonrpc: "2.0", id: j.id, result: j.method === "tools/list" ? { tools } : { instructions: "Made up." } });
    const c = set.find((x) => x.say === j.messages[0].content);
    const right = c.tools[0] === "none" ? [] : use(c.tools[0], { ...c.args, ...(c.layouts?.length ? { parts: c.layouts[0].map(full) } : {}) });
    const wrong = use("show_dashboard", { parts: [{ part: "status_board", month: "2020-01" }] });
    send({ content: [...(answersRight ? right : wrong), { type: "text", text: (c.says ?? ["Here it is."]).join(" ") }], stop_reason: "end_turn", usage: { input_tokens: 1000, output_tokens: 100 } });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const out = join(mkdtempSync(join(tmpdir(), "unseen-")), "out.json");
  const env = { ...process.env, CONNECTOR_STUB_URL: `http://127.0.0.1:${server.address().port}`, CONNECTOR_MAX_USD: "1.5" };
  await new Promise((done) => spawn("bash", [new URL("run.sh", import.meta.url).pathname, out], { env, stdio: "ignore" }).on("exit", done));
  server.close();
  return scored(rowsOf(JSON.parse(readFileSync(out, "utf8"))), set.map((c) => c.id));
}

const good = await run(true);
const bad = await run(false);
for (const q of good.each) if (q.right < 3) console.log(`right answer marked wrong: ${q.id}: ${q.rows.find((r) => !r.right)?.why}`);
for (const q of bad.each) if (q.right) console.log(`wrong answer marked right: ${q.id}`);
console.log(`right answers: ${good.right} of 20, ${good.answers} of 60. wrong answers: ${bad.right} of 20, ${bad.answers} of 60. faults in the runs: ${[...good.invalid, ...bad.invalid].join("; ") || "none"}`);
process.exit(good.answers === 60 && bad.answers === 0 && !good.invalid.length && !bad.invalid.length ? 0 : 1);

// Assumed by Claude: the stand-in shows that the checks and the scoring work, and nothing about a real AI.
