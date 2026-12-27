# Shown live on staging: steps 21, 22 and 23

Written by Claude on 27 December 2026. Steps 21 and 22 were read from staging's own records, without changing anything. Step 23's poll was run that morning. Staging is version `e736dc19`; its `venture/product/src` is the same as main's at `89798dea`. Every firm, client and paper is made up. Times are UTC.

## Step 21: a receipt becomes a draft inside Claude and ChatGPT. Shown

On 26 December 2026 the founder ran one month in each app, signed in as the reviewer of a made-up firm. The receipt is `sample-fuel-receipt.txt`, one of the sample client's papers.

| | ChatGPT, firm "Made-up ChatGPT Month" | Claude, firm "Made-up Claude Month" |
| --- | --- | --- |
| The app connected to the firm | ChatGPT, since 13:44:58 | Claude, since 14:31:33 |
| The paper was opened (`open_document`) | 13:54:55 | 15:02:20 |
| The question was answered with the paper (`answer_question`) | 13:55:33 | 15:02:25 |
| The draft that came of it | `prop_14756` | `prop_14914` |
| The paper it rests on | `doc_14754`, fingerprint `b6904be6…98094` | `doc_14912`, the same fingerprint |
| The entry | 87.50 from 14900 (holding) to 62100 (vehicle fuel), rule D3.16 | the same |

**What this does not show:** a receipt that a person had just sent in, such as by Telegram. This paper came with the sample client, and the draft moves a line that was already in the books.

## Step 22: a real approval link with an entry on it, opened and used. Shown

| | ChatGPT month | Claude month |
| --- | --- | --- |
| The approval was asked for | 13:56:08 | 15:03:13 |
| The founder approved the entry through the reviewer's link | 14:02:32 (`dec_14779`) | 15:36:31 (`dec_14940`) |
| The entry was posted | 14:02:36 | 15:36:38 |
| The founder signed the workpapers | 14:15:33 | 15:43:07 |

The case file records each approval with the source `reviewer_link`, by the only member of the firm with a real address.

**What this does not show:** the page itself. The records prove the link was used; a picture of it can come from the founder's recording.

## Step 23, the poll: shown

[poll-run.txt](poll-run.txt) is what [`staging-poll.mjs`](../../../venture/product/scripts/staging-poll.mjs) printed on 27 December 2026, 06:13:10 to 06:14:31. A made-up reviewer signed in through the connector's normal sign-in, in the new firm "Made-up Poll Firm". All 8 checks passed:

- before the month started, the poll brought nothing;
- after it came to wait, the same cursor brought two events: the month waits for a signature (06:13:39), then for an approval (06:14:22);
- each event held only IDs, the state and one fixed sentence;
- one more poll with the returned cursor brought nothing;
- a preparer was refused the reviewer's event, and a changed cursor was refused.

The month's model calls cost $0.033266 by the firm's own count. Nobody approved or signed it: it is left waiting.

## Step 23, the webhook: not done yet

Webhooks were switched off on staging and on production, so a subscription is refused. ChatGPT had only ever asked for the list of events when step 23 was last checked; its log was not read again today. What must be signed off before webhooks go on is in [`deploy.md`](../../../venture/product/docs/deploy.md), "Before `WEBHOOKS` goes on".

## Assumed by Claude

- The calls in each month came from the app connected to that firm. The call log does not name the app. Claude Code had also been connected to both firms, once each at 11:17 and 11:18 on 26 December, by the script that made the firms, and has no newer token there.
- The member with a real address is the founder.
- The run's text was copied out of this session's own record, because the folder for the file did not exist when the script ran.
