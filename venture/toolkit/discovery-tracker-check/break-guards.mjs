// Breaks each guard in check.mjs on purpose, one at a time, in a temporary copy,
// and shows which test fails. A guard whose removal no test notices is "MISSED".
// The real check.mjs is never changed. Run: node break-guards.mjs
// Drafted by Claude, 6 December 2026 (step 11).
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, copyFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const original = readFileSync(join(here, 'check.mjs'), 'utf8');

const GUARDS = [
  ['role accepts anything', 'role: /^(owner|co_owner|manager|partner|other)$/,', 'role: /.*/,'],
  ['channel accepts anything', 'channel: /^(phone|web_form|email|linkedin|community|facebook_dm)$/,', 'channel: /.*/,'],
  ['interview_id accepts anything', 'interview_id: /^[HPEAR]-\\d{3}$/,', 'interview_id: /.*/,'],
  ['variant accepts anything', 'variant: /^(plain|video|tip_video|guide)$/,', 'variant: /.*/,'],
  ['touches accepts anything', 'touches: /^\\d{1,2}$/,', 'touches: /.*/,'],
  ['listed-with-touches check removed', "r.follow_ups !== '0' || r.touches !== '0'))", "r.follow_ups !== '0'))"],
  ['touches-count check removed', 'if (contacted && Number(r.touches) < 1 + Number(r.follow_ups))', 'if (false)'],
  ['more than 2 follow-ups allowed', 'follow_ups: /^[0-2]$/,', 'follow_ups: /^[0-9]$/,'],
  ['header check removed', "if (lines[0] !== expected.join(','))", 'if (false)'],
  ['cell-count check removed', 'if (cells.length !== expected.length)', 'if (false)'],
  ['duplicate-firm check removed', 'if (seen.has(r.interview_id))', 'if (false)'],
  ['ID-and-profile check removed', 'if (PROFILE_OF_PREFIX[r.interview_id[0]] !== r.profile)', 'if (false)'],
  ['a roofer can be filed under the HVAC group', "hvac_owner: ['hvac', 'hvac_and_plumbing'],", "hvac_owner: ['hvac', 'hvac_and_plumbing', 'roofing'],"],
  ['an HVAC firm can be filed under roofing', "roofing_owner: ['roofing'],", "roofing_owner: ['roofing', 'hvac'],"],
  ['trade-and-profile check removed', 'if (!TRADES_OF_PROFILE[r.profile].includes(r.trade))', 'if (false)'],
  ['owner n_a check removed', "if (!isPractice && (r.offshore !== 'n_a' || r.trades_clients_band !== 'n_a'))", 'if (false)'],
  ['real-date check removed', 'if (!realDate(r[col]))', 'if (false)'],
  ['sent-date check removed', "if (contacted && r.first_sent_date === '')", 'if (false)'],
  ['booked-date check removed', "if (needsBooking && r.booked_date === '')", 'if (false)'],
  ['held-needs-consent check removed', "if (r.status === 'held' && (r.held_date === '' || r.consent_notes === ''))", 'if (false)'],
  ['booked-after-sent check removed', 'if (!inOrder(r.first_sent_date, r.booked_date))', 'if (false)'],
  ['held-after-booked check removed', 'if (!inOrder(r.booked_date, r.held_date) || !inOrder(r.first_sent_date, r.held_date))', 'if (false)'],
  ['error message repeats the bad value', 'value not allowed (value hidden in case it is personal)`', 'value not allowed: ${cell}`'],
  ['empty-file message removed', "if (lines.length === 0) return ['file is empty: the header row is missing'];", 'if (lines.length === 0) return [];'],
];

const dir = mkdtempSync(join(tmpdir(), 'break-guards-'));
mkdirSync(join(dir, 'toolkit', 'x'), { recursive: true });
mkdirSync(join(dir, 'evidence'));
copyFileSync(join(here, '..', '..', 'evidence', 'discovery-tracker.csv'), join(dir, 'evidence', 'discovery-tracker.csv'));
copyFileSync(join(here, 'check.test.mjs'), join(dir, 'toolkit', 'x', 'check.test.mjs'));

let missed = 0;
for (const [name, from, to] of GUARDS) {
  if (!original.includes(from)) {
    console.log(`STALE   ${name}: the line to break is no longer in check.mjs; update this list`);
    missed += 1;
    continue;
  }
  writeFileSync(join(dir, 'toolkit', 'x', 'check.mjs'), original.replace(from, to));
  const out = spawnSync('node', ['--test', join(dir, 'toolkit', 'x', 'check.test.mjs')], { encoding: 'utf8' }).stdout;
  const failed = [...out.matchAll(/^not ok \d+ - (.*)$/gm)].map((m) => m[1]);
  if (failed.length === 0) missed += 1;
  console.log(`${failed.length ? 'CAUGHT ' : 'MISSED '} ${name}${failed.length ? ` -> fails: ${failed[0]}` : ''}`);
}
rmSync(dir, { recursive: true, force: true });
console.log(`\n${GUARDS.length - missed} of ${GUARDS.length} broken guards were caught by a test.`);
process.exit(missed ? 1 : 0);
