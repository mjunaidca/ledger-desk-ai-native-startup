// Step 45: takes each new guard out, one at a time, and checks that a test fails. It works on copies in a temporary
// folder, three at a time, so the project's own files are never changed. It calls no model and no outside system.
// Run from venture/product:  node ../../step-45-your-moat/evidence/break-guards.mjs [words from a guard's name]
import { spawn } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";

const T = (...files) => ["vitest", "run", "--configLoader", "runner", ...files];
const QB = "src/dsor/adapters/quickbooks-online.ts", API = "src/dsor/adapters/quickbooks/api.ts", CON = "src/dsor/adapters/quickbooks/connection.ts";
const ONE = "src/dsor/one-firm.ts", ONE_SQL = "src/dsor/one-firm.sql", TURNS = T("--config", "vitest.native.config.ts", "test/native/quickbooks-turns.node.ts");
const ADAPTER = T("test/quickbooks/adapter.test.ts"), WALLS = T("test/cross-tenant/quickbooks.test.ts"), CONNECT = T("test/quickbooks/connect.test.ts");
const HOOK = "src/platform/webhook.ts", CO = "src/month/coordinator.ts", COMPANY = "src/api/company.ts";
const SIGN = T("test/cross-tenant/ready-to-sign.test.ts"), OWNER = T("test/api/company.test.ts");
const KIT = "test/edge-cases/kit.ts", EDGE = T("test/edge-cases");
const DOOR = "src/dsor/door.ts", CORR = "src/dsor/correction.ts", CHAT = "src/worker/close-worker.ts", FOR = T("test/quickbooks/approved-for.test.ts");
const SWITCH = T("test/long-work/webhook-switch.test.ts"), IN = "src/mcp/deliver-in.ts", SAVED = T("--config", "vitest.native.config.ts", "test/native/webhook-switch.node.ts");
const PAGE = T("test/quickbooks/connect-page.test.ts"), LOST = T("test/quickbooks/unsettled.test.ts"), IN_PG = T("--config", "vitest.native.config.ts", "test/native/quickbooks-connect.node.ts");
const DO = "src/dsor/adapters/quickbooks/connecting.ts", QAPI = "src/api/quickbooks.ts", UAPI = "src/api/unsettled.ts", OPEN = "src/dsor/adapters/quickbooks/in-worker.ts", RESUME = T("test/month/resume-month.test.ts");
const GUARDS = [
  ["an approved entry goes only to the books it was approved for", DOOR, "const port = deps.adapterFor(b, p.books);", "const port = deps.adapterFor(b, client.adapter);", T("test/dsor/approval-books.test.ts")],
  ["the month's worker can still draft on the stand-in books", "src/worker/dev-world.ts", "whichBooks: undefined, ", "", T("test/month/chat-expense.test.ts", "-t", "same message again")],
  ["the company that answers must be the one connected", API, "if (!made || Date.parse(made) !== Date.parse(kept!.company.createdAt))", "if (!made)", WALLS],
  ["an entry already there is found before a post", QB, "if (earlier) return earlier;", "", ADAPTER],
  ["the same request ID goes with the same entry", QB, "await requestIdFor(idempotencyKey), notAfter", "crypto.randomUUID(), notAfter", ADAPTER],
  ["no answer to a write is not called a failure", API, 'throw new AdapterError("TIMEOUT", "QuickBooks did not answer.");', 'throw new AdapterError("BUSY", "QuickBooks did not answer.");', ADAPTER],
  ["QuickBooks breaking down (500) is not read as an answer", API, "if (!res.ok || body === null || fault) throw", "if (false) throw", ADAPTER],
  ["a write is never sent late", API, "if (write && d.now() > write.notAfter)", "if (false)", ADAPTER],
  ["our number without our key is never 'not posted'", QB, "if (found.length) throw new AdapterError", "if (false) throw new AdapterError", ADAPTER],
  ["the books are looked at again just before the post", QB, "refuseIfRecorded(entry, lines, unless);", "", ADAPTER],
  ["a ledger that does not balance is not used", QB, "if (sum !== 0n) throw bad", "if (false) throw bad", ADAPTER],
  ["a trial balance must add up to its own total", QB, "if (!isEmpty(r) && (!total ||", "if (false && (!total ||", ADAPTER],
  ["two accounts with one number are refused", QB, "if (byNumber.has(a.AcctNum)) throw bad", "if (false) throw bad", ADAPTER],
  ["a refresh is read again inside its turn", CON, "    if (works(kept)) return kept;\n", "", ADAPTER],
  ["new tokens are kept before they are used", CON, '    await keep(fresh);\n', "", ADAPTER],
  ["calls for one company are spaced", API, "if (mine > now) await d.sleep(mine - now);", "", ADAPTER],
  ["one company, one firm: the database refuses the second, also at the same moment", ONE_SQL, "company   text PRIMARY KEY CHECK", "company   text NOT NULL CHECK", TURNS],
  ["one company, one firm: a company held out of sight is another firm's", ONE, '!holder ? "other_firm"', '!holder ? "ours"', TURNS],
  ["one company, one client: a company that is taken is not connected", CON, 'if (taken !== "ours")', "if (false)", CONNECT],
  ["a client given another company frees the one it had", CON, "    await claims.giveBack(who.firmId, who.clientId, PROVIDER, company);\n", "", CONNECT],
  ["disconnecting removes our copy of the sign-in", CON, "    await store.remove(books.firmId, books.clientId, PROVIDER);\n", "", CONNECT],
  ["disconnecting frees the company for the next firm", CON, "    await claims.giveBack(books.firmId, books.clientId, PROVIDER);\n    return { endedAtIntuit };", "    return { endedAtIntuit };", CONNECT],
  ["disconnecting works when Intuit does not answer", CON, ".then((res) => res.ok, () => false)", ".then((res) => res.ok)", CONNECT],
  ["access removed inside QuickBooks frees the company", CON, "      await claims.giveBack(books.firmId, books.clientId, PROVIDER);\n      return null;", "      return null;", TURNS],
  ["a token whose access has ended is not used again", CON, 'accessToken: "", accessUntil: 0', "", CONNECT],
  ["no new token for a firm that no longer holds the company", CON, '"quickbooks-refresh")) !== "ours") return null;', '"quickbooks-refresh")) === null) return null;', CONNECT],
  ["the sandbox and the real QuickBooks are told apart", CON, "v1|${baseUrl}|${realmId}", "v1|${realmId}", CONNECT],
  ["the sign-in's state is signed by us", CON, 'if (!(await crypto.subtle.verify("HMAC", await hmac(secret), unb64url(sig), enc.encode(body)))) return null;', "", CONNECT],
  ["the state counts only for the person who asked", CON, "return until > now && firmId === signedIn.firmId && userId === signedIn.userId ?", "return until > now ?", CONNECT],
  ["the state runs out", CON, "return until > now && firmId", "return firmId", CONNECT],
  ["QuickBooks is off until every setting is there", "src/dsor/adapters/quickbooks/in-worker.ts", "|| !origin || !baseUrl)", "|| !origin)", T("test/quickbooks/in-worker.test.ts")],
  ["an entry QuickBooks was too busy for can go later", "src/dsor/door.ts", 'if (e instanceof AdapterError && e.code === "BUSY") {', "if (false) {", T("test/quickbooks/through-the-door.test.ts")],
  ["our entry changed in the books is not settled as posted", "src/dsor/door.ts", "if (found && !asApproved(found, p.entry)) throw", "if (false) throw", T("test/quickbooks/through-the-door.test.ts")],
  ["a post answered with a changed entry is not recorded as posted", "src/dsor/door.ts", "if (!asApproved(posted, p.entry)) {", "if (false) {", T("test/quickbooks/through-the-door.test.ts")],
  ["a changed date counts as a changed entry", "src/dsor/door.ts", "return held.date === approved.date && ", "return ", T("test/quickbooks/through-the-door.test.ts")],
  ["one Worker at a time refreshes a client's connection (database)", CON, 'await q("SELECT pg_advisory_xact_lock(hashtextextended($1, 45))", [`${books.firmId}/${books.clientId}/${PROVIDER}`]);', "", T("--config", "vitest.native.config.ts", "test/native/quickbooks-turns.node.ts")],
  ["an accountant's address hears only its own clients", HOOK, "if (!hook.tells.clientIds.includes(t.clientId)) return null;", "", SIGN],
  ["it hears only that a month is ready to sign", HOOK, 'if (t.toState !== "waiting_signature") return null;', "", SIGN],
  ["a second wait for a signature is a new message", HOOK, "t.month, t.matterId, t.step]", "t.month, t.matterId]", SIGN],
  ["a message taken once is not sent again", HOOK, "if (msg && !sent.includes(msg.id)) {", "if (msg) {", SIGN],
  ["the release before this one never sees an accountant's address", CO, '`${hook.tells ? "readysign" : "ready"}:${hook.id}`', "`ready:${hook.id}`", SIGN],
  ["an address names only the firm's own clients", COMPANY, 'typeof c === "string" && ours.has(c)', 'typeof c === "string"', OWNER],
  ["an address without clients is refused", COMPANY, "!clientIds.length ||", "", OWNER],
  ["a made-up example is never a real case", KIT, 'cases.filter((c) => c.source.from === "expert")', "cases", EDGE],
  ["an answer our worker can't give is marked as the product's miss", KIT, "if (why && !c.productCannot)", "if (false)", EDGE],
  ["silence is not a right 'nothing to record'", KIT, 'if (!a.question) return "no answer";', 'if (!a.question) return "right";', EDGE],
  ["a case can't use an account the client doesn't have", KIT, ".filter((a) => !chart.some(([account]) => account === a))", ".filter(() => false)", EDGE],
  ["a simulated expert's case is never a real case", KIT, 'cases.filter((c) => c.source.from === "expert")', 'cases.filter((c) => c.source.from !== "example")', EDGE],
  ["a simulated case can't take an expert's number", KIT, "if (!c.id.startsWith(`${PREFIX[c.source.from]}-`))", "if (false)", EDGE],
  ["a simulated case can't name a person as its checker", KIT, 'checkedBy: z.literal("a separate AI")', "checkedBy: Words", EDGE],
  ["the simulated count holds nothing else", KIT, 'cases.filter((c) => c.source.from === "simulated-expert")', "cases", EDGE],
  ["an answer to other words doesn't count", KIT, "if (!a || a.caseFingerprint !== fingerprint)", "if (!a)", EDGE],
  ["a second copy of an entry is wrong", KIT, "(sum.get(`${e.date} ${account}`) ?? 0) + cents([amount])", "cents([amount])", EDGE],
  ["a correction on another day is wrong", KIT, "sum.set(`${e.date} ${account}`, (sum.get(`${e.date} ${account}`) ?? 0)", "sum.set(account, (sum.get(account) ?? 0)", EDGE],
  ["an entry that doesn't balance is never right", KIT, "!got.some((e) => cents(Object.values(e.lines)) !== 0 || Object.values(e.lines).some((a) => cents([a]) === 0)) && moved(got)", "moved(got)", EDGE],
  ["a miss needs an addition waiting for the expert", KIT, "&& !c.waitingFor) out.push", "&& false) out.push", EDGE],
  ["a model that isn't qualified can't stand in for ours", KIT, "runs[i]!.subject === subject && runs[i]!.qualified", "runs[i]!.subject === subject", EDGE],
  ["a case with someone's details is refused", KIT, "PERSONAL.filter(([, re]) => re.test(JSON.stringify(c)))", "PERSONAL.filter(() => false)", EDGE],
  // From Codex's review of 24 December 2026.
  ["every call goes to the company the entry was for", API, "if (company !== bound) throw", "if (false) throw", FOR],
  ["an approval reaches no other company", DOOR, "if (port.whichBooks && (await port.whichBooks(books(ctx, p.clientId))) !== p.booksCompany) {", "if (false) {", FOR],
  ["an unknown outcome is looked for only where it was sent", DOOR, "{ ...books(ctx, p.clientId), ...(company ? { company } : {}) };", "books(ctx, p.clientId);", FOR],
  ["the approval is looked at again right before the write", API, "await write?.mayStillPost?.();", "", FOR],
  ["a late look that can't be made sends nothing", DOOR, "throw new AdapterError(\"BUSY\", \"The approval could not", "if (0) throw new AdapterError(\"BUSY\", \"The approval could not", FOR],
  ["an entry not found in QuickBooks is not called unposted", DOOR, "if (!found && port.missProvesNothing) throw", "if (false) throw", FOR],
  ["only a reviewer says what became of an entry", DOOR, 'if (ctx.kind !== "human" || !hasRole(ctx.roles, "reviewer")) throw new Refusal("AUTHORIZATION_DENIED", "Only the firm\'s reviewer can say', 'if (false) throw new Refusal("AUTHORIZATION_DENIED", "Only the firm\'s reviewer can say', FOR],
  ["an entry named as ours must be what was approved", DOOR, "if (found ? found.entryId !== entryId : !alike.includes(entryId)) throw", "if (false) throw", FOR],
  ["'not posted' is refused while one just like it is there", DOOR, "if (left.length) throw", "if (false) throw", FOR],
  ["the first answer's own amounts are what is compared", QB, "return held(made, books, idempotencyKey, ready.c);", "return { entryId: made.Id, idempotencyKey, clientId: books.clientId, month: entry.month, date: entry.date, lines: entry.lines };", FOR],
  ["an entry we can't read is unknown, not refused", QB, 'throw new AdapterError("UNSURE", "QuickBooks has this entry, but not in', 'throw new AdapterError("REFUSED", "QuickBooks has this entry, but not in', ADAPTER],
  ["an amount JSON would change is not sent", QB, "if (entry.lines.some((l) => !survives(l.amount))) throw", "if (false) throw", ADAPTER],
  ["a long window's middle months are read", "src/dsor/duplicates.ts", "return [...new Set(months)];", "return [...new Set([entry.month, at(-windowDays), at(windowDays)])];", ADAPTER],
  ["a removed address gets no further message", HOOK, "if (!(await d.hooks.list(firmId)).some((h) => h.id === id)) {", "if (false) {", SIGN],
  ["a case tied to an older rule is sent back", KIT, "now.get(c.rule.document) === c.rule.version", "now.has(c.rule.document)", EDGE],
  ["a paid run's cap holds inside a case", KIT, "if (spent + held + worst > capUsd) {", "if (spent > capUsd) {", EDGE],
  // A second reading, 25 December 2026: what the reviewer is shown, and what may ride in the batch.
  ["an entry asked again keeps its warning and its own decision", "src/month/work.ts", "const { ownDecision = false, notes = [], part } = p.forReviewer ?? {};", "const { ownDecision = false, notes = [], part } = {} as NonNullable<Proposal[\"forReviewer\"]>;", T("test/month/again-request.test.ts")],
  ["only what is paid from a bank, a card or a supplier's account is plain", "src/draft/propose.ts", "const PAYS = /^(10\\d{3}|20000|21\\d{3})$/;", "const PAYS = /^[12]/;", T("test/propose-entries.test.ts")],
  ["the reviewer hears that nobody could look for the same cost", "src/draft/propose.ts", "...(e.vendor?.trim() ? [] :", "...(e ? [] :", T("test/propose-entries.test.ts")],
  ["the page shows every possible duplicate", "src/approval/describe.ts", "...(p.possibleDuplicates?.length ?", "...(false ?", T("test/approval/describe.test.ts")],
  ["the page shows a change of category", "src/approval/describe.ts", "...(p.categoryChange ?", "...(false ?", T("test/approval/describe.test.ts")],
  ["the page shows the other entries of the document", "src/approval/describe.ts", "    ...others.map(", "    ...others.slice(0, 0).map(", T("test/approval/describe.test.ts")],
  ["and only of that document", "src/dsor/parts.ts", "documentOf(x) === document && ", "", T("test/approval/describe.test.ts")],
  ["a move by chat takes no more than was booked", "src/dsor/correction.ts", "return size(back) <= size(got) && to.every", "return to.every", T("test/correct-entry.test.ts")],
  ["a move by chat stays on the booked side", "src/dsor/correction.ts", "n !== 0n && n > 0n === got > 0n", "n !== 0n", T("test/correct-entry.test.ts")],
  ["a move by chat takes from one booked account only", "src/dsor/correction.ts", "if (from.length !== 1 || !wrong ||", "if (!wrong ||", T("test/correct-entry.test.ts")],
  ["a move by chat can't touch money, payables or holding accounts", "src/dsor/correction.ts", "if (guarded) return `", "if (false && guarded) return `", T("test/correct-entry.test.ts")],
  ["a move by chat has the booked entry's date", "src/dsor/correction.ts", "if (entry.date !== booked[0]!.date) return", "if (false) return", T("test/correct-entry.test.ts")],
  ["a move by chat needs a person's own words", "src/draft/correct.ts", "if (!r.said.length) return", "if (false) return", T("test/correct-entry.test.ts")],
  ["one booked entry has one correction at a time", "src/dsor/correction.ts", "`corrects:${month}:${entryId}`", "`corrects:${month}:${entryId}:${Math.random()}`", T("test/correct-entry.test.ts")],
  ["a move by chat is never in the batch", "src/draft/correct.ts", "forReviewer: { ownDecision: true, notes }", "forReviewer: { ownDecision: false, notes }", T("test/correct-entry.test.ts")],
  ["the reviewer is told there is no document", "src/draft/correct.ts", "\"No document: nobody has sent", "\"A person said so: nobody has sent", T("test/correct-entry.test.ts")],
  ["an AI app can't correct a booked entry", "src/tools/accounting.ts", "if (ctx.speaker?.kind !== \"human\" || ctx.viaApp) return", "if (ctx.speaker?.kind !== \"human\") return", T("test/correct-entry.test.ts")],
  ["only a person can say that an entry is wrong", "src/tools/accounting.ts", "if (ctx.speaker?.kind !== \"human\" || ctx.viaApp) return", "if (!ctx.speaker || ctx.viaApp) return", T("test/correct-entry.test.ts")],
  ["the person's words are cleaned before the reviewer reads them", "src/tools/accounting.ts", "said.push(checked.text);", "said.push(words);", T("test/correct-entry.test.ts")],
  ["the chat tells the AI its client and month", "src/worker/close-worker.ts", "render: () => aboutDesk(this.setting<MonthKey>(\"desk\"))", "render: () => undefined", T("test/correct-entry.test.ts")],
  // Codex, 26 December 2026.
  ["nothing the chat's AI drafts rides in the batch", "src/draft/propose.ts", "forReviewer: { ownDecision: true, notes:", "forReviewer: { ownDecision: false, notes:", T("test/propose-entries.test.ts")],
  ["the person is asked about the exact move first", "src/draft/correct.ts", "if (!agreed) return { ok: false, ask: { key, say } };", "", T("test/correct-entry.test.ts")],
  ["a yes is to one move, not to another", CHAT, "put?.yes && put.key === key &&", "put?.yes &&", T("test/correct-entry.test.ts")],
  ["only a plain yes is a yes", CHAT, "isYes(input.typed)) kv.put", "/yes/i.test(input.typed)) kv.put", T("test/correct-entry.test.ts")],
  ["only the very next message can be the yes", CHAT, "    else kv.delete(\"move\");\n  }\n  private", "  }\n  private", T("test/correct-entry.test.ts")],
  ["a yes the person did not type is none", CHAT, "input.typed !== undefined && isYes(input.typed)", "isYes(input.typed ?? input.text)", T("test/correct-entry.test.ts")],
  ["an old request arriving again is not new", CHAT, "if (this.setting(`job:${input.requestId}`) || said.some((s) => s.requestId === input.requestId)) return;", "", T("test/correct-entry.test.ts")],
  ["a phone's file or voice note is not the person's typing", "src/channels/handle.ts", "...(doc ? {} : { typed: words.text })", "typed: words.text", T("test/channels/channels.test.ts")],
  ["the client's own cash account is protected", CORR, "...client.mappingCheckAccounts,", "", T("test/correct-entry.test.ts")],
  ["only costs move without a document", CORR, "!COST.test(l.account) || ", "", T("test/correct-entry.test.ts")],
  ["the door checks a correction itself", DOOR, "if (isCorrection(entry)) {", "if (false) {", T("test/correct-entry.test.ts")],
  ["the door wants the person and the reviewer's own decision", DOOR, "if (req.reportedBy === undefined || !req.forReviewer?.ownDecision) throw", "if (false) throw", T("test/correct-entry.test.ts")],
  ["the same correction is not drafted by two ways", DOOR, "if (twice) throw new Refusal(", "if (false && twice) throw new Refusal(", T("test/correct-entry.test.ts")],
  ["the same correction is not posted twice", DOOR, "if (couldRepeat(p.entry) && repeats(", "if (false && repeats(", T("test/correct-entry.test.ts")],
  ["a correction of an entry that changed is not posted", DOOR, "const moved = p.entry.corrects === undefined ? null :", "const moved = true ? null :", T("test/correct-entry.test.ts")],
  ["a correction that fell away does not stop the month", "src/month/work.ts", "if (!r.ok && (r.code === \"IDEMPOTENCY_CONFLICT\" ||", "if (false && !r.ok && (r.code === \"IDEMPOTENCY_CONFLICT\" ||", T("test/month/duplicates.test.ts")],
  ["the page says that part of a document is missing", "src/approval/describe.ts", "...(missing > 0 ?", "...(false ?", T("test/approval/describe.test.ts")],
  ["one address and event is one subscription, on the page", "src/api/company.ts", "if (same) return", "if (false && same) return", T("test/api/company.test.ts")],
  ["one address and event is one subscription, at the same moment", "src/month/coordinator.ts", "addressOf(h) === addressOf(hook))) return false;", "false)) return false;", SIGN],
  ["a missing amount is not zero", QB, "centsThere(l.Amount === undefined || l.Amount === null ? undefined : String(l.Amount), \"a line of its journal entry\")", "cents(String(l.Amount ?? \"\"))", ADAPTER],
  ["an unknown side is not a debit", QB, "if (side !== \"Debit\" && side !== \"Credit\") throw", "if (false) throw", ADAPTER],
  // The last round, 26 December 2026: what is switched off stays off.
  ["corrections by chat are off unless the setting is exactly on", CORR, 'env.CHAT_CORRECTION === "on"', "Boolean(env.CHAT_CORRECTION)", T("test/correct-entry.test.ts")],
  ["the chat's tool files no correction while they are off", "src/tools/accounting.ts", "if (args.corrects && !ctx.move) return notDrafted(CORRECTIONS_OFF);", "", T("test/correct-entry.test.ts")],
  ["the door saves no correction while they are off", DOOR, "if (!deps.corrections) throw deny(CORRECTIONS_OFF);", "", T("test/correct-entry.test.ts")],
  ["a correction drafted before is not posted while they are off", DOOR, "if (!deps.corrections && isCorrection(p.entry)) {", "if (false) {", T("test/correct-entry.test.ts")],
  ["a document can't correct an account that has its own form", DOOR, "if (byForm) throw deny(`${byForm} Nothing was drafted.`);", "", T("test/propose-entries.test.ts")],
  ["a set is refused before any of it is drafted", "src/draft/propose.ts", "if (byJournal) return no(`${byJournal} Nothing was drafted.`);", "", T("test/propose-entries.test.ts")],
  ["taking back what was booked is a correction, whatever rule it names", CORR, "(!money && takesBack(account, n))", "false", T("test/propose-entries.test.ts")],
  ["taking back a part of what was booked is a correction too", CORR, "return !lowers.includes(rule) && ", "return false && ", T("test/propose-entries.test.ts")],
  ["a supplier's credit under its own rule is still drafted", CORR, "return !lowers.includes(rule) && ", "return ", T("test/propose-entries.test.ts")],
  ["taking money out of undeposited funds is not a payment by itself", CORR, "(ARRIVES.test(l.account) && toCents(l.amount) > 0n)", "ARRIVES.test(l.account)", T("test/propose-entries.test.ts")],
  ["a customer's check or card payment is not taken for a correction", CORR, " || (ARRIVES.test(l.account) && toCents(l.amount) > 0n)", "", T("test/propose-entries.test.ts")],
  ["one saved before this rule was there is asked again before it is posted", DOOR, "if (byForm) {", "if (false) {", T("test/propose-entries.test.ts")],
  ["webhooks are off unless the setting is exactly on", "src/mcp/webhooks.ts", 'env.WEBHOOKS === "on"', "Boolean(env.WEBHOOKS)", SWITCH],
  ["nothing is posted to an AI app while webhooks are off", IN, '"RECORDS_DB" | "WEBHOOKS">, firmId: string): Promise<void> {\n  if (!webhooksOn(env) || !env.RECORDS_DB) return;\n  const sql', '"RECORDS_DB" | "WEBHOOKS">, firmId: string): Promise<void> {\n  if (!env.RECORDS_DB) return;\n  const sql', SWITCH],
  ["nothing is posted to a firm's own address while webhooks are off", IN, "if (!webhooksOn(env) || !env.RECORDS_DB) return;\n  const hooks", "if (!env.RECORDS_DB) return;\n  const hooks", SWITCH],
  ["a saved AI app's address gets nothing from a delivery already queued (database)", IN, '"RECORDS_DB" | "WEBHOOKS">, firmId: string): Promise<void> {\n  if (!webhooksOn(env) || !env.RECORDS_DB) return;\n  const sql', '"RECORDS_DB" | "WEBHOOKS">, firmId: string): Promise<void> {\n  if (!env.RECORDS_DB) return;\n  const sql', SAVED],
  ["a firm's own saved address gets nothing from a delivery already queued (database)", IN, "if (!webhooksOn(env) || !env.RECORDS_DB) return;\n  const hooks", "if (!env.RECORDS_DB) return;\n  const hooks", SAVED],
  ["an AI app is told that webhooks are off", "src/mcp/server.ts", "if (c.webhooks !== true) throw", "if (false) throw", SWITCH],
  ["an AI app is not offered a webhook while they are off", "src/mcp/events.ts", 'delivery: webhooks ? ["poll", "webhook"] : ["poll"],', 'delivery: ["poll", "webhook"],', SWITCH],
  ["the owner is told that webhooks are off", COMPANY, "if (d.webhooks !== true) return refuse(409, WEBHOOKS_OFF);", "", OWNER],
  ["nothing we deploy carries webhooks on unless a staging deploy names them", "cloudflare.config.ts", 'WEBHOOKS: onFor("webhooks")', 'WEBHOOKS: bindings.text(production ? "off" : "on")', SWITCH],
  // 27 December 2026: the two pages.
  ["pages: only the owner may connect", QAPI, 'if (kind !== "human" || !may(roles, "connect_books"))', "if (false)", PAGE],
  ["pages: an admin is not the owner", "src/auth/roles.ts", 'connect_books: ["owner"]', 'connect_books: ["owner", "admin"]', PAGE],
  ["pages: only a client on QuickBooks, of this firm", QAPI, 'typeof body.clientId === "string" && mine.includes(body.clientId) ? body.clientId : null', 'typeof body.clientId === "string" ? body.clientId : null', PAGE],
  ["pages: a press from another website is refused", QAPI, 'if (act && request.headers.get("origin") !== d.origin)', "if (false)", PAGE],
  ["pages: a page opened in another firm changes nothing here", QAPI, "if (body?.firmId !== firmId)", "if (!body)", PAGE],
  ["pages: the return counts once", DO, "if ((await d.once.take(await onceKey(state)))?.challenge !== who.userId)", "if (false)", PAGE],
  ["pages: another person's or firm's return is refused", CON, "return until > now && firmId === signedIn.firmId && userId === signedIn.userId ?", "return until > now ?", PAGE],
  ["pages: a return after ten minutes is refused", CON, "return until > now && firmId", "return firmId", PAGE],
  ["pages: the company's number is checked with the new sign-in", DO, 'if (!seen.company?.name) return { said: "no_company", clientId };', "seen.company ??= { realmId, name: realmId, createdAt: null } as never;", PAGE],
  ["pages: a sign-in that could not be kept is not called one", DO, 'return { said: "not_kept", clientId };', "", PAGE],
  ["pages: the yes needs a passkey", QAPI, "if (!(await d.stepUp.finish(userId, purpose, body.touch)).ok)", "if (false)", PAGE],
  ["pages: the touch names the client and the sign-in", QAPI, "JSON.stringify([firmId, clientId, holdId])", "JSON.stringify([firmId])", PAGE],
  ["pages: the yes is to the company that was shown", DO, "if (hold?.id !== id)", "if (!hold)", PAGE],
  ["pages: a yes after ten minutes connects nothing", DO, "&& h.until > d.now() ? h : null", "? h : null", PAGE],
  ["pages: one owner's sign-in is not another's to confirm", DO, "h.v === 1 && h.userId === userId &&", "h.v === 1 &&", PAGE],
  ["pages: a sign-in nobody confirmed is not left behind", DO, "if (!hold) await this.forgetOld(books);", "", PAGE],
  ["pages: a company that was only shown is never ended at Intuit", DO, "if (await held(HERE(who), who.userId, store)) await store.remove", "const h = await held(HERE(who), who.userId, store); if (h) await endAtIntuit(d, h as never), await store.remove", PAGE],
  ["pages: the old company's access is ended", DO, "oldEnded: done.old ? await endAtIntuit(d, done.old) : null", "oldEnded: null", PAGE],
  ["pages: disconnecting stops for entries that would be left", QAPI, "return stop ?? json(200, await part.disconnect({ firmId, clientId }));", "return json(200, await part.disconnect({ firmId, clientId }));", PAGE],
  ["pages: so does replacing the company", QAPI, "if (stop) return stop;", "", PAGE],
  ["pages: nothing of Intuit's stays in the address", QAPI, "`/connect/quickbooks?said=${said}", "`/connect/quickbooks?said=${said}&code=made-up", PAGE],
  ["pages: off means there is no such address", QAPI, "if (!part || !(back || get || act)) return null;", "if (!(back || get || act)) return null; if (!part) return refuse(503, OWNER_ONLY);", PAGE],
  ["pages: Intuit's practice companies only", OPEN, "d && d.baseUrl === SANDBOX && env.LINK_SECRET", "d && env.LINK_SECRET", T("test/quickbooks/in-worker.test.ts")],
  ["pages: the switch takes one exact word", OPEN, 'env.QUICKBOOKS === "on"', "!!env.QUICKBOOKS", T("test/quickbooks/in-worker.test.ts")],
  ["pages: production has no QuickBooks", "cloudflare.config.ts", "...(production ? {} : { QUICKBOOKS_ENVIRONMENT:", "...(false ? {} : { QUICKBOOKS_ENVIRONMENT:", T("--config", "vitest.native.config.ts", "test/learning/tools-in-use.node.ts")],
  ["pages, database: two yeses at once connect once", DO, "const done = await d.turns.inTurn(HERE(who), async (store, claims) => {\n        const hold = await held(HERE(who), who.userId, store);", "const early = await held(HERE(who), who.userId);\n      const done = await d.turns.inTurn(HERE(who), async (store, claims) => {\n        const hold = early;", IN_PG],
  ["pages, database: the end of the wait is part of the yes", DO, "await store.remove(who.firmId, who.clientId, ON_HOLD);\n        return r.ok", "void d.turns.store.remove(who.firmId, who.clientId, ON_HOLD).catch(() => undefined);\n        return r.ok", IN_PG],
  ["pages, database: only entries that wait or are lost", "src/dsor/unfinished.ts", "AND t.to_state IN ('APPROVED', 'EXECUTING', 'OUTCOME_UNKNOWN')", "", IN_PG],
  ["lost entry: only a reviewer", UAPI, 'if (caller.kind !== "human" || !may(caller.roles, "settle_by_hand"))', "if (false)", LOST],
  ["lost entry: a press from another website is refused", UAPI, 'if (act && request.headers.get("origin") !== d.origin)', "if (false)", LOST],
  ["lost entry: needs a passkey", UAPI, "if (!(await d.stepUp.finish(userId, purpose, body.touch, keys)).ok)", "if (false)", LOST],
  ["lost entry: the touch names the entry and the answer", UAPI, "JSON.stringify([firmId, proposalId, a.is, a.is === \"posted\" ? a.entryId : [...(a.notOurs ?? [])].sort()])", "firmId", LOST],
  ["lost entry: the owner confirmed the reviewer's passkey", UAPI, "if (!keys.length)", "if (false)", LOST],
  ["lost entry: the numbers typed are numbers", UAPI, "NUMBER.test(a.entryId)", "true", LOST],
  ["lost entry: off means there is no such page", UAPI, "if (!d.on || !(", "if (!(", LOST],
  ["lost entry: the books are looked at before a person's word counts", DOOR, "if (left.length) throw new Refusal", "if (false) throw new Refusal", LOST],
  ["a month that lost sight of an entry can be carried on", "src/month/coordinator.ts", 'matter.state !== "stopped" && matter.state !== "outcome_unknown"', 'matter.state !== "stopped"', RESUME],
  ["the month does not take a person's word for its own finding", "src/month/work.ts", 'by: unsure(p) ? SETTLING : "the door\'s records"', "by: SETTLING", RESUME],
];
const only = process.argv.slice(2).join(" ");
const queue = GUARDS.filter(([what]) => what.includes(only)).map((g, i) => [i, g]);
const count = queue.length, said = [];
const root = mkdtempSync(join(tmpdir(), "break-guards-"));
let missed = 0;
async function worker(n) {
  const copy = join(root, String(n));
  cpSync(resolve(".."), copy, { recursive: true, filter: (f) => !["node_modules", ".wrangler"].includes(basename(f)) });
  const cwd = join(copy, "product");
  symlinkSync(resolve("node_modules"), join(cwd, "node_modules"));
  for (let next; (next = queue.shift()); ) {
    const [i, [what, file, from, to, cmd]] = next;
    const path = join(cwd, file), was = readFileSync(path, "utf8");
    if (was.split(from).length !== 2) { missed++; said[i] = `NOT FOUND ONCE  ${what}`; continue; }
    writeFileSync(path, was.replace(from, () => to));
    const [status, out] = await new Promise((done) => {
      const p = spawn("npx", cmd, { cwd });
      let o = "";
      p.stdout.on("data", (d) => (o += d));
      p.stderr.on("data", (d) => (o += d));
      p.on("close", (c) => done([c, o]));
    });
    writeFileSync(path, was);
    const by = [...out.matchAll(/FAIL\s+\S+ > (.*)/g)].map((m) => m[1].split(" > ").at(-1))[0];
    if (status === 0 || !by) missed++;
    said[i] = `${status === 0 ? "NO TEST FAILED" : by ? "caught" : "BROKE, NOT CAUGHT"}  ${what}${by ? `\n        by: ${by}` : ""}`;
  }
}
try {
  await Promise.all([0, 1, 2].map(worker));
} finally {
  rmSync(root, { recursive: true, force: true });
}
console.log(`${said.join("\n")}\n\n${count - missed} of ${count} guards caught when taken out.`);
process.exit(missed ? 1 : 0);

// Assumed by Claude: a failing test of any name counts as catching the guard; the name is printed so a person can judge it.
