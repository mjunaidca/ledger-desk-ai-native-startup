// Breaks each guard of the weekly report on purpose, one at a time in a throwaway copy, and checks that a test fails for it.
// node venture/toolkit/gtm-pipeline/break-guards.mjs
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const VENTURE = new URL('../../', import.meta.url).pathname;
const R = 'toolkit/gtm-pipeline/report.mjs';
const T = 'toolkit/discovery-tracker-check/check.mjs';
const J = 'toolkit/gtm-pipeline/channels.json';
const BREAKS = [
  ['No customer: divide anyway', R, 'cac: paying > 0 && spent !== null ? spent / paying : null', 'cac: spent / paying'],
  ['Cost not divided by customers', R, '? spent / paying : null', '? spent : null'],
  ['Unrecorded cost treated as 0', R, 'c.hours === null && c.money_usd === null ? null : ', ''],
  ['Order form counted as a customer', R, "const paying = reached(of, 'paying');", "const paying = reached(of, 'order_form');"],
  ['Deal without a talk accepted', R, 'r.stage !== CLOSED && !talked(firm)', 'false'],
  ['A firm that says no after a trial stops the report', R, "const talked = (r) => r.status === 'held' || r.held_date !== '' || (SAID_NO.includes(r.status) && r.consent_notes !== '');", "const talked = (r) => r.status === 'held';"],
  ['Its undated talk is forgotten', R, " || (SAID_NO.includes(r.status) && r.consent_notes !== '')", ''],
  ['Its talk is not counted', R, "talked(r) ? 'talk' : ", ''],
  ['The tracker forbids its talk date', T, "!['held', 'replied_no', 'opted_out'].includes(r.status)", "r.status !== 'held'"],
  ['The tracker takes a talk date for any status', T, "!['held', 'replied_no', 'opted_out'].includes(r.status) && ", 'false && '],
  ['Unknown firm accepted', R, "if (!firm) return say('deal_id is not a firm in the tracker (value hidden)');", 'if (!firm) return;'],
  ['Stages may repeat or go back', R, 'order(r.stage) <= order(before.stage)', 'false'],
  ['A stage may be skipped', R, "order(r.stage) !== (before ? order(before.stage) + 1 : order('trial'))", 'false'],
  ['Straight to paying', R, ": order('trial'))", ': order(r.stage))'],
  ['Move after closing accepted', R, 'before?.stage === CLOSED', 'false'],
  ['Future deal date accepted', R, 'r.stage_date > asOf', 'false'],
  ['Date before the talk accepted', R, 'firm.held_date && r.stage_date < firm.held_date', 'false'],
  ['Future tracker date accepted', R, 'if (r[c] > asOf)', 'if (false)'],
  ['Error repeats the typed value', R, "'deal_id is not a firm in the tracker (value hidden)'", '`deal_id ${r.deal_id} is not a firm`'],
  ['Tracker not checked', R, 'if (trackerErrors.length)', 'if (false)'],
  ['A firm that said no is not closed', R, 'closed: SAID_NO.includes(r.status) || ', 'closed: '],
  ['The week includes the day of the report', R, '[back(7), back(1)]', '[back(6), back(0)]'],
  ['A week of eight days', R, '[back(7), back(1)]', '[back(8), back(1)]'],
  ['Quiet weeks not flagged', R, 'r.quietDays > 7', 'false'],
  ['Two channels with one ID', R, 'c.channels.findIndex((y) => y.id === x.id) !== i', 'false'],
  ['Hours that are not a number', R, 'if (!cost(x[k]))', 'if (false)'],
  ['An hourly rate that is not a number', R, '!(Number.isFinite(c.hourly_rate_usd) && c.hourly_rate_usd > 0)', 'false'],
  ['A baseline count that is not a number', R, '!(Number.isInteger(c.baseline[k]) && c.baseline[k] >= 0)', 'false'],
  ['A baseline cost that is not a number', R, '!(Number.isFinite(c.baseline.known_spend_usd) && c.baseline.known_spend_usd >= 0)', 'false'],
  ['A name typed into a new field of channels.json is let through', R, 'if (!shape) return [', 'if (false) return ['],
  ['A name as a channel state is printed', R, 'if (!Object.hasOwn(STATES, x.state)) say(', 'if (false) say('],
  ['A channel with no row', R, 'if (!c.channels.some((x) => x.id === k.id)) say(', 'if (false) say('],
  ['One first contact in two channels', R, "tracker: ['warm_intro'] }", "tracker: ['warm_intro', 'email'] }"],
  ['A first contact in no channel', R, "'community', 'facebook_dm'] }", "'community'] }"],
  ['An ask dated after the report', R, 'if (x.date > asOf) say(', 'if (false) say('],
  ['An ask without a real date', R, 'if (!realDate(x.date)) return say(', 'if (false) return say('],
  ['An ask for half a person', R, '!(Number.isInteger(x.count) && x.count >= 1)', 'false'],
  ['Every ask counted in this week', R, 'asks: asks.filter((a) => inWeek(a.date)).reduce(', 'asks: asks.reduce('],
  ['An ask is not dated activity', R, ', ...asks.map((a) => a.date)]', ']'],
  ['A count reported elsewhere that is not a number', R, 'if (!count(e[k])) say(', 'if (false) say('],
  ...[['replies', '"replied": 0'], ['talks', '"talk": 0'], ['customers', '"paying": 0']].map(([n, from]) => [`The baseline's ${n} differ from step 41's page`, J, from, from.replace('0', '1')]),
];
// Not breaks: what the founder writes into channels.json in an ordinary week. Every test must still pass,
// because the workflow runs the tests before it makes Monday's report.
const ORDINARY = [
  ['One more hour on the cold channel', J, '"id": "cold", "hours": 5,', '"id": "cold", "hours": 6,'],
  ['Hours and money for the people the founder knows', J, '"id": "warm", "hours": null, "money_usd": null,', '"id": "warm", "hours": 4, "money_usd": 20,'],
  ['A channel becomes active', J, '"state": "no_plan_yet"', '"state": "active"'],
  ['Ten people asked for an introduction', J, '"introduction_asks": []', '"introduction_asks": [{ "date": "2026-12-28", "count": 10 }]'],
];

const run = (name, file, from, to, keep = false) => {
  const dir = mkdtempSync(join(tmpdir(), 'break-48-'));
  for (const p of ['toolkit/gtm-pipeline', 'toolkit/discovery-tracker-check', 'docs/funnel.md', 'evidence/discovery-tracker.csv']) {
    mkdirSync(join(dir, p, '..'), { recursive: true });
    cpSync(join(VENTURE, p), join(dir, p), { recursive: true });
  }
  if (file) {
    const text = readFileSync(join(dir, file), 'utf8');
    if (text.split(from).length !== 2) return { name, ok: false, why: `the text to break is not in ${file} exactly once` };
    writeFileSync(join(dir, file), text.replace(from, () => to));
  }
  const { stdout } = spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'toolkit/gtm-pipeline/report.test.mjs', 'toolkit/discovery-tracker-check/check.test.mjs'], { cwd: dir, encoding: 'utf8' });
  const failed = [...stdout.matchAll(/^\s*not ok \d+ - (.*)$/gm)].map((m) => m[1]);
  const passed = Number(/^# pass (\d+)/m.exec(stdout)?.[1] ?? 0);
  return { name, ok: file && !keep ? failed.length > 0 && passed > 0 : failed.length === 0 && passed > 0, why: failed.join('; ') || `${passed} tests pass` };
};

const whole = run('Nothing broken');
const results = BREAKS.map((b) => run(...b));
console.log(`${whole.ok ? 'ALL PASS' : 'FAILING '} | ${whole.name} | ${whole.why}`);
for (const r of results) console.log(`${r.ok ? 'NOTICED ' : 'MISSED  '} | ${r.name} | ${r.why}`);
const noticed = results.filter((r) => r.ok).length;
console.log(`${noticed} of ${results.length} broken guards made a test fail`);
const ordinary = ORDINARY.map((b) => run(...b, true));
for (const r of ordinary) console.log(`${r.ok ? 'STILL OK' : 'STOPPED '} | ${r.name} | ${r.why}`);
const fine = ordinary.filter((r) => r.ok).length;
console.log(`${fine} of ${ordinary.length} ordinary updates left every test passing`);
process.exit(whole.ok && noticed === results.length && fine === ordinary.length ? 0 : 1);

// Assumed by Claude:
// - Any failing test counts, as long as others still pass; the list says which.
