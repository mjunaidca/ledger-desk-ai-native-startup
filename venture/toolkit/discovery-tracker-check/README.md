# Discovery tracker check

Drafted by Claude on 6 December 2026 (step 11). Checks `venture/evidence/discovery-tracker.csv` before every commit, so the tracker can't carry a real person's details and its counts can be trusted in step 12.

## Why it exists

The tracker is public once pushed. A rule that says "don't type a name here" fails the first tired evening. So the check is an **allow-list**: each column accepts only values from a fixed list or pattern, and a name, an email, a phone number or a note has nowhere to go. Its error messages never repeat the bad value, because the value might be the personal detail.

A second set of rules keeps the counts honest: one row per firm, the ID agrees with the profile, the trade agrees with the profile (a plumber can't be filed in the HVAC kill-rule group), dates are real, and a status needs what it claims (a `booked` row needs a booked date; a `held` row needs a consent answer).

## How to use it

| What | Command, run from the repo's root |
| --- | --- |
| Check the tracker | `node venture/toolkit/discovery-tracker-check/check.mjs` |
| Run the tests | `node --test venture/toolkit/discovery-tracker-check/check.test.mjs` |
| Break every guard on purpose and see its test fail | `node venture/toolkit/discovery-tracker-check/break-guards.mjs` |

Results on 7 December 2026, 05:21 UTC: the tracker passes; 22 of 22 tests pass; 19 of 19 broken guards are caught. (On 6 December: 19 tests and 17 guards. The Codex review then found that a row held before it was booked or sent passed; three tests and a date-order rule were added.) `break-guards.mjs` works on a temporary copy and never changes `check.mjs`.

Results on 9 December 2026, 09:35 UTC, after roofing owners and Facebook messages were added for the step 12 Facebook experiment: the tracker passes (238 rows); 33 of 33 tests pass; 24 of 24 broken guards are caught. Seven tests were written first, and five of them failed before `check.mjs` was changed. A roofer can't be filed in the HVAC kill-rule group and an HVAC firm can't be filed under roofing, so the two are counted apart. Whether a Facebook message to an HVAC firm counts toward the kill rule's 200 messages is the founder's decision, asked on 9 December; the check does not decide it.

## The columns

| Column | Allowed values | Notes |
| --- | --- | --- |
| `interview_id` | `H-`, `P-`, `E-`, `R-` or `A-` and three digits | The same ID as in the private sheet. H HVAC, P plumbing, E electrical, R roofing (added 9 December 2026), A accounting practice |
| `profile` | `hvac_owner`, `plumbing_owner`, `electrical_owner`, `roofing_owner`, `practice` | Must agree with the ID's letter |
| `trade` | `hvac`, `hvac_and_plumbing`, `plumbing`, `electrical`, `roofing`, `accounting` | Must fit the profile; a firm doing both HVAC and plumbing is `hvac_and_plumbing` under `hvac_owner` |
| `state` | `FL`, `AZ`, `US_other` | |
| `role` | `owner`, `co_owner`, `manager`, `partner`, `other` | |
| `size_band` | `1-4`, `5-9`, `10-20`, `21_plus`, `unknown` | `unknown` until asked |
| `multi_site` | `yes`, `no`, `unknown` | |
| `offshore` | `yes`, `no`, `unknown`; `n_a` for owners | Practices only: has anyone outside the US worked on a client's books |
| `trades_clients_band` | `0`, `1-4`, `5-9`, `10_plus`, `unknown`; `n_a` for owners | Practices only (assumption B4) |
| `channel` | `phone`, `web_form`, `email`, `linkedin`, `community`, `facebook_dm` | The channel of the first message. `facebook_dm` (added 9 December 2026) is a Facebook message sent by hand |
| `variant` | `plain`, `video`, `tip_video` | The outreach group, set by ID before sending (`outreach.md`) |
| `status` | `listed`, `sent`, `replied_no`, `replied_yes`, `answered_full`, `answered_partial`, `booked`, `held`, `no_show`, `opted_out` | The latest state; `outreach.md` says what each means |
| `first_sent_date` | A real date, `YYYY-MM-DD`, or empty | Needed for every status except `listed` |
| `follow_ups` | `0`, `1`, `2` | At most 2 |
| `booked_date` | A real date or empty | The day a time was agreed. Needed for `booked`, `held`, `no_show`; never before `first_sent_date` |
| `consent_notes`, `consent_recording` | `yes`, `no` or empty | `held` needs `consent_notes` |
| `held_date` | A real date or empty | Only with `held`; never before `booked_date` or `first_sent_date` |

## Limits

- One row holds a firm's latest status, not its history; a firm that was booked and then didn't show reads `no_show`. The dates keep what happened when.
- The check can't tell whether a row is true, only whether it is allowed and agrees with itself.
- A firm reached on a second channel keeps the first channel in `channel`.
- Values are separated by commas with no quoting, so no value may contain a comma. That is deliberate: it leaves no room for free text.
