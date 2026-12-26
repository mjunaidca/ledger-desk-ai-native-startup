// Step 46: breaks each guard of our own workers on purpose, in a copy, and checks that a test fails for it.
// Run from venture/product: node ../../step-46-the-company-runs-on-workers/evidence/break-guards.mjs
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const RULES = "src/operations/contract.ts", MARK = "src/support/read-mark.ts", DESK = "src/operations/desk.ts", WORKER = "src/operations/in-worker.ts", CO = "src/month/coordinator.ts", API = "src/api/operations.ts", SUPPORT = "src/operations/support.ts", MONTHS = "src/operations/late-months.ts", LOOK = "src/operations/look.ts", OURS = "src/operations/ours.ts", NOTES = "src/operations/notes.ts", INDEX = "src/index.ts", MODEL = "src/operations/model.ts", CASES = "evals/support-sort/cases.ts";
const BREAKS = [
  ["(nothing broken)", RULES, "", ""],
  ["an action outside the contract is done", RULES, 'if (!alone && !Object.hasOwn(o.asks, action)) return over("outside_contract");\n  const details = acts[action]!.details.safeParse(said.details);\n  if (!details.success) return over("wrong_details");\n  return alone ?', 'const details = { success: true as const, data: said.details };\n  return !Object.hasOwn(o.asks, action) ?'],
  ["an action that needs a yes is done alone", RULES, "return alone ? {", "return true ? {"],
  ["wrong details are let through", RULES, 'if (!details.success) return over("wrong_details");', 'if (!details.success) return { kind: "do", action, details: said.details };'],
  ["a worker may claim that somebody approved", RULES, 'z.strictObject({ next: z.literal("act")', 'z.object({ next: z.literal("act")'],
  ["a contract may hold a customer's tool", RULES, "if (n in CAN)", "if (false)"],
  ["one person may be both roles", WORKER, ".filter((c) => c === chats[r]).length === 1", ".length > 0"],
  ["a worker runs with nobody to tell", DESK, "if (faults.length) return", "if (false) return"],
  ["the same item is done twice", DESK, "if (!known) {", "if (true) {\n        sql.exec(\"DELETE FROM operation_work WHERE id = ?\", id); sql.exec(\"DELETE FROM operation_acts WHERE id = ?\", id);"],
  ["two calls at once both do it", DESK, "SET state = 'started', at = ? WHERE id = ? AND state = 'ready'\", d.now(), id).rowsWritten) return;", "SET state = 'ready', at = ? WHERE id = ? AND state = 'ready'\", d.now(), id).rowsWritten) return;"],
  ["an action nobody knows about is done again", DESK, "if (r.state === \"started\" && age >= CUT_OFF) settle(String(r.id), \"unknown\", \"started\");", "if (r.state === \"started\" && age >= CUT_OFF) { sql.exec(\"UPDATE operation_acts SET state = 'ready' WHERE id = ?\", r.id!); await perform(String(r.id)); }"],
  ["an unknown outcome is told as a sure no", DESK, 'e instanceof NotDone ? "failed" : "unknown"', '"failed"'],
  ["a paused worker goes on", DESK, "if (!d.mayAct(a).allow) return;", ""],
  ["a yes is used late", DESK, 'r.state === "ready" && age >= DAY', "false"],
  ["anyone in the firm may say yes", DESK, "if (!allowed) return", "if (person.kind !== \"human\") return"],
  ["an AI may say yes", DESK, 'person.kind === "human" && (', "("],
  ["the second role may answer before it was asked", DESK, "Number(r.passes) === 0 ? [r.first] :", ""],
  ["a later answer changes the first", DESK, 'if (r.state !== "open") return', 'if (false) return'],
  ["silence counts as a yes", DESK, 'if (passes === 2) event(Number(r.n), "missed");', "if (passes === 2) { event(Number(r.n), \"missed\"); if (r.action) sql.exec(\"INSERT INTO operation_acts (id, action, details, state, at) VALUES (?, ?, ?, 'ready', ?)\", r.id!, r.action, r.details!, now); }"],
  ["the second role never hears", DESK, "if (Number(r.due) <= now || lost || half) passOn(r);", "if (lost || half) passOn(r);"],
  ["a role that can't be reached is waited for", DESK, "|| lost || half)", ")"],
  ["two runs at once send twice", DESK, "SET told = 'sending', told_at = ?", "SET told = 'no', told_at = ?", ["test/operations/desk.test.ts"]],
  ["the message shows what the worker wrote", DESK, "words(c.action)}. Nothing", "words(c.action)} ${JSON.stringify((c as Case).details)}. Nothing"],
  ["a customer's firm has a desk", WORKER, 'if (!isOurFirm(env, firmId)) throw new Error("This firm has no company workers.");', ""],
  ["a customer's firm knows our workers", WORKER, "(isOurFirm(env, firmId) ? registered(env).map((r) => definitionOf(r.operation)) : [])", "registered(env).map((r) => definitionOf(r.operation))"],
  ["our object answers for another firm", CO, "private async openDesk(firmId: string, late = false): Promise<OperationsDesk> {\n    this.own(firmId);", "private async openDesk(firmId: string, late = false): Promise<OperationsDesk> {"],
  ["the stop switch doesn't hold our workers", CO, "mayAct: (a) => (this.stopped() ?", "mayAct: (a) => (false ?"],
  ["a lost alarm is never caught up", CO, "await this.alarm().catch(", "await Promise.resolve().catch("],
  ["opening the page doesn't start the looks", CO, "if ((await this.ctx.storage.getAlarm()) === null) await", "if (false) await"],
  ["opening the page puts off a wake-up", CO, "if ((await this.ctx.storage.getAlarm()) === null) await", "await"],
  ["one serious message filed still passes the paid test", CASES, "filed <= MARKS.seriousFiled.most", "filed <= 3"],
  ["a model without a passed report may sort", "src/platform/models.ts", '"prepare_month", "judge_lesson"]', '"prepare_month", "judge_lesson", "sort_support"]'],
  ["an unfinished run passes the paid test", CASES, "passed: whole && ", "passed: "],
  ["no alarm is set for the deadline", CO, "if (next !== null) await", "if (next === 0) await"],
  ["a yes needs no passkey", API, 'if (answer === "approved" && !(', "if (false && !("],
  ["a customer's owner can open the page", API, 'kind !== "human" || !(await d.isOurFirm(firmId))', 'kind !== "human"'],
  // The AI as the second person.
  ["an AI may hear first", RULES, "if (!Object.hasOwn(COMPANY_ROLES, p.to))", "if (false)"],
  ["the assistant counts as a person who was asked", DESK, '.filter((role) => role !== "assistant");\n      const allowed = person.kind === "human" && (person.roles.includes("owner") || heard.some((role) => person.roles.includes(COMPANY_ROLES[role as CompanyRole])));', ';\n      const allowed = heard.some((role) => role === "assistant") || (person.kind === "human" && (person.roles.includes("owner") || heard.some((role) => person.roles.includes(COMPANY_ROLES[role as CompanyRole]))));'],
  ["the assistant holds a case and nobody is reminded", DESK, "const next = assistant || r.holder !== r.first", "const next = r.holder !== r.first"],
  ["a worker that went wrong is not paused", DESK, "if (!d.pause(worker)) return;", "return;"],
  ["the assistant pauses a worker that did nothing wrong", DESK, "if (!missed || !(OWN_REASONS as readonly unknown[]).includes(r.reason)) return;", "if (!missed) return;"],
  ["the assistant lifts a pause that a person made", DESK, "if (paused && !one(", "d.goOn(\"sample_plants\", \"assistant\");\n        if (paused && !one("],
  ["the pause never ends", DESK, "d.goOn(String(paused), person.userId);", ""],
  ["the founder's answer doesn't reach the platform", CO, 'goOn: (worker, by) => void this.setOperation(worker, "active", by),', "goOn: () => {},"],
  ["the pause doesn't reach the platform", CO, '=== "active" && this.setOperation(worker, "suspended", "assistant")', '=== "active"'],
  ["a flood of cases is a flood of messages", DESK, "if (soon >= MOST_AN_HOUR) return", "if (false) return"],
  ["each open case comes back every day", DESK, "assistant ? 7 * DAY : DAY", "DAY"],
  // The four worries of the founder.
  ["the support worker may file severity 2", SUPPORT, "z.union([z.literal(3), z.literal(4)])", "z.union([z.literal(2), z.literal(3), z.literal(4)])"],
  ["our own list of serious words is not asked", SUPPORT, "if (SERIOUS.some((r) => r.test(m))) return", "if (false) return"],
  ["a message may steer the model", SUPPORT, 'STEERING.test(m) ? HAND("cannot_sort") : null', "null"],
  ["what a paused worker can't take is lost", SUPPORT, 'await desk.raise(SUPPORT.worker, item, said', 'void (item && said'],
  ["a serious message loses its severity while the worker is paused", SUPPORT, '=== HAND("severity_1") ? "severity_1" : undefined', '=== HAND("severity_1") ? undefined : undefined'],
  ["a message waits for ever while the model is down", SUPPORT, "return age < GIVE_UP_MS ? null", "return age < Infinity ? null"],
  ["the model sees the words unchecked", SUPPORT, "sortAsks(said.text)", "sortAsks(kept.message)"],
  ["a message goes out though the privacy check is down", SUPPORT, "if (said.ok) return await d.ask(item, sortAsks(said.text));", "return await d.ask(item, sortAsks(said.ok ? said.text : kept.message));"],
  ["a model that was not tested is asked", MODEL, 'route({ activity: "sort_support"', 'route({ activity: "check_answer"'],
  ["the model is asked over budget", MODEL, "if (!may.ok) throw", "if (false) throw"],
  ["the late month worker is given the firm's name", MONTHS, "item: `${m.job}/", "item: `${firmId}/${m.job}/"],
  ["an unknown outcome is filed alone", MONTHS, 'if (s.state === "unknown") return over("entry_outcome_unknown");', 'if (s.state === "unknown") return JSON.stringify({ next: "act", action: "note_firms_own_stop", details: { why: "paused" } });'],
  ["a late month is not seen", MONTHS, "age >= LATE_MS ?", "age >= 100 * LATE_MS ?"],
  ["one look that fails stops the other", LOOK, "} catch (e) {\n        console.error(", "} catch (e) {\n        throw e;\n        console.error("],
  ["a failed look counts as a look", LOOK, "await looks[worker]!(env, desk, o);\n        desk.looked(worker);", "desk.looked(worker);\n        await looks[worker]!(env, desk, o);"],
  ["the daily line comes only when there is news", DESK, "async function daily(read: Marks = new Map()): Promise<string | null> {\n    const now = d.now();", "async function daily(read: Marks = new Map()): Promise<string | null> {\n    const now = d.now();\n    if (!one(\"SELECT id FROM operation_work\")) return;"],
  // After the Codex review of 25 December 2026.
  ["the setting alone opens the desk", CO, "if (!(await this.ours(late)).ok) throw", "if (!isOurFirm(this.env, firmId)) throw"],
  ["the setting alone starts the half-hour wake-ups", CO, "if (!(await this.ours(true)).ok) await this.ctx.storage.deleteAlarm();\n    else await", "await"],
  ["the platform knows our workers before the check", CO, "...(this.oursNow ? companyDefinitions", "...(true ? companyDefinitions"],
  ["a firm without the founder's mark is ours", OURS, 'if (!facts.marked) return no("not_marked");', ""],
  ["a firm with clients is ours", OURS, 'if (facts.clients > 0) return no("has_clients");', ""],
  ["a changed setting moves our workers", OURS, '=== firmId ? { ok: true } : no("another_firm")', '? { ok: true } : no("another_firm")'],
  ["a rehearsal firm that nobody named is ours", OURS, 'if (!named) return no("not_named");', "if (!named) return { ok: true };"],
  ["a yes from before counts for ever while the database is down", CO, "< 24 * 60 * 60_000 ? { ok: true }", "< Infinity ? { ok: true }"],
  ["a sure no is forgotten", CO, 'else kv.delete("operations:ours");', ""],
  ["nobody hears that our workers are off", INDEX, "() => runCompanyCheck(env, at),", ""],
  ["it is said on every run that they are off", OURS, 'r.why, { onlyIf: new Headers({ "if-none-match": "*" }) }', "r.why"],
  ["the resumption is credited to the assistant", CO, 'this.setOperation(worker, "active", by)', 'this.setOperation(worker, "active", (void by, "assistant"))'],
  ["a message that may have arrived is sent again", NOTES, "state IN ('kept', 'refused')", "state IN ('kept', 'refused', 'unknown')"],
  ["a message cut off while it was sent stays open for ever", NOTES, "state = 'sending' AND at <= ?", "state = 'nothing' AND at <= ?"],
  ["a refused message is given up", NOTES, "state IN ('kept', 'refused')", "state IN ('kept')"],
  ["a severity 1 past the cap is only on the page", DESK, 'hurry ? "urgent" : "listed"', '(void hurry, "listed")'],
  ["an urgent case counts as told when the message was refused", NOTES, "rowsWritten && state !== \"refused\") ended(n, state)", "rowsWritten) ended(n, state === \"refused\" ? \"yes\" : state)"],
  ["severity 1 is not marked as urgent", SUPPORT, 'urgent: ["severity_1"],', "urgent: [],"],
  ["a paused worker reads a message for the model", SUPPORT, "!may(item) ? null : d.now()", "d.now()"],
  ["a pause during the privacy check still asks the model", SUPPORT, "if (!may(item)) throw", "if (false) throw"],
  ["another website can press for the founder", API, '!get && request.headers.get("origin") !== d.origin', "false"],
  // A second reading, 25 December 2026.
  ["an unknown outcome waits behind a flood of late months", MONTHS, 'urgent: ["entry_outcome_unknown"],', "urgent: [],"],
  ["a stuck month nobody was told of counts as seen", MONTHS, "if (lost) throw new NoCase(lost);", ""],
  ["a message nobody was told of counts as seen", SUPPORT, "if (lost) throw new NoCase(lost);", ""],
  ["the daily line is silent about a worker that can take no work", DESK, "faults.length ? ` IT CAN'T", "false ? ` IT CAN'T"],
  ["the daily line hides an urgent case behind the late ones", DESK, ".sort((a, b) => Number(urgent(b)) - Number(urgent(a)))", ""],
  ["a missed time is recorded at every look", DESK, "if (missed && !one(\"SELECT 1 AS n FROM operation_events WHERE case_n = ? AND what = 'missed'\", r.n!))", "if (missed)"],
  ["a message that they are off, once failed, is never sent again", OURS, "if (e instanceof NotDelivered) await env.EVIDENCE?.delete(told);", ""],
  ["entries posted before a yes don't count as serious", SUPPORT, "/\\bbefore (i|we|anyone|anybody|somebody|someone) (had |have )?(approv\\w*|signed)\\b/, ", ""],
  // After Codex's second look, 26 December 2026.
  ["a message that they are off, which may have arrived, is sent again", OURS, "if (e instanceof NotDelivered) await", "await"],
  ["the page opens on an old yes", CO, "r = late && this.now()", "r = this.now()"],
  ["the page's own check takes an old yes", CO, "return this.ours(late);", "return this.ours(true);"],
  ["a refused first message moves the deadline", DESK, "const half = other && ", "const half = "],
  ["an alert that may have arrived is followed by another at once", DESK, "const lost = other && ", "const lost = "],
  ["the same question is paid for twice", SUPPORT, 'if (turn === "asked") throw', "if (false) throw"],
  ["a look asks while another look is asking", SUPPORT, 'if (turn === "busy") throw', "if (false) throw"],
  ["a question that no model took is never asked again", SUPPORT, "if (e instanceof NotAsked) desk.notAsked(SUPPORT.worker, item);", ""],
  ["an answer that was lost is waited for", SUPPORT, 'if (!(e instanceof NotAsked)) return HAND("cannot_sort");', ""],
  ["a sure refusal of the model counts as asked", MODEL, "res.status < 500 || res.status === 503", "res.status === 503"],
  ["an unsure failure of the model counts as not asked", MODEL, "|| res.status === 529 ?", "|| res.status >= 500 ?"],
  ["a serious message waits behind the model", SUPPORT, "else if (floor(said.message)) await settle(item, said, floor(said.message));", ""],
  ["a slow model may take for ever", SUPPORT, "d.now() - began >= SORT_FOR_MS", "false"],
  ["a long time without a look loses messages", SUPPORT, "Math.max(7, Math.ceil((now - last) / DAY) + 1)", "7"],
  ["the first look goes back a week only", SUPPORT, "last === null ? KEPT_DAYS", "last === null ? 7"],
  ["the worker is handed who sent a message", "src/support/contact.ts", "? { at: kept.at, message: kept.message }", "? { ...kept, at: kept.at, message: kept.message }"],
  ["nobody is asked to read what the model called small", SUPPORT, "  readBack: true,\n", ""],
  ["what was filed is named once and not until it is read", DESK, "w.worker = ? AND a.state = 'done' AND NOT", "w.worker = ? AND a.state = 'done' AND a.at > (SELECT coalesce(max(at), 0) FROM operation_notes WHERE kind = 'day' AND state = 'yes') AND NOT"],
  ["the founder's mark is not asked for", LOOK, "await desk.daily(await markedRead(env.EVIDENCE, o.now()));", "await desk.daily();"],
  ["a mark in the future hides messages", MARK, " && day <= today", ""],
  ["marking a newer message covers an older one that was not shown", MARK, 'item <= (marks.get(item.slice(0, 10)) ?? "")', 'item <= ([...marks.values()].sort().at(-1) ?? "")'],
  ["marking again forgets what was marked before", MARK, "new Map(marks);", "new Map<string, string>();"],
  ["one that was deleted unread is dropped in silence", DESK, "${gone ? `", "${gone < 0 ? `"],
  ["a wake-up that is cut off leaves no next one", CO, "    await this.ctx.storage.setAlarm(Date.now() + CUT_OFF);\n", ""],
  ["the wake-up is set only after the firm was checked", CO, "    await this.ctx.storage.setAlarm(Date.now() + CUT_OFF);\n    if (!(await this.ours(true)).ok) await this.ctx.storage.deleteAlarm();\n    else await", "    if (!(await this.ours(true)).ok) return;\n    await this.ctx.storage.setAlarm(Date.now() + CUT_OFF);\n    await"],
  ["a firm that is no longer ours goes on waking itself", CO, "if (!(await this.ours(true)).ok) await this.ctx.storage.deleteAlarm();\n    else await", "if ((await this.ours(true)).ok) await"],
  ["the log doesn't say how the daily line ended", LOOK, "if (line) console.log", "if (!line) console.log"],
  ["the late months wait for the support messages", LOOK, "await Promise.all(mine.map(async (worker) => {", "for (const worker of mine) await (async () => {", null, ["}));\n  if (!mine.length) return;", "})();\n  if (!mine.length) return;"]],
];

// The fifth part of a line, where there is one, names the tests to run, and the sixth a second change that belongs to it: without its guard, the five-day simulation never ends.
const REPORT = "step-46-the-company-runs-on-workers/evidence/support-sort-haiku.json";
const ALL = ["test/operations", "test/api/operations.test.ts"];
const run = async ([name, file, from, to, tests, also]) => {
  const root = mkdtempSync(join(tmpdir(), "operations-guard-"));
  try {
    const dir = join(root, "venture/product");
    mkdirSync(dir, { recursive: true });
    for (const p of readdirSync(".")) if (!["node_modules", "web", "privacy-filter", ".wrangler", ".git", ".dev.vars"].includes(p)) cpSync(p, join(dir, p), { recursive: true });
    symlinkSync(join(process.cwd(), "node_modules"), join(dir, "node_modules"));
    // One test marks the saved report of the paid sorting test again. Without the file it fails in every copy, and every guard would look proved.
    cpSync(join("../..", REPORT), join(root, REPORT), { recursive: true });
    if (from) {
      const text = readFileSync(join(dir, file), "utf8");
      if (text.split(from).length !== 2) return [name, "NOT BROKEN: the line to change was not found once"];
      if (also && text.split(also[0]).length !== 2) return [name, "NOT BROKEN: the second line to change was not found once"];
      const broken = text.replace(from, () => to);
      writeFileSync(join(dir, file), also ? broken.replace(also[0], () => also[1]) : broken);
    }
    const tested = (stopAtOne) => new Promise((done) => {
      let s = "";
      const p = spawn("npx", ["vitest", "run", ...(stopAtOne ? ["--bail=1"] : []), ...(tests ?? ALL)], { cwd: dir, env: { ...process.env, NO_COLOR: "1", FORCE_COLOR: "0" } });
      p.stdout.on("data", (d) => (s += d));
      p.stderr.on("data", (d) => (s += d));
      p.on("close", () => done(s));
    });
    // Vitest sometimes crashes while it stops early, and then says nothing about the tests. Then all of them run.
    let out = await tested(Boolean(from));
    if (from && !/Tests {2}/.test(out)) out = await tested(false);
    const failed = [...new Set([...out.matchAll(/^ FAIL {2}(.+)$/gm)].map((m) => m[1].split(" > ").slice(1).join(" > ")))];
    const count = /Tests {2}(.+)/.exec(out)?.[1] ?? `no tests ran: ${out.slice(-300)}`;
    return [name, count, failed[0] ?? ""];
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
};
// A broken copy stops at its first failing test, which is enough; each line is also shown at once on stderr.
// With a name, or several as "one|another", only those.
const only = process.argv[2] && new RegExp(process.argv[2]);
const todo = BREAKS.filter(([n]) => !only || only.test(n));
const results = [];
await Promise.all([0, 1, 2].map(async (k) => { for (let i = k; i < todo.length; i += 3) { results[i] = await run(todo[i]); console.error(`${new Date().toISOString().slice(11, 19)} ${results[i].join(" | ")}`); } }));
let bad = 0;
for (const [i, [name, count, first]] of results.entries()) {
  const ok = todo[i][2] ? /\d+ failed/.test(count) : !/failed|no tests/.test(count);
  if (!ok) bad++;
  console.log(`${ok ? "ok " : "BAD"} ${name}\n      ${count}${first ? `\n      first failing test: ${first}` : ""}`);
}
console.log(bad ? `\n${bad} guard(s) not proved` : `\nEvery guard has a test that fails without it (${todo.filter((b) => b[2]).length} broken on purpose).`);
process.exitCode = bad ? 1 : 0;

// Assumed by Claude: three copies at a time suits a computer with four cores.
