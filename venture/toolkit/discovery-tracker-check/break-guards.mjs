// Breaks each guard in check.mjs on purpose, one at a time, in a temporary copy,
// and shows which test fails. A guard whose removal no test notices is "MISSED".
// The real check.mjs is never changed. Run: node break-guards.mjs
// Drafted by Claude, 6 December 2026 (step 11). Updated on 11 December 2026 (step 12), with Claude, my developer.
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, copyFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const original = readFileSync(join(here, 'check.mjs'), 'utf8');

const GUARDS = [
  ['role accepts anything', 'role: /^(owner|co_owner|manager|partner|other|unknown)$/,', 'role: /.*/,'],
  ['channel accepts anything', 'channel: /^(phone|web_form|email|linkedin|community|facebook_dm|warm_intro|unknown)$/,', 'channel: /.*/,'],
  ['interview_id accepts anything', 'interview_id: /^[HPEARLC]-\\d{3}$/,', 'interview_id: /.*/,'],
  ['variant accepts anything', 'variant: /^(plain|video|tip_video|guide|n_a)$/,', 'variant: /.*/,'],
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
  ['sent-date check removed', "if (contacted && !warm && r.first_sent_date === '')", 'if (false)'],
  ['booked-date check removed', "if (needsBooking && !warm && r.booked_date === '')", 'if (false)'],
  ['held-needs-consent check removed', "if (r.status === 'held' && r.consent_notes === '')", 'if (false)'],
  ['booked-after-sent check removed', 'if (!inOrder(r.first_sent_date, r.booked_date))', 'if (false)'],
  ['held-after-booked check removed', 'if (!inOrder(r.booked_date, r.held_date) || !inOrder(r.first_sent_date, r.held_date))', 'if (false)'],
  ['error message repeats the bad value', 'value not allowed (value hidden in case it is personal)`', 'value not allowed: ${cell}`'],
  ['empty-file message removed', "if (lines.length === 0) return ['file is empty: the header row is missing'];", 'if (lines.length === 0) return [];'],
  // added 11 December 2026 (step 12): local firms, a construction company and warm introductions
  ['state accepts anything', 'state: /^(FL|AZ|US_other|US_unknown|PK)$/,', 'state: /.*/,'],
  ['held-needs-a-date check removed (any talk may be undated)', "if (r.status === 'held' && r.held_date === '' && !warm)", 'if (false)'],
  ['a local firm can sit in a US state, or a US firm in PK', "if ((r.profile === 'local_firm') !== (r.state === 'PK'))", 'if (false)'],
  ['a local-firm ID can sit on a practice row', "L: 'local_firm'", "L: 'practice'"],
  ['a construction company can be filed under the HVAC group', "hvac_owner: ['hvac', 'hvac_and_plumbing'],", "hvac_owner: ['hvac', 'hvac_and_plumbing', 'construction_and_remodeling'],"],
  ['an HVAC firm can be filed under construction', "construction_firm: ['construction_and_remodeling'],", "construction_firm: ['construction_and_remodeling', 'hvac'],"],
  ['warm-intro-and-group check removed', "if (warm !== (r.variant === 'n_a'))", 'if (false)'],
  ['a warm introduction can carry outreach dates', "if (warm && (r.first_sent_date !== '' || r.booked_date !== '' || r.follow_ups !== '0'))", 'if (false)'],
  // added 26 December 2026 (step 12): how the founder met the person was never recorded
  ['a firm that was only written to can hide its channel', "if (r.channel === 'unknown' && r.status !== 'held')", 'if (false)'],
  ['an unknown first contact is treated as outreach', " || r.channel === 'unknown';", ';'],
  ['the n_a error calls every firm an owner again', 'must be n_a for profile ${r.profile} (practices only)`', 'must be n_a for an owner`'],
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
  // TAP is asked for by name: Node 24 prints its "spec" report by default, even into a pipe, and then no
  // "not ok" line is found and every guard reads MISSED (found 11 December 2026, step 12).
  const out = spawnSync('node', ['--test', '--test-reporter=tap', join(dir, 'toolkit', 'x', 'check.test.mjs')], { encoding: 'utf8' }).stdout;
  if (!/^# tests \d+$/m.test(out)) {
    console.log(`UNREAD  ${name}: the test run printed no TAP summary, so this script can't tell what failed`);
    missed += 1;
    continue;
  }
  const failed = [...out.matchAll(/^not ok \d+ - (.*)$/gm)].map((m) => m[1]);
  if (failed.length === 0) missed += 1;
  console.log(`${failed.length ? 'CAUGHT ' : 'MISSED '} ${name}${failed.length ? ` -> fails: ${failed[0]}` : ''}`);
}
rmSync(dir, { recursive: true, force: true });
console.log(`\n${GUARDS.length - missed} of ${GUARDS.length} broken guards were caught by a test.`);
process.exit(missed ? 1 : 0);
