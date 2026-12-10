// Checks venture/evidence/discovery-tracker.csv before it is committed.
//
// Guard 1 (privacy): an allow-list. Every column must be one we chose and every
// cell must match that column's allowed values, so a name, email, phone number
// or company name has nowhere to go. Error messages never repeat a cell's value.
// Guard 2 (honest counts): rows must agree with themselves, so the reply and
// booking rates in step 12 can be trusted: no firm twice, the ID matches the
// profile, real dates, and a status only with the dates and consent it needs.
//
// Drafted by Claude, 6 December 2026 (step 11). Run: node check.mjs [path]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const DATE = /^(\d{4}-\d{2}-\d{2})?$/;

export const COLUMNS = {
  interview_id: /^[HPEAR]-\d{3}$/, // H, P, E, R = trades owners (R = roofing, added 9 Dec 2026, step 12); A = accounting practice
  profile: /^(hvac_owner|plumbing_owner|electrical_owner|roofing_owner|practice)$/,
  trade: /^(hvac|plumbing|electrical|hvac_and_plumbing|roofing|accounting)$/,
  state: /^(FL|AZ|US_other)$/,
  role: /^(owner|co_owner|manager|partner|other)$/,
  size_band: /^(1-4|5-9|10-20|21_plus|unknown)$/,
  multi_site: /^(yes|no|unknown)$/,
  offshore: /^(yes|no|unknown|n_a)$/, // practices only
  trades_clients_band: /^(0|1-4|5-9|10_plus|unknown|n_a)$/, // practices only (assumption B4)
  channel: /^(phone|web_form|email|linkedin|community|facebook_dm)$/, // the channel of the first message (facebook_dm added 9 Dec 2026, step 12: a Facebook message sent by hand)
  variant: /^(plain|video|tip_video|guide)$/, // outreach groups (decision log, 6 Dec 2026; guide added 7 Dec 2026, step 12)
  status: /^(listed|sent|replied_no|replied_yes|answered_full|answered_partial|booked|held|no_show|opted_out)$/,
  first_sent_date: DATE,
  follow_ups: /^[0-2]$/, // at most 2 (outreach.md)
  booked_date: DATE,
  consent_notes: /^(yes|no)?$/,
  consent_recording: /^(yes|no)?$/,
  held_date: DATE,
  touches: /^\d{1,2}$/, // first messages, calls and follow-ups to this firm (added 7 Dec 2026, step 12: reach per 100 touches)
};

const PROFILE_OF_PREFIX = { H: 'hvac_owner', P: 'plumbing_owner', E: 'electrical_owner', R: 'roofing_owner', A: 'practice' };
const TRADES_OF_PROFILE = {
  hvac_owner: ['hvac', 'hvac_and_plumbing'],
  plumbing_owner: ['plumbing'],
  electrical_owner: ['electrical'],
  roofing_owner: ['roofing'],
  practice: ['accounting'],
};

function realDate(text) {
  if (text === '') return true;
  const d = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === text;
}

export function check(text) {
  const errors = [];
  const lines = text.replace(/\r\n/g, '\n').split('\n').filter((l) => l.length > 0);
  if (lines.length === 0) return ['file is empty: the header row is missing'];
  const expected = Object.keys(COLUMNS);
  if (lines[0] !== expected.join(',')) {
    return [`header must be exactly: ${expected.join(',')} (the header found is different; not shown in case it holds personal details)`];
  }
  const seen = new Map();
  lines.slice(1).forEach((line, i) => {
    const row = i + 2;
    const cells = line.split(',');
    if (cells.length !== expected.length) {
      errors.push(`row ${row}: ${cells.length} cells, expected ${expected.length} (a comma inside a value is not allowed)`);
      return;
    }
    let cellsOk = true;
    cells.forEach((cell, c) => {
      const col = expected[c];
      if (!COLUMNS[col].test(cell)) {
        cellsOk = false;
        errors.push(`row ${row}, ${col}: value not allowed (value hidden in case it is personal)`);
      }
    });
    if (!cellsOk) return; // cross-field rules only make sense on allowed values
    const r = Object.fromEntries(expected.map((col, c) => [col, cells[c]]));

    if (seen.has(r.interview_id)) errors.push(`row ${row}: interview_id ${r.interview_id} is already on row ${seen.get(r.interview_id)} (one row per firm)`);
    else seen.set(r.interview_id, row);

    if (PROFILE_OF_PREFIX[r.interview_id[0]] !== r.profile) errors.push(`row ${row}: interview_id ${r.interview_id} does not match profile ${r.profile}`);
    if (!TRADES_OF_PROFILE[r.profile].includes(r.trade)) errors.push(`row ${row}: trade ${r.trade} does not fit profile ${r.profile}`);

    const isPractice = r.profile === 'practice';
    if (!isPractice && (r.offshore !== 'n_a' || r.trades_clients_band !== 'n_a')) errors.push(`row ${row}: offshore and trades_clients_band must be n_a for an owner`);
    if (isPractice && (r.offshore === 'n_a' || r.trades_clients_band === 'n_a')) errors.push(`row ${row}: offshore and trades_clients_band must not be n_a for a practice (use unknown)`);

    for (const col of ['first_sent_date', 'booked_date', 'held_date']) {
      if (!realDate(r[col])) errors.push(`row ${row}, ${col}: ${r[col]} is not a real calendar date`);
    }

    // Dates must be in order: the first message, then the day a time was agreed, then the conversation.
    // Dates are YYYY-MM-DD, so comparing the text compares the days.
    const inOrder = (earlier, later) => earlier === '' || later === '' || earlier <= later;
    if (!inOrder(r.first_sent_date, r.booked_date)) errors.push(`row ${row}: booked_date is before first_sent_date`);
    if (!inOrder(r.booked_date, r.held_date) || !inOrder(r.first_sent_date, r.held_date)) errors.push(`row ${row}: held_date is before booked_date or first_sent_date`);

    const contacted = r.status !== 'listed';
    if (contacted && r.first_sent_date === '') errors.push(`row ${row}: status ${r.status} needs first_sent_date`);
    if (!contacted && (r.first_sent_date !== '' || r.follow_ups !== '0' || r.touches !== '0')) errors.push(`row ${row}: status listed must have no first_sent_date, 0 follow_ups and 0 touches`);
    if (contacted && Number(r.touches) < 1 + Number(r.follow_ups)) errors.push(`row ${row}: touches must count the first message plus every follow-up (at least ${1 + Number(r.follow_ups)})`);
    const needsBooking = ['booked', 'held', 'no_show'].includes(r.status);
    if (needsBooking && r.booked_date === '') errors.push(`row ${row}: status ${r.status} needs booked_date`);
    if (r.status === 'held' && (r.held_date === '' || r.consent_notes === '')) errors.push(`row ${row}: status held needs held_date and consent_notes (yes or no)`);
    if (r.status !== 'held' && r.held_date !== '') errors.push(`row ${row}: held_date is set but status is ${r.status}`);
  });
  return errors;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const path = process.argv[2] ?? 'venture/evidence/discovery-tracker.csv';
  const errors = check(readFileSync(path, 'utf8'));
  if (errors.length) {
    console.error(`${path}: ${errors.length} problem(s)`);
    for (const e of errors) console.error(' - ' + e);
    process.exit(1);
  }
  console.log(`${path}: OK`);
}
