# Approval timeline for the 15 rules and the review contract (5 December 2026, times in UTC)

Written by Claude at 12:30 UTC from the rule files, the evidence folder and the founder's messages in the step 8 thread. It separates when an approval was **entered** in a file from when the **person approved**. Nothing in the rule files was changed to make this page: the entry times below are the ones still in the files. The finalist's messages are kept by the founder outside Git; Claude has not seen them, so every line about them is the founder's report.

## What happened, in order

| Time | What happened | Where it can be checked |
| --- | --- | --- |
| 10:53 | The sixth wording of the 22 rules was placed in the record as drafts and sent as the version 6 sheet. | `rules-fifth-wording-superseded-2026-12-05/` (the wording before it); the rule files (`generated ... at: 2026-12-05T10:52:18Z`) |
| 10:57 | A reply arrived saying no bookkeeping defects remained in rules 0a, 0b, 1, 5, 9 to 18 and 20. | `reply-to-version-6-2026-12-05.md`, word for word |
| 10:58 to 11:00 | The founder said the reply was the finalist's own approval, written with AI help, and entered 15 approvals with the record tool. **This was the mistake:** the note was an AI's screening note, not a person's approval. | Entry times in the table below; decision log, step 8, row 8 |
| 11:10 and 11:13 | Rule 10 was taken down by mistake and the takedown was lifted. Not an approval event; listed so the ledger is not misread. | `venture/ksor/.ksor/takedowns.yaml`; `takedown-test-2026-12-05.txt` |
| 11:24 | The AI that wrote the 10:57 note said it had cleared nothing and could not sign as the expert. | `reply-to-review-contract-2026-12-05.md`, word for word |
| 11:31 | **The person approved.** The founder reported that the finalist typed yes themselves to "do you approve rules 0a, 0b, 1, 5, 9 to 18 and 20 as written in version 6?". | Founder's report on a card; the message is outside Git. Decision log, step 8, row 11 |
| 11:41 | **The person signed the contract.** The founder reported that the finalist approved review contract version 1 by a typed message. | Founder's report in the thread; the message is outside Git. The founder confirmed on a card at 12:39 that the finalist read the one-page PDF: `review-contract-v1-as-prepared-for-the-expert-2026-12-05.pdf`, sha256 `6696f236c8cee336614ffccaffa0cbf82a7d9da459ccfe675be74371ad55be5d` |
| 12:05 | The founder removed his own interim approver role from the policy. No rule was approved under it at any time after the sixth wording. | `interim-role-as-it-was-until-1205-2026-12-05/`; decision log, step 8, row 12 |
| 12:23 | The founder chose to leave the approval evidence as it is for the baseline, without asking the finalist for another message. | Decision log, step 8, row 13 |

## The 15 rules: when the approval was entered, and when the person approved

For every rule below, the approval was entered by the founder under the role `human:expert`, by typing EXPERT SAID YES in `venture/ksor/system/tools/record-expert-approval.sh`. Typing those words is the founder's statement; it does not prove who said yes. The person's approval is counted from 11:31 UTC, not from the entry time.

| Rule | Entered in the file at | Basis when entered | Person approved (founder's report) |
| --- | --- | --- | --- |
| 0a | 10:59:35 | the 10:57 AI note | 11:31 |
| 0b | 10:59:46 | the 10:57 AI note | 11:31 |
| 1 | 10:59:52 | the 10:57 AI note | 11:31 |
| 5 | 10:59:55 | the 10:57 AI note | 11:31 |
| 9 | 10:59:58 | the 10:57 AI note | 11:31 |
| 10 | 11:00:01 | the 10:57 AI note | 11:31 |
| 11 | 11:00:04 | the 10:57 AI note | 11:31 |
| 12 | 11:00:06 | the 10:57 AI note | 11:31 |
| 13 | 11:00:07 | the 10:57 AI note | 11:31 |
| 14 | 11:00:08 | the 10:57 AI note | 11:31 |
| 15 | 11:00:10 | the 10:57 AI note | 11:31 |
| 16 | 11:00:12 | the 10:57 AI note | 11:31 |
| 17 | 11:00:13 | the 10:57 AI note | 11:31 |
| 18 | 11:00:14 | the 10:57 AI note | 11:31 |
| 20 | 11:00:15 | the 10:57 AI note | 11:31 |

Between 10:59 and 11:31 these 15 rules were admitted by the build without a person's approval behind them. No client existed and no books were kept in that time.

## What this page does not show

It does not show the finalist's messages, so a grader cannot check the 11:31 and 11:41 lines from Git alone. It does not show that the finalist agreed to the role "committed expert" or to 2 hours a week; neither has been answered.
