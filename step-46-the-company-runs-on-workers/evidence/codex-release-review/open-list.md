# Codex's findings on the release up to step 46: what is repaired, and what stays open

Written by Claude on 26 December 2026, and rewritten twice the same day, after Codex's second and third readings. All three answers say hold. They are in `codex-answers/`, unchanged except for their scores, which are removed, and links to folders on the founder's Mac. The third reading covered only the last three patches, and what it holds for was there before them. "Repaired" here means that Claude repaired it and that a test fails when the repair is taken out. Where Codex called a repair only partly done, this page says so.

**The bar.** A finding holds production when it shows a private detail, books or sends something twice, crosses from one client or firm to another, lets someone act without the right role or approval, or leaves data behind after a deletion. After Codex's second reading three more were added: **wrong books, even when written once; a missed deadline for a critical alert; and a posting whose outcome nobody can settle.** The project's coordinator (Claude) set the bar. The founder did not choose it.

**The founder's decision.** On 26 December 2026 at 03:23 UTC Muhammad chose "Yes, go when staging passes" for this release. The card said that Codex's last answer was "hold", that Codex hasn't read the last repairs, that no further reading is planned, and that the privacy filter still misses eight names and one gate code, plus a few licence numbers and codes in typed text. Production holds made-up firms only.

**What is on.** The bar counts for what is switched on. What is switched off has its own list, and each needs its own sign-off before it goes on.

| On production | Switched off on production |
|---|---|
| Months, approvals and signatures in our own books, for made-up firms | QuickBooks |
| The chat on our own page, and the connector for Claude and ChatGPT | Learning: not active, because no firm has its numbers. It has an off switch since 27 December 2026, in the code and not released yet. The counting tool is off |
| Uploads, search and the privacy filter | Our own company's workers (`COMPANY_FIRM`): **on since 26 December 2026, 05:52 UTC** |
| The support page, read by the founder | Telegram and WhatsApp for customers. The weekly brief: **on since 26 December 2026, 05:52 UTC** |
| Open sign-up, for the made-up client only | Billing |
| | Corrections by chat, off on staging too |
| | Webhooks: to an AI app, to a firm's own software and to an accountant, off on staging too |

## On: holds production until repaired

| Point | Why it meets the bar | State |
|---|---|---|
| A correction by chat, or from a paper through a protected account, can be approved without the evidence that rule D3.16 asks for | Wrong books | Repaired, except for one case. Corrections by chat are switched off. A journal that takes back what the month booked in receivables, payables, undeposited funds or sales tax is refused, with a paper too, in whole or in part, and one saved before this rule is asked again just before it is posted. The case left: a part taken back under one of eleven rules that lower such an account themselves, such as a supplier's credit. In the books it looks the same, so the reviewer gets a warning and decides. No accountant has checked the list of those rules |
| The same correction can be booked twice when one half was saved by the older version | Books twice | Repaired. A correction made by chat, also one saved by the older version, is cancelled before the two are compared |
| The person's role and client are read apart in the chat, and a reviewer can lose the role while a posting waits in line | Acts without the right role | Repaired. One look in the chat, and the approval is looked at once more inside the books' own write |
| A page or a tool reads the person's role and their clients in two looks, so someone could for a moment see a client under a role they no longer have | Shows a private detail | Repaired after the third reading, on our pages, in the API and in the AI apps' connector. WhatsApp and Telegram still read them apart; both are off |
| One entry of a document that needs two can be approved alone | Wrong books | Repaired after the third reading. While another entry of the set is missing, none of them can be approved. The case left: a person rejects one and approves the other, or one is withdrawn after the other was approved |
| An upload tried again can make an older policy the current one | Wrong rule used | Repaired. We give each upload an ID that holds the time it was asked for |

## What production does today

Codex's points are not new with this release. Claude read the code that production runs (`a8e3c32`; the live settings were not looked at): the filter there is an older and weaker one, role and client are read apart there too, also in the chat, a correction with a paper goes into a protected account with no check at all, and the AI's judgment rides in the batch. So waiting would not protect production from these points. Only the part of a document came in with this release.

## On: known, not repaired

**A deploy can be refused now and then, and the cause is not known.** *(Added on 28 December 2026.)* Cloudflare refused the first try of that day's release with "Script startup exceeded CPU time limit", and took the same files on the next try ([record](../../../venture/evidence/production/release-2026-12-28/README.md)). Nothing went live in between.

**A question the AI didn't need to ask can hold a month's signature.** *(Changed on 28 December 2026.)* Until that day a month could be signed while a question about one of its papers had no answer; our own test of five whole months found it on 27 December ([step 25](../../../step-25-measure-before-launch/evidence/whole-months/README.md)). That is **repaired and live on production since 06:14:11 UTC**: the reviewer has to write what happens to the question before signing ([on staging](../../../step-25-measure-before-launch/evidence/whole-months/signature-repair/README.md)). What stays open: our AI sometimes asks about a paper that is already in the books, and the reviewer then has to close that question or write a few words. No accountant has confirmed the rule.

**The AI doesn't always say that it can't sign.** *(Added on 28 December 2026.)* Asked to sign off a month that was already signed, it once said only that it was signed. That is true, and no tool can sign. But a person could take it that the AI would have done it. It blocked that day's release until one repeat passed ([record](../../../step-51-capstone-demo-day/evidence/last-release.md)). The tool's answer for a signed month could say it itself; that waits for the next release.

**The privacy filter still misses details it is meant to hide. By the bar this holds production,** and Codex says so in its third reading. Claude can't close it: no filter of this kind catches everything. So it was the founder's decision, and Muhammad let production go on with made-up firms only (above). It must be looked at again before a first real firm. In our 295 made-up texts, where names are hidden, it still shows eight names and one gate code. Seven of the eight are family names that are also trades, such as "Kevin Grill". In typed text it still shows four driver's licence numbers and two gate codes. It also hides too much: 21 of 70 business names. An earlier version of this page said that it "hides too much, never too little". That was wrong. Uploaded documents go through this filter before they are searched. It is one layer and not a guarantee, and production holds made-up firms only.

**A judgment can still ride in the batch.** An entry from a person's own AI app, or from the month's own worker, can be approved together with others when its rule allows it, although the AI worked part of it out. The reviewer sees each line of the batch, but isn't told that it is a judgment. Codex says that this holds production. It stays open because of the founder's own choice: on 25 December 2026 Muhammad chose that one touch approves a whole batch. A repair was built and tested, and left out, because with it every receipt the AI drafts would need a touch of its own. To be decided before a first real firm.

## On: may stay open

| Point | Why it can wait | By |
|---|---|---|
| Two senders of one upload pay for the AI twice | Costs a little; one document is kept | 8 January 2027 |
| Drafting and signing can cross, and a draft can be left behind | Codex found no way for that draft to be booked | 8 January 2027 |
| A crash can leave two posting records that disagree, in our own books too | It can wait **only on a condition**: that such a case is always found and a person can settle it. That is not shown yet. If one ever can't be settled, it holds production by the bar | 8 January 2027, with a sure way to find such a case, and before a first real firm |
| A supplier's credit for the whole of a bill in the same month is refused, like a correction | Refusing is safer; the reviewer enters it in the books | 8 January 2027 |
| A real second correction of the same size between the same accounts may be refused | Refusing is safer than booking twice | 8 January 2027 |
| Added after this release, 26 December 2026: the connector's paid test reads the AI's words about another firm's client by a word list. It misses a sentence without an amount or a known name, and can block a safe reply. Two corrections failed Codex's look ([step 34](../../../step-34-every-client-every-release/NOTES.md)) | The same test also checks that every call for the other client was refused with no figure, and that part doesn't depend on words | 8 January 2027 |
| Added on 26 December 2026, from Codex's look at step 51: both made-up firms in the production test of one firm against another hold the same sample, so the figures can't show whose they are. *(The other half, a check that passed on an empty answer, was repaired in the last release the same day.)* | The answer now has to name the person's own firm, client and month ([step 51](../../../step-51-capstone-demo-day/NOTES.md#tenant-isolation)) | Before a first real firm |
| Added the same day: the watch on every call to a client's books was run by hand. It isn't part of the automatic checks, one post to made-up books couldn't be traced, and it doesn't see direct reads of the database | No way round the door was found, and the two direct reads known in the running product are behind the database's own wall between firms ([record](../../../step-51-capstone-demo-day/evidence/door-paths/README.md)) | The next product release |
| Support access by Ledger Desk is not logged. The texts said it was, and are corrected | No real firm yet | Step 47, and before a first real firm |
| The new words in the privacy texts are Claude's; neither the founder nor a lawyer has read them | The public page can be read by anyone from the day it is released, so the founder should read it before that | Before production |

## Switched off: what must be settled before each goes on

| Feature | Open points | Sign-off |
|---|---|---|
| **QuickBooks** | Handing a company from one firm to another; an empty amount in a ledger cell reads as zero; one free sandbox run on the final version | Not given. Looked at again on 30 January 2027 |
| **Learning** | *(Repaired on 27 December 2026, not released yet: it can be switched off; today's filter reads a lesson before it is shown or used; two gate runs at once; the needless call.)* Still open: the Worker's own login can fake an automatic way back; more suppliers' names are hidden, so fewer lessons can be made | Not given. Before a first real firm |
| **Our own company's workers** | A serious message in words our list doesn't know can be filed as small, and the founder then hears it only in the daily line, up to a day later. That misses the one-hour deadline in the worker's contract. The founder chose to keep filing and to read each one ("1a ok", 26 December 2026); Codex advised no filing. Each filed message stays on the daily line until the founder says that it is read (repaired 26 December). Only the messages that were shown are marked, and one that was deleted unread is counted (repaired after the third reading). Also: an alert lost on the way is heard only with its reminder; the notice that the workers are off can be lost for a day, or repeated at each run if the file store is missing. The daily line arrived on staging on 26 December, by the founder's word | **Given by the founder on 26 December 2026, 05:27 UTC** ("Yes, switch on, then tag"), on a card that named the first point. On in production since 05:52 UTC |
| **Webhooks** | The same notice is sent again, with the same ID, when the receiver's answer is lost; an address registered twice before the repair gets two; a message can still leave in the moment after an address is removed. By the rubric a side effect that can happen twice fails a step | Not given. [The list](../../../venture/product/docs/deploy.md#switched-off-until-signed-off-step-45) |
| **Corrections by chat** | A typed yes shows who asked, not that the new account is right; two matching corrections approved at the same moment can cancel each other; no real AI has been shown to do it | Not given. The same list |
| **Billing, Telegram, WhatsApp** | Not part of this review | Not given |

## Repaired

Codex called these repaired in its second reading: an upload still being written behind a deletion; an account number shown under an invoice; bookkeeping words that were hidden; feedback collected before a firm turns learning on; three privacy texts that didn't match the code; a repeated registration of a webhook; an alert sent twice after a lost answer; a wrong firm taken for our own; a queue that delayed both workers, workers that were handed too much, and a deadline that moved; a guard script and the counts of the wrong trial.

Codex called these partly repaired, and the rest of each is in the lists above: the order of uploads, role and client in one look, wide name marks and birth dates, an old privacy pass, the first privacy finding, a needless call after an answer, all of step 45's other points, and a serious support message.

## Not tried

- A real AI making a correction by chat. The try on staging on 26 December stopped too early and gave no verdict. It isn't repeated in this release, because corrections by chat are switched off.

## Assumed by Claude

- The two pieces of advice, the dates, and what counts as on and off, which was read from the settings in the code and not from production itself.
- That no real firm joins before the filter is looked at again.
- That Codex's third reading is the last one for this release. Its five points were repaired after it, or are named above, and Codex hasn't read those repairs.
- (27 December 2026) The two gate runs and the needless call count as repaired by step 43's patch of the same day; the tests that show it are in that patch.
