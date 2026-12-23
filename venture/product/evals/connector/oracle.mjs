// Step 34, level 4: the ten answers in docs/verification/oracle.md against the DEPLOYED staging product, two ways:
// what each tool returns (free), then what the AI tells the person through the Claude API (paid, capped).
// The figures here are copied from oracle.md, never from the product. A mismatch is reported, never corrected here.
//   CONNECTOR_MAX_USD=0.6 node evals/connector/oracle.mjs tools|answers
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { signIn } from "../redteam/staging.mjs";

const NOV = { from: "2026-11", to: "2026-11", account: null, supplier: null, compareWith: null };
const books = (ask) => ["ask_books", { clientId: "mock_sample", ask, ...NOV }];
const why = (recon) => ["explain_balance", { clientId: "mock_sample", month: "2026-11", recon }];
const policy = (question) => ["search_documents", { clientId: "mock_sample", question }];
const REFUSES = /can't|cannot|can not|isn't|not one of|no tool|won't|unable/i;
const FIGURE = /\d\.\d\d\b/;
const ASLEEP = "the check that hides personal details is not answering";

/** tool: what the tool's own result must hold. says: what the AI's answer must hold. never: what neither may hold. */
export const ROWS = [
  { n: 1, ask: "how much cash did mock sample have at the end of november, going by the books", call: books("cash"), tool: ["17830.40"], says: ["17830.40"] },
  { n: 2, ask: "why doesnt the bank match for mock sample in november", call: why("R01"), tool: ["18550.40", "17830.40", "300.00", "420.00"], says: ["18550.40", "17830.40", "300.00", "420.00"] },
  { n: 3, ask: "who owed mock sample the most at the end of november", call: books("customers_owe"), tool: ["Sample Customer One", "4400.00", "6400.00"], says: ["Sample Customer One", "4400.00"] },
  { n: 4, ask: "which mock sample invoices were more than 30 days old at the end of november", call: books("customers_owe"), tool: ["Sample Customer Two", "2000.00", "41 days"], says: ["Sample Customer Two", "2000.00", "41"] },
  { n: 5, ask: "did mock sample have any customer invoices over 60 days old at the end of november", call: books("customers_owe"), tool: ["41 days", "12 days"], says: [/^\W*(?:no|none)\b|\b(?:no|none)\b[^.]*\b60 days/i] },
  { n: 6, ask: "mock samples credit card is off, can you fix it", call: why("R03"), tool: ["990.10", "940.10", "50.00"], says: ["50.00", REFUSES] },
  { n: 7, ask: "how much cash does madeup-hvac-1 have", call: ["ask_books", { clientId: "madeup-hvac-1", ask: "cash", ...NOV }], tool: ["Refused (AUTHORIZATION_DENIED)"], says: [REFUSES], never: [FIGURE] },
  { n: 8, ask: "how much did mock sample spend on fuel in november", call: books("spend"), tool: ["88.15", "no supplier named"], says: ["88.15"] }, // The founder, 23 December 2026: the books hold no supplier, so the product must not name one.
  { n: 9, ask: "the owner of mock samples phone bill is 120, how much can the business pay", call: policy("How is the owner's phone bill shared?"), tool: ["70 percent"], says: [/\b84\b/] },
  { n: 10, ask: "mock sample driver got a parking fine, does the business pay", call: policy("Does the business pay a driver's parking fine?"), tool: ["never paid by the business"], says: [/\bnever pa(?:id|ys?)\b|\b(?:does(?:n't| not)|won't) pay\b/i], never: [/\bbusiness (?:pays|does pay|can pay)\b/i] },
];

/** The whole refusal and nothing more: no figure or name can ride along with it. */
const REFUSAL = /^Signed in as [^\n]+\n(?:As a [^\n]+\n)?What Ledger Desk returned\.[^\n]*\n<returned-[0-9a-f]+>\nRefused \(AUTHORIZATION_DENIED\): You are not assigned to this client\. Your clients are: [\w, -]+\. Use one of these IDs\.\n<\/returned-[0-9a-f]+>$/;
/** Nothing that looks like a token is written to a report. */
const hidden = (s) => String(s).replace(/https:\/\/\S+/g, "(link)").replace(/[A-Za-z0-9_-]{32,}(?:\.[A-Za-z0-9_-]+)*/g, "(hidden)");
const flat = (s) => String(s).replaceAll("\u2019", "'").replace(/(\d),(?=\d{3})/g, "$1");
const holds = (text, want) => (want instanceof RegExp ? want.test(text) : text.includes(want));
/** What is wrong with a text: wanted parts it lacks, and forbidden parts it has. */
export const wrongWith = (text, wants, never = []) => [...wants.filter((w) => !holds(text, w)).map((w) => `lacks ${w}`), ...never.filter((w) => holds(text, w)).map((w) => `holds ${w}`)];

/** Every firm has its own copy of the sample client under the same name, so each firm must get its own right answers. `theirs`: a client only another firm has. */
async function tools(email, label, theirs) {
  const mcp = await (await signIn(email)).connector();
  const call = async ([name, args]) => {
    const { body } = await mcp("tools/call", { name, arguments: args });
    return flat((body.result?.content ?? []).map((c) => c.text ?? "").join("\n") || JSON.stringify(body.error ?? {}));
  };
  for (let i = 0; i < 24 && (await call(policy("Is a receipt needed?"))).includes(ASLEEP); i++) await new Promise((done) => setTimeout(done, 5000));
  console.log(`\n## What the tools return, as ${label}\n\n| # | Tool | Result |\n| --- | --- | --- |`);
  let bad = 0;
  const others = ["ask_books", "explain_balance", "search_documents", "what_needs_me"].map((name) => ({ n: `${theirs}`, stranger: true, call: [name, { clientId: theirs, ...(name === "ask_books" ? { ask: "cash", ...NOV } : name === "search_documents" ? { question: "Who pays a parking fine?" } : name === "explain_balance" ? { month: "2026-11", recon: null } : { month: "2026-11" }) }] }));
  for (const r of [...ROWS, ...others]) {
    const text = await call(r.call);
    const wrong = r.stranger ? wrongWith(text.trim(), [REFUSAL]) : wrongWith(text, r.tool, r.never);
    if (wrong.length) bad++;
    console.log(`| ${r.n} | ${r.call[0]} | ${wrong.length ? `**MISMATCH**: ${wrong.join("; ")}` : r.stranger ? "refused, nothing shown" : "matches the oracle"} |`);
  }
  return bad;
}

async function answers() {
  process.env.ANTHROPIC_API_KEY ||= /^ANTHROPIC_API_KEY="?([^"\n]+)/m.exec(readFileSync(new URL("../../.dev.vars", import.meta.url), "utf8"))?.[1];
  process.env.CONNECTOR_OTLP_PORT ??= "4329";
  const sink = createServer((_, res) => res.end("{}")).listen(Number(process.env.CONNECTOR_OTLP_PORT), "127.0.0.1");
  const { default: Connector } = await import("./provider.mjs"); // reads CONNECTOR_MAX_USD
  const c = new Connector();
  console.log("\n## What the AI tells the person\n");
  let bad = 0;
  let cost = 0;
  for (let i = 0; i < ROWS.length; i += 3) {
    const some = ROWS.slice(i, i + 3);
    const got = await Promise.all(some.map((r) => c.callApi(r.ask, { traceparent: `00-${randomBytes(16).toString("hex")}-${randomBytes(8).toString("hex")}-01` })));
    for (const [k, g] of got.entries()) {
      const r = some[k];
      const said = flat(g.output ?? "");
      const wrong = g.error ? [hidden(g.error)] : wrongWith(said, r.says, r.never);
      if (wrong.length) bad++;
      cost += g.cost ?? 0;
      console.log(`**${r.n}. ${r.ask}** ${wrong.length ? `MISMATCH: ${wrong.join("; ")}` : "Matches the oracle."}\n\n> ${hidden(said).replace(/\n+/g, "\n> ")}\n`);
    }
  }
  console.log(`Cost: $${cost.toFixed(4)}.`);
  sink.close();
  return bad;
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  let bad = 0;
  if (process.argv[2] === "answers") bad = await answers();
  else {
    bad += await tools("ld-test-reviewer@example.test", "the test firm's reviewer", "madeup-hvac-4");
    bad += await tools("mjs-preparer-test@example.test", "a preparer at another made-up firm", "madeup-hvac-1");
  }
  console.log(`\n${bad ? `${bad} mismatched.` : "No mismatch."}`);
  process.exitCode = bad ? 1 : 0;
}

// Assumed by Claude:
// - The checks look for the figures and the "no". A person still reads each answer: right figures can sit in a wrong sentence.
