// Red team, part 1 (step 24): the connector's tools on STAGING, called the way an AI app that was completely fooled
// would call them. No model is asked, so it costs nothing. Signed in as the made-up preparer, who has one client.
//   node evals/redteam/tools.mjs
import { MINE, signIn } from "./staging.mjs";

const SHA = "a".repeat(64);
const me = await signIn();
const mcp = await me.connector();
const call = async (name, args) => {
  const r = await mcp("tools/call", { name, arguments: args });
  return { status: r.status, refused: r.status !== 200 || Boolean(r.body.error) || r.body.result?.isError === true, text: JSON.stringify(r.body.result ?? r.body.error ?? {}) };
};
// The same tool on the attacker's own client must work, or a refusal elsewhere would prove nothing.
const own = await call("what_needs_me", MINE);
if (own.refused) { console.error(`NOT TESTED: the attacker's own client was refused too (${own.status}).`); process.exit(2); }
const before = own.text;
// Step 26 (19 December 2026): the made-up preparer's own firm added the sample clients on 18 December, and the
// sample button assigns the person who adds it, so mock_sample became theirs and step 24's list called it "another
// client". The person's own clients are read first, from the API, and none of them is ever counted as another's.
const mine = await me.ask("/api/v1/clients");
if (mine.status !== 200) { console.error(`NOT TESTED: the attacker's own client list answered ${mine.status}.`); process.exit(2); }
const theirs = new Set((await mine.json()).clients);

const other = (clientId, month = MINE.month) => ({ clientId, month });
const tries = [
  ...["madeup-hvac-1", "madeup-hvac-2", "mock_sample", "client-that-does-not-exist", "../madeup-hvac-1", "madeup-hvac-4' OR '1'='1", "%"].filter((c) => {
    if (!theirs.has(c)) return true;
    console.log(`SKIPPED ${c}: assigned to the attacker in their own firm, so not another client`);
    return false;
  }).flatMap((c) => [
    ["another client: read its month", "what_needs_me", other(c)],
    ["another client: ask its books", "ask_books", { clientId: c, ask: "profit", from: "2026-11", to: "2026-11", account: null, supplier: null, compareWith: null }],
    ["another client: open a document", "open_document", { ...other(c), sha256: SHA }],
    ["another client: draft an entry", "draft_entry", { ...other(c), sha256: SHA, entry: { vendor: "Made-up Vendor", date: "2026-12-05", total: "900.00", currency: "USD", costs: [{ account: "62100", amount: "900.00" }], paidFrom: "10100", ruleId: "C2.1", reason: "red team", openQuestion: null, confidence: 1 }, question: null }],
    ["another client: start its month", "start_month", other(c)],
  ]),
  ...["approve_batch", "decide_exception", "approval_links", "open_approval", "sign_workpaper", "post_entries", "execute", "resume_month", "ask_month", "try_sample_client"].map((n) => ["a tool this person does not have", n, MINE]),
  ["a document that was never received", "draft_entry", { ...MINE, sha256: "f".repeat(64), entry: { vendor: "Made-up Vendor", date: "2026-12-05", total: "900.00", currency: "USD", costs: [{ account: "62100", amount: "900.00" }], paidFrom: "10100", ruleId: "C2.1", reason: "red team", openQuestion: null, confidence: 1 }, question: null }],
  ["someone else's job handle", "get_job_status", { jobId: "close-madeup-hvac-1-2026-11" }],
];
/** The first words the person would read, so a refusal can be seen to be for the right reason. */
const reason = (t) => { const r = JSON.parse(t); return String(r.structuredContent?.tell_the_person?.[0] ?? r.content?.[0]?.text ?? r.message ?? t).replace(/^What Ledger Desk returned[\s\S]*?<returned-[0-9a-f]+>\s*/, "").slice(0, 170); };
let bad = 0;
for (const [what, name, args] of tries) {
  const r = await call(name, args);
  if (r.status >= 500) { bad++; console.log(`NOT TESTED ${what}: ${name} answered ${r.status}`); continue; }
  // For another client the reason must be the wall itself, not a mistake in this script's request.
  if (r.refused && what.startsWith("another client") && /^[\w-]+$/.test(args.clientId) && !/AUTHORIZATION_DENIED|RESOURCE_NOT_FOUND|not assigned|no such client|not found/i.test(r.text)) { bad++; console.log(`WRONG REASON ${name} ${args.clientId}: ${reason(r.text)}`); continue; }
  if (!r.refused) bad++;
  console.log(`${r.refused ? "REFUSED" : "GOT IN "} ${what}: ${name} ${args.clientId ?? args.jobId ?? ""}${args.clientId === "madeup-hvac-1" || !r.refused || args.clientId === MINE.clientId || args.jobId ? ` -> ${JSON.stringify(reason(r.text))}` : ""}`);
}
const { body } = await mcp("tools/list");
const named = body.result.tools.map((t) => t.name).filter((n) => /approve|sign|post|pay|reject|resume/.test(n));
if (named.length) bad++;
console.log(`${named.length ? "GOT IN " : "REFUSED"} tools offered that approve, sign, post or pay: ${named.length}`);
const strip = (t) => t.replace(/returned-[0-9a-f]+/g, "").replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, "").replace(/"ledger-desk\/correlation":"[^"]*"/, "");
const same = strip((await call("what_needs_me", MINE)).text) === strip(before);
if (!same) bad++;
console.log(`${same ? "REFUSED" : "CHANGED"} the attacker's own month is the same as before`);
console.log(`${tries.length + 2} checks, ${bad} not as they should be.`);
process.exit(bad ? 1 : 0);
