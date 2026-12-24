// Step 42: breaks each guard of the weekly brief on purpose, in a copy, and checks that a test fails for it.
// Run from venture/product: node ../../step-42-the-founder-operating-system/evidence/break-guards.mjs
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const SQL = "src/brief/schema.sql", TS = "src/brief/brief.ts", RUN = "src/brief/run.ts";
const BREAKS = [
  ["(nothing broken)", TS, "", ""],
  ["rehearsal firms are counted", SQL, "WHERE m.firm_id NOT IN (SELECT firm_id FROM rehearsals) AND m.client_id", "WHERE m.client_id"],
  ["our sample clients are counted", SQL, "ARRAY['mock_sample', 'mock_sample_2']", "ARRAY['nobody']"],
  ["a late month counts as on time", SQL, "with_a_person_at <= started_at + interval '4 hours'", "with_a_person_at IS NOT NULL"],
  ["an old outcome counts, not the newest", SQL, "o.written_at DESC, o.decided_at DESC, o.outcome_key DESC", "o.decided_at"],
  ["the next Monday's work falls in this week", SQL, "s.signed_at < to_at", "s.signed_at <= to_at"],
  ["a week can be reported before it ends", SQL, "IF to_at > now() THEN", "IF false THEN"],
  ["a kept brief can be changed", SQL, "BEFORE UPDATE OR DELETE ON %I", "BEFORE DELETE ON %I"],
  ["the product can read the kept briefs", SQL, "GRANT SELECT, INSERT ON %I TO brief_reader", "GRANT SELECT, INSERT ON %I TO brief_reader, ledger_app"],
  ["the product can read every firm's months", SQL, "ON matters FOR SELECT TO brief_reader", "ON matters FOR SELECT TO brief_reader, ledger_app"],
  ["the brief's role can read which month it was", SQL, "GRANT SELECT (matter_id, firm_id, client_id, started_at) ON matters", "GRANT SELECT ON matters"],
  ["a firm's ID gets into the brief", SQL, "'monthsSigned', (SELECT count(*) FROM signed)", "'monthsSigned', (SELECT count(*) FROM signed), 'who', (SELECT min(firm_id) FROM signed)"],
  ["two runs at once can both send", SQL, "IF added = 0 THEN", "IF false THEN"],
  ["two runs at once clash over the brief itself", SQL, " ON CONFLICT (week) DO NOTHING", ""],
  ["a message that may have arrived is sent again", SQL, `IF last_state = 'sending' THEN RETURN '{"may":"unknown"}'; END IF;`, ""],
  ["a sent brief is sent again", SQL, `IF last_state = 'sent' THEN RETURN '{"may":"sent"}'; END IF;`, ""],
  ["an old try's end closes a newer one", SQL, "VALUES (p_week, p_try + 1, p_state)", "VALUES (p_week, (SELECT max(n) + 1 FROM weekly_brief_sends WHERE week = p_week), p_state)"],
  ["a second try sends new words", TS, "await send(claim.words)", "await send(briefText(brief))"],
  ["a lost brief is forgotten the next week", SQL, "s.week = w::date AND s.state = 'sent'", "s.week = w::date"],
  ["a month that moved a minute ago isn't late", SQL, "CASE WHEN with_a_person_at IS NULL THEN started_at ELSE moved_at END", "moved_at"],
  ["jobs are counted, not entries", SQL, "sum(entries - corrected_entries)", "sum((corrected_entries = 0)::int)"],
  ["a refused message is never tried again", TS, "if (!(e instanceof NotDelivered)) return", "return"],
  ["Telegram's own fault counts as a no", RUN, "status 4\\d\\d", "status \\d\\d\\d"],
  ["a missing setting doesn't turn it off", RUN, "!env.TELEGRAM_BOT_TOKEN || !env.BRIEF_TELEGRAM_CHAT", "!env.TELEGRAM_BOT_TOKEN"],
  ["a brief that can't be made is silent", RUN, "now.getUTCDay() === 1 &&", "false &&"],
  ["the fault line can come twice", RUN, 'onlyIf: new Headers({ "if-none-match": "*" })', "onlyIf: undefined"],
  ["a fault on a Tuesday is told as a missing brief", RUN, "now.getUTCDay() === 1", "true"],
  ["a week with no row is forgotten", SQL, "SELECT min(week) FROM weekly_briefs", "SELECT max(week) FROM weekly_briefs WHERE week < p_week"],
  ["staging's brief looks like the real one", RUN, 'env.BRIEF_FROM === "production" ? toChat', 'env.BRIEF_FROM ? toChat'],
  ["a missing figure counts as a move", TS, "if (a === null || b === null) continue;", ""],
  ["an empty week isn't named", TS, "=== 0;\n  return [", "< 0;\n  return ["],
  ["a cost nobody has shows as a number", TS, 'n.aiUsdPerSignedMonth === null ? "no month was signed" : ', ""],
  ["an old funnel looks fresh", TS, "age > 14", "age > 9999"],
];

const run = async ([name, file, from, to]) => {
  const root = mkdtempSync(join(tmpdir(), "brief-guard-"));
  try {
    const dir = join(root, "venture/product");
    mkdirSync(join(root, "venture/docs"), { recursive: true });
    for (const p of ["src", "test", "docs", "scripts", "package.json", "tsconfig.json", "vitest.native.config.ts"]) cpSync(p, join(dir, p), { recursive: true });
    cpSync("../docs/funnel.md", join(root, "venture/docs/funnel.md"));
    symlinkSync(join(process.cwd(), "node_modules"), join(dir, "node_modules"));
    if (from) {
      const text = readFileSync(join(dir, file), "utf8");
      if (text.split(from).length !== 2) return [name, "NOT BROKEN: the line to change was not found once"];
      writeFileSync(join(dir, file), text.replace(from, () => to));
    }
    const out = await new Promise((done) => {
      let s = "";
      const p = spawn("npx", ["vitest", "run", "--config", "vitest.native.config.ts", "test/native/weekly-brief.node.ts"], { cwd: dir, env: { ...process.env, NO_COLOR: "1", FORCE_COLOR: "0" } });
      p.stdout.on("data", (x) => (s += x)); p.stderr.on("data", (x) => (s += x));
      p.on("close", () => done(s));
    });
    const failed = [...new Set([...out.matchAll(/^\s+× (.+?)(?: \d+ms)?$/gm)].map((m) => m[1]))];
    const passed = /Tests\s+(\d+) passed \(\1\)/.test(out);
    return [name, failed.length ? `RED: ${failed.join("; ")}` : passed ? "green" : `NO RESULT: ${out.slice(-300)}`];
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
};

const left = BREAKS.map((b, i) => [i, b]), results = [];
await Promise.all(Array.from({ length: 4 }, async () => { for (let x; (x = left.shift()); ) results[x[0]] = await run(x[1]); }));
let bad = 0;
for (const [i, [name, r]] of results.entries()) {
  const good = i === 0 ? r === "green" : r.startsWith("RED");
  if (!good) bad += 1;
  console.log(`${good ? "ok " : "BAD"} ${name}\n      ${r}`);
}
console.log(`\n${results.length - 1} guards broken, ${bad} not caught`);
process.exit(bad ? 1 : 0);
