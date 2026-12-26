// The weekly pipeline report (step 48): firms by segment and stage, and cost per customer by channel against step 41.
// Reads three files and prints Markdown. It sends nothing, writes nothing and calls no model.
//
//   node venture/toolkit/gtm-pipeline/report.mjs [--as-of YYYY-MM-DD]
//
// discovery-tracker.csv  every firm, up to the first talk (step 11's file, with its own checker)
// deals.csv              what happens after the first talk: one row for each stage a firm reaches
// channels.json          numbers only: hours and money for each channel, a state from the list below, step 41's baseline,
//                        and how many people were asked for an introduction. Every label is fixed in this file.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { check as checkTracker } from '../discovery-tracker-check/check.mjs';

export const SEGMENTS = [
  { id: 'local', name: 'Accounting firms near the founder (Pakistan)', profiles: ['local_firm'] },
  { id: 'trades', name: 'US trades and construction owners', profiles: ['hvac_owner', 'plumbing_owner', 'electrical_owner', 'roofing_owner', 'construction_firm'] },
  { id: 'us', name: 'US accounting practices', profiles: ['practice'] },
];

// The report is public, so every word it prints about a channel is written here, never read from a file somebody types
// into. Which first contact belongs to which channel is fixed here too, so that an edit can't move firms between channels.
export const CHANNELS = [
  { id: 'cold', name: 'Cold email and contact forms', tracker: ['email', 'web_form'] },
  { id: 'warm', name: 'People the founder knows', tracker: ['warm_intro'] },
  { id: 'unrecorded', name: 'How we met was not recorded', tracker: ['unknown'] }, // added 26 December 2026 (step 12)
  { id: 'other', name: 'Other first contacts (phone, LinkedIn, communities, Facebook)', tracker: ['phone', 'linkedin', 'community', 'facebook_dm'] },
  { id: 'directory', name: 'AI app directories', tracker: [] },
];
export const STATES = { paused: 'paused', active: 'active', no_plan_yet: 'no plan yet', not_started: 'not started', in_review: 'submitted, in review', listed: 'listed' };
const BASELINE_NAME = 'step 41, cold email, 24 December 2026';
const ELSEWHERE_SOURCE = 'venture/docs/pmf-verdict.md, section 5';

// In order. The first four come from the tracker, the rest from deals.csv.
export const STAGES = [
  { id: 'listed', name: 'Listed' },
  { id: 'contacted', name: 'Contacted' },
  { id: 'replied', name: 'Replied' },
  { id: 'talk', name: 'Talk held' },
  { id: 'trial', name: 'Tried a made-up month' },
  { id: 'pilot', name: 'Pilot agreed' },
  { id: 'signed_month', name: 'First month signed' },
  { id: 'order_form', name: 'Order form signed' },
  { id: 'paying', name: 'Paying' },
];
const CLOSED = 'closed';
const DEAL_STAGES = ['trial', 'pilot', 'signed_month', 'order_form', 'paying', CLOSED];
const STAGE_OF_STATUS = {
  listed: 'listed', sent: 'contacted', replied_yes: 'replied', answered_full: 'replied', answered_partial: 'replied',
  booked: 'replied', no_show: 'replied', held: 'talk', replied_no: 'replied', opted_out: 'replied',
};
const SAID_NO = ['replied_no', 'opted_out'];
// A firm that says no later still had its talk: the date stays, or the yes or no to notes, which is asked at the talk.
const talked = (r) => r.status === 'held' || r.held_date !== '' || (SAID_NO.includes(r.status) && r.consent_notes !== '');
const order = (stage) => STAGES.findIndex((s) => s.id === stage);
const DAY = 86_400_000;
const realDate = (t) => /^\d{4}-\d{2}-\d{2}$/.test(t) && !Number.isNaN(Date.parse(t)) && new Date(t).toISOString().slice(0, 10) === t;

function rowsOf(text) {
  const [head, ...lines] = text.replace(/\r\n/g, '\n').split('\n').filter((l) => l !== '');
  const cols = (head ?? '').split(',');
  return { head, rows: lines.map((l) => Object.fromEntries(l.split(',').map((v, i) => [cols[i], v]))), lines };
}

/** Problems in deals.csv. A message never repeats a cell's value, in case someone typed a name into it. */
export function checkDeals(text, trackerRows, asOf) {
  const { head, rows, lines } = rowsOf(text);
  if (head !== 'deal_id,stage,stage_date') return ['deals.csv: the header must be exactly deal_id,stage,stage_date'];
  const errors = [];
  const known = new Map(trackerRows.map((r) => [r.interview_id, r]));
  const last = new Map();
  rows.forEach((r, i) => {
    const at = `deals.csv row ${i + 2}`;
    const say = (why) => errors.push(`${at}: ${why}`);
    if (lines[i].split(',').length !== 3) return say('needs exactly 3 cells');
    const firm = known.get(r.deal_id);
    if (!firm) return say('deal_id is not a firm in the tracker (value hidden)');
    if (!DEAL_STAGES.includes(r.stage)) return say('stage is not one of the allowed ones (value hidden)');
    if (!realDate(r.stage_date)) return say('stage_date is not a real date');
    if (r.stage_date > asOf) return say('stage_date is after the report date');
    if (r.stage !== CLOSED && !talked(firm)) say('a deal starts after a talk, and the tracker has no talk held with this firm');
    const before = last.get(r.deal_id);
    if (before?.stage === CLOSED) say('this firm is already closed');
    else if (before && r.stage !== CLOSED && order(r.stage) <= order(before.stage)) say('stages must move forward, one row for each');
    else if (r.stage !== CLOSED && order(r.stage) !== (before ? order(before.stage) + 1 : order('trial'))) say('a stage before this one has no row: each is taken in turn');
    if (before && r.stage_date < before.stage_date) say('dates must not go back');
    if (firm.held_date && r.stage_date < firm.held_date) say('stage_date is before the talk');
    last.set(r.deal_id, r);
  });
  return errors;
}

const only = (o, keys) => o !== null && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).every((k) => keys.includes(k));
const count = (n) => Number.isInteger(n) && n >= 0;
const MOST = 99_999;

/** Problems in channels.json. It holds numbers, dates and states from a list. A message never repeats what was typed. */
export function checkChannels(c, asOf) {
  const errors = [];
  const say = (why) => errors.push(`channels.json: ${why}`);
  const cost = (n) => n === null || (Number.isFinite(n) && n >= 0);
  const shape = only(c, ['about', 'hourly_rate_usd', 'hourly_rate_source', 'channels', 'baseline', 'introduction_asks', 'reported_elsewhere'])
    && Array.isArray(c.channels) && Array.isArray(c.introduction_asks)
    && c.channels.every((x) => only(x, ['id', 'hours', 'money_usd', 'state', 'source']))
    && only(c.baseline, ['source', 'contacted', 'replied', 'talk', 'paying', 'known_spend_usd'])
    && c.introduction_asks.every((x) => only(x, ['date', 'count']))
    && only(c.reported_elsewhere, ['as_of', 'warm_introductions', 'engagements_in_talks']);
  if (!shape) return ['channels.json: a part is missing, or it has a field the report does not know (hidden here). Names, labels and notes are fixed in report.mjs and can\'t be typed in'];
  if (!(Number.isFinite(c.hourly_rate_usd) && c.hourly_rate_usd > 0)) say('hourly_rate_usd must be a number above 0');
  else if (c.hourly_rate_usd > 999) say('hourly_rate_usd is above 999 (hidden)');
  c.channels.forEach((x, i) => {
    if (!CHANNELS.some((k) => k.id === x.id)) return say(`channel ${i + 1}: id is not one of the report's channels (value hidden)`);
    if (c.channels.findIndex((y) => y.id === x.id) !== i) say(`channel ${i + 1} has the ID of another channel`);
    for (const k of ['hours', 'money_usd']) if (!cost(x[k])) say(`channel ${i + 1}: ${k} must be a number, 0 or more, or null when nobody recorded it`);
    if (!Object.hasOwn(STATES, x.state)) say(`channel ${i + 1}: state is not one of the allowed ones (value hidden)`);
  });
  for (const k of CHANNELS) if (!c.channels.some((x) => x.id === k.id)) say(`the channel ${k.id} has no row`);
  for (const k of ['contacted', 'replied', 'talk', 'paying']) if (!(Number.isInteger(c.baseline[k]) && c.baseline[k] >= 0)) say(`baseline: ${k} must be a whole number, 0 or more`);
  if (!(Number.isFinite(c.baseline.known_spend_usd) && c.baseline.known_spend_usd >= 0)) say('baseline: known_spend_usd must be a number, 0 or more');
  c.introduction_asks.forEach((x, i) => {
    if (!realDate(x.date)) return say(`introduction_asks ${i + 1}: date is not a real date (value hidden)`);
    if (c.introduction_asks.findIndex((y) => y.date === x.date) !== i) say(`introduction_asks ${i + 1}: there are two entries for one day. Keep one, with that day's whole count`);
    if (x.date > asOf) say(`introduction_asks ${i + 1}: date is after the report date`);
    if (!(Number.isInteger(x.count) && x.count >= 1)) say(`introduction_asks ${i + 1}: count must be a whole number, 1 or more`);
  });
  const e = c.reported_elsewhere;
  if (!realDate(e.as_of) || e.as_of > asOf) say('reported_elsewhere: as_of must be a real date, not after the report date (value hidden)');
  for (const k of ['warm_introductions', 'engagements_in_talks']) if (!count(e[k])) say(`reported_elsewhere: ${k} must be a whole number, 0 or more`);
  // Every number here ends up in a public sum. None of them is ever this large, and a phone number is.
  const numbers = [c.hourly_rate_usd, ...c.channels.flatMap((x) => [x.hours, x.money_usd]), ...Object.values(c.baseline), ...c.introduction_asks.map((x) => x.count), e.warm_introductions, e.engagements_in_talks];
  if (numbers.some((n) => typeof n === 'number' && n > MOST)) say(`a number is too large to be hours, money or a count here (hidden). Nothing above ${MOST} is taken`);
  if (numbers.some((n) => typeof n === 'number' && Math.round(n * 100) !== n * 100 && Math.abs(Math.round(n * 100) - n * 100) > 1e-6)) say('a number has more than two decimal places (hidden)');
  return errors;
}

const problem = (errors) => Object.assign(new Error(errors.join('\n')), { errors });

/** channels.json as text, parsed. Node's own error quotes a piece of the file, so it is replaced by a fixed one. */
export function readChannels(text) {
  try { return JSON.parse(text); } catch { throw problem(['channels.json: it is not valid JSON']); }
}

export function build({ tracker, deals, channels, asOf }) {
  if (!realDate(asOf)) throw problem(['the report date is not a real date']);
  const channelErrors = checkChannels(channels, asOf);
  if (channelErrors.length) throw problem(channelErrors);
  const trackerErrors = checkTracker(tracker);
  if (trackerErrors.length) throw problem(trackerErrors.map((e) => `tracker: ${e}`));
  const firms = rowsOf(tracker).rows;
  firms.forEach((r, i) => {
    for (const c of ['first_sent_date', 'held_date'])
      if (r[c] > asOf) throw problem([`tracker: row ${i + 2} has a ${c} after the report date`]);
  });
  const dealErrors = checkDeals(deals, firms, asOf);
  if (dealErrors.length) throw problem(dealErrors);
  const dealRows = rowsOf(deals).rows;

  const channelOf = new Map();
  for (const c of CHANNELS) for (const t of c.tracker) channelOf.set(t, c.id);

  const all = firms.map((r, i) => {
    const segment = SEGMENTS.find((s) => s.profiles.includes(r.profile));
    if (!segment) throw problem([`tracker: row ${i + 2} belongs to no segment`]);
    const channel = channelOf.get(r.channel);
    if (!channel) throw problem([`tracker: row ${i + 2} came by a first contact that the report has in no channel`]);
    const mine = dealRows.filter((d) => d.deal_id === r.interview_id);
    const moved = mine.filter((d) => d.stage !== CLOSED);
    return {
      id: r.interview_id, segment: segment.id, channel,
      stage: moved.length ? moved.at(-1).stage : talked(r) ? 'talk' : STAGE_OF_STATUS[r.status],
      closed: SAID_NO.includes(r.status) || mine.some((d) => d.stage === CLOSED),
      dates: [r.first_sent_date, r.held_date, ...mine.map((d) => d.stage_date)].filter(Boolean),
      sent: r.first_sent_date, held: r.held_date, moves: mine,
    };
  });

  const segments = SEGMENTS.map((s) => {
    const of = all.filter((f) => f.segment === s.id);
    return {
      ...s,
      now: Object.fromEntries(STAGES.map((g) => [g.id, of.filter((f) => !f.closed && f.stage === g.id).length])),
      closed: of.filter((f) => f.closed).length,
      total: of.length,
    };
  });

  const reached = (list, stage) => list.filter((f) => order(f.stage) >= order(stage)).length;
  const byChannel = CHANNELS.map(({ id, name }) => {
    const { hours, money_usd, state } = channels.channels.find((x) => x.id === id);
    const c = { id, name, state: STATES[state], hours, money_usd };
    const of = all.filter((f) => f.channel === c.id);
    const spent = c.hours === null && c.money_usd === null ? null : (c.hours ?? 0) * channels.hourly_rate_usd + (c.money_usd ?? 0);
    const paying = reached(of, 'paying');
    return {
      ...c, spent, partly: spent !== null && (c.hours === null || c.money_usd === null),
      contacted: reached(of, 'contacted'), replied: reached(of, 'replied'), talk: reached(of, 'talk'), paying,
      cac: paying > 0 && spent !== null ? spent / paying : null,
    };
  });

  // The last full week, Monday to Sunday, before the report's own day. Monday's scheduled run and a run by hand on any
  // later day of that week count the same seven days, so no day is in two different weeks or in none.
  const back = (days) => new Date(Date.parse(asOf) - days * DAY).toISOString().slice(0, 10);
  const sinceMonday = (new Date(asOf).getUTCDay() + 6) % 7;
  const [from, to] = [back(sinceMonday + 7), back(sinceMonday + 1)];
  const inWeek = (d) => d !== '' && d >= from && d <= to;
  const asks = channels.introduction_asks;
  const newest = [...all.flatMap((f) => f.dates), ...asks.map((a) => a.date)].sort().at(-1) ?? null;
  const { contacted: bc, replied: br, talk: bt, paying: bp, known_spend_usd } = channels.baseline;
  const { as_of, warm_introductions, engagements_in_talks } = channels.reported_elsewhere;
  return {
    asOf, from, to, segments, byChannel, baseline: { name: BASELINE_NAME, contacted: bc, replied: br, talk: bt, paying: bp, known_spend_usd }, rate: channels.hourly_rate_usd,
    week: {
      sent: all.filter((f) => inWeek(f.sent)).length,
      asks: asks.filter((a) => inWeek(a.date)).reduce((n, a) => n + a.count, 0),
      talks: all.filter((f) => inWeek(f.held)).length,
      moves: all.flatMap((f) => f.moves).filter((m) => inWeek(m.stage_date)).length,
    },
    undatedTalks: firms.filter((r) => talked(r) && r.held_date === '').length,
    newest, quietDays: newest ? Math.round((Date.parse(asOf) - Date.parse(newest)) / DAY) : null,
    asks: asks.reduce((n, a) => n + a.count, 0),
    elsewhere: { as_of, warm_introductions, engagements_in_talks },
  };
}

const some = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const usd = (n) => `$${n.toFixed(2)}`;
const table = (head, rows) => [head, head.map(() => '---'), ...rows].map((r) => `| ${r.join(' | ')} |`).join('\n');

function spentText(c) {
  if (c.spent === null) return 'Not recorded';
  return c.partly ? `At least ${usd(c.spent)}` : usd(c.spent);
}
function cacText(c) {
  if (c.paying === 0) return 'None won yet';
  if (c.cac === null) return 'Unknown: the cost was not recorded';
  return c.partly ? `At least ${usd(c.cac)}` : usd(c.cac);
}
function againstText(c, base) {
  if (c.id === 'cold') return 'This is the baseline channel';
  if (c.paying === 0) return 'Nothing to compare yet';
  if (base.paying === 0) return `Ahead: step 41 won ${base.paying}`;
  const baseCac = base.known_spend_usd / base.paying;
  if (c.cac === null || c.partly) return 'Cannot say: part of the cost was not recorded';
  return c.cac < baseCac ? 'Cheaper' : 'Not cheaper';
}

export function render(r) {
  const paying = r.byChannel.reduce((n, c) => n + c.paying, 0);
  const contacted = r.byChannel.reduce((n, c) => n + c.contacted, 0);
  const talks = r.byChannel.reduce((n, c) => n + c.talk, 0);
  const b = r.baseline;
  const quiet = r.newest === null ? 'No dated activity at all.'
    : r.quietDays > 7 ? `**Nothing dated has been recorded for ${r.quietDays} days** (last: ${r.newest}). Either nothing happened or the files are behind.`
    : `Last dated activity: ${r.newest}.`;
  const later = STAGES.slice(order('trial'));
  return `# Weekly pipeline report

*Made on ${r.asOf}. "This week" is the last full week, Monday ${r.from} to Sunday ${r.to}; anything dated after it is in the totals now and in a later week's count. Made by \`venture/toolkit/gtm-pipeline/report.mjs\` from the tracker, the deals file and the channel costs; don't edit by hand. Counts only: no firm or person is named. Rehearsals with made-up firms are never counted.*

**${paying} paying ${paying === 1 ? 'customer' : 'customers'}. ${talks} talks held, ${contacted} firms contacted or met.** This week: ${r.week.sent} first messages, ${r.week.asks} people asked for an introduction, ${r.week.talks} talks, ${r.week.moves} deals moved.${r.undatedTalks ? ` ${r.undatedTalks} talk(s) have no date, so they are in no week.` : ''} ${quiet}

## Where each firm is now, by segment and stage

${table(['Stage', ...r.segments.map((s) => s.name)], [
    ...STAGES.map((g) => [g.name, ...r.segments.map((s) => s.now[g.id])]),
    ['Closed (said no, or we stopped)', ...r.segments.map((s) => s.closed)],
    ['**All firms**', ...r.segments.map((s) => `**${s.total}**`)],
  ])}

${later.every((g) => r.segments.every((s) => s.now[g.id] === 0)) && paying === 0 ? 'Every stage after the first talk is empty in every segment.\n\n' : ''}## Cost per customer (CAC) by channel, against step 41

${table(['Channel', 'State', 'Contacted or met', 'Replied or met', 'Talks', 'Paying', 'Known spend', 'CAC', 'Against step 41'], [
    ...r.byChannel.map((c) => [c.name, c.state, c.contacted, c.replied, c.talk, c.paying, spentText(c), cacText(c), againstText(c, b)]),
    [`*Baseline: ${b.name}*`, '', b.contacted, b.replied, b.talk, b.paying, `At least ${usd(b.known_spend_usd)}`, b.paying === 0 ? 'None won' : usd(b.known_spend_usd / b.paying), ''],
  ])}

Spend is the founder's hours at ${usd(r.rate)} an hour, plus money. "At least" means part of the cost was not recorded. ${b.paying === 0 ? '**Step 41 won no customer, so it has no CAC to beat.** The first channel to win a paying customer sets the bar.' : ''}

**People asked for an introduction: ${r.asks === 0 ? 'none recorded' : `${r.asks} in all, ${r.week.asks} this week`}.** An ask is counted on the day the founder asks someone they know to introduce a firm. The firm itself is counted in the tables only once it is met. Asks made before 25 December 2026 were not recorded.

## Reported elsewhere, not counted here

${r.elsewhere.warm_introductions + r.elsewhere.engagements_in_talks === 0 ? '- Nothing.' : `- On ${r.elsewhere.as_of}: ${some(r.elsewhere.warm_introductions, 'warm introduction')} and ${some(r.elsewhere.engagements_in_talks, 'engagement')} in talks, none signed (${ELSEWHERE_SOURCE}). They have no row in the tracker, so they are in no table above.`}

## Assumed by Claude

- A firm counts as a customer when it pays, not when it signs the order form, as in step 41's funnel.
- A booked call, a missed call and any answer all count as "Replied". Someone met through a person the founder knows counts as contacted and replied once the talk is held.
- A manager at a construction company is counted with the trades owners. Step 41 kept that talk apart, with the people the founder knows; here it stays apart by channel.
- A talk with no record of how the founder met the person is counted as a talk, on its own line, and never as a warm introduction.
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
  const i = process.argv.indexOf('--as-of');
  const asOf = i === -1 ? new Date().toISOString().slice(0, 10) : (process.argv[i + 1] ?? '');
  try {
    process.stdout.write(render(build({
      tracker: read('../../evidence/discovery-tracker.csv'), deals: read('./deals.csv'), channels: readChannels(read('./channels.json')), asOf,
    })));
  } catch (e) {
    console.error(`No report was made.\n${e.errors ? e.errors.map((x) => ` - ${x}`).join('\n') : e.stack}`);
    process.exit(1);
  }
}

// Assumed by Claude:
// - One report covers the last full week, Monday to Sunday. Something written down after that week's Monday report is in
//   the totals, and in the week's count only if the report for that week is made again.
// - One ask written under two different days is counted twice. The file can't know; one day has one entry.
// - No real count, hour or amount of money here is above 99,999, no hourly rate is above 999, and none has more than
//   two decimal places. Sums of allowed numbers are printed; three chosen on purpose could still read as a phone number.
// - The consent to notes is asked at the talk, so a firm that said no and has an answer there did have a talk.
// - Eight days with nothing dated is worth a warning. An ask for an introduction is dated activity.
// - Six states are enough for a channel. A new one is added here, with its words, not typed into channels.json.
// - The source of the "reported elsewhere" counts stays step 27's verdict page; if it changes, the words here change.
