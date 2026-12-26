# Discovery tracker check

Drafted by Claude on 6 December 2026 (step 11). Checks `venture/evidence/discovery-tracker.csv` before every commit, so the tracker can't carry a real person's details and its counts can be trusted in step 12.

## Why it exists

The tracker is public once pushed. A rule that says "don't type a name here" fails the first tired evening. So the check is an **allow-list**: each column accepts only values from a fixed list or pattern, and a name, an email, a phone number or a note has nowhere to go. Its error messages never repeat the bad value, because the value might be the personal detail.

A second set of rules keeps the counts honest: one row per firm, the ID agrees with the profile, the trade agrees with the profile (a plumber can't be filed in the HVAC kill-rule group), dates are real, and a status needs what it claims (a `booked` row needs a booked date; a `held` row needs a consent answer).

Since 11 December 2026 (step 12) the tracker also holds talks that came by warm introduction, through people the founder knows rather than from the outreach lists: local accounting firms (`local_firm`, state `PK`) and a US construction and remodeling company (`construction_firm`). Neither profile ends in `_owner`, so a count of owner rows leaves them out, and a local firm can't be counted as a US practice. A `warm_intro` row is in no outreach group (`variant` `n_a`) and has no first-message date, booking date or follow-ups, so it never enters a reply or booking rate. Its `held_date` may be empty when the day of the talk isn't remembered: that is the only `held` row the check accepts without a date, and its INT file says so.

## How to use it

| What | Command, run from the repo's root |
| --- | --- |
| Check the tracker | `node venture/toolkit/discovery-tracker-check/check.mjs` |
| Run the tests | `node --test venture/toolkit/discovery-tracker-check/check.test.mjs` |
| Break every guard on purpose and see its test fail | `node venture/toolkit/discovery-tracker-check/break-guards.mjs` |

Results on 7 December 2026, 05:21 UTC: the tracker passes; 22 of 22 tests pass; 19 of 19 broken guards are caught. (On 6 December: 19 tests and 17 guards. The Codex review then found that a row held before it was booked or sent passed; three tests and a date-order rule were added.) `break-guards.mjs` works on a temporary copy and never changes `check.mjs`.

Results on 9 December 2026, 09:35 UTC, after roofing owners and Facebook messages were added for the step 12 Facebook experiment: the tracker passes (238 rows); 33 of 33 tests pass; 24 of 24 broken guards are caught. Seven tests were written first, and five of them failed before `check.mjs` was changed. A roofer can't be filed in the HVAC kill-rule group and an HVAC firm can't be filed under roofing, so the two are counted apart. Whether a Facebook message to an HVAC firm counts toward the kill rule's 200 messages is the founder's decision, asked on 9 December; the check does not decide it.

Results on 11 December 2026, 08:09 UTC, after local accounting firms, a construction company and warm introductions were added for step 12: the tracker passes (243 rows, with the talks INT-01 to INT-05 as L-001 to L-004 and C-001); 49 of 49 tests pass; 33 of 33 broken guards are caught. Sixteen tests were written first, and all sixteen failed before `check.mjs` was changed. Two older tests were changed because their error messages would no longer be true: a local firm isn't an owner, and a warm-introduction talk may have no date. The first run of `break-guards.mjs` read every guard as MISSED, the 24 old ones too: on this Mac's Node (v24.18), `node --test` prints its `spec` report even into a pipe, so no `not ok` line was found. It now asks for TAP by name, and says UNREAD if a run prints none.

## The columns

| Column | Allowed values | Notes |
| --- | --- | --- |
| `interview_id` | `H-`, `P-`, `E-`, `R-`, `A-`, `L-` or `C-` and three digits | The same ID as in the private sheet. H HVAC, P plumbing, E electrical, R roofing (added 9 December 2026), A accounting practice. L local accounting firm and C construction and remodeling firm (both added 11 December 2026) came by warm introduction, so they aren't in the sheet: each INT file's Tracker ID cell links its talk to its row |
| `profile` | `hvac_owner`, `plumbing_owner`, `electrical_owner`, `roofing_owner`, `practice`, `local_firm`, `construction_firm` | Must agree with the ID's letter. `local_firm` and `construction_firm` (added 11 December 2026) are reported beside profile 4 and the owner profiles, never in them; neither ends in `_owner` |
| `trade` | `hvac`, `hvac_and_plumbing`, `plumbing`, `electrical`, `roofing`, `accounting`, `construction_and_remodeling` | Must fit the profile; a firm doing both HVAC and plumbing is `hvac_and_plumbing` under `hvac_owner`; `accounting` fits `practice` and `local_firm`; `construction_and_remodeling` fits only `construction_firm` |
| `state` | `FL`, `AZ`, `US_other`, `US_unknown`, `PK` | `US_unknown`: a US firm whose state isn't in the notes. `PK` (Pakistan) goes with `local_firm`, and only with it. Both added 11 December 2026 |
| `role` | `owner`, `co_owner`, `manager`, `partner`, `other`, `unknown` | `unknown` (added 11 December 2026) when the notes don't say |
| `size_band` | `1-4`, `5-9`, `10-20`, `21_plus`, `unknown` | `unknown` until asked |
| `multi_site` | `yes`, `no`, `unknown` | |
| `offshore` | `yes`, `no`, `unknown`; `n_a` for every other profile | Practices only: has anyone outside the US worked on a client's books |
| `trades_clients_band` | `0`, `1-4`, `5-9`, `10_plus`, `unknown`; `n_a` for every other profile | Practices only (assumption B4) |
| `channel` | `phone`, `web_form`, `email`, `linkedin`, `community`, `facebook_dm`, `warm_intro`, `unknown` | The channel of the first message. `facebook_dm` (added 9 December 2026) is a Facebook message sent by hand. `warm_intro` (added 11 December 2026): met through someone the founder knows, not from the outreach lists |
| `variant` | `plain`, `video`, `tip_video`, `guide`, `n_a` | The outreach group, set by ID before sending (`outreach.md`); `guide` was added 7 December 2026. `n_a` (added 11 December 2026) goes with `warm_intro`, and only with it; since 26 December 2026 also with `unknown` |
| `status` | `listed`, `sent`, `replied_no`, `replied_yes`, `answered_full`, `answered_partial`, `booked`, `held`, `no_show`, `opted_out` | The latest state; `outreach.md` says what each means |
| `first_sent_date` | A real date, `YYYY-MM-DD`, or empty | Needed for every status except `listed`; always empty on a `warm_intro` or `unknown` row |
| `follow_ups` | `0`, `1`, `2` | At most 2; `0` on a `warm_intro` or `unknown` row |
| `booked_date` | A real date or empty | The day a time was agreed. Needed for `booked`, `held`, `no_show`, except on a `warm_intro` row, where it is always empty; never before `first_sent_date` |
| `consent_notes`, `consent_recording` | `yes`, `no` or empty | `held` needs `consent_notes` |
| `held_date` | A real date or empty | Needed with `held`; also kept when a firm says no (`replied_no`, `opted_out`) after its talk (step 48). May be missing with `held` only on a `warm_intro` row whose day isn't remembered; never before `booked_date` or `first_sent_date` |
| `touches` | A whole number, 0 to 99 | First messages, calls and follow-ups to this firm (added 7 December 2026): 0 while `listed`, then at least 1 plus `follow_ups` |

## Limits

- One row holds a firm's latest status, not its history; a firm that was booked and then didn't show reads `no_show`. The dates keep what happened when.
- The check can't tell whether a row is true, only whether it is allowed and agrees with itself.
- A firm reached on a second channel keeps the first channel in `channel`.
- Values are separated by commas with no quoting, so no value may contain a comma. That is deliberate: it leaves no room for free text.
- A `held` row from a warm introduction may have no `held_date`. The check can't tell a forgotten day from a missing one; the INT file says which.
- The morning report's script (`venture/toolkit/outreach-pipeline/scripts/morning_report.py`) counts heating and air owners from outreach only, so its "held" count is theirs alone. Since 11 December it leaves `warm_intro` rows out of its errors and its counts and shows them on their own line, and it compares the number of held rows of every kind with the number of interview files: a count check, not a match of each row to its file. The 8 am task runs its own copy of the script from the claude.ai project's files, so that copy has to be replaced before the report changes.

## Changed on 26 December 2026 (step 12)

- **`channel` can be `unknown`:** a talk that was held, where how the founder met the person was never recorded (L-005 to L-007). Before, these rows said `warm_intro`, which Claude had inferred. The rules of a warm introduction apply: no outreach group, no first-message or booking date, no follow-ups, and `held_date` may be empty. It is allowed only with status `held`, so a firm that was written to can't hide its channel.
- **C-001's size band is `unknown`:** its interview file no longer gives a size, for privacy.
- The morning report and the weekly pipeline report show `unknown` talks on a line of their own.
- 53 of 53 tests pass, and 35 of 35 broken guards are caught.

## Assumed by Claude

- (26 December 2026) A talk that didn't come from the outreach lists follows the rules of a warm introduction, whoever made the contact.
