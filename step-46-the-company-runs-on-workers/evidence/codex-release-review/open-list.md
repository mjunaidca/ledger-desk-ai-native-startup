# Codex's findings on the release up to step 46: what holds production, and what stays open

Written by Claude on 26 December 2026. The repairs are joined. Codex's five answers on the version before them, unchanged, are in `codex-answers/`. All five say hold. Codex has not looked at the repairs yet, so "repaired" here means: Claude repaired it, and a test fails when the repair is taken out.

**The bar.** A finding holds production when it shows a private detail, books or sends something twice, crosses from one client or firm to another, lets someone act without the right role or approval, or leaves data behind after a deletion. Everything else may stay open here, with a reason and a date. The project's coordinator (Claude) set this bar, not Codex and not the founder. Codex's own severity is kept beside each finding, so nobody has to take our sorting on trust.

## Holds production until repaired

| Part, finding | Codex says | Why it meets the bar | State |
|---|---|---|---|
| Fixes 1: an upload that is still writing can leave a client's file behind after a deletion | High | Data left after a deletion | Repaired, all tests pass |
| Fixes 3: role and client assignment are read separately | High | Acting on a role that was taken away | Repaired, all tests pass |
| Fixes 6: a webhook can leave just after access is taken away | Medium | Shows a client's ID and month without the right role | Can't be closed fully: no check covers the time until a message arrives. The person is checked directly before each post, the next event isn't sent, and tests show it. The rule is written in `docs/architecture.md` |
| Filter 1: "invoice" on the line gives back a bank account number | High confidence | Private detail | Repaired, all tests pass |
| Filter 2: a wider mark gives back a person's name; a birth date from 2015 on stays visible | High confidence | Private detail | Repaired, all tests pass |
| Filter 3, second half: an old pass is reused after the privacy rules change | High confidence | A lesson that fails today's rules could still be shown | Repaired, all tests pass |
| Follow-ups 1: a privacy finding is not saved at once, so the page can still show the lesson | High confidence | Private detail | Repaired, all tests pass |
| Step 45: a correction can be filed in a preparer's name without their asking | High | Acting without the person's word | Repaired, all tests pass |
| Step 45: the same correction can go through two drafting paths | High | Books twice, if a reviewer approves both | Repaired, all tests pass |
| Step 45: a repeated webhook registration sends one event twice | High | Sends twice; an automatic fail in the rubric | Repaired, all tests pass |
| Step 46, 2: an alert can be sent twice after a lost reply | High | Sends twice; an automatic fail in the rubric | Repaired, all tests pass. An alert that may have arrived is never sent again; its reminder comes instead |
| Step 46, 3: a wrong made-up firm can be taken for our own company | High | Crosses from one firm to another | Repaired, all tests pass. A person names our firm by hand, and no code can |

## The bar doesn't settle these: they are repaired before production too

Agreed with the project's coordinator on 26 December 2026. None of them is let through without the founder's own word.

| Part, finding | Codex says | Why |
|---|---|---|
| Step 46, 1: Haiku can file a serious report without telling anyone | High, and first of its three fixes | No line of the bar covers a missed alert, but it is the harm the support worker exists to prevent. Haiku may still file one as small. The daily line then names each message it filed and asks the founder to read it, so a wrong one is seen within a day. Codex advised that Haiku files nothing. The founder chose this on 26 December ("1a ok") |
| Follow-ups 2 (repaired): feedback is collected before a firm turns learning on | Blocks, by Codex | The firm has not said yes to it, and the privacy notice says otherwise |
| Follow-ups 3 (repaired): the privacy texts don't match the code | Blocks, by Codex | A public page must be true on the day it goes live |
| Step 45 (repaired): the correction passes accounts that rule D3.16 keeps for a form | High | A reviewer still approves each one, but it goes round an approved rule |
| Step 45 (repaired, for our own chat): a judgment can still ride in the batch | High | A reviewer approves it, but without being shown that it is a judgment |

## May stay open

| Part, finding | Codex says | Why it can wait | By |
|---|---|---|---|
| Fixes 5: two senders of one upload pay for the AI twice | Medium | Costs a little; one document is kept. A lock held for the minutes that hiding takes could leave a document stuck, which is worse | 8 January 2027 |
| Step 45: drafting and signing can cross | Medium | Codex found no way for that draft to be booked | 8 January 2027 |
| Step 45: a crash can leave two posting records that disagree | Medium | A person must settle it; nothing is sent again by itself | 8 January 2027 |
| Step 45, all QuickBooks points: handing over a company, empty amounts | High and Medium | QuickBooks is switched off | Before it is switched on; looked at again on 30 January 2027 |

## Found while repairing

| Point | Why it can wait | By |
|---|---|---|
| Learning can be switched on for a firm but not off again; a budget of 0 stops only the paid part | It is on for no real firm | Before learning is switched on for a first real firm |
| Support access by Ledger Desk is not logged. The texts said it was, and are corrected | No real firm yet | Step 47, and before a first real firm |
| The new words in the privacy texts are Claude's; neither the founder nor a lawyer has read them | No firm has been sent them | Before they are sent to a firm |
| Pages and tools that only read still ask for the role and the client in two looks | The door asks again in one look before anything is approved, signed or posted | 8 January 2027 |
| An entry from a person's own AI app, or from the month's own worker, can still ride in the batch when its rule allows it | The reviewer sees each line of the batch, but the server can't tell what an AI read from what it worked out | Before a first real firm |
| Step 45: a real second correction of the same size between the same accounts may be refused | Refusing is safer than booking twice | 8 January 2027 |
| Step 45: addresses registered twice before the repair stay so | Made-up firms only; an owner removes one by hand | Before a first real firm |
| Step 46: a severity 1 whose alert was lost on the way is heard only with its reminder, up to an hour later | The price of never sending one twice | Looked at on 8 January 2027, before the week away |
| Step 46: if the object stops between keeping and sending "our workers are off", that day's notice is lost | The daily line is missing too, and the next day's notice comes | 8 January 2027 |
| Step 46: the daily line has not been seen on staging | It comes once a day, at 8 AM in Karachi | The first morning after the release is on staging |
| Filter: more businesses are hidden by mistake where names are hidden, 21 of 70 in our made-up texts (5 before this repair) | The price of never showing a person's name. It hides too much, never too little; a lesson about such a supplier can't be made | Before learning is switched on for a first real firm |

## Already repaired in the last version

- Follow-ups 5: step 43's guard script named a line that had changed. Corrected, and the guard is noticed again.
- Fixes 2 and 4: an older policy could become the current one. Repaired, all tests pass.
- Filter 3 (first half) and 4: our own account codes, amounts, supplier words and headings that were hidden by mistake. Codex's examples are repaired, and all tests pass.
- Step 46, 4, 5 and 6: a long queue that delayed both workers, workers that were handed more than their contracts say, and a failed first message that moved the deadline. Repaired, all tests pass.
- Follow-ups 4 and 6: the lesson sent to be indexed too early, and the wrong trial's counts. Repaired, all tests pass.

## Assumed by Claude

- The sorting under each heading, and every date on this page. The founder has not chosen them.
- "Books twice" covers two drafts of one correction, though a person would have to approve both.
