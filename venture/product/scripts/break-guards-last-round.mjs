// The last round before the release up to step 46 (26 December 2026): breaks each guard of the repairs after Codex's second
// reading of the product fixes, one at a time, in a throwaway copy that is removed again, and checks that the test written
// for it fails. node scripts/break-guards-last-round.mjs, or with a word to break only the guards named with it.
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const ONE = "test/month/one-look.test.ts", LOOK = "test/native/last-look.node.ts", UP = "test/document-upload.test.ts";
const PAGES = "test/month/one-look-pages.test.ts", SET = "test/document-set.test.ts"; // After Codex's third reading, points 2 and 5.
const TOOLS = "src/tools/index.ts", UPLOAD = "src/search/upload.ts";
/** name, the test that must fail, the edits, its file */
const BREAKS = [
  ["chat: role and client in one look", /asking for something in the chat: the tool does not run/, [[TOOLS, "await ctx.store.memberFor(who.firmId, who.userId, named) : undefined", "await (async () => { const m = await ctx.store.member(who.firmId, who.userId); return (await ctx.store.assigned(who.firmId, who.userId, named)) ? m : null; })() : undefined"]], ONE],
  ["chat: another client is refused", /asking in the chat about a client who is not theirs/, [[TOOLS, "if (theirs === null) return no(", "if (false as boolean) return no("]], ONE],
  ["books: the last look after the wait", /the approver is only a preparer now/, [["src/dsor/adapters/native-postgres.ts", "await mayStillPost?.(q);", ""]], LOOK],
  ["books: the look is on the open transaction", /the approver is only a preparer now/, [["src/dsor/door.ts", "inside && store.inside?.(inside)", "undefined"]], LOOK],
  ["upload: a made-up ID is refused", /an ID made up by its sender/, [[UPLOAD, '(asked === undefined && older === "none")', "(false as boolean)"]], UP],
  ["upload: an ID from the future is refused", /an ID from the future/, [[UPLOAD, "if (early || ", "if ("]], UP],
  ["upload: it counts from its ID", /it counts from when its ID was asked for/, [[UPLOAD, "new Date(asked).toISOString()", "deps.now().toISOString()"]], UP],
  ["upload: unfinished old work counts as oldest", /begun before the release and is queued/, [[UPLOAD, "asked === undefined ? BEFORE_ALL :", "asked === undefined ? deps.now().toISOString() :"]], UP],
  ["upload: who gets an ID", /gives an uploadId to the people/, [["src/api/v1.ts", 'if (route === "upload_id") return json(200, { uploadId: newUploadId(new Date()) });', ""]], UP],
  ["third: the API asks the role with the client", /API: a reviewer's session/, [["src/api/v1.ts", 'if (!may(member.roles, action)) return refuse(403, "Your role cannot do this.");', ""]], PAGES],
  ["third: a stopped month's reason", /API: the list of stopped months/, [["src/api/v1.ts", 'await mine("answer_question")', "await deps.myClients(caller.firmId, caller.userId)"]], PAGES],
  ["third: the approval link's page", /PAGE LINK/, [["src/approval/page.ts", "notForThem(caller, c.clientId, act,", 'notForThem(caller, c.clientId, "get_job_status",']], PAGES],
  ["third: the page that carries a month on", /PAGE RESUME/, [["src/approval/page.ts", 'clientId, "resume_month", "Only', 'clientId, "get_job_status", "Only']], PAGES],
  ["third: a paper on the page", /PAGE DOCUMENT/, [["src/approval/page.ts", "return may(member.roles, action) ? null : refuse(403, theirRole);", "return null;"]], PAGES],
  ["third: a brought-in month", /IMPORT/, [["src/import/touched.ts", "const me = await d.store.memberFor(caller.firmId, caller.userId, clientId);", 'const me = (await d.store.memberFor(caller.firmId, caller.userId, clientId)) && { kind: "human", roles: ["reviewer"] as const };']], PAGES],
  ["third: a list of clients", /LIST/, [["src/auth/clients-where.ts", 'return mine.filter((_, i) => looks[i]?.kind === "human" && may(looks[i].roles, action));', "return mine;"]], PAGES],
  ["third: an answer that moves a line", /TOOL ANSWER/, [[TOOLS, "(await ctx.store.memberFor(person.firmId, person.userId, args.clientId))?.roles", "(await ctx.store.member(person.firmId, person.userId))?.roles"]], PAGES],
  ["third: totals only", /TOOL MONTH/, [[TOOLS, "return !member || totalsOnly(member.roles);", "return member ? totalsOnly(member.roles) : false;"]], PAGES],
  ["third: the month's own role", /TOOL MONTH/, [[TOOLS, "(await ctx.store.memberFor(who.firmId, who.userId, args.clientId))?.roles ?? []", "(await ctx.store.member(who.firmId, who.userId))?.roles ?? []"]], PAGES],
  ["third: a question about the books", /TOOL BOOKS/, [[TOOLS, "const member = await ctx.store.memberFor(who.firmId, who.userId, args.clientId);", "const member = await ctx.store.member(who.firmId, who.userId);"]], PAGES],
  ["third: the connector, how a month stands", /CONNECTOR JOB/, [["src/mcp/server.ts", "may((await c.store.memberFor(c.person.firmId, c.person.userId, clientId))?.roles, action)", "Boolean(await c.store.memberFor(c.person.firmId, c.person.userId, clientId))"]], PAGES],
  ["third: the connector, starting a month", /CONNECTOR START/, [["src/mcp/server.ts", "may((await c.store.memberFor(c.person.firmId, c.person.userId, clientId))?.roles, action)", "Boolean(await c.store.memberFor(c.person.firmId, c.person.userId, clientId))"]], PAGES],
  ["third: the connector's events", /CONNECTOR EVENTS/, [["src/mcp/server.ts", "theirs.filter((t) => mayHear(name, now.get(t.clientId)!))", "theirs"]], PAGES],
  ["third: the dashboard's clients", /DASHBOARD/, [["src/tools/dashboard.ts", '(await clientsWhere(store, person, "show_dashboard"))', "[...(await store.clientsOf(person.firmId, person.userId))]"]], PAGES],
  ["third: a set with one missing", /PART/, [["src/dsor/door.ts", "if (missing > 0) throw", "if (false as boolean) throw"]], SET],
  ["third: one that ran out counts as missing", /GONE/, [["src/dsor/parts.ts", '["INVALIDATED", "EXPIRED", "CANCELLED"]', '["CANCELLED"]']], SET],
  ["third: another document's entry doesn't count", /PART/, [["src/dsor/parts.ts", "documentOf(x) === document && ", ""]], SET],
  ["third: the reason in words", /SAID/, [["src/month/work.ts", 'link.proposalId && r.code === "POLICY_DENIED" ? "part_missing" : r.code', "r.code"]], SET],
];

function run(dir, file) {
  return new Promise((done) => {
    const p = spawn("npx", ["vitest", "run", ...(file.endsWith(".node.ts") ? ["--config", "vitest.native.config.ts"] : []), file], { cwd: dir, env: { ...process.env, NO_COLOR: "1" } });
    let out = "";
    p.stdout.on("data", (x) => (out += x));
    p.stderr.on("data", (x) => (out += x));
    p.on("close", (code) => done({ code, out }));
  });
}
async function one([name, expected, edits, file]) {
  const top = mkdtempSync(join(tmpdir(), "break-round-"));
  const dir = join(top, "venture", "product");
    mkdirSync(dir, { recursive: true });
    for (const x of ["src", "test", "package.json", "tsconfig.json", "vitest.native.config.ts", "vitest.config.ts", "cloudflare.config.ts", "docs", "evals", "scripts"]) cpSync(join(root, x), join(dir, x), { recursive: true });
    symlinkSync(join(root, "node_modules"), join(dir, "node_modules"));
    symlinkSync(join(root, "..", "ksor"), join(top, "venture", "ksor"));
    for (const [file, from, to] of edits) {
      const text = readFileSync(join(dir, file), "utf8");
      if (text.split(from).length !== 2) return { name, noticed: false, why: `the text to break is not in ${file} exactly once` };
      writeFileSync(join(dir, file), text.replace(from, () => to));
    }
    const { code, out } = await run(dir, file);
    rmSync(top, { recursive: true, force: true });
    const failed = [...new Set([...out.matchAll(/FAIL\s+test\/\S+ > (.*)/g)].map((m) => m[1].trim()))];
    // Only the test written for the guard counts (Codex, round 1): another one failing proves nothing about it.
    return { name, noticed: name === "(nothing broken)" ? code === 0 : failed.some((f) => expected.test(f)) && /Tests\s+\d+ failed/.test(out), why: failed.join(" | ") || out.slice(-400) };
}
const chosen = BREAKS.filter((b) => b[0].includes(process.argv[2] ?? ""));
const waiting = [...[...new Set(chosen.map((b) => b[3]))].map((file) => ["(nothing broken)", /./, [], file]), ...chosen];
const results = [];
await Promise.all(Array.from({ length: 3 }, async () => { for (let b; (b = waiting.shift()); ) results.push(await one(b)); }));
for (const r of results) console.log(`${r.noticed ? "ok    " : "MISSED"} ${r.name}: ${r.name === "(nothing broken)" && r.noticed ? "all tests pass" : r.why}`);
const missed = results.filter((r) => !r.noticed).length, breaks = results.filter((r) => r.name !== "(nothing broken)").length;
console.log(`\n${breaks - missed} of ${breaks} breaks noticed by a test.`);
process.exit(missed ? 1 : 0);

// Assumed by Claude:
// - Three copies at once, because other steps' tests run on this Mac at the same time.
