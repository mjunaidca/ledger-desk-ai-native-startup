// Step 44: breaks each guard of the releases and the learning budget on purpose, one at a time, and checks that a test fails for it.
// Each break is made in a throwaway copy, never in this folder, and the copies are left in the
// system's temporary folder. node scripts/break-guards-44.mjs, or with a word to break only the guards named with it.
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const Q = "src/learning/releases.sql";
const R = "src/learning/releases.ts";
const A = "src/api/lessons.ts";
const API = "test/learning/lessons-api.test.ts";
const T = "src/typed-tools/count-filings.ts";
const C = "src/learning/converse.ts";
const M = "src/learning/model.ts";
const COUNT = "test/typed-tools/count-filings.test.ts";
const W = "src/learning/whole-name.ts";
const NAME = "test/learning/whole-name.test.ts";
const B = "src/learning/read-back.ts";
const BACK = "test/learning/read-back.test.ts";
const L = "test/learning/learning.node.ts";
const Y = "src/learning/release-why.sql";
// Functions of releases.sql that were replaced in this later part are broken here: the older text no longer runs.
const F = "src/learning/release-fixes.sql";
const BREAKS = [
  ["a release can't be changed, by the owner", /nobody changes or deletes one/i, [[Q, "    EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE OR DELETE ON %I FOR EACH ROW EXECUTE FUNCTION controls_refuse_change()', t || '_no_change', t);\n", ""]]],
  ["the shared layer can't be changed, by the owner", /nobody changes or deletes one/i, [[Q, "CREATE TRIGGER shared_releases_no_change BEFORE UPDATE OR DELETE ON shared_releases FOR EACH ROW EXECUTE FUNCTION controls_refuse_change();", ""]]],
  ["a release can't be written by the Worker", /nobody changes or deletes one/i, [[Q, "GRANT SELECT, INSERT ON shared_releases TO release_keeper;", "GRANT SELECT, INSERT ON shared_releases TO release_keeper; GRANT UPDATE ON releases TO ledger_app;"]]],
  ["the same lessons are one release", /same lessons twice are one release/i, [[Q, "IF no IS NOT NULL THEN RETURN no; END IF;", ""]]],
  ["changes of one firm's releases take turns", /take the last of it/i, [[Q, "PERFORM pg_advisory_xact_lock(hashtextextended('release:' || f, 44));", ""]]],
  ["two trials at the same moment take turns", /two people start two canaries/i, [[Q, "PERFORM pg_advisory_xact_lock(hashtextextended('release:' || f, 44));", ""]]],
  ["only a reviewer", /only a reviewer of the firm/i, [[Q, "AND m.kind = 'human' AND 'reviewer' = ANY (m.roles)", ""]]],
  ["another firm's reviewer is refused", /only a reviewer of the firm/i, [[Q, "WHERE m.firm_id = current_setting('app.firm_id', true) AND m.user_id = p_who", "WHERE m.user_id = p_who"], [Q, "GRANT SELECT ON door_members,", "CREATE POLICY broken ON door_members FOR SELECT TO release_keeper USING (true); GRANT SELECT ON door_members,"]]],
  ["the month's worker gets no lesson", /hands its tools a lesson/, [["src/worker/close-worker.ts", "export class CloseWorker", 'export const suggest = { suggest: undefined };\nexport class CloseWorker']], "test/learning/worker-without-lessons.test.ts"],
  ["a lesson reaches a job only in its release", /approved and not released/i, [["src/learning/suggest.ts", "return released.length ? (await standing(q, books)).filter((l) => released.includes(l.memoryId)) : [];", "return standing(q, books);"]]],
  ["the owner's log holds each approval and taking back", /holds every act a person did/, [["src/learning/releases.sql", "CREATE TRIGGER lesson_log AFTER INSERT ON memory FOR EACH ROW EXECUTE FUNCTION lesson_log();", ""]]],
  ["the owner's log holds each release's steps", /holds every act a person did/, [["src/learning/releases.sql", "CREATE TRIGGER lesson_log AFTER INSERT ON release_events FOR EACH ROW EXECUTE FUNCTION lesson_log();", ""]]],
  ["the owner's log says who a critical error came from", /a critical error is in the log once/, [["src/learning/releases.sql", "CREATE TRIGGER lesson_log AFTER INSERT ON release_critical FOR EACH ROW EXECUTE FUNCTION lesson_log();", ""]]],
  ["the owner's log holds a test case once", /however many older cases/, [["src/learning/releases.sql", " WHEN (NEW.case_id = 'page-' || NEW.set_version)", ""]]],
  ["the owner's log says a release went back by itself", /goes back by itself is in the owner's log/, [["src/learning/releases.sql", "asked := k ->> 'why' = 'asked' AND k ->> 'by_who' <> 'founder';", "asked := true;"]]],
  ["a firm that is leaving gets no more learning, mid-run", /no model is asked about that firm any more/, [["src/learning/schema.sql", "AS RESTRICTIVE FOR ALL TO ledger_app, lesson_dreamer, lesson_gate, lesson_keeper USING (NOT firm_leaving(firm_id)) WITH CHECK (NOT firm_leaving(firm_id))", "AS RESTRICTIVE FOR ALL TO ledger_app USING (NOT firm_leaving(firm_id)) WITH CHECK (NOT firm_leaving(firm_id))"]]],
  ["an answer that arrives after a firm left is not kept", /comes back after the firm left is not kept/, [["src/learning/schema.sql", "AS RESTRICTIVE FOR ALL TO ledger_app, lesson_dreamer, lesson_gate, lesson_keeper USING (NOT firm_leaving(firm_id)) WITH CHECK (NOT firm_leaving(firm_id))", "AS RESTRICTIVE FOR ALL TO ledger_app USING (NOT firm_leaving(firm_id)) WITH CHECK (NOT firm_leaving(firm_id))"]]],
  ["a lesson taken back stops in every release", /approved and not released/i, [["src/learning/schema.sql", "m.status = 'verified'", "true"], ["src/learning/schema.sql", "AND m.version = (SELECT max(v.version)", "AND m.version = (SELECT min(v.version)"]]],
  ["the canary's share", /about one job in ten/i, [[F, "< share * 100", "< share * 300"]]],
  ["a job's release is written once", /about one job in ten|job in progress keeps/i, [[F, "  RETURN got;\nEND $$;", "  RETURN (SELECT x.active_no FROM release_now() x);\nEND $$;"]]],
  ["a job leaves a release that was rolled back", /job in progress keeps/i, [[F, "release_rolled_back(j.release_no) OR ", ""]]],
  ["a job leaves a trial that was cancelled", /ends the trial on top of it/i, [[F, " OR (j.release_no = j.trial_no AND release_trial_cancelled(j.release_no, release_trial_start(j.trial_no, j.trial_n, j.at)))", ""]]],
  ["a later trial counts its own jobs only", /ends the trial on top of it/i, [[F, "      AND release_trial_start(p_no, j.trial_n, j.at) = (SELECT max(t.n) FROM release_events t WHERE t.firm_id = j.firm_id AND t.kind = 'canary' AND t.release_no = p_no)\n", ""]]],
  ["no numbers, no canary", /founder's numbers are not set/i, [[Q, "IF learning_setting() IS NULL THEN RAISE", "IF false THEN RAISE"]]],
  ["one canary at a time", /founder's numbers are not set/i, [[Q, "IF r.canary_no IS NOT NULL THEN RAISE", "IF false THEN RAISE"]]],
  ["the release in use must be the one seen", /release in use has changed/i, [[Q, "IF r.active_no <> p_over THEN", "IF false THEN"]]],
  ["stop rule: corrections", /more jobs corrected/i, [[F, "/ jb + s.corrected_points THEN RETURN 'worse'", "/ jb + 1000 THEN RETURN 'worse'"]]],
  ["stop rule: a lesson the reviewer overruled", /placed a line somewhere else/i, [[F, "(i.kind = 'answer' AND i.to_account IS DISTINCT FROM m.to_account)", "false"]]],
  ["a job given up is counted", /given up/i, [[F, "e.outcome <> 'finished' OR ", ""]]],
  ["stop rule: review minutes", /longer reviews/i, [[F, "(1 + s.minutes_percent / 100) THEN", "1000 THEN"]]],
  ["no verdict without the review minutes of both sides", /known on one side only/i, [[F, "CASE WHEN timed THEN 'ok' ELSE 'waiting' END", "'ok'"]]],
  ["stop rule: cost", /a higher cost/i, [[F, "(1 + s.cost_percent / 100) THEN", "1000 THEN"]]],
  ["stop rule: a critical error", /one critical error/i, [["src/learning/release-fixes-2.sql", "ELSE release_back(who, no, 'critical') END", "ELSE 'recorded' END"]]],
  ["who reports an error works on the client", /one critical error/i, [["src/learning/release-fixes-2.sql", "AND a.client_id = c AND a.user_id = who", "AND a.client_id = c"]]],
  ["the automatic way back", /goes back by itself/i, [[Q, "IF v = 'worse' THEN PERFORM", "IF false THEN PERFORM"]]],
  ["no verdict on too few jobs", /too few jobs/i, [[F, "ja < s.min_jobs OR jb < s.min_jobs", "false"]]],
  ["a worse release can't be promoted", /waits for a person|too few jobs/i, [[Q, "IF v <> 'ok' THEN", "IF false THEN"]]],
  ["only the release being tried is promoted", /waits for a person/i, [[Q, "IF r.canary_no IS DISTINCT FROM p_no THEN", "IF false THEN"]]],
  ["the same way back twice goes back once", /same call twice goes back no further/i, [[Q, "ELSIF r.active_no = p_no AND p_no > 0 THEN", "ELSIF p_no > 0 THEN"]]],
  ["never back to a rolled-back release", /never lands on/i, [[Q, " AND NOT release_rolled_back(e.active_no) ORDER BY", " ORDER BY"]]],
  ["what was rolled back stays out", /stays out of the next one/i, [[Q, " AND NOT EXISTS (SELECT 1 FROM release_held() h WHERE h.client_id = x.client_id AND h.memory_id = x.memory_id)", ""]]],
  ["a rolled-back release is not tried again", /can't be tried again/i, [[Q, "IF release_rolled_back(p_no) OR EXISTS", "IF false AND EXISTS"]]],
  ["the founder's command is not the Worker's", /Worker can't call it/i, [[Q, "learning_may_dream(), release_now() TO ledger_app;", "learning_may_dream(), release_now(), release_rollback_founder(integer) TO ledger_app;"]]],
  ["no canary without a passed check", /not checked, or that failed/i, [[Q, "IF NOT release_clean(p_no) THEN RAISE EXCEPTION 'RELEASE_NOT_CLEAN: this release has not passed its check on today''s cases' USING ERRCODE = 'check_violation'; END IF;\n  INSERT", "INSERT"]]],
  ["no promotion without a passed check", /not checked, or that failed/i, [[Q, "IF NOT release_clean(p_no) THEN RAISE EXCEPTION 'RELEASE_NOT_CLEAN: this release has not passed its check on today''s cases' USING ERRCODE = 'check_violation'; END IF;\n  m :=", "m :="]]],
  ["every planted detail must be hidden", /not checked, or that failed/i, [[R, "caught === planted.length && ", ""], [Q, "passed = (planted", "true OR passed = (planted"]]],
  ["a lesson with a personal detail fails", /holds a personal detail/i, [[Q, "passed = (planted", "true OR passed = (planted"], [R, " && unclean.length === 0 && wrong", " && wrong"]]],
  ["a failure counts after a pass on the same cases", /stops the promotion, and a later pass/i, [[F, "bool_and(k.passed AND k.lessons = l.n)", "bool_or(k.passed AND k.lessons = l.n)"]]],
  ["a failure is kept beside the pass", /stops the promotion, and a later pass/i, [[F, "release_no, set_version, cases, passed, unclean_lessons);", "release_no, set_version, cases);"], ["src/learning/release-fixes-2.sql", "release_no, set_version, cases, passed, unclean_print);", "release_no, set_version, cases);"]]],
  ["the check says no when either answer is no", /stops the promotion, and a later pass/i, [[R, "bool_and(passed)", "bool_or(passed)"]]],
  ["a new case makes the check out of date", /one more case makes the check/i, [[F, " AND k.set_version = today.set_version AND k.cases = today.cases", ""]]],
  ["a newer set makes the check out of date", /one more case makes the check/i, [[F, " AND k.set_version = today.set_version", ""], [F, "    SELECT coalesce(max(c.set_version), 0) AS set_version", "    SELECT 1 AS set_version"], [F, "AND c.set_version = (SELECT max(v.set_version) FROM lesson_cases v WHERE v.firm_id = c.firm_id AND v.client_id = c.client_id)", "AND c.set_version = 1"]]],
  ["the canary that fails today's cases goes back", /new case the release gets wrong/i, [[Q, "release_checked(r.canary_no) k WHERE NOT k.passed", "release_checked(r.canary_no) k WHERE false"]]],
  ["the release in use that fails today's cases goes back", /new case the release gets wrong/i, [[Q, "release_checked(r.active_no) k WHERE NOT k.passed", "release_checked(r.active_no) k WHERE false"]]],
  ["the lessons are tried together", /silence each other/i, [[R, "suggest(lessons, c.words)?.account", "lessons.map((l) => suggest([l], c.words)?.account).find(Boolean)"]]],
  ["a filter that is down leaves the stop rules", /filter that is down stops/i, [[R, "    console.warn(JSON.stringify({ event: \"release_not_checked\", firm: firmId, error: errorKind(e) }));", "    throw e;"]]],
  ["the check's answer, in the database", /holds a personal detail/i, [[Q, "passed = (planted > 0 AND hidden = planted AND unclean = 0 AND wrong = 0 AND unproven = 0)", "true"]]],
  ["the client's wall", /reach only its own jobs/i, [[Q, "CASE WHEN two THEN", "CASE WHEN false THEN"]]],
  ["the firm's wall", /reach only its own jobs/i, [[Q, "'firm_id = current_setting(''app.firm_id'', true)' ||", "'true' ||"]]],
  ["the keeper's wall, on the releases' own tables", /reads no other firm's row/i, [[Q, "CREATE POLICY keeper_one_firm ON %I FOR ALL TO release_keeper USING (firm_id = current_setting(''app.firm_id'', true)) WITH", "CREATE POLICY keeper_one_firm ON %I FOR ALL TO release_keeper USING (true) WITH"]]],
  ["the keeper's wall, on step 43's tables", /reads no other firm's row/i, [[Q, "USING (firm_id = current_setting(''app.firm_id'', true) AND NOT firm_leaving(firm_id))", "USING (true)"]]],
  ["the keeper's wall, on the paid questions", /reads no other firm's row/i, [[F, "USING (firm_id = current_setting('app.firm_id', true) AND NOT firm_leaving(firm_id))", "USING (true)"]]],
  ["a job is its own client's", /another firm or client can't be asked for/i, [[F, " OR p_job !~ ('^close:' || f || ':' || c || ':\\d{4}-\\d{2}$')", ""]]],
  ["no numbers, no spending", /with no numbers from the founder/i, [[Q, "IF s IS NULL OR learning_spent(m) + p_micros > s.month_budget_micros THEN RETURN false", "IF learning_spent(m) + p_micros > s.month_budget_micros THEN RETURN false"]]],
  ["the budget is a limit", /take the last of it|one that never did/i, [[Q, "learning_spent(m) + p_micros > s.month_budget_micros", "false"]]],
  ["a call that never came back stays counted", /one that never did/i, [[Q, "sum(coalesce(s.micros, r.micros))", "sum(coalesce(s.micros, 0))"]]],
  ["the budget is asked before the model", /model is not asked/i, [["src/learning/model.ts", "if (!(await o.budget.reserve(job.firmId, callId, most)))", "await o.budget.reserve(job.firmId, callId, most); if (false as boolean)"]]],
  ["dreaming stops at a spent budget", /one that never did|never stops a rollback/i, [[F, ">= s.month_budget_micros THEN RETURN 'budget spent'", "< 0 THEN RETURN 'budget spent'"]]],
  ["dreaming stops when nothing passes", /nothing passing stop it/i, [[F, "AND NOT passed THEN RETURN 'nothing passing'", "AND false THEN RETURN 'nothing passing'"]]],
  ["a month's first look-up waits its turn", /first look-up waits/i, [[F, "    PERFORM release_turn();\n", ""]]],
  ["a job keeps which trial it began in", /which trial it began in/i, [[F, "CASE WHEN r.canary_no IS NOT NULL THEN r.n END", "NULL"]]],
  ["a check's answer waits its turn", /waits for a failed check|waits for a promotion/i, [[F, "CREATE TRIGGER release_turn_first BEFORE INSERT ON release_checks FOR EACH ROW EXECUTE FUNCTION release_turn_first();\n", ""]]],
  ["a new test case waits its turn", /waits for a new test case/i, [[F, "CREATE TRIGGER release_turn_first BEFORE INSERT ON lesson_cases FOR EACH ROW EXECUTE FUNCTION release_turn_first();\n", ""]]],
  ["nobody guesses which release was wrong", /nobody guesses/i, [["src/learning/release-fixes-2.sql", "cancelled OR (has <> no AND has <> 0)", "false"]]],
  ["the same report twice is one", /also where the month went on/i, [["src/learning/release-fixes-2.sql", "  IF NOT first AND EXISTS (", "  IF false AND EXISTS ("]]],
  ["a lesson's words wait for the privacy check", /wait for the privacy check/i, [["src/learning/page.ts", "r.shown !== true || ", ""]]],
  ["a later check's finding takes the words away", /takes its words off the page/i, [["src/learning/page.ts", "m.memory_id = ANY (c.unclean_lessons)", "false"]]],
  ["a finding is kept beside another failure", /takes its words off the page/i, [[F, "cases, passed, unclean_lessons);", "cases, passed);"], ["src/learning/release-fixes-2.sql", "cases, passed, unclean_print);", "cases, passed);"]]],
  ["a list of any length fits", /a thousand lessons/i, [["src/learning/release-fixes-2.sql", "cases, passed, unclean_print);", "cases, passed, unclean_lessons);"]]],
  ["the same list in another order is one", /a thousand lessons/i, [["src/learning/release-fixes-2.sql", " ORDER BY i)", ")"]]],
  ["a cancelled trial's release is never blamed", /never blamed/i, [["src/learning/release-fixes-2.sql", "IF cancelled OR (", "IF ("]]],
  ["nothing to take back is said", /nothing to take back/i, [["src/learning/release-fixes-2.sql", "THEN 'not in use' ELSE", "THEN 'more than one' ELSE"]]],
  ["a check that names no lesson counts for all", /doesn't say in which lesson/i, [["src/learning/page.ts", "c.unclean > cardinality(c.unclean_lessons)", "false"]]],
  ["only lessons of that release", /doesn't say in which lesson/i, [["src/learning/page.ts", " AND l.memory_id = m.memory_id", ""]]],
  ["a week the budget stopped is no failed week", /budget let no question through/i, [[F, "AND EXISTS (SELECT 1 FROM learning_spend r", "AND true OR EXISTS (SELECT 1 FROM learning_spend r"]]],
  ["a paid dream that was never saved counts", /never saved counts/i, [[F, "starts_with(q.ask_key, 'dream:')", "false"]]],
  ["a week is one run, however many clients", /nothing passing stop it/i, [[F, "GROUP BY d.dream_id ORDER BY", "GROUP BY d.dream_id, d.client_id ORDER BY"]]],
  ["nothing new, no dream", /no month ended since/i, [["src/learning/budget.ts", "AND e.written_at > coalesce((SELECT max(d.at) FROM dreams d WHERE d.model IS NOT NULL), '-infinity')", ""]]],
  // A person's own yes, and a reviewer's own test case.
  ["sign-off: the Worker can't write one", /can write no sign-off/i, [[Q, "lesson_sign(text, text, text, text, text, text) TO ledger_auth", "lesson_sign(text, text, text, text, text, text) TO ledger_auth, ledger_app"]]],
  ["sign-off: the Worker can't read one", /can write no sign-off/i, [[Q, "REVOKE ALL ON lesson_signoffs, lesson_signoff_uses FROM ledger_app;", ""]]],
  ["sign-off: an ended session", /whoever the session belongs to/i, [[Q, ` AND s."expiresAt" > now()`, ""]]],
  ["sign-off: the firm the session is in", /whoever the session belongs to/i, [[Q, ` AND s."activeOrganizationId" = p_firm`, ""]]],
  ["sign-off: a passkey for what gives the worker something new", /one of that person's own passkeys/i, [[Q, "CHECK ((act IN ('approve', 'try', 'promote')) = (passkey_id IS NOT NULL))", "CHECK (true)"]]],
  ["sign-off: that person's own passkey", /one of that person's own passkeys/i, [[Q, `p."userId" = who AND p."credentialID"`, `p."credentialID"`]]],
  ["sign-off: exactly what was asked", /exactly what was asked/i, [[Q, " AND s.subject = p_subject", ""]]],
  ["sign-off: that act only", /exactly what was asked/i, [[Q, " AND s.act = p_act", ""]]],
  ["sign-off: that client only", /approves no other's/i, [[Q, " AND s.client_id IS NOT DISTINCT FROM p_client", ""]]],
  ["sign-off: five minutes", /exactly what was asked/i, [[Q, " AND s.at > clock_timestamp() - interval '5 minutes'", ""]]],
  ["sign-off: once", /exactly what was asked/i, [[Q, "IF NOT FOUND THEN RAISE EXCEPTION 'SIGNOFF_USED", "IF false THEN RAISE EXCEPTION 'SIGNOFF_USED"]]],
  ["test case: the older ones stay", /holds every older case/i, [[Q, "x.expected_account, x.written_by FROM lesson_cases x WHERE x.set_version = last;", "x.expected_account, x.written_by FROM lesson_cases x WHERE false;"]]],
  ["test case: twice is one", /holds every older case/i, [[Q, "AND x.about = p_about) THEN RETURN 'already'", "AND false) THEN RETURN 'already'"]]],
  ["test case: two at the same moment", /waits for its client's turn/, [[Q, "PERFORM pg_advisory_xact_lock(hashtextextended('lessons:' || f || ':' || c, 43));", ""]]],
  ["test case: a reviewer of this client", /only a reviewer who works on the client adds/i, [[Q, "IF NOT lesson_person(who) THEN", "IF false THEN"]]],
  ["test case: an account the client uses", /only a reviewer who works on the client adds/i, [[Q, "IF p_expected IS NOT NULL AND NOT EXISTS", "IF false AND NOT EXISTS"]]],
  ["test case: never against an older one", /only a reviewer who works on the client adds/i, [[Q, "AND x.words = p_words AND x.expected_account IS DISTINCT FROM p_expected", "AND false"]]],
  // The reviewer's page (test/learning/lessons-api.test.ts), in the Workers runtime.
  ["page: no passkey touch, no yes", /nothing without a touch/i, [[A, "if (!(await d.stepUp.finish(userId, purpose, touch, keys)).ok) return", "if (false) return"]], API],
  ["page: a touch is for one act only", /approves no other/i, [[A, "[firmId, a.act, a.clientId, a.candidateId]", "[firmId, a.act]"]], API],
  ["page: a touch for a trial names the release in use", /approves no other/i, [[A, "[firmId, a.act, a.no, a.over]", "[firmId, a.act, a.no]"]], API],
  ["page: only passkeys the owner confirmed", /owner has not confirmed/i, [[A, "if (!keys.length) return", "if (false) return"]], API],
  ["page: only a reviewer", /only a person who reviews/i, [[A, ' || !may(roles, "review_lessons")', ""]], API],
  ["page: never an AI", /only a person who reviews/i, [[A, 'who.caller.kind !== "human" || ', ""]], API],
  ["page: only one's own clients", /does not work on is answered/i, [[A, " && mine.includes(body.clientId)", ""]], API],
  ["page: only our own page", /another page/i, [[A, 'request.headers.get("origin") !== d.origin', "false"]], API],
  ["page: the firm on the screen", /another page/i, [[A, "if (body?.firmId !== firmId) return", "if (false) return"]], API],
  ["page: a fault is not a refusal", /fault is not called/i, [[A, "if (!say) throw e;", ""]], API],
  ["page: the passkey checked is the one signed with", /nothing without a touch/i, [[A, "await yes(a, String((touch as { id?: unknown } | null)?.id))", "await yes(a)"]], API],
  ["page: a test case is kept as the filter leaves it", /kept as the filter leaves it/i, [[A, "words: cleanWords, expected };", "words, expected };"]], API],
  ["page: no filter, no test case", /kept as the filter leaves it/i, [[A, "if (cleanAbout === null || cleanWords === null) return", "if (false as boolean) return"]], API],
  ["count: three months, not two", /2: a supplier in two months/, [[T, "const MONTHS_NEEDED = 3;", "const MONTHS_NEEDED = 2;"]], COUNT],
  ["count: only months newer than another account's", /3: a supplier that went to two/, [[T, "(j) => !second || j < second.newest", "() => true"]], COUNT],
  ["count: a name cut short", /4: a name the bank cut short/, [["src/typed-tools/cut-short.ts", "line.has(w) || [...line].some((h) => cutShort(h, w))", "line.has(w)"]], COUNT],
  ["count: one word must stand in full", /4: a name the bank cut short/, [["src/typed-tools/cut-short.ts", "words.some((w) => line.has(w)) && ", ""]], COUNT],
  ["count: a number names no supplier", /5: a line that reads like an instruction/, [[T, "/^[a-z]{3,}$/", "/^[a-z0-9]{3,}$/"]], COUNT],
  ["count: the same answer in any order", /7: the same lines/, [[T, " || a.words.length - b.words.length || order(a.words.join(\" \"), b.words.join(\" \"))", ""]], COUNT],
  ["count: forty rows", /at most forty rows/, [[T, "\n    .slice(0, ROWS_MOST)", ""]], COUNT],
  ["count: a pair that adds nothing", /at most forty rows/, [[T, "f.words.length === 1 || !f.words.some(", "true || !f.words.some("]], COUNT],
  ["count: six words at most", /not mine/, [[T, " || words.length > WORDS_MOST", ""]], COUNT],
  ["count: letters and digits only", /not mine/, [[T, " || words.some((w) => !/^[a-z0-9]+$/.test(w))", ""]], COUNT],
  ["count: the AI can't send lines or a firm", /can't answer, another shape/, [["src/learning/count-tool.ts", "z.strictObject", "z.object"]], COUNT],
  ["count: another tool's name", /can't answer, another shape/, [[C, "c.name === tool.name ?", "true ?"]], COUNT],
  ["count: three questions a run", /9: it keeps asking/, [[C, "asks < tool.most ?", "true ?"]], COUNT],
  ["count: stopped when it still asks", /still asks when it can't/, [[C, " || asks >= tool.most) throw", ") throw"]], COUNT],
  ["count: many questions in one turn", /two questions in one turn/, [[C, 'if (asks >= tool.most) return no("No more questions in this run.");', ""]], COUNT],
  ["count: the AI's own turn goes back whole", /one question: it gets/, [[C, 'role: "assistant", content: out.content', 'role: "assistant", content: out.content.filter((c) => c.type === "tool_use")']], COUNT],
  ["count: a skipped tool is counted", /8: it never asks/, [[M, "    if (room) logJob(", "    if (room && said.toolAsks) logJob("]], COUNT],
  ["count: held for every byte", /every byte sent is a token/, [[C, "new TextEncoder().encode(JSON.stringify(r)).length", "Math.ceil(JSON.stringify(r).length / 2)"]], COUNT],
  ["count: held for what the model's side adds", /every byte sent is a token/, [[C, " + ADDED;", ";"]], COUNT],
  ["count: a later turn is held for more", /each turn is reserved/, [[M, "sizeOf(request)", "(ask.system.length + ask.user.length)"]], COUNT],
  ["count: every turn's cost", /each turn is reserved/, [[M, "spent += micros;", "spent = micros;"]], COUNT],
  ["count: the budget before each turn", /can't take the next turn/, [[M, "throw new OverLearningBudget();", "{}"]], COUNT],
  ["count: a long history goes without", /no room for the questions/, [[M, " + ask.tool.most * EACH_QUESTION", ""]], COUNT],
  ["name: one word becomes the whole name", /7: one word becomes the whole name/, [["src/learning/dream.ts", "p.match.length === 1", "false"]], NAME],
  ["name: the AI's own two words stay", /8: two words or more/, [["src/learning/dream.ts", "p.match.length === 1", "p.match.length >= 1"]], NAME],
  ["name: a refused word is not rescued", /9: the name is read/, [["src/learning/dream.ts", 'if (whole && !("why" in w) && p.match.length === 1) {\n      const { jobs } = w;', 'if (p.match.length === 1) {\n      const jobs = items.map((i) => i.job);']], NAME],
  ["name: payment words end it", /1: the showing's own lines/, [[W, " && !AROUND.has(w)", ""]], NAME],
  ["name: a payment word is no name", /6: a word of the lesson/, [[W, " || !partOfAName(word)", ""]], NAME],
  ["name: on every line", /4: lines that go on differently/, [[W, "there.every((w) =>", "there.some((w) =>"]], NAME],
  ["name: a word cut short is the same", /3: a word the bank cut short/, [[W, "(w === longest || cutShort(w, longest))", "w === longest"]], NAME],
  ["name: three words at most", /5: three words at most/, [[W, "const NAME_MOST = 3;", "const NAME_MOST = 9;"]], NAME],
  ["hidden: our own account code is no detail", /1: staging's own lesson/, [[B, '(where === "account" && CHART_CODE.test(before) && after === "[ACCOUNT_NUMBER]")', "false"]], BACK],
  ["hidden: only the mark for an account number is ours", /3b: on our own code/, [[B, ' && after === "[ACCOUNT_NUMBER]"', ""]], BACK],
  ["hidden: the page doesn't pass the words on", /doesn't say in which lesson/i, [["src/learning/page.ts", " || (r.hidden_why as string[]).length) continue;", ") continue;"]]],
  ["hidden: the judge's reason goes with the lesson", /doesn't say in which lesson/i, [["src/learning/page.ts", "judgeWhy: shown ? now.why : null", "judgeWhy: r.judge_why as string | null"]]],
  ["approve: a lesson is tried and read again", /the test before the yes finds a name/, [["src/learning/approve.ts", "if (c.tested && !c.known) await readAgain(deps, books, o.candidateId);", ""]], L],
  ["approve: today's filter reads it again", /today's filter finds a name/, [["src/learning/approve.ts", "if (hidden.length) throw", "if (false as boolean) throw"], ["src/learning/gate.ts", "if (!hidden.length) return had;", "return had;"]], L],
  // Codex's final look, 26 December 2026. In brackets: the number of its finding on the follow-ups.
  ["approve: every refusal comes before the embeddings model (4)", /newer answer shows the opposite|person may not approve|never tested, or it is known already/, [["src/learning/approve.ts", "if (!onlyTheVectorIsMissing(e)) throw e;", ""]], L],
  ["approve: a lesson that is known is not tried again", /never tested, or it is known already/, [["src/learning/approve.ts", "c.tested && !c.known", "c.tested"]], L],
  ["approve: the finding is kept as a no (1)", /finds a name once and then goes down/, [["src/learning/gate.ts", "await keepUnclean(deps.sql, books, candidateId, hidden);", ""]], L],
  ["approve: the finding is kept before the filter is asked again (1)", /finds a name once and then goes down/, [["src/learning/gate.ts", "await keepUnclean(deps.sql, books, candidateId, hidden);", "await keepUnclean(deps.sql, books, candidateId, await hiddenIn(deps.clean, String(was!.lesson)));"]], L],
  ["learning off: nothing of a month is read or kept (2)", /not even read/, [["src/learning/experience.ts", 'if (!(await learningOn(deps.sql, books.firmId))) return "off";', ""]], L],
  ["learning off: another firm's numbers don't count (2)", /not even read/, [["src/learning/budget.ts", "SELECT EXISTS (SELECT 1 FROM learning_settings WHERE firm_id = $1) AND NOT learning_off() AS yes", "SELECT $1::text IS NOT NULL AS yes"]], L],
  ["learning off: the night leaves the firm alone (2)", /left alone the whole night/, [["src/learning/nightly.ts", "if (!(await d.isOn(firmId))) continue;", ""]], "test/learning/wiring.node.ts"],
  ["why: a second trial of the same release (6)", /second trial of the same release that began meanwhile/, [[A, "if (r.trial !== trial) return", "if (false as boolean) return"]], API],
  ["why: a second trial has another number (6)", /second trial of the same release has another number/, [["src/learning/page.ts", "SELECT max(e.n) AS n", "SELECT max(e.release_no) AS n"]]],
  ["the week's gate reads an older pass again", /the week's gate asks today's filter too/, [["src/learning/gate.ts", "if (!hidden.length) return had;", "return had;"]], L],
  ["today's filter reads a release before it is tried", /not tried when today's filter/, [["src/learning/in-worker.ts", "      await today(firmId, o.no);\n      return startCanary", "      return startCanary"]]],
  ["today's filter reads a release before every job gets it", /not given to every job then either/, [["src/learning/in-worker.ts", "      await today(firmId, o.no);\n      return promote", "      return promote"]]],
  ["no filter, no trial", /with no filter to ask/, [["src/learning/releases.ts", '.catch(() => { throw new Error("RELEASE_NOT_CHECKED: the privacy filter could not read this release\'s lessons"); })', ".catch(() => undefined)"]]],
  ["approve: with the filter down nothing is sent", /embeddings model the filter is down|the filter is down/, [["src/learning/approve.ts", 'if (!c?.ok) throw new Error("LESSON_NOT_CHECKED: the privacy filter could not read this lesson or its test cases");', "if (!c?.ok) return { ok: true as const, text };"]], L],
  ["hidden: only a chart code is ours", /3: only a chart code/, [[B, " && CHART_CODE.test(before)", ""]], BACK],
  ["hidden: a name that reads like a person's", /2: a name that reads/, [[B, "before === after ||", 'before === after || where === "name" ||']], BACK],
  ["hidden: a mark over more than one part", /4: a mark that begins/, [[B, "if (!ours || !read) return", "if (!read) return []; if (!ours) return"]], BACK],
  ["hidden: a sentence that isn't ours", /6: a sentence that isn't ours/, [[B, "if (!ours || !read) return", "if (!ours) return []; if (!read) return"]], BACK],
  ["hidden: the filter is down", /8: with the filter down/, [[B, "if (!c.ok) throw new Error(c.say);", "if (!c.ok) return [];"]], BACK],
  ["hidden: refused before the judge", /refused before a judge is paid/, [["src/learning/gate.ts", "codePasses(tried) && hidden.length === 0", "codePasses(tried)"]], L],
  ["hidden: the gate keeps where", /refused before a judge is paid/, [["src/learning/gate.ts", "0n), result, hidden]", "0n), result, []]"]], L],
  ["hidden: no word is kept", /takes no word as a reason/, [[Y, "CHECK (hidden_why <@ %L::text[])", "CHECK (true OR hidden_why <@ %L::text[])"]], L],
  ["hidden: no pass beside a reason", /takes no word as a reason/, [[Y, "cardinality(hidden_why) = 0 OR %s", "true OR %s"]], L],
  ["hidden: the release check says where", /holds a personal detail/, [[R, "unclean.length, [...why].sort(), set", "unclean.length, [], set"]]],
  ["why: only the trial that was refused is described", /another trial that began meanwhile/, [[A, "if (r.canary !== asked) return", "if (false as boolean) return"]], API],
  ["why: worse is said first", /worse, also where minutes are missing/, [[A, "if (worse) return a.critical", "if (false as boolean) return a.critical"]], API],
  ["why: a critical error is named", /a critical error, also/, [[A, "a.critical > 0 ?", "false ?"]], API],
  ["why: its own ended months", /no month finished yet/, [[A, "if (a.jobs < r.needs) return", "if (false as boolean) return"]], API],
  ["why: the others' ended months", /nothing to compare with/, [[A, "if (b.jobs < r.needs) return", "if (false as boolean) return"]], API],
  ["why: its own review minutes", /minutes not known here/, [[A, "if (a.withMinutes < r.needs) return", "if (false as boolean) return"]], API],
  ["why: the others' review minutes", /minutes not known there/, [[A, "if (b.withMinutes < r.needs) return", "if (false as boolean) return"]], API],
  ["count: not in use before the yes", /only when the list of tools/, [["src/learning/dream.ts", "TYPED_TOOLS.some((t) => t.name === countFilings.name)", "true"]], "test/learning/count-tool.node.ts"],
  ["count: only the exact word puts it in use", /only the exact word on/, [["src/learning/tools-in-use.ts", 'env.COUNT_FILINGS === "on"', "env.COUNT_FILINGS"]], "test/learning/tools-in-use.node.ts"],
  ["count: a release names it", /a release says so when the tool is in use/, [["src/learning/releases.ts", "typedTools: tools.map", "typedTools: TYPED_TOOLS.map"]], "test/learning/tools-in-use.node.ts"],
  ["count: production never carries webhooks", /never in production/, [["cloudflare.config.ts", 'WEBHOOKS: onFor("webhooks")', 'WEBHOOKS: bindings.text(production ? "on" : "off")']], "test/learning/tools-in-use.node.ts"],
  ["count: shown on staging only", /never in production/, [["cloudflare.config.ts", 'if (shown.length && mode !== "staging") throw', 'if (false as boolean) throw']], "test/learning/tools-in-use.node.ts"],
  // A second reading, 25 December 2026: the page went on showing a lesson that today's filter had refused.
];

function run(dir, file) {
  return new Promise((done) => {
    const p = spawn("npx", ["vitest", "run", ...(file ? [...(file.endsWith(".node.ts") ? ["--config", "vitest.native.config.ts"] : []), file] : ["--config", "vitest.native.config.ts", "test/learning/releases.node.ts"])], { cwd: dir, env: { ...process.env, NO_COLOR: "1" } });
    let out = "";
    p.stdout.on("data", (x) => (out += x));
    p.stderr.on("data", (x) => (out += x));
    p.on("close", (code) => done({ code, out }));
  });
}
async function one([name, expected, edits, file]) {
  const top = mkdtempSync(join(tmpdir(), "break-44-"));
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
