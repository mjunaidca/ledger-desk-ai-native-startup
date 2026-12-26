// Step 35: breaks each guard of this step on purpose, one at a time, and checks that a test fails for it.
// Each break is made in a throwaway copy, never in this folder, and the copies are left in the
// system's temporary folder. node scripts/break-guards-35.mjs, or with a word to break only the guards named with it.
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const H = "src/health/health.ts";
const P = "status/src/page.ts";
const T = "src/trace/span.ts";
const L = "test/load/plan.mjs";
const D = "scripts/restore-drill-lib.mjs";
const BREAKS = [
  ["a span holds no words", /drops words/i, [[T, "shape !== undefined && (", "shape !== undefined || ("]], "test/trace/span.test.ts"],
  ["an error's message stays out", /without the error's message/i, [[T, "error: errorKind(e)", "error: String((e as Error).message).replace(/[^A-Za-z0-9_]/g, '_').slice(0, 40)"]], "test/trace/span.test.ts"],
  ["another job's lines stay out", /leaves other jobs out/i, [["src/trace/otlp.ts", ' && l.correlation === correlation', '']], "test/trace/span.test.ts"],
  ["a late month is counted", /has not reached the reviewer/i, [[H, "now - Date.parse(movedAt) >= LATE_MS", "false"]], "test/health/health.test.ts"],
  ["an unknown outcome is counted", /nobody knows arrived/i, [[H, 'if (s.state === "outcome_unknown") n.unknown += 1;\n      else if', "if"]], "test/health/health.test.ts"],
  ["the firm's own stop is no alarm", /not one the firm itself stopped/i, [[H, "[NOT_PREPARED_SAY, ASKED_SAY].some((say) => s.reason?.startsWith(say))", "s.reason"]], "test/health/health.test.ts"],
  ["never well when it could not look", /never well when it could not look/i, [[H, 'records = "down";', ""]], "test/health/health.test.ts"],
  ["the front door is asked", /front door does not answer/i, [[P, 'front.status === "rejected" || front.value.status !== 401 || ', ""]], "test/health/status-page.test.ts"],
  ["a hanging check is given up", /that hangs/i, [[P, "d.waitMs ?? 20_000", "60_000"]], "test/health/status-page.test.ts"],
  ["a notice is escaped", /escapes it/i, [[P, "${esc(n.text)}", "${n.text}"]], "test/health/status-page.test.ts"],
  ["the public page gives no number", /never how many/i, [[P, '"Some months are taking', '`${h.late} months are taking'], [P, 'to reach their reviewer."', 'to reach their reviewer.`']], "test/health/status-page.test.ts"],
  ["an unreadable page is an alert", /gone or unreadable/i, [["status/watch.mjs", 'return ["working", "trouble", "down"].includes(l?.state) && Array.isArray(l.say) ? l : { state: "down", say: ["The status page\'s answer could not be read."] };', "return l;"]], "test/health/watch.test.ts"],
  ["a hiccup is no alert", /hiccup is over/i, [["status/watch.mjs", "  return ask(url, get);\n}\n\nif", "  return first;\n}\n\nif"]], "test/health/watch.test.ts"],
  ["only a reviewer lets the work go on", /only a reviewer lets/i, [["src/api/v1.ts", 'const no = await allowed(caller, "resume_month");', 'const no = await allowed(caller, "get_job_status");']], "test/api/v1.test.ts"],
  ["the load test's cap", /could pass the cap/i, [[L, "+ open.months * 0.078 <= cap", "<= 1e9"]], "test/load/plan.test.ts"],
  ["room for work still running", /still running/i, [[L, " + open.months * 0.078", ""]], "test/load/plan.test.ts"],
  ["another firm's code word", /code word/i, [[L, "w !== word && ", "false && "]], "test/load/plan.test.ts"],
  ["a load that did not hold is told", /all of it held/i, [[L, "r.asked === 0 || r.ok < r.asked", "false"]], "test/load/plan.test.ts"],
  ["one look at a time", /one look at a time/i, [[P, "(looking && age < OLD_MS)", "false"]], "test/health/status-page.test.ts"],
  ["no promise without looking", /promises nothing/i, [[P, "We are told automatically, and will write here what we find.", "Your work is safe."]], "test/health/status-page.test.ts"],
  ["questions asked at one moment wait their turn", /all get their turn/i, [["src/privacy/filter.ts", "15_000 : 40_000", "15_000 : 15_000"]], "test/privacy/in-line.test.ts"],
  ["a phone message is told in time", /a phone message waits less/i, [["src/privacy/filter.ts", "15_000 : 40_000", "40_000 : 40_000"]], "test/privacy/in-line.test.ts"],
  ["the production suite: a server error is not an answer", /neither answered nor refused/i, [["scripts/own-firms.mjs", "answered: status === 200 && !failed", "answered: !failed"]], "test/own-firms.test.ts"],
  ["the production suite: an empty answer is not an answer", /neither answered nor refused/i, [["scripts/own-firms.mjs", " && Array.isArray(result?.content) && result.content.length > 0", ""]], "test/own-firms.test.ts"],
  ["the production suite: a server error is not a refusal", /neither answered nor refused/i, [["scripts/own-firms.mjs", "refused: status < 500 && ", "refused: "]], "test/own-firms.test.ts"],
  ["the production suite notices a firm that is not theirs", /not theirs, whatever its name/i, [["scripts/own-firms.mjs", "rest.every((f) => also.includes(f?.name))", "true"]], "test/own-firms.test.ts"],
  ["the production suite: a month without a firm's name on it proves nothing", /names their own firm, client and month/i, [["scripts/own-firms.mjs", "m?.firmId === firmId && m.clientId", "m?.clientId"]], "test/own-firms.test.ts"],
  ["the production suite: a server error with a month in it proves nothing", /names their own firm, client and month/i, [["scripts/own-firms.mjs", "theirs = status === 200 && ", "theirs = "]], "test/own-firms.test.ts"],
  ["the production suite: an empty refusal is not a refusal", /names their own firm, client and month/i, [["scripts/own-firms.mjs", ' && typeof said?.error === "string" && said.error.length > 0', ""]], "test/own-firms.test.ts"],
  ["an approval link's token stays out of the request", /never sends the token/i, [["src/approval/press-flow.ts", "?decision=${decision}#link=", "?decision=${decision}&link="]], "test/approval/page.test.ts"],
  ["a month that never reached a person is a broken promise", /never reached a person/i, [["docs/service-levels.sql", " OR (hours IS NULL AND started_at < now() - interval '4 hours')", ""]], "native:test/native/late-months.node.ts"],
  ["a month the firm stopped itself is not late", /never reached a person/i, [["docs/service-levels.sql", "FILTER (WHERE NOT firms_own AND (hours > 4", "FILTER (WHERE (hours > 4"]], "native:test/native/late-months.node.ts"],
  ["a stop after the 4 hours, or after our own fault, doesn't excuse us", /never reached a person/i, [["docs/service-levels.sql", " AND r.occurred_at <= m.started_at + interval '4 hours' ORDER BY r.seq LIMIT 1", " ORDER BY r.seq DESC LIMIT 1"]], "native:test/native/late-months.node.ts"],
  ["a question that may have cost money is not sent again", /after a quiet spell/i, [[L, "r.ok || !String(r.why).includes(FILTER_WORDS)", "r.ok"]], "test/load/plan.test.ts"],
  ["another firm in an answer is found", /finds another firm/i, [[L, "f !== own && text.includes(f)", "false"]], "test/load/plan.test.ts"],
  ["a changed month is found by the restore drill", /every kind of difference/i, [[D, "if (before.month[t] !== after.month[t])", "if (false)"]], "native:test/native/restore-drill.node.ts"],
  ["a missing table is found by the restore drill", /every kind of difference/i, [[D, "if (before.tables[t] !== after.tables[t])", "if (false)"]], "native:test/native/restore-drill.node.ts"],
];

function run(dir, file) {
  return new Promise((done) => {
    const p = spawn("npx", ["vitest", "run", ...(file?.startsWith("native:") ? ["--config", "vitest.native.config.ts", file.slice(7)] : file ? [file] : ["test/trace", "test/health", "test/load"])], { cwd: dir, env: { ...process.env, NO_COLOR: "1" } });
    let out = "";
    p.stdout.on("data", (x) => (out += x));
    p.stderr.on("data", (x) => (out += x));
    p.on("close", (code) => done({ code, out }));
  });
}
async function one([name, expected, edits, file]) {
  const top = mkdtempSync(join(tmpdir(), "break-35-"));
  const dir = join(top, "venture", "product");
    mkdirSync(dir, { recursive: true });
    for (const x of ["src", "status", "test", "package.json", "tsconfig.json", "vitest.native.config.ts", "vitest.config.ts", "cloudflare.config.ts", "docs", "evals", "scripts"]) cpSync(join(root, x), join(dir, x), { recursive: true });
    symlinkSync(join(root, "node_modules"), join(dir, "node_modules"));
    symlinkSync(join(root, "..", "ksor"), join(top, "venture", "ksor"));
    for (const [file, from, to] of edits) {
      const text = readFileSync(join(dir, file), "utf8");
      if (text.split(from).length !== 2) return { name, noticed: false, why: `the text to break is not in ${file} exactly once` };
      writeFileSync(join(dir, file), text.replace(from, () => to));
    }
    const { code, out } = await run(dir, file);
    const failed = [...new Set([...out.matchAll(/FAIL\s+test\/\S+ > (.*)/g)].map((m) => m[1].trim()))];
    // Only the test written for the guard counts (Codex, round 1): another one failing proves nothing about it.
    return { name, noticed: name === "(nothing broken)" ? code === 0 : failed.some((f) => expected.test(f)) && /Tests\s+.*passed/.test(out), why: failed.join(" | ") || out.slice(-400) };
}
const waiting = [["(nothing broken)", /./, []], ...BREAKS.filter((b) => b[0].includes(process.argv[2] ?? ""))];
const results = [];
await Promise.all(Array.from({ length: 4 }, async () => { for (let b; (b = waiting.shift()); ) results.push(await one(b)); }));
for (const r of results) console.log(`${r.noticed ? "ok    " : "MISSED"} ${r.name}: ${r.name === "(nothing broken)" && r.noticed ? "all tests pass" : r.why}`);
const missed = results.filter((r) => !r.noticed).length;
console.log(`\n${results.length - 1 - missed} of ${results.length - 1} breaks noticed by a test.`);
process.exit(missed ? 1 : 0);

// Assumed by Claude:
// - Four copies at once is what this Mac runs without slowing the steps built beside it.
