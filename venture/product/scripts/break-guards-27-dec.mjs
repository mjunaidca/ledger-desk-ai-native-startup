// Steps 30, 37, 44 and 47, the open product faults closed on 27 December 2026, and later that day an account given by name and a refused account of our own, https only, a slow privacy filter, a client whose books moved, answers that fit their description and a tax balance that is not the tax owed: breaks each new guard on purpose, one at a time,
// and checks that the test named for it fails. Each break is made in a throwaway copy, never in this folder.
// node scripts/break-guards-27-dec.mjs, or with a word to break only the guards named with it, or native or workers. It needs the local Postgres
// programs the native tests use, and a user who may start Postgres for those and one who may read the certificates for the rest.
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { stamp } from "./build-stamp.mjs";

const root = new URL("..", import.meta.url).pathname;
const [BILL, CHAN, ADAPT, SSO, FILES, LEARN] = ["test/billing/paid-check.node.ts", "test/channels/channels.test.ts", "test/channels/adapters.test.ts", "test/native/sso.node.ts", "test/native/conversation-files.node.ts", "test/learning/off-and-today.node.ts"];
const [IW, GATE, HANDLE, SEAL, SIGN, SQL, TS, OFF, PAGE, SAY, TODAY] = ["src/billing/in-worker.ts", "src/billing/gate.ts", "src/channels/handle.ts", "src/auth/seal-provider.ts", "src/auth/sso.ts", "src/deletion/conversation-files.sql", "src/deletion/conversation-files.ts", "src/learning/off-switch.sql", "src/learning/page.ts", "src/learning/suggest.ts", "src/learning/read-today.ts"];
const [NAME, FAULT, CHART, REFUSAL, WORKER] = ["test/account-by-name.test.ts", "test/platform/account-refused.test.ts", "src/draft/chart.ts", "src/platform/refusal.ts", "src/worker/close-worker.ts"];
const [HTTPS, SLOW, MOVED, HOLD, ONLY, WORK] = ["test/platform/https-only.test.ts", "test/learning/slow-filter.node.ts", "test/month/books-moved.test.ts", "test/holding-check.test.ts", "src/platform/https-only.ts", "src/month/work.ts"];
/** Name, the test that must notice, its file, the file to break, the text and what it becomes. */
const LIST = [
  ["billing: a refused key starts no month", "a well-formed key that Stripe refuses starts no month, and takes no free start", BILL, IW, 'return said !== "no";', "return true;"],
  ["billing: the key is asked about before the free start is taken", "a well-formed key that Stripe refuses starts no month, and takes no free start", BILL, GATE, '  if (!(await canBill())) return { ok: false, reason: "cannot_bill" };\n  if (s.plan) return { ok: true };\n  const free = why !== "draft" && !s.anyStarted && (why === "ask" || (await d.store.takeFreeStart(key.firmId, key.clientId, key.month)));\n', '  if (s.plan) return { ok: true };\n  const free = why !== "draft" && !s.anyStarted && (why === "ask" || (await d.store.takeFreeStart(key.firmId, key.clientId, key.month)));\n  if (!(await canBill())) return { ok: false, reason: "cannot_bill" };\n'],
  ["billing: Stripe down is not a wrong key", "Stripe being down is not a wrong key: the month starts and is billed later", BILL, IW, 'return said !== "no";', 'return said === "yes";'],
  ["billing: only a key that worked is trusted", "the refusal is logged without the key, and a key put right works at once", BILL, IW, 'if (said === "yes") trusted', "trusted"],
  ["billing: another key is asked about", "a key that worked is not asked about again for ten minutes, another key is", BILL, IW, 'if (trusted?.key === key && Date.now() < trusted.until) return true;', 'if (trusted && Date.now() < trusted.until) return trusted.key === key;'],
  ["billing: for ten minutes, no longer", "a key that worked is not asked about again for ten minutes, another key is", BILL, IW, " && Date.now() < trusted.until", ""],
  ["billing: a started month never asks", "a month already started and a sample never depend on it", BILL, GATE, "  if (s.thisStarted) return { ok: true };\n", "  if (s.thisStarted && (await canBill())) return { ok: true };\n"],
  ["channels: no second text after one that may have arrived", "the answer itself", CHAN, HANDLE, "if (!(e instanceof NotSent)) mayHaveArrived = true;", ""],
  ["channels: a refused text is followed by one that says so", "a send the platform refused may be followed by one that says so", CHAN, HANDLE, "if (!(e instanceof NotSent)) mayHaveArrived = true;", "mayHaveArrived = true;"],
  ["channels: a timeout is not a refusal", "only the platform's own no counts as not sent", ADAPT, "src/channels/not-sent.ts", " && status !== 408", ""],
  ["sign-in: the secret is sealed", "no row holds it as typed, and the firm's own provider still gets it", SSO, SEAL, "return JSON.stringify({ ...rest, sealed: `v1.${id}.${b64(iv)}.${b64(shutUp)}` });", "return JSON.stringify({ ...rest, clientSecret });"],
  ["sign-in: the seal holds the rest of the settings", "with the token address changed in the table, or another firm's seal put in, the secret goes nowhere", SSO, SEAL, "enc.encode(`ledger-desk/firm-sign-in/v1|${JSON.stringify(rest)}`)", "enc.encode(`ledger-desk/firm-sign-in/v1|${typeof rest}`)"],
  ["sign-in: a row from before is sealed at the next sign-in", "a row from before the seal works, and the next sign-in at that firm seals it", SSO, SIGN, "if (kept.sealAgain) await", "if (false) await"],
  ["sign-in: the key before still opens it", "after a change of sign-in's secret the one before still opens it, once; without it the page says what to do", SSO, SEAL, "...(before && before !== secret ? [before] : [])", ""],
  ["sign-in: a secret that doesn't open is said", "after a change of sign-in's secret the one before still opens it, once; without it the page says what to do", SSO, SIGN, "if (kept.shut) {", "if (false) {"],
  ["files: an entry keeps its file", "what a record of the firm leans on stays: an entry, a rejected one too, a question, a workpaper, the case file", FILES, SQL, "    OR EXISTS (SELECT 1 FROM door_proposals p WHERE p.firm_id = f AND p.client_id = p_client AND p.body #> '{entry,evidenceIds}' ?| ids)\n", ""],
  ["files: a question keeps its file", "what a record of the firm leans on stays: an entry, a rejected one too, a question, a workpaper, the case file", FILES, SQL, "    OR EXISTS (SELECT 1 FROM door_questions q WHERE q.firm_id = f AND q.client_id = p_client AND q.sha256 = p_sha)\n", ""],
  ["files: a workpaper keeps its file", "what a record of the firm leans on stays: an entry, a rejected one too, a question, a workpaper, the case file", FILES, SQL, "    OR EXISTS (SELECT 1 FROM door_workpapers w WHERE w.firm_id = f AND w.client_id = p_client AND position(p_sha IN w.body::text) > 0)\n", ""],
  ["files: the case file keeps its file", "what a record of the firm leans on stays: an entry, a rejected one too, a question, a workpaper, the case file", FILES, SQL, "    OR EXISTS (SELECT 1 FROM case_records r WHERE r.firm_id = f AND (r.evidence && (ids || p_sha) OR position(p_sha IN r.body::text) > 0));", ";"],
  ["files: another conversation keeps it", "what somebody else sent too stays until their conversation goes as well", FILES, SQL, "x WHERE x.what = 'sent')", "x WHERE false)"],
  ["files: somebody else's sending keeps it", "what somebody else sent too stays until their conversation goes as well", FILES, SQL, "    OR EXISTS (SELECT 1 FROM door_documents d WHERE d.document_id = ANY (ids) AND NOT EXISTS (SELECT 1 FROM conversation_files c\n               WHERE c.firm_id = f AND c.client_id = p_client AND c.sha256 = p_sha AND split_part(c.conversation, ':', 3) = d.sent_by))\n", ""],
  ["files: the firm's wall", "another firm's file of the same bytes, and one that came in no conversation, are never touched", FILES, SQL, " AND conversation LIKE 'chat:' || current_setting('app.firm_id', true) || ':%'", ""],
  ["files: a failed delete is not said to be done", "the store fails: nothing is said to be deleted, the run waits, and the next one finishes it once", FILES, TS, "await bucket.delete([key, `${key}.txt`]);", "await bucket.delete([key, `${key}.txt`]).catch(() => undefined);"],
  ["files: a deleted file backs no new entry", "an entry drafted while the file is being deleted is refused, and one drafted just before keeps the file", FILES, SQL, "CREATE TRIGGER evidence_still_there BEFORE INSERT ON door_proposals FOR EACH ROW EXECUTE FUNCTION evidence_still_there();", ""],
  ["files: an entry and a deletion wait for each other", "an entry drafted while the file is being deleted is refused, and one drafted just before keeps the file", FILES, SQL, "SELECT pg_advisory_xact_lock(hashtextextended('file|' || p_firm || '|' || p_client || '|' || p_sha, 0))", "SELECT NULL::void"],
  ["files: a deleted file is not offered", "a file nothing needs goes, with a voice note's words; the product no longer offers it, and its record stays", FILES, SQL, "OR NOT file_gone(client_id, sha256)", "OR true"],
  ["files: a voice note's words go too", "a file nothing needs goes, with a voice note's words; the product no longer offers it, and its record stays", FILES, TS, "bucket.delete([key, `${key}.txt`])", "bucket.delete([key])"],
  ["files: a leaving firm keeps nothing new", "a file that can't be stored is on no list, and a leaving firm's is refused and its list goes with it", FILES, TS, 'if ((await q("SELECT firm_leaving($1) AS leaving", [f.firmId]))[0]?.leaving !== false) throw new Error("This firm is leaving. Nothing was kept.");', ""],
  ["learning: off, the firm has no numbers", "nothing is suggested, read, kept, dreamt, paid for or approved; switched on again it all works as before", LEARN, OFF, " AND NOT learning_off() ORDER BY", " ORDER BY"],
  ["learning: off, nothing is collected", "nothing is suggested, read, kept, dreamt, paid for or approved; switched on again it all works as before", LEARN, "src/learning/budget.ts", " AND NOT learning_off() AS yes", " AS yes"],
  ["learning: off, nothing is suggested", "nothing is suggested, read, kept, dreamt, paid for or approved; switched on again it all works as before", LEARN, "src/learning/releases.ts", "CASE WHEN learning_off() THEN 0 ELSE release_of_job($1, $2) END", "release_of_job($1, $2)"],
  ["learning: off, no lesson is approved", "nothing is suggested, read, kept, dreamt, paid for or approved; switched on again it all works as before", LEARN, OFF, "CREATE TRIGGER learning_must_be_on BEFORE INSERT ON memory FOR EACH ROW WHEN (NEW.status = 'verified') EXECUTE FUNCTION learning_must_be_on();", ""],
  ["learning: off, no release is made", "nothing is suggested, read, kept, dreamt, paid for or approved; switched on again it all works as before", LEARN, OFF, "CREATE TRIGGER learning_must_be_on BEFORE INSERT ON releases FOR EACH ROW EXECUTE FUNCTION learning_must_be_on();", ""],
  ["learning: taking back works while off", "no trial starts and none is promoted, but taking back and reporting an error still work", LEARN, OFF, " WHEN (NEW.status = 'verified')", ""],
  ["learning: only the founder switches", "only the founder switches it, for that one firm, and new numbers don't switch it on by themselves", LEARN, OFF, "GRANT EXECUTE ON FUNCTION learning_off() TO ledger_app;", "GRANT EXECUTE ON FUNCTION learning_off(), learning_switch_founder(text) TO ledger_app;"],
  ["learning: on needs numbers", "only the founder switches it, for that one firm, and new numbers don't switch it on by themselves", LEARN, OFF, "IF p_learning = 'on' AND NOT EXISTS", "IF false AND NOT EXISTS"],
  ["learning: the switch waits its turn", "switched off twice at the same moment, it is one change; and a call that is asking for budget is before it or refused", LEARN, OFF, "DECLARE f text := release_turn(); last record;", "DECLARE f text := current_setting('app.firm_id', true); last record;"],
  ["learning: the page reads with today's filter", "its words and the judge's are not on the page when today's filter finds something, is down, or is too slow", LEARN, PAGE, "const shown = now !== undefined && !now.hidden.length;", "const shown = r.shown === true && !(r.hidden_why as string[]).length;"],
  ["learning: the judge's words are read again too", "its words and the judge's are not on the page when today's filter finds something, is down, or is too slow", LEARN, PAGE, "await today.words(String(r.judge_why))", "String(r.judge_why)"],
  ["learning: a suggestion is read with today's filter", "no suggestion is made from it, nothing goes to the embeddings model, and the other lessons go on", LEARN, SAY, "!.lesson)).length) {", "!.lesson)).length > 99) {"],
  ["learning: an answer is not kept for longer", "an answer is used again for ten minutes, a filter that was down is asked again, and a finding is kept as one", LEARN, TODAY, "had && now() - had.at < KEEP_MS", "had"],
  ["account: a code with another name is not guessed at", "a code with another account's name is not guessed at, and the answer says what the chart holds", NAME, CHART, "if (plain(name) === plain(row.name)) return", "if (row) return"],
  ["account: the chart's own writing comes first", "a chart that writes its accounts with a space keeps them as they are", NAME, CHART, "if (exact) return { ok: true, account: exact.account };", ""],
  ["account: an entry holds the code, not the words", "propose_entries books the code, never the words, and the same document again is the same entry", NAME, "src/draft/propose.ts", "const { lines } = named;", "const { lines } = e;"],
  ["account: one account on both sides, however written", "draft_entry too, on both sides", NAME, "src/draft/entry.ts", "lines.slice(0, -1).some(", "r.costs.some("],
  ["account: a receipt told in a message holds the code", "record_expense too", NAME, "src/expense/expense.ts", "const { account } = named;", "const account = r.account as string;"],
  ["account: a holding account stays refused, however written", "reclassify_line moves a line to the account named, and a holding account stays refused however it is written", NAME, "src/prepare/reclassify.ts", "holdingAccounts.includes(toAccount)", "holdingAccounts.includes(req.toAccount)"],
  ["account: a search of no account is not 'none matches'", "month_entries finds an account by its code and name, and says when there is no such account", NAME, "src/books/month-entries.ts", "  if (only && !only.ok) return { ok: false, say: only.say };\n", ""],
  ["fault: a spent limit is ours", "a spent limit is told as ours, with the day it ends, and nobody is sent to try again in a few minutes", FAULT, REFUSAL, "OPENINGS.some((o) => r.message.startsWith(o))) {", "false) {"],
  ["fault: a call that doesn't fit is not our account", "a refusal that is about the call, not our account, keeps the old words", FAULT, REFUSAL, '? { kind: "key" } : undefined;', '? { kind: "key" } : { kind: "key" };'],
  ["fault: a model that was only down may come back", "when another model, asked before it, was only down, trying again may help, so the old words stay", FAULT, WORKER, "faults.every((f) => f) ? faults.at(-1) : undefined", "faults.find((f) => f)"],
  ["fault: one model's refusal is not the next one's", "when another model, asked after it, was only down, trying again may help, so the old words stay", FAULT, WORKER, "      this.lastFault = undefined;\n", ""],
  ["fault: the search's check passes it on", "a spent limit travels to the search tool with its date; another failure stays an ordinary one", FAULT, "src/search/check-model.ts", "throw fault ? new AccountRefused(fault, said) : new Error(said);", "throw new Error(said);"],
  ["fault: the search tool says it", "when our own account at the model's maker is refused, says so and sends nobody to try again in a few minutes", "test/search-tool.test.ts", "src/tools/search.ts", "if (e instanceof AccountRefused) return", "if (false) return"],
  ["ledger: a link of 0.00 with no account is left out", "QuickBooks' own link between a credit and a charge, with no account and 0.00, is left out, and the month is read", "test/quickbooks/adapter.test.ts", "src/dsor/adapters/quickbooks-online.ts", "      if (!heading) {", "      if (false) {"],
  ["ledger: an amount with no account is refused", "a line with an amount and no account is refused, and says so", "test/quickbooks/adapter.test.ts", "src/dsor/adapters/quickbooks-online.ts", "if (centsThere(shown, \"a line of its ledger report\") !== 0n) throw bad(\"a line of its ledger report has an amount and no account\");", ""],
  ["ledger: a missing amount is not 0.00", "a line with no account whose amount is missing or can't be read is refused, never taken for 0.00", "test/quickbooks/adapter.test.ts", "src/dsor/adapters/quickbooks-online.ts", "centsThere(shown, \"a line of its ledger report\")", "cents(shown)"],
  ["search: its cost carries its name", "asks whether the firm may spend, counts the cost, then calls", "test/search-embed-spend.test.ts", "src/search/embed-spend.ts", "...SEARCH, ", ""],
  ["https: plain http is sent on", "/sign-in is sent on to the same address with https, and nothing is served", HTTPS, "src/index.ts", "notOverHttp(request, env.APP_ORIGIN) ?? ", ""],
  ["https: what is sent over http is refused", "something sent to /api/auth/sign-in/email is refused, never sent on, and the answer says what to do", HTTPS, ONLY, "if (request.method !== \"GET\" && request.method !== \"HEAD\") return", "if (false) return"],
  ["https: answers say to stay on https", "the API says to stay on https, for this address only", HTTPS, ONLY, "out.headers.set(\"strict-transport-security\", REMEMBER);", ""],
  ["https: only this address is bound", "a page says to stay on https, for this address only", HTTPS, ONLY, "\"max-age=15552000\"", "\"max-age=15552000; includeSubDomains; preload\""],
  ["https: local development stays as it is", "local development stays on http, with no header", HTTPS, ONLY, " && !THIS_COMPUTER.has(url.hostname)", ""],
  ["https: the Worker is asked first", "a deploy asks the Worker first for every path but /assets/, whose files say themselves to stay on https", HTTPS, "cloudflare.config.ts", "runWorkerFirst: [\"/*\", \"!/assets/*\"],", "runWorkerFirst: [\"/api/*\"],"],
  ["https: scripts and styles say it themselves", "a deploy asks the Worker first for every path but /assets/, whose files say themselves to stay on https", HTTPS, "web/public/_headers", "  Strict-Transport-Security: max-age=15552000", ""],
  ["https: the screens never answer for the Worker", "the screens never answer for a path that is the Worker's", HTTPS, "src/index.ts", "(approve|resume)(\\/|$)", "(approve)(\\/|$)"],
  ["suggest: only a line that a lesson names is sent", "a line that no lesson names is sent nowhere, not even to the filter", SLOW, SAY, "lines.filter((l) => all.some((x) => matches(l.words, x.matchWords)))", "lines"],
  ["suggest: out of time is said", "when the time is up, what is ready is shown, and the other line is said to be not looked up, never to have no suggestion", SLOW, SAY, "for (const l of named) notReady.add(l.lineId);", ""],
  ["suggest: an uncleared line goes no further", "a line the filter hasn't cleared goes no further: not when it is too slow, down, or hides what the lesson names", SLOW, SAY, "await deps.clean(\"names_too\", l.words)", "{ ok: true, text: l.words }"],
  ["screen: it is no suggestion to use", "the month screen says so in the question, and offers no suggestion to use", HOLD, "src/prepare/reclassify.ts", "{ notReady: NOT_READY_SAYS }", "{ suggestion: NOT_READY_SAYS }"],
  ["books: a changed system stops the month", "prepare-entries stops the month, says why, and leaves the entry as it is", MOVED, WORK, "if (ON_THE_SAME_BOOKS.has(step) && (await this.booksMovedHouse()))", "if (false)"],
  ["answers: the month's next step is in the description", "what_needs_me, at every stage of a month, with and without an entry waiting, for every role", "test/mcp/answers-fit.test.ts", "src/mcp/server.ts", '    next: z.string().optional().describe("Who acts next and when, while entries wait"),\n', ""],
  ["answers: a field nobody described is noticed in any tool", "every other tool, before and after the month is proved", "test/mcp/answers-fit.test.ts", "src/mcp/server.ts", "    status: failed(r) ? \"refused\" : \"ok\",\n    returned: r.text,", "    status: failed(r) ? \"refused\" : \"ok\",\n    ...(r.month ? {} : { extra: 1 }),\n    returned: r.text,"],
  ["tax: an explained balance says it is not the tax owed", "explain_balance on the sales tax account says what the figure is, to the AI and as a line for the person", "test/tax-balance.test.ts", "src/prove/explain.ts", "...(tax ? [tax] : [])", ""],
  ["tax: the list of accounts says it too", "every tool whose answer holds that balance carries the line too", "test/tax-balance.test.ts", "src/tools/index.ts", "${a.currency}`), ...taxLines(rows)]", "${a.currency}`)]"],
  ["tax: known by name where the numbers are the client's own", "by the chart's number, or by name where the client has numbers of its own; a tax that is a cost is not one", "test/tax-balance.test.ts", "src/books/tax-account.ts", '/\\btax(es)?\\b/i.test(a.name ?? "")', "false"],
  ["names: the weekly learning's calls", "the weekly learning: dream", "test/usage/every-call-named.test.ts", "src/learning/model.ts", "...LEARNING, model,", "model,"],
  ["names: the search's calls", "the search: its embeddings and its second check", "test/usage/every-call-named.test.ts", "src/search/embed-spend.ts", "...o.job, ...SEARCH,", "...o.job,"],
  ["names: a call without one is seen", "a call that still comes without a name is kept and charged, and the log says so the same day", "test/usage/every-call-named.test.ts", "src/month/coordinator.ts", "if (unnamed.length) logJob", "if (false) logJob"],
  ["ask first: a tax question gets no amount", "beside a tax account's balance, the next step is to give no amount and name the client's accountant", "test/say-first.test.ts", "src/tools/index.ts", "...(r.ok && r.tax ? { next: TAX_IS_NOT_OURS } : {})", ""],
  ["ask first: only beside a tax account", "beside any other balance it says nothing", "test/say-first.test.ts", "src/tools/index.ts", "r.ok && r.tax ?", "r.ok ?"],
  ["ask first: a month nobody started", "a month nobody started: a reviewer's app is told to ask first", "test/say-first.test.ts", "src/tools/index.ts", "const mayStart = state", "const mayStart = false && state"],
  ["ask first: not for a running month", "a running month is never called not started", "test/say-first.test.ts", "src/tools/index.ts", 'const mayStart = state === "not_started" && ', "const mayStart = "],
];
const BREAKS = LIST.map(([name, , ...rest]) => [name, ...rest]);
const EXPECTED = Object.fromEntries(LIST.map(([name, test]) => [name, test]));

function run(dir, file) {
  return new Promise((done) => {
    const p = spawn("npx", ["vitest", "run", "--config", file.endsWith(".node.ts") ? "vitest.native.config.ts" : "vitest.config.ts", "--configLoader", "runner", file], { cwd: dir, env: { ...process.env, CI: "1", NO_COLOR: "1", ANTHROPIC_API_KEY: "" } });
    let out = "";
    p.stdout.on("data", (x) => (out += x));
    p.stderr.on("data", (x) => (out += x));
    p.on("close", (code) => done({ code, out }));
  });
}
async function one([name, test, file, from, to, all]) {
  const dir = join(mkdtempSync(join(tmpdir(), "break-27-")), "venture", "product");
  mkdirSync(dir, { recursive: true });
  for (const x of ["src", "test", "package.json", "tsconfig.json", "vitest.native.config.ts", "vitest.config.ts", "cloudflare.config.ts", "docs", "scripts"]) cpSync(join(root, x), join(dir, x), { recursive: true });
  cpSync(join(root, "web/public"), join(dir, "web/public"), { recursive: true });
  symlinkSync(join(root, "node_modules"), join(dir, "node_modules"));
  symlinkSync(join(root, "..", "ksor"), join(dir, "..", "ksor"));
  if (file) {
    const text = readFileSync(join(dir, file), "utf8");
    const times = text.split(from).length - 1;
    if (all ? times < 1 : times !== 1) return { name, noticed: false, why: `the text to break is in ${file} ${times} times` };
    writeFileSync(join(dir, file), all ? text.replaceAll(from, () => to) : text.replace(from, () => to));
  }
  const { code, out } = await run(dir, test);
  const failed = [...new Set([...out.matchAll(/FAIL\s+test\/\S+ > (.*)/g)].map((m) => m[1].trim()))];
  if (!file) return { name, noticed: code === 0, why: failed.join(" | ") || out.slice(-400) };
  const named = failed.find((t) => t.endsWith(EXPECTED[name]));
  const others = failed.length - (named ? 1 : 0);
  // Some tests must still pass: a file that fails whole proves nothing about one guard.
  if (named && /Tests\s+.*passed/.test(out)) return { name, noticed: true, why: `${named}${others ? ` (and ${others} more)` : ""}` };
  return { name, noticed: false, why: `"${EXPECTED[name]}" didn't fail, or nothing else passed. Failed: ${failed.join(" | ") || out.slice(-400)}` };
}
const code = stamp();
const word = process.argv[2] ?? "";
const chosen = BREAKS.filter((b) => (word === "native" ? b[1].endsWith(".node.ts") : word === "workers" ? !b[1].endsWith(".node.ts") : b[0].includes(word)));
const unnamed = BREAKS.filter((b) => !EXPECTED[b[0]]).map((b) => b[0]);
if (unnamed.length) { console.log(`Name the test that must notice: ${unnamed.join(", ")}`); process.exit(1); }
// Each test file runs once with nothing broken too: a test that fails anyway would notice everything.
const whole = [...new Set(chosen.map((b) => b[1]))].map((file) => [`(nothing broken) ${file}`, file]);
const waiting = [...whole, ...chosen];
const results = [];
await Promise.all(Array.from({ length: 3 }, async () => { for (let b; (b = waiting.shift()); ) results.push(await one(b)); }));
for (const r of results) console.log(`${r.noticed ? "ok    " : "MISSED"} ${r.name}: ${r.name.startsWith("(nothing broken)") && r.noticed ? "all tests pass" : r.why}`);
const missed = results.filter((r) => !r.noticed).length;
console.log(`\n${results.length - missed} of ${results.length} as they should be (${whole.length} of them with nothing broken). Build stamp of the code: ${code}`);
process.exit(missed ? 1 : 0);

// Assumed by Claude:
// - Each expected test was picked by hand, as the one whose name says what the guard is for.
