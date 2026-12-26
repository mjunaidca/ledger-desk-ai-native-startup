// Run with: node --test venture/toolkit/gtm-pipeline/report.test.mjs
// Made-up rows and made-up costs only, except the three tests that read the committed files. Those three pass for any
// allowed update of channels.json, so that writing down an hour or an ask never stops Monday's report.
// No real person or company appears here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { COLUMNS } from '../discovery-tracker-check/check.mjs';
import { build, render, checkDeals, checkChannels, readChannels, STAGES, CHANNELS, STATES } from './report.mjs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
// The committed cost file, read and checked the way the report does it. This log is public, so if the file is broken
// nothing of it is printed here: the tests that need it fail with one fixed sentence, and the report says which part.
const live = (() => {
  try {
    const c = readChannels(read('./channels.json'));
    return checkChannels(c, '2099-01-01').length ? null : c;
  } catch { return null; }
})();
const committed = () => live ?? assert.fail('channels.json is not valid. Run the report to see which part: nothing of the file is repeated here');
// For anything read from the committed files: says that two things differ, never what they are.
const agree = (a, b, what) => assert.ok(JSON.stringify(a) === JSON.stringify(b), `${what} (values not shown: this log is public)`);
// Fixed costs for the tests. The committed file's hours, money, states and asks change every week.
const channels = {
  hourly_rate_usd: 5,
  channels: [
    { id: 'cold', hours: 5, money_usd: null, state: 'paused' },
    { id: 'warm', hours: null, money_usd: null, state: 'no_plan_yet' },
    { id: 'unrecorded', hours: null, money_usd: null, state: 'no_plan_yet' },
    { id: 'other', hours: null, money_usd: null, state: 'not_started' },
    { id: 'directory', hours: null, money_usd: null, state: 'in_review' },
  ],
  introduction_asks: [],
  baseline: { contacted: 132, replied: 0, talk: 0, paying: 0, known_spend_usd: 25 },
  reported_elsewhere: { as_of: '2026-12-20', warm_introductions: 2, engagements_in_talks: 1 },
};
const NAME = ['Example', 'Person'].join(' ');
const AS_OF = '2027-01-18'; // a Monday: the week it counts is 11 to 17 January
const PHONE = Number(['555', '0100', '199'].join('')); // shaped like a phone number, made here
const HEADER = Object.keys(COLUMNS).join(',');
const DEALS = 'deal_id,stage,stage_date';

const firm = (over = {}) => ({
  interview_id: 'H-001', profile: 'hvac_owner', trade: 'hvac', state: 'FL', role: 'owner', size_band: 'unknown', multi_site: 'unknown',
  offshore: 'n_a', trades_clients_band: 'n_a', channel: 'email', variant: 'plain', status: 'sent', first_sent_date: '2027-01-04',
  follow_ups: '0', booked_date: '', consent_notes: '', consent_recording: '', held_date: '', touches: '1', ...over,
});
const practice = (over) => firm({ interview_id: 'A-001', profile: 'practice', trade: 'accounting', state: 'US_other', offshore: 'unknown', trades_clients_band: 'unknown', ...over });
const met = (over) => firm({ interview_id: 'L-001', profile: 'local_firm', trade: 'accounting', state: 'PK', channel: 'warm_intro', variant: 'n_a', status: 'held', first_sent_date: '', consent_notes: 'yes', held_date: '2027-01-11', ...over });
const tracker = (...rows) => [HEADER, ...rows.map((r) => Object.values(r).join(','))].join('\n') + '\n';
const deals = (...rows) => [DEALS, ...rows].join('\n') + '\n';
const make = (over = {}) => build({ tracker: tracker(firm()), deals: deals(), channels, asOf: AS_OF, ...over });
const paid = ['L-001,trial,2027-01-11', 'L-001,pilot,2027-01-12', 'L-001,signed_month,2027-01-13', 'L-001,order_form,2027-01-13', 'L-001,paying,2027-01-14'];
const refused = (over, words) => assert.throws(() => make(over), (e) => words.test(e.errors.join('\n')));

// --- the real files ---

test("step 41's baseline agrees with its funnel page, and with the December sends in the tracker, whatever happened to them since", () => {
  const funnel = read('../../docs/funnel.md');
  const cells = (name) => funnel.split('\n').find((l) => l.startsWith(`| ${name} |`)).split('|').map((c) => c.trim());
  const both = (name) => Number(cells(name)[2]) + Number(cells(name)[4]);
  const [, , owners, , practices] = cells('Reached with a first message');
  const b = committed().baseline;
  agree([b.contacted, b.replied, b.talk, b.paying], ['Reached with a first message', 'Replied', 'Call', 'Paying'].map(both), "the baseline in channels.json differs from step 41's funnel page");
  assert.ok(funnel.includes(`= **$${b.known_spend_usd}**`), "the baseline's spend in channels.json differs from step 41's funnel page (values not shown: this log is public)");
  // Only the day of the first message and the kind of firm are read: a later reply, a "no" or a talk changes neither.
  const [head, ...lines] = read('../../evidence/discovery-tracker.csv').trim().split('\n');
  const col = (name) => head.split(',').indexOf(name);
  const december = lines.map((l) => l.split(',')).filter((c) => /^2026-12-0[78]$/.test(c[col('first_sent_date')]));
  const ofPractices = december.filter((c) => c[col('profile')] === 'practice').length;
  agree([december.length - ofPractices, ofPractices], [Number(owners), Number(practices)], "the December first messages in the tracker differ from step 41's funnel page");
});

test('the counting itself gives step 41 its numbers: cold firms with no reply, spend from hours', () => {
  const r = make({ tracker: tracker(firm(), firm({ interview_id: 'H-002' }), practice()) });
  const cold = r.byChannel.find((c) => c.id === 'cold');
  assert.deepEqual([cold.contacted, cold.replied, cold.talk, cold.paying, cold.spent], [3, 0, 0, 0, 25]);
  assert.deepEqual(['trades', 'us'].map((id) => r.segments.find((x) => x.id === id).now.contacted), [2, 1]);
});

test('the committed files make a report', () => {
  const text = render(build({ tracker: read('../../evidence/discovery-tracker.csv'), deals: read('./deals.csv'), channels: committed(), asOf: '2099-01-01' }));
  assert.match(text, /# Weekly pipeline report/);
});

test('an ordinary update of the committed costs, states and asks still makes a report', () => {
  const next = structuredClone(committed());
  const of = (id) => next.channels.find((c) => c.id === id);
  of('cold').hours = (of('cold').hours ?? 0) + 1;
  of('cold').money_usd = (of('cold').money_usd ?? 0) + 12;
  Object.assign(of('warm'), { hours: 3, money_usd: 10, state: 'active' });
  next.introduction_asks.push({ date: '2098-12-30', count: 4 });
  const r = build({ tracker: read('../../evidence/discovery-tracker.csv'), deals: read('./deals.csv'), channels: next, asOf: '2099-01-01' });
  for (const id of ['cold', 'warm']) agree(r.byChannel.find((c) => c.id === id).spent, of(id).hours * next.hourly_rate_usd + of(id).money_usd, `the ${id} channel's spend is not hours at the rate plus money`);
  assert.match(render(r), /People the founder knows \| active /);
  assert.doesNotMatch(render(r), /Infinity|NaN|undefined|null/);
});

// --- this file's own output is public too ---

test('the workflow checks the three files with the report before it runs these tests, and shows the report last', () => {
  const steps = read('../../../.github/workflows/pipeline-report.yml');
  const at = (words) => steps.indexOf(words);
  const [check, tests, show] = [at('gtm-pipeline/report.mjs > report.md'), at('node --test venture/toolkit/gtm-pipeline/report.test.mjs'), at('cat report.md >> "$GITHUB_STEP_SUMMARY"')];
  assert.ok(check !== -1 && tests !== -1 && show !== -1, 'one of the three steps is missing');
  assert.ok(check < tests && tests < show, 'the order must be: make the report, test, show the report');
});

test('these tests never print what a broken channels.json holds', { skip: process.env.STEP_48_INSIDE === '1' }, () => {
  const person = ['Avery', 'Example'].join(' ');
  const mail = ['avery', 'example.invalid'].join('@');
  const broken = [
    (s) => s.replace('"contacted": 132', `"contacted": "${person}"`),
    (s) => s.replace('"contacted": 132', `"contacted": "${mail}"`),
    (s) => s.replace('"contacted": 132', `"contacted": ${PHONE}`),
    (s) => s.replace('"known_spend_usd": 25', `"known_spend_usd": "${person}"`),
    (s) => s.replace('"hourly_rate_usd": 5,', `"hourly_rate_usd": ${person},`),
    (s) => `{"note":${mail},${s.slice(1)}`,
    (s) => s.replace('"hourly_rate_usd": 5,', `"hourly_rate_usd": +${PHONE},`),
  ];
  const venture = new URL('../../', import.meta.url).pathname;
  for (const how of broken) {
    const base = mkdtempSync(join(tmpdir(), 'public-48-'));
    for (const p of ['toolkit/gtm-pipeline', 'toolkit/discovery-tracker-check', 'docs/funnel.md', 'evidence/discovery-tracker.csv']) {
      mkdirSync(join(base, 'venture', p, '..'), { recursive: true });
      cpSync(join(venture, p), join(base, 'venture', p), { recursive: true });
    }
    mkdirSync(join(base, '.github/workflows'), { recursive: true });
    cpSync(join(venture, '../.github/workflows/pipeline-report.yml'), join(base, '.github/workflows/pipeline-report.yml'));
    const file = join(base, 'venture/toolkit/gtm-pipeline/channels.json');
    const before = readFileSync(file, 'utf8');
    const after = how(before);
    assert.notEqual(after, before, 'the made-up mistake was not typed in');
    writeFileSync(file, after);
    // NODE_TEST_CONTEXT is cleared so that the inner run is a full run of its own, with its own exit code and output.
    const run = (args) => spawnSync(process.execPath, args, { cwd: base, encoding: 'utf8', env: { ...process.env, STEP_48_INSIDE: '1', NODE_TEST_CONTEXT: undefined } });
    const tests = run(['--test', 'venture/toolkit/gtm-pipeline/report.test.mjs']);
    const report = run(['venture/toolkit/gtm-pipeline/report.mjs', '--as-of', '2027-01-18']);
    for (const r of [tests, report]) {
      const said = r.stdout + r.stderr;
      // Say only which kind of detail got out, never the text around it.
      const out = ['Avery', 'avery', 'example.invalid', String(PHONE)].filter((w) => said.includes(w)).length;
      assert.equal(out, 0, 'a made-up detail typed into channels.json came out in what the tests or the report print');
      assert.ok(r.status !== 0, `a broken channels.json must stop both the tests and the report (mistake ${broken.indexOf(how) + 1}, ${r === tests ? 'tests' : 'report'})`);
    }
  }
});

test('an hourly rate that could carry a phone number in its digits is refused, and not repeated', () => {
  for (const rate of [Number(`0.${PHONE}`), Number(`${String(PHONE).slice(0, 3)}.${String(PHONE).slice(3)}`), 1000, 99_999]) {
    const errors = checkChannels({ ...structuredClone(channels), hourly_rate_usd: rate }, AS_OF);
    assert.ok(errors.length > 0, 'the rate was taken');
    assert.ok(!errors.join(' ').includes(String(rate)) && !errors.join(' ').includes(String(PHONE)), 'the error repeats the rate');
  }
  assert.deepEqual(checkChannels({ ...structuredClone(channels), hourly_rate_usd: 7.25 }, AS_OF), []);
});

// --- cost per customer ---

test('with no paying customer the report says none won yet, never $0 or infinity', () => {
  const r = make();
  assert.equal(r.byChannel[0].cac, null);
  const text = render(r);
  assert.match(text, /None won yet/);
  assert.doesNotMatch(text, /Infinity|NaN|undefined|null/);
});

test('an unrecorded cost is said, and is never treated as zero', () => {
  const text = render(make({ tracker: tracker(met()), deals: deals(...paid) }));
  assert.match(text, /People the founder knows .*Unknown: the cost was not recorded/);
  assert.match(text, /At least \$25\.00/);
});

test('two paying customers: hours at the rate plus money, divided by both', () => {
  const costed = structuredClone(channels);
  Object.assign(costed.channels.find((c) => c.id === 'warm'), { hours: 6, money_usd: 12 });
  const r = make({ tracker: tracker(met(), met({ interview_id: 'L-002' }), met({ interview_id: 'L-003' })), deals: deals(...paid, ...paid.map((d) => d.replace('L-001', 'L-002'))), channels: costed });
  assert.equal(r.byChannel.find((c) => c.id === 'warm').cac, 21);
  assert.match(render(r), /\$21\.00 \| Ahead: step 41 won 0/);
});

test('a signed order form is not a customer until the firm pays', () => {
  const r = make({ tracker: tracker(met()), deals: deals(...paid.slice(0, 4)) });
  assert.equal(r.byChannel.find((c) => c.id === 'warm').paying, 0);
  assert.equal(r.segments.find((s) => s.id === 'local').now.order_form, 1);
});

// --- counting ---

test('each firm is in exactly one stage of one segment', () => {
  const r = make({ tracker: tracker(firm(), firm({ interview_id: 'H-002', status: 'opted_out' }), practice(), met()), deals: deals(paid[0]) });
  for (const s of r.segments) assert.equal(STAGES.reduce((n, g) => n + s.now[g.id], 0) + s.closed, s.total);
  assert.equal(r.segments.find((s) => s.id === 'trades').closed, 1);
  assert.equal(r.segments.reduce((n, s) => n + s.total, 0), 4);
});

test('a firm that said no still counts as contacted and replied', () => {
  const cold = make({ tracker: tracker(firm({ status: 'replied_no' })) }).byChannel[0];
  assert.deepEqual([cold.contacted, cold.replied, cold.talk], [1, 1, 0]);
});

test('a firm that says no after a trial is closed, keeps its talk and its deals, and does not stop the report', () => {
  for (const status of ['replied_no', 'opted_out']) for (const over of [{}, { held_date: '' }]) {
    const r = make({ tracker: tracker(met({ status, ...over })), deals: deals(paid[0], paid[1]) });
    assert.equal(r.segments.find((s) => s.id === 'local').closed, 1);
    assert.deepEqual([r.byChannel.find((c) => c.id === 'warm').talk, r.week.moves], [1, 2]);
  }
  // Without deals it still counts as a talk.
  assert.equal(make({ tracker: tracker(met({ status: 'replied_no' })) }).byChannel.find((c) => c.id === 'warm').talk, 1);
});

test('the week counted is the last full Monday to Sunday, on whichever day the report is made', () => {
  const at = (d, asOf = AS_OF) => make({ asOf, tracker: tracker(firm({ first_sent_date: d })) }).week.sent;
  assert.deepEqual(['2027-01-10', '2027-01-11', '2027-01-17', '2027-01-18'].map((d) => at(d)), [0, 1, 1, 0]);
  // Monday's scheduled run and a run by hand later that week count the same week, so nothing is in two different weeks.
  for (const asOf of ['2027-01-18', '2027-01-19', '2027-01-22', '2027-01-24']) assert.equal(at('2027-01-13', asOf), 1, asOf);
  assert.equal(at('2027-01-13', '2027-01-25'), 0);
  const r = make({ asOf: '2027-01-21' });
  assert.deepEqual([r.from, r.to], ['2027-01-11', '2027-01-17']);
});

test('each day is in exactly one weekly report, also a Monday after 07:30', () => {
  const mondays = ['2027-01-04', '2027-01-11', '2027-01-18'];
  for (const d of ['2027-01-04', '2027-01-08', '2027-01-10', '2027-01-11']) {
    const got = mondays.filter((asOf) => asOf >= d).map((asOf) => make({ asOf, tracker: tracker(met({ held_date: d })) }).week.talks);
    assert.equal(got.reduce((a, b) => a + b, 0), 1, d);
  }
});

test('eight quiet days are flagged, seven are not', () => {
  const at = (d) => render(make({ tracker: tracker(firm({ first_sent_date: d })) }));
  assert.match(at('2027-01-10'), /Nothing dated has been recorded for 8 days/);
  assert.doesNotMatch(at('2027-01-11'), /Nothing dated/);
});

// --- what is refused ---

test('a deal needs a firm we have talked with', () => {
  refused({ deals: deals('H-001,trial,2027-01-11') }, /no talk held/);
  refused({ deals: deals('L-009,trial,2027-01-11') }, /not a firm in the tracker/);
});

test('no stage is skipped: a firm cannot go straight to paying', () => {
  const t = tracker(met());
  refused({ tracker: t, deals: deals('L-001,paying,2027-01-12') }, /each is taken in turn/);
  refused({ tracker: t, deals: deals(paid[0], paid[2]) }, /each is taken in turn/);
});

test('channel costs and the baseline must be numbers, and one ID is one channel', () => {
  const bad = (change, words) => { const c = structuredClone(channels); change(c); refused({ channels: c }, words); };
  bad((c) => (c.channels[1].id = 'cold'), /ID of another channel/);
  for (const hours of ['six', NaN, -1, undefined]) bad((c) => (c.channels[1].hours = hours), /hours must be a number/);
  bad((c) => (c.channels[1].money_usd = '12'), /money_usd must be a number/);
  bad((c) => (c.hourly_rate_usd = '5'), /hourly_rate_usd/);
  bad((c) => (c.baseline.replied = -1), /baseline: replied/);
  bad((c) => (c.baseline.known_spend_usd = null), /known_spend_usd/);
});

// --- nothing typed into channels.json is printed ---

test("a person's or a firm's name typed anywhere in channels.json never reaches the public report or the log", () => {
  const stopped = [
    (c) => (c.channels[1].name = NAME),
    (c) => (c.channels[1].state = NAME),
    (c) => (c.channels[1].id = NAME),
    (c) => (c.channels[1][NAME] = 1),
    (c) => (c.baseline.name = NAME),
    (c) => (c.reported_not_counted = [`Met ${NAME} of Example Books LLC`]),
    (c) => (c.reported_elsewhere.note = NAME),
    (c) => (c.reported_elsewhere.as_of = NAME),
    (c) => c.introduction_asks.push({ date: '2027-01-11', count: 1, who: NAME }),
    (c) => c.introduction_asks.push({ date: NAME, count: 1 }),
    (c) => (c.channels[0].tracker_channels = [NAME]),
  ];
  for (const change of stopped) {
    const c = structuredClone(channels);
    change(c);
    assert.throws(() => make({ channels: c }), (e) => e.errors.length > 0 && !/Example/.test(e.message), String(change));
  }
  // Text in a field the report knows but never prints: the report is made, and the text is not in it.
  const c = structuredClone(channels);
  Object.assign(c, { about: NAME, hourly_rate_source: NAME });
  c.channels.forEach((x) => (x.source = NAME));
  c.baseline.source = NAME;
  assert.doesNotMatch(render(make({ channels: c })), /Example/);
});

test('every label of a channel is one of the fixed ones, and a state comes from the list', () => {
  const r = make();
  assert.deepEqual(r.byChannel.map((c) => c.name), CHANNELS.map((c) => c.name));
  for (const c of r.byChannel) assert.ok(Object.values(STATES).includes(c.state));
  refused({ channels: { ...channels, channels: channels.channels.slice(1) } }, /has no row/);
  for (const broken of [null, [], 'text', { ...channels, channels: null }, { ...channels, channels: [null] }, { ...channels, baseline: undefined }, { ...channels, introduction_asks: {} }])
    refused({ channels: broken }, /a part is missing/);
});

test('which first contact belongs to which channel is fixed in code: a file cannot move firms between channels', () => {
  const inTracker = COLUMNS.channel.source.replace(/[\^$()]/g, '').split('|');
  for (const t of inTracker) assert.equal(CHANNELS.filter((c) => c.tracker.includes(t)).length, 1, t);
  const swapped = structuredClone(channels);
  swapped.channels[0].tracker_channels = ['warm_intro'];
  swapped.channels[1].tracker_channels = ['email', 'web_form'];
  refused({ channels: swapped }, /a part is missing/);
  const r = make({ tracker: tracker(firm(), met()) });
  assert.deepEqual(['cold', 'warm'].map((id) => r.byChannel.find((c) => c.id === id).contacted), [1, 1]);
});

test('a talk with no record of how the founder met the person is not counted as someone they know', () => {
  const r = make({ tracker: tracker(met({ channel: 'unknown' })) });
  assert.deepEqual(['warm', 'unrecorded'].map((id) => r.byChannel.find((c) => c.id === id).talk), [0, 1]);
});

// --- asking for an introduction ---

test('people asked for an introduction are counted on the day of the ask, before any talk', () => {
  const asked = { ...channels, introduction_asks: [{ date: '2027-01-05', count: 3 }, { date: '2027-01-12', count: 6 }, { date: '2027-01-14', count: 4 }] };
  const r = make({ channels: asked });
  assert.deepEqual([r.asks, r.week.asks], [13, 10]);
  assert.match(render(r), /10 people asked for an introduction/);
  assert.match(render(r), /People asked for an introduction: 13 in all, 10 this week/);
  assert.match(render(make()), /People asked for an introduction: none recorded/);
  // An ask is dated activity: with it the week is not quiet.
  const old = tracker(firm({ first_sent_date: '2026-12-01' }));
  assert.match(render(make({ tracker: old })), /Nothing dated has been recorded/);
  assert.doesNotMatch(render(make({ tracker: old, channels: asked })), /Nothing dated has been recorded/);
});

test('one day has one entry of asks, so the same ask is not counted twice', () => {
  const twice = { ...channels, introduction_asks: [{ date: '2027-01-17', count: 1 }, { date: '2027-01-17', count: 1 }] };
  refused({ channels: twice }, /two entries for one day/);
  const once = { ...channels, introduction_asks: [{ date: '2027-01-17', count: 2 }] };
  // Sunday's asks are in Monday's report and in a run by hand on Tuesday, as the same week; the next Monday's week no longer has them.
  assert.deepEqual(['2027-01-18', '2027-01-19', '2027-01-25'].map((asOf) => make({ asOf, channels: once }).week.asks), [2, 2, 0]);
});

test('a number shaped like a phone number is refused wherever it is typed, and not repeated', () => {
  const places = [
    (c) => c.introduction_asks.push({ date: '2027-01-12', count: PHONE }),
    (c) => (c.channels[0].hours = PHONE),
    (c) => (c.channels[1].money_usd = PHONE),
    (c) => (c.hourly_rate_usd = PHONE),
    (c) => (c.baseline.contacted = PHONE),
    (c) => (c.baseline.known_spend_usd = PHONE),
    (c) => (c.reported_elsewhere.warm_introductions = PHONE),
  ];
  for (const change of places) {
    const c = structuredClone(channels);
    change(c);
    assert.throws(() => make({ channels: c }), (e) => /too large/.test(e.message) && !e.message.includes(String(PHONE)), String(change));
  }
});

test('an error about the tracker names the row, never what the row says', () => {
  const said = (over) => { try { make({ tracker: tracker(firm(over)) }); } catch (e) { return e.message; } return ''; };
  const wrongDay = said({ first_sent_date: '2027-02-30' });
  assert.match(wrongDay, /row 2, first_sent_date: not a real calendar date/);
  assert.doesNotMatch(wrongDay, /2027-02-30/);
  const future = said({ first_sent_date: '2027-01-19' });
  assert.match(future, /row 2 has a first_sent_date after the report date/);
  assert.doesNotMatch(future, /H-001/);
});

test('an ask needs a real date that is not in the future and a whole number of people', () => {
  const ask = (a, words) => refused({ channels: { ...channels, introduction_asks: [a] } }, words);
  ask({ date: '2027-01-19', count: 1 }, /after the report date/);
  ask({ date: '2027-02-30', count: 1 }, /not a real date/);
  for (const count of [0, 1.5, '3', null]) ask({ date: '2027-01-11', count }, /count must be a whole number/);
  refused({ channels: { ...channels, reported_elsewhere: { as_of: '2026-12-20', warm_introductions: -1, engagements_in_talks: 1 } } }, /warm_introductions must be/);
  refused({ channels: { ...channels, channels: channels.channels.map((c) => ({ ...c, state: 'busy' })) } }, /state is not one of/);
});

test('the same stage twice, a step back, and a move after closing are refused', () => {
  const t = tracker(met());
  refused({ tracker: t, deals: deals(paid[0], paid[0]) }, /move forward/);
  refused({ tracker: t, deals: deals(paid[0], paid[1], 'L-001,trial,2027-01-13') }, /move forward/);
  refused({ tracker: t, deals: deals('L-001,closed,2027-01-12', 'L-001,pilot,2027-01-13') }, /already closed/);
});

test('dates in the future, before the talk or not real are refused', () => {
  const t = tracker(met());
  refused({ tracker: t, deals: deals('L-001,trial,2027-01-19') }, /after the report date/);
  refused({ tracker: t, deals: deals('L-001,trial,2027-01-10') }, /before the talk/);
  refused({ tracker: t, deals: deals('L-001,trial,2027-02-30') }, /not a real date/);
  refused({ tracker: tracker(firm({ first_sent_date: '2027-01-19' })) }, /after the report date/);
  refused({ asOf: 'tomorrow' }, /not a real date/);
});

test('a name typed into the deals file is refused and never repeated', () => {
  const errors = checkDeals(deals('Example Air LLC,trial,2027-01-11', 'L-001,Example Person,2027-01-11'), [met()], AS_OF);
  assert.equal(errors.length, 2);
  assert.doesNotMatch(errors.join(), /Example/);
});

test('a broken tracker stops the report', () => refused({ tracker: tracker(firm({ state: 'Texas' })) }, /tracker: row 2, state/));
