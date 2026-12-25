// Step 43: breaks each guard of the learning on purpose, one at a time, and checks that a test fails for it.
// Each break is made in a throwaway copy, never in this folder, and the copies are left in the
// system's temporary folder. node scripts/break-guards-43.mjs, or with a word to break only the guards named with it.
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const L = "src/learning/";
const Q = L + "schema.sql";
// Rules version 2 and the cut-names fix replaced some of schema.sql's functions, so those guards are broken where they live now.
const NEWER = "src/learning/newer-months.sql";
const CUT = "src/learning/cut-names.sql";
const BREAKS = [
  ["the firm and client wall", /never reaches company B/i, [[Q, "USING (firm_id = current_setting('app.firm_id', true) AND client_id = current_setting('app.client_id', true))\n", "USING (true)\n"], [L + "memory.ts", "WHERE m.firm_id = $1 AND m.client_id = $2`;", "WHERE $1::text IS NOT NULL AND $2::text IS NOT NULL`;"]]],
  ["the dream can't write memory", /its database role can't write/i, [[Q, "GRANT SELECT ON experience, experience_items, memory, lesson_cases TO lesson_dreamer;", "GRANT SELECT ON experience, experience_items, memory, lesson_cases TO lesson_dreamer; GRANT INSERT, UPDATE, DELETE ON memory TO lesson_dreamer;"]]],
  ["held-out cases are out of the dream's sight", /can't read a held-out case/i, [[Q, "USING (split = 'visible')", "USING (true)"]]],
  ["a changed row is refused behind the grant too", /can't be changed or deleted by the Worker/i, [[Q, "    EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE OR DELETE ON %I FOR EACH ROW EXECUTE FUNCTION controls_refuse_change()', t || '_no_change', t);\n", ""]]],
  ["an opposite answer after the gate stops the approval", /arrives between the gate and the approval/i, [[Q, "  IF lesson_contradicted(k.match_words, k.to_account) THEN", "  IF false THEN"]]],
  ["a hidden name is no word, in code", /three hidden names/i, [[L + "words.ts", 'text.replace(MARK, " ")', "text"]]],
  ["a hidden name is no word, in the database", /three hidden names/i, [[CUT, "regexp_replace(p_words, '\\[(ACCOUNT_NUMBER|PRIVATE_ADDRESS|PRIVATE_DATE|PRIVATE_EMAIL|PRIVATE_PERSON|PRIVATE_PHONE|PRIVATE_URL|SECRET)\\]', ' ', 'g')", "p_words"]]],
  ["code and database read words alike", /read a line's words alike/i, [[L + "words.ts", 'replace(/[A-Z]/g, (c) => c.toLowerCase())', "toLowerCase()"]]],
  ["one bad proposal is refused alone", /refused alone/i, [[L + "dream.ts", " || !ACCOUNT.test(p.account)", ""]]],
  ["a case is tried with names hidden", /tries a case as a live line/i, [[L + "gate.ts", 'await deps.clean("names_too", String(x.words))', "{ ok: true as boolean, text: String(x.words), say: \"\" }"]]],
  ["a past line is no proof", /no proof on its own/i, [[L + "gate.ts", " && !cases[i]!.seen && ", " && "]]],
  ["a gate that failed runs again", /tried again the next week/i, [[L + "week.ts", "ids = await d.waiting(clientId);", "ids = (await d.dream(clientId) as { candidates: string[] }).candidates;"]]],
  ["one gate's failure leaves the others", /tried again the next week/i, [[L + "week.ts", 'try { await d.gate(clientId, id); } catch (e) { d.failed("gate", errorKind(e)); }', "await d.gate(clientId, id);"]]],
  ["a lesson taken back can't be approved again", /taken back/i, [[Q, "  IF state = 'revoked' THEN", "  IF false THEN"]]],
  ["a correction replaces the first answer", /corrects their own move/i, [[L + "experience.ts", "f === final && approvals", "f.posted && approvals"]]],
  ["a typed reason is never a line's words", /corrects their own move/i, [[L + "experience.ts", "isMoveMemo(line.memo) ? null : ", ""]]],
  ["a no and then a yes to one account is a yes", /rejected and then approved/i, [[L + "experience.ts", ' && final?.to !== f.to ? "refused"', ' ? "refused"']]],
  ["a slow filter holds a question up only so long", /for this client only/i, [[L + "suggest.ts", "deps.waitMs ?? WAIT_MS", "60_000"]]],
  ["a filter that is down is asked once", /for this client only/i, [[L + "suggest.ts", "if (!c.ok || late()) return;", "if (!c.ok) continue;"]]],
  ["months that always fail don't block the rest", /hold up the others for good/i, [[L + "nightly.ts", "waiting.length > MONTHS_A_NIGHT ? ", "false as boolean ? "]]],
  ["the app can't write memory", /can't write memory itself/i, [[Q, "GRANT SELECT ON dreams, lesson_candidates, lesson_gate_reports, memory TO ledger_app;", "GRANT SELECT ON dreams, lesson_candidates, lesson_gate_reports, memory TO ledger_app; GRANT INSERT ON memory TO ledger_app;"]]],
  ["experience can't be changed", /can't be changed or deleted by the Worker/i, [[Q, "GRANT SELECT, INSERT ON experience, experience_items TO ledger_app;", "GRANT SELECT, INSERT, UPDATE, DELETE ON experience, experience_items TO ledger_app;"]]],
  ["three jobs, in code", /two jobs only|same job counted/i, [[L + "dream.ts", "export const JOBS_NEEDED = 3;", "export const JOBS_NEEDED = 1;"]]],
  ["three jobs, in the database", /two jobs only|same job counted/i, [[NEWER, "cardinality(lesson_jobs(NEW.match_words, NEW.to_account)) < 3 OR", ""], [NEWER, "IS DISTINCT FROM NEW.evidence_jobs", "IS NULL"]]],
  ["only a reviewer's word counts, in code", /document alone|supplier's text alone|chat alone|own guess alone/i, [[L + "dream.ts", "AND i.source = 'reviewer' AND i.kind IN", "AND i.kind IN"]]],
  ["only a reviewer's word counts, in the database", /document alone|supplier's text alone|chat alone|own guess alone/i, [[NEWER, "WHERE e.outcome = 'finished' AND i.source = 'reviewer' AND i.kind = 'answer'", "WHERE e.outcome = 'finished' AND i.kind = 'answer'"], [NEWER, "IS DISTINCT FROM NEW.evidence_jobs", "IS NULL"]]],
  ["one opposite answer stops it, in code", /shows the opposite|refusal of that account/i, [[L + "dream.ts", "(!against || i.month > against)", "true"]]],
  ["one opposite answer stops it, in the database", /the database itself refuses a lesson/i, [[NEWER, "SELECT max(e.month) FROM experience_items i JOIN", "SELECT NULL::text FROM experience_items i JOIN"]]],
  ["a lesson's words are ours", /hidden in a line/i, [[L + "dream.ts", "const lesson = lessonSays(p.match, p.account, w.months);", "const lesson = items.map((i) => i.words).join(\" \");"]]],
  ["a dream runs once", /same dream run twice/i, [[L + "dream.ts", "if (before) return", "if (false as boolean && before) return"]]],
  ["a lesson that breaks a case fails", /fixes two cases and breaks one/i, [[L + "gate.ts", " && t.broken.length === 0", ""]]],
  ["every target must be fixed", /leaves a target case unfixed/i, [[L + "gate.ts", "t.targetsRight === t.targets", "t.targetsRight > 0"]]],
  ["no case, no pass", /no held-out case to try/i, [[L + "gate.ts", "t.fixed > 0 && ", ""]]],
  ["only a clear yes is a yes", /says nothing clear/i, [[L + "gate.ts", "return { ok: false, why: \"The judge's", "return { ok: true, why: \"The judge's"]]],
  ["the author never judges, in code", /proposer never judges/i, [[L + "gate.ts", "if (judged.model === author)", "if (false as boolean)"]]],
  ["the author never judges, in the database", /proposer never judges/i, [[Q, "CHECK (judge_model IS DISTINCT FROM proposer_model)", "CHECK (true)"]]],
  ["the pass bar, in the database", /holds the pass bar/i, [[Q, "AND cardinality(broken) = 0 ", ""]]],
  ["only this client's reviewer approves", /only a reviewer who works on this client/i, [[Q, "AND m.user_id = p_who AND m.kind = 'human' AND 'reviewer' = ANY (m.roles)", "AND m.user_id = p_who"]]],
  ["only a passed lesson is approved", /can't be approved/i, [[Q, " AND r.result = 'passed';", ";"]]],
  ["a later opposite answer stops a lesson", /later answers the opposite/i, [[Q, "    AND NOT lesson_contradicted(m.match_words, m.to_account)\n", ""]]],
  ["a lesson has a last day", /after its last day/i, [[Q, " AND m.valid_until > now()\n", "\n"]]],
  ["a lesson taken back is gone", /taken back/i, [[Q, "WHERE m.status = 'verified' AND", "WHERE true AND"]]],
  ["two embeddings models are never compared", /another embeddings model/i, [[L + "memory.ts", " AND m.embedding_model = $3", " AND $3::text IS NOT NULL"]]],
  ["two lessons that disagree say nothing", /disagree suggest nothing/i, [[L + "memory.ts", "about.some((l) => l.account !== first.account)", "false"]]],
  ["the privacy step comes first", /personal details never reach/i, [[L + "experience.ts", "words: c.text.slice(0, WORDS_MAX)", "words: i.words"]]],
  ["the filter stopped, nothing kept", /personal details never reach/i, [[L + "experience.ts", "if (!c.ok) throw new Error(c.say);", "if (!c.ok) { items.push(i); continue; }"]]],
  ["a job is written once", /one row for a job/i, [[L + "experience.ts", 'if (!made.length) return "already" as const;', ""]]],
  ["a posted move needs an approval on record", /a person approved/i, [[L + "experience.ts", " && approvals.has(f.id)", ""]]],
  ["a judge is another model", /another one the judge's/i, [[L + "model.ts", "MOST_OUT, author));", "MOST_OUT));"]]],
  ["an untested model is never called", /passed neither test/i, [[L + "model.ts", "registry.filter((m) => m.id !== not)", "registry.map((m) => ({ ...m, passed: [activity] }))"]]],
  // From Codex's review, 24 December 2026.
  ["the app can't approve", /^.*1: nothing the running product/i, [[Q, "lesson_revoke(text, uuid) TO lesson_approver;", "lesson_revoke(text, uuid) TO lesson_approver, ledger_app;"]]],
  ["the judge sees the lines behind a word", /2: a supplier's own word/i, [[L + "gate.ts", "evidence_lines: evidence", "evidence_lines: []"]]],
  ["a lesson that fixes nothing fails, in code", /3: a lesson that fixes nothing/i, [[L + "gate.ts", "r.before !== r.expected && r.after === r.expected).length", "r.after === r.expected).length"]]],
  ["a lesson that fixes nothing fails, in the database", /3: a lesson that fixes nothing/i, [[Q, "(fixed > 0 AND targets_right", "(targets > 0 AND targets_right"]]],
  ["close in meaning never crowds out the right one", /4: a lesson that names the line/i, [[L + "memory.ts", " AND lesson_matches($5, m.match_words)", " AND $5::text IS NOT NULL"]]],
  ["an old pass is refused in the database", /5: a pass/i, [[Q, "IF lesson_report_current(p_candidate) IS NOT TRUE THEN", "IF false THEN"]]],
  ["a pass is tried again before the approval", /5: a pass/i, [[L + "approve.ts", 'const { result } = await runGate({ sql: deps.sql, clean: deps.clean, judge: () => Promise.reject(new Error("No judge is asked at an approval.")) }, books, candidateId, "approval");', 'const result = "passed" as string;']]],
  ["a grown set of cases counts as changed", /same set/i, [[Q, "     AND r.cases = (SELECT count(*) FROM lesson_cases c WHERE c.split = 'held_out' AND c.set_version = r.set_version)\n", ""]]],
  ["another lesson approved since counts as changed", /beside a lesson approved since/i, [[Q, "     AND r.baseline = (SELECT coalesce(array_agg(s.memory_id || ':' || s.version ORDER BY s.memory_id), '{}') FROM lesson_standing() s)\n", ""]]],
  ["a no is final", /5: a pass no longer holds/i, [[Q, "AND r.candidate_id = NEW.candidate_id AND r.result = 'rejected')", "AND false)"]]],
  ["a model is paid once", /6: a model is paid once/i, [[L + "ask-once.ts", "if (!first.length) throw", "if (false as boolean) throw"]]],
  ["the judge's words are masked", /7: the judge's own words/i, [[L + "gate.ts", "why: await whyKept(deps.clean, said.why)", "why: said.why.slice(0, 500)"]]],
  ["the judge's words are dropped when unchecked", /7: the judge's own words/i, [[L + "gate.ts", "return c.ok ? c.text.slice(0, 500) : \"The", "return c.ok ? c.text.slice(0, 500) : why || \"The"]]],
  ["a client with no lessons costs nothing", /for this client only/i, [[L + "suggest.ts", "if (!all.length) return;", ""]]],
  ["a failure never stops the question", /for this client only/i, [[L + "suggest.ts", "    } catch (e) {\n", "    } catch (e) {\n      throw e;\n"]]],
];

function run(dir, file) {
  return new Promise((done) => {
    const p = spawn("npx", ["vitest", "run", ...(file ? [file] : ["--config", "vitest.native.config.ts", "test/learning"])], { cwd: dir, env: { ...process.env, NO_COLOR: "1" } });
    let out = "";
    p.stdout.on("data", (x) => (out += x));
    p.stderr.on("data", (x) => (out += x));
    p.on("close", (code) => done({ code, out }));
  });
}
async function one([name, expected, edits, file]) {
  const top = mkdtempSync(join(tmpdir(), "break-43-"));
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
    const failed = [...new Set([...out.matchAll(/FAIL\s+test\/\S+ > (.*)/g)].map((m) => m[1].trim()))];
    // Only the test written for the guard counts (Codex, round 1): another one failing proves nothing about it.
    return { name, noticed: name === "(nothing broken)" ? code === 0 : failed.some((f) => expected.test(f)) && /Tests\s+.*passed/.test(out), why: failed.join(" | ") || out.slice(-400) };
}
const waiting = [["(nothing broken)", /./, []], ...BREAKS.filter((b) => b[0].includes(process.argv[2] ?? ""))];
const results = [];
await Promise.all(Array.from({ length: 3 }, async () => { for (let b; (b = waiting.shift()); ) results.push(await one(b)); }));
for (const r of results) console.log(`${r.noticed ? "ok    " : "MISSED"} ${r.name}: ${r.name === "(nothing broken)" && r.noticed ? "all tests pass" : r.why}`);
const missed = results.filter((r) => !r.noticed).length;
console.log(`\n${results.length - 1 - missed} of ${results.length - 1} breaks noticed by a test.`);
process.exit(missed ? 1 : 0);

// Assumed by Claude:
// - Three copies at once, because other steps' tests run on this Mac at the same time.
