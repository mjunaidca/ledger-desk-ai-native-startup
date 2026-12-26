// Run with: node --test venture/toolkit/discovery-tracker-check/check.test.mjs
// Synthetic rows only. No real person or company appears here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { check, COLUMNS } from './check.mjs';

const HEADER = Object.keys(COLUMNS).join(',');
const row = (over = {}) => {
  const base = {
    interview_id: 'H-001', profile: 'hvac_owner', trade: 'hvac', state: 'FL', role: 'owner',
    size_band: '5-9', multi_site: 'no', offshore: 'n_a', trades_clients_band: 'n_a',
    channel: 'phone', variant: 'plain', status: 'booked', first_sent_date: '2026-12-08',
    follow_ups: '1', booked_date: '2026-12-10', consent_notes: '', consent_recording: '', held_date: '', touches: '2',
  };
  return Object.values({ ...base, ...over }).join(',');
};
const file = (...rows) => `${HEADER}\n${rows.join('\n')}\n`;

// --- the files as they are ---

test('the committed tracker passes', () => {
  const text = readFileSync(new URL('../../evidence/discovery-tracker.csv', import.meta.url), 'utf8');
  assert.deepEqual(check(text), []);
});

test('well-formed synthetic rows pass: an owner booked, a practice held, a firm only listed', () => {
  const practice = row({
    interview_id: 'A-001', profile: 'practice', trade: 'accounting', state: 'US_other', role: 'partner',
    size_band: '1-4', offshore: 'no', trades_clients_band: '5-9', channel: 'linkedin', variant: 'video',
    status: 'held', consent_notes: 'yes', consent_recording: 'no', held_date: '2026-12-11',
  });
  const listed = row({ interview_id: 'P-001', profile: 'plumbing_owner', trade: 'plumbing', status: 'listed', first_sent_date: '', follow_ups: '0', booked_date: '', touches: '0' });
  assert.deepEqual(check(file(row(), practice, listed)), []);
});

test('an empty file is refused with a true message', () => {
  assert.deepEqual(check(''), ['file is empty: the header row is missing']);
});

// --- guard 1: nowhere for personal details to go ---

test('no column name can hold a name, email, phone or company name', () => {
  for (const col of Object.keys(COLUMNS)) {
    assert.doesNotMatch(col, /name|email|phone_number|contact|company|firm_name|website|address/);
  }
});

test('an extra "company" column is refused, and the error does not repeat the header', () => {
  const errors = check(`${HEADER},company\n${row()},Acme Cooling\n`);
  assert.match(errors[0], /header must be exactly/);
  assert.doesNotMatch(errors[0], /company|Acme/);
});

test('an email address in a cell is refused', () => {
  assert.equal(check(file(row({ channel: 'someone@example.com' }))).length, 1);
});

test('a phone number in the ID column is refused, and the error does not repeat it', () => {
  const errors = check(file(row({ interview_id: '555-0100' })));
  assert.equal(errors.length, 1);
  assert.doesNotMatch(errors[0], /555/);
});

test('a name typed into the role column is refused, and the error does not repeat it', () => {
  const errors = check(file(row({ role: 'Jane the owner' })));
  assert.equal(errors.length, 1);
  assert.doesNotMatch(errors[0], /Jane/);
});

test('a comma inside a value (a free-text note) is refused', () => {
  assert.match(check(`${HEADER}\n${row()},called back, nice guy\n`)[0], /cells, expected/);
});

test('a variant other than plain, video, tip_video or guide is refused', () => {
  assert.equal(check(file(row({ variant: 'long_video' }))).length, 1);
});

test('a third follow-up is refused (outreach.md allows at most 2)', () => {
  assert.equal(check(file(row({ follow_ups: '3', touches: '4' }))).length, 1);
});

// --- guard 2: rows that would make the step 12 counts wrong ---

test('the same firm on two rows is refused (it would be counted twice)', () => {
  const errors = check(file(row(), row()));
  assert.equal(errors.length, 1);
  assert.match(errors[0], /already on row 2/);
});

test('a plumber filed under the HVAC kill-rule group is refused', () => {
  assert.match(check(file(row({ trade: 'plumbing' })))[0], /does not fit profile/);
});

test('an ID prefix that disagrees with the profile is refused', () => {
  const errors = check(file(row({ interview_id: 'P-001' })));
  assert.match(errors[0], /does not match profile/);
});

test('a date that is not on the calendar is refused', () => {
  assert.match(check(file(row({ first_sent_date: '2026-12-45' })))[0], /not a real calendar date/);
});

test('"booked" without a booked date is refused', () => {
  assert.match(check(file(row({ booked_date: '' })))[0], /needs booked_date/);
});

test('"sent" without a sent date is refused', () => {
  assert.match(check(file(row({ status: 'sent', first_sent_date: '', booked_date: '' })))[0], /needs first_sent_date/);
});

test('"held" without a consent answer is refused', () => {
  assert.match(check(file(row({ status: 'held', held_date: '2026-12-11' })))[0], /status held needs consent_notes/);
});

test('an owner row with practice-only fields filled is refused', () => {
  assert.match(check(file(row({ offshore: 'yes' })))[0], /must be n_a for profile hvac_owner/);
});

// --- dates in order (found by the Codex review, 7 December 2026: a row held before it was booked or sent passed) ---

test('a booking dated before the first message is refused', () => {
  assert.match(check(file(row({ first_sent_date: '2026-12-08', booked_date: '2026-12-07' })))[0], /booked_date is before first_sent_date/);
});

test('a conversation held before its booking or its first message is refused (the Codex counterexample)', () => {
  const errors = check(file(row({
    status: 'held', first_sent_date: '2026-12-07', booked_date: '2026-12-06', held_date: '2026-12-05',
    consent_notes: 'yes', consent_recording: 'no',
  })));
  assert.ok(errors.some((e) => /held_date is before/.test(e)));
});

test('dates in order pass: sent, booked the next day, held two days later', () => {
  assert.deepEqual(check(file(row({
    status: 'held', first_sent_date: '2026-12-07', booked_date: '2026-12-08', held_date: '2026-12-10',
    consent_notes: 'yes', consent_recording: 'no',
  }))), []);
});

// --- added 7 December 2026 (step 12): the guide group and the touches count ---

test('the guide group is allowed', () => {
  assert.deepEqual(check(file(row({ variant: 'guide' }))), []);
});

test('a listed firm with touches is refused (it was contacted, so it is not just listed)', () => {
  const listed = row({ status: 'listed', first_sent_date: '', follow_ups: '0', booked_date: '', touches: '1' });
  assert.match(check(file(listed))[0], /status listed must have/);
});

test('touches fewer than the first message plus follow-ups are refused (reach per 100 touches would be overstated)', () => {
  assert.match(check(file(row({ follow_ups: '2', touches: '2' })))[0], /touches must count/);
});

test('free text in touches is refused', () => {
  assert.equal(check(file(row({ touches: 'many' }))).length, 1);
});

// --- added 9 December 2026 (step 12): roofing owners and Facebook messages ---
// The Facebook experiment adds roofing owners as their own profile, reported apart
// from the HVAC kill-rule group, and a channel for a Facebook message sent by hand.

const roofer = (over = {}) => row({
  interview_id: 'R-001', profile: 'roofing_owner', trade: 'roofing', channel: 'facebook_dm',
  status: 'sent', follow_ups: '0', booked_date: '', touches: '1', ...over,
});

test('a roofing owner first reached by a Facebook message passes', () => {
  assert.deepEqual(check(file(roofer())), []);
});

test('an HVAC firm first reached by a Facebook message passes', () => {
  assert.deepEqual(check(file(row({ channel: 'facebook_dm' }))), []);
});

test('a roofer filed under the HVAC kill-rule group is refused', () => {
  assert.deepEqual(check(file(row({ trade: 'roofing' }))), ['row 2: trade roofing does not fit profile hvac_owner']);
});

test('an HVAC firm filed under the roofing profile is refused', () => {
  assert.deepEqual(check(file(roofer({ trade: 'hvac' }))), ['row 2: trade hvac does not fit profile roofing_owner']);
});

test('a roofer ID on an HVAC row is refused', () => {
  assert.deepEqual(check(file(row({ interview_id: 'R-001' }))), ['row 2: interview_id R-001 does not match profile hvac_owner']);
});

test('a channel that is not on the list is still refused, and the error does not repeat it', () => {
  assert.deepEqual(check(file(row({ channel: 'whatsapp' }))), ['row 2, channel: value not allowed (value hidden in case it is personal)']);
});

test('an ID letter that is not on the list is still refused', () => {
  assert.deepEqual(check(file(row({ interview_id: 'X-001' }))), ['row 2, interview_id: value not allowed (value hidden in case it is personal)']);
});

// --- added 11 December 2026 (step 12): local accounting firms and a construction company, met by warm introduction ---
// The founder decided that talks with local accounting firms (10 December) and with a small US construction
// and remodeling company (11 December) count toward step 12's interviews, reported beside profile 4 and the
// owner profiles, never in them. They came through people the founder knows, not the outreach lists, so they
// have no outreach group and no first-message or booking date, and a talk whose day isn't remembered may have
// no held_date. The rows below are shaped like INT-01 to INT-05; synthetic, like every row in this file.

const WARM_DATES = 'row 2: a warm_intro or unknown row has no first_sent_date, booked_date or follow_ups (it is not cold outreach)';
const PK_RULE = 'row 2: state PK is for local_firm rows only, and a local_firm row needs state PK';
const GROUP_RULE = 'row 2: variant n_a goes with channel warm_intro or unknown, and only with them';

const localFirm = (over = {}) => row({
  interview_id: 'L-001', profile: 'local_firm', trade: 'accounting', state: 'PK', role: 'unknown',
  size_band: 'unknown', multi_site: 'unknown', channel: 'warm_intro', variant: 'n_a', status: 'held',
  first_sent_date: '', follow_ups: '0', booked_date: '', consent_notes: 'yes', consent_recording: '',
  held_date: '', touches: '1', ...over,
});
const builder = (over = {}) => row({
  interview_id: 'C-001', profile: 'construction_firm', trade: 'construction_and_remodeling', state: 'US_unknown',
  role: 'manager', size_band: 'unknown', multi_site: 'unknown', channel: 'warm_intro', variant: 'n_a', status: 'held',
  first_sent_date: '', follow_ups: '0', booked_date: '', consent_notes: 'yes', consent_recording: '',
  held_date: '', touches: '1', ...over,
});

test('a local accounting firm met by warm introduction, its day not remembered, passes (like INT-01 to INT-03)', () => {
  assert.deepEqual(check(file(localFirm())), []);
});

test('a dated warm-introduction talk passes (like INT-04, held on 9 December)', () => {
  assert.deepEqual(check(file(localFirm({ interview_id: 'L-004', held_date: '2026-12-09' }))), []);
});

test('a construction and remodeling company\'s manager, state not in the notes, passes (like INT-05)', () => {
  assert.deepEqual(check(file(builder())), []);
});

test('a warm introduction to an HVAC owner passes, with its day', () => {
  assert.deepEqual(check(file(row({
    channel: 'warm_intro', variant: 'n_a', status: 'held', first_sent_date: '', follow_ups: '0', booked_date: '',
    consent_notes: 'yes', held_date: '2026-12-15', touches: '1',
  }))), []);
});

test('a local firm filed as a US practice is refused (it would count in profile 4)', () => {
  assert.deepEqual(check(file(row({
    interview_id: 'A-001', profile: 'practice', trade: 'accounting', state: 'PK', offshore: 'unknown', trades_clients_band: 'unknown',
  }))), [PK_RULE]);
});

test('a local firm given a US state is refused', () => {
  assert.deepEqual(check(file(localFirm({ state: 'FL' }))), [PK_RULE]);
});

test('a local firm ID on a US practice row is refused', () => {
  assert.deepEqual(check(file(row({
    interview_id: 'L-001', profile: 'practice', trade: 'accounting', state: 'US_other', offshore: 'unknown', trades_clients_band: 'unknown',
  }))), ['row 2: interview_id L-001 does not match profile practice']);
});

test('a construction company filed under the HVAC kill-rule group is refused', () => {
  assert.deepEqual(check(file(row({ trade: 'construction_and_remodeling' }))), ['row 2: trade construction_and_remodeling does not fit profile hvac_owner']);
});

test('an HVAC firm filed under the construction profile is refused', () => {
  assert.deepEqual(check(file(builder({ trade: 'hvac' }))), ['row 2: trade hvac does not fit profile construction_firm']);
});

test('a cold-outreach row with no outreach group is refused', () => {
  assert.deepEqual(check(file(row({ variant: 'n_a' }))), [GROUP_RULE]);
});

test('a warm introduction that claims an outreach group is refused (it would count in that group\'s rates)', () => {
  assert.deepEqual(check(file(localFirm({ variant: 'guide' }))), [GROUP_RULE]);
});

test('a warm introduction with a first-message date, a booking date or a follow-up is refused (it would enter the reply and booking rates)', () => {
  for (const over of [{ first_sent_date: '2026-12-08' }, { booked_date: '2026-12-09' }, { follow_ups: '1', touches: '2' }]) {
    assert.deepEqual(check(file(localFirm(over))), [WARM_DATES]);
  }
});

test('a cold-outreach talk with no held_date is still refused', () => {
  assert.deepEqual(check(file(row({ status: 'held', consent_notes: 'yes' }))), [
    'row 2: status held needs held_date (only a warm_intro or unknown talk may leave it empty, when its day is not remembered)',
  ]);
});

test('a warm-introduction talk still needs a consent answer', () => {
  assert.deepEqual(check(file(localFirm({ consent_notes: '' }))), ['row 2: status held needs consent_notes (yes or no)']);
});

test('a local firm answers no practice-only questions, and the error names its profile', () => {
  assert.deepEqual(check(file(localFirm({ offshore: 'yes' }))), ['row 2: offshore and trades_clients_band must be n_a for profile local_firm (practices only)']);
});

test('a city in the state column is refused, and the error does not repeat it', () => {
  const errors = check(file(localFirm({ state: 'Springfield' })));
  assert.deepEqual(errors, ['row 2, state: value not allowed (value hidden in case it is personal)']);
  assert.doesNotMatch(errors[0], /Springfield/);
});

// --- added 26 December 2026 (step 12): how the founder met the person was never recorded ---
test('a talk whose first contact was never recorded says unknown, and passes (like INT-06 to INT-08)', () => {
  assert.deepEqual(check(file(localFirm({ interview_id: 'L-005', channel: 'unknown' }))), []);
});

test('unknown is for talks held: a firm we wrote to, or only listed, must name its channel', () => {
  const rule = 'row 2: channel unknown is only for a talk that was held (status held)';
  assert.deepEqual(check(file(localFirm({ channel: 'unknown', status: 'replied_no' }))), [rule]);
  assert.deepEqual(check(file(localFirm({ channel: 'unknown', status: 'listed', consent_notes: '', touches: '0' }))), [rule]);
});

test('an unknown first contact stays out of every outreach group and rate', () => {
  assert.deepEqual(check(file(localFirm({ channel: 'unknown', variant: 'guide' }))), [GROUP_RULE]);
  assert.deepEqual(check(file(localFirm({ channel: 'unknown', first_sent_date: '2026-12-08' }))), [WARM_DATES]);
});

// Step 48: what happens to a firm's talk when the firm later says no.
test('a firm that says no after a talk keeps the date of the talk; a firm that never got that far has none', () => {
  const talked = { first_sent_date: '2026-12-07', booked_date: '2026-12-08', consent_notes: 'yes', held_date: '2026-12-10' };
  for (const status of ['replied_no', 'opted_out']) assert.deepEqual(check(file(row({ ...talked, status }))), [], status);
  for (const status of ['sent', 'booked', 'no_show']) assert.match(check(file(row({ ...talked, status }))).join(), /held_date is set/, status);
});
