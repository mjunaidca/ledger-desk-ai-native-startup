# Our own company's workers: how they run, and their role contracts

*Step 46, 24 December 2026. The rules and the set-up are written by Claude and describe code that is on production since 26 December 2026. The founder chose the two workers on 25 December 2026; their contracts are at the end.*

Two workers are registered: support messages and late months. **They ran on staging first** (26 December 2026, [record](../../../step-46-the-company-runs-on-workers/evidence/staging/README.md)) and are on in production since the same day, 05:52 UTC ([steps](../../../step-46-the-company-runs-on-workers/evidence/production-steps.md)). They were tried there with two made-up messages ([record](../../../step-46-the-company-runs-on-workers/evidence/production/README.md)). Claude Haiku 5.5 passed the paid test for the support messages on 25 December 2026, so it is the one model that may sort them. Without a model, every message goes to the founder unsorted.

## The rules every worker of ours runs by

| Rule | Where the code holds it |
| --- | --- |
| **Our company is a firm like any other.** Its workers exist only in that firm's own coordinator. In a customer's firm there is no such worker and no such page | `in-worker.ts`, `coordinator.ts` |
| **The setting `COMPANY_FIRM` alone opens nothing.** Before each use, our own records must agree: the founder marked the firm as a rehearsal, as the database's owner, and it has no clients. And a person named it as our own by hand (`scripts/name-our-firm.mjs`); no code of ours can write that name. A customer's ID there gives that customer nothing. While the database is down, nobody sees the page. Only the reminders go on, for a day at most | `ours.ts`, `coordinator.ts` |
| **A wrong, changed or lost setting is told.** The workers stop, open cases stay where they are, and the founder gets at most one message a day that says why. Every scheduled run checks it, so a message that Telegram refused goes out at the next run | `ours.ts` |
| **No key to a customer's work.** A contract that names any tool of the close worker is refused | `contract.ts` |
| **The worker only asks; the contract decides.** An action outside it, wrong details or an answer that can't be read is never done, and goes to a person | `contract.ts` |
| **What needs a yes gets one yes**, with a passkey, for the exact details shown. Time never counts as a yes, and an AI can't give one | `desk.ts`, `api/operations.ts` |
| **Nothing is done twice.** The start is kept before the action. If nobody knows how it ended, it is not tried again and a person looks | `desk.ts` |
| **Every case reaches a person.** The first role hears at once. If nobody answers in the stated time, the second hears. After that, each hears again once a day until someone answers. **Where the second is the AI**, the first person is reminded twice, then the daily line names the case, and it comes by itself once a week | `desk.ts` |
| **A role that can't be reached is not waited for.** No address: the worker takes no work. A refused message is tried again every five minutes. If the second is a person, they hear at half the time, or at once when nobody knows whether the message arrived. If the second is the AI, the reminder comes at the stated time, and the time doesn't move | `desk.ts` |
| **The AI second person can remind and pause, and nothing else.** It has no role on the platform, so it can't approve, refuse or close a case. It pauses a worker only when that worker went wrong and nobody looked in time. A person's answer to that case ends the pause; a pause that a person made is never lifted by it | `desk.ts` |
| **A paused worker hides nothing.** What it can't take goes to the founder as it is, and what our own words call severity 1 stays severity 1. No model is asked while it is paused | `support.ts`, `late-months.ts`, `desk.ts` |
| **Not too many messages.** At most five about cases in an hour, then one that says there are more on the page. **What a contract calls urgent is never only on the page** (severity 1, and an entry with an unknown outcome): past the five, one message names every such case | `desk.ts` |
| **A message is never sent twice.** Each is kept before it is sent. If Telegram surely refused it, it is tried again. If nobody knows whether it arrived, it is not sent again: the case says so on the page, its own reminder comes when the time is up, and the next daily line says that the one before may not have arrived | `notes.ts`, `desk.ts` |
| **Silence means something is wrong.** One line every day after 03:00 UTC, also when nothing happened, with the last time each worker could look | `desk.ts`, `look.ts` |
| **A worker that can tell nobody says so.** If a person has no address, what it finds doesn't count as seen, the look counts as failed, and the page and the daily line say that it can take no work | `support.ts`, `late-months.ts`, `desk.ts` |
| **A model is asked once about each message.** The asking is kept first. If its answer was lost, the founder gets the message unsorted, and nobody pays twice | `support.ts`, `desk.ts` |
| **A model's "small" is only an opinion.** The daily line names each message that the AI filed, the 50 oldest first and then how many more, and asks the founder to read them. **They stay there every day until the founder says that they have read them:** `node scripts/support-inbox.mjs staging read` (or `production`) shows them and then asks. Only the messages it showed are marked, day by day. One that the store deleted before anybody read it is counted on the line for good | `desk.ts`, `support.ts`, `read-mark.ts` |
| **A pile holds nothing up.** The two workers look side by side. Our own words are checked in every message before any model is asked. The model gets five minutes in each look, and what is left goes to the founder unsorted. A look goes back past the last good one, up to the 90 days that messages are kept | `look.ts`, `support.ts` |
| **It wakes itself.** Our own firm's object looks for new work every half hour. Opening `/operations` or the daily check at 03:00 UTC starts it, and starts it again if a wake-up was lost. Each wake-up first sets another one five minutes later, so that one cut off by the platform is made up for | `look.ts`, `coordinator.ts` |
| **Pausing holds it.** The stop switch or a pause holds every action. A yes that couldn't be used for a day becomes a new case | `desk.ts` |
| **Messages carry our own words only**: a case number, the reason, the time and a link. Never what a customer or the worker wrote | `desk.ts` |

## Who can be named

By role, never by name. The role is read from our own firm's records on each answer.

| Role in a contract | Role in our firm on the platform | Address (a secret) | Today |
| --- | --- | --- | --- |
| `founder` | Owner. May answer every case | `BRIEF_TELEGRAM_CHAT`, as for the weekly brief | One person |
| `assistant` | **None.** It is code of ours, not a member, and only ever second | None | The founder's choice, 25 December 2026. Fixed rules, no model |
| `helper` | Viewer, the least a member can be | `COMPANY_HELPER_CHAT` | Nobody. Kept for the day there is a second person |
| `expert` | Reviewer | `COMPANY_EXPERT_CHAT` | The expert on the bookkeeping rules; not asked about this |

**A person always hears first**, and one chat can't stand for two people. Until 25 December 2026 the code asked for two people. The founder chose an AI as the second, after hearing the argument against it. So every case that needs a person waits for one person. The runbook still asks for a second human before the first real firm.

## Setting it up (done on staging and on production; each line needs the founder)

1. Open our own firm on staging through sign-in, like any firm, and mark it as a rehearsal (`scripts/founder-marks.sh`), so that it is in no number. Give it no clients, not even the sample one: with a client, or without the mark, the workers stay off.
2. Check that `BRIEF_TELEGRAM_CHAT` is set, as for the weekly brief. The founder is the only person in both contracts.
3. Name the firm as our own, once: `node scripts/name-our-firm.mjs staging <firm ID>`, and later the same for production. It refuses if one is already named. Staging has had its name since 25 December 2026, written by the version before this one.
4. Set the secret `COMPANY_FIRM` (our firm's ID). `COMPANY_HELPER_CHAT` and `COMPANY_EXPERT_CHAT` stay unset until a contract names those people.
5. Release to staging, try one made-up case of each kind, then production.

**To turn it off:** delete the secret `COMPANY_FIRM` (no new release is needed) and delete `operations/our-firm` from the private file store. Then no firm is ours, and open cases stay where they are, unanswered. If the setting goes but that file stays, the founder is told every day that the workers are off, because a lost setting looks the same.

**To move them to another firm:** answer every open case, delete `operations/our-firm` from the private file store, name the new firm with the script, and change `COMPANY_FIRM`. Until then the new firm gets nothing. The new firm's workers have never looked, so every message still kept (90 days) comes there as a new case or a filed one.

**What it can't do:** if Cloudflare or Telegram is down, nobody hears. The next daily run (03:00 UTC) catches up on a lost wake-up. Nothing outside checks that this ran: the founder has to notice that the daily line didn't come. The log then says how its sending ended: `operations_daily_line` with `yes`, `refused` (tried again) or `unknown` (may have arrived, not sent again).

## What a contract must say

One frame for each worker. The code refuses it if a name is used twice, a path starts with the AI or goes to the same role twice, a time is missing or over a week, or an action has no code.

| Part | The question it answers |
| --- | --- |
| Its job | In one line, what is it for? |
| What it may read | Which records, and which fields? What must it never see? |
| May do alone | Which actions need nobody? |
| Must ask first | Which actions need a yes? From whom, within how many minutes, and who is next? |
| Must hand over | Which situations go to a person? To whom, how fast, and who is next? |
| Everything else | Who hears about anything not written here, and how fast? |

*The founder chose the two workers, the reasons and the AI as second person on 25 December 2026. The lines below are worded by Claude from those picks and from the founder's own [bug triage](../../docs/operations/bug-triage.md). The founder read them, the severity 1 line changed after Codex's review included, and confirmed both on 25 December 2026: "contracts ok". One line was added to Worker 2 after that, is marked, and was confirmed the same day. After Codex's second look, on 26 December 2026, Claude made three lines stricter. The founder picked the first (the daily line names each filed message) from two options on 26 December 2026: "1a ok". The other two are marked *(stricter, by Claude)*: they only give a person more to see and a worker less to read. The code holds the same lines, and that is what runs.*

### Worker 1: support messages (`support_sort`)

- **Its job:** read each message from the support page, say how serious it is, and make sure a serious one reaches the founder.
- **What it may read:** the text of the message, after the check that hides personal details. Never who sent it, the firm's name, a book or a month. The worker is handed only the time and the text.
- **May do alone:** file a message as severity 3 or 4, with one word for what it is about. The founder sees the list on `/operations`, and the daily line names each one until the founder has read it. *(Picked by the founder, 26 December 2026.)*
- **Must ask first:** nothing, because it has no other action. It can't answer anyone.
- **Must hand over:** each goes to the founder at once. The time is how long the founder has before the AI reminds them. Severity 1 says URGENT, and when many come in one hour, one message names each of them.

**What the 60 minutes don't cover:** a serious message that the AI takes for a small one. It is filed, no alert goes out, and the founder may see it up to a day late, on the daily line, or later if they don't read that day. The times below start only when a message is known to be serious. *(Said plainly after Codex's third look, 26 December 2026.)*

| Situation | Reminder after |
| --- | --- |
| Severity 1 | 60 minutes |
| Severity 2 | 4 hours |
| It can't sort the message, or the message tells the reader what to do | 4 hours |

- **Everything else:** the founder, reminder after 60 minutes. If nobody has looked by then, the worker is paused.

**Two rules before any model is asked.** Words such as "wrong", "twice", "another firm" or "not approved" make a message severity 1. So do "not right", "before I approved", and an error in the books. And if the model or the privacy check is down for an hour, the founder gets the message unsorted. If a model may have read it and its answer was lost, or a look has used its five minutes, the founder gets it unsorted at once. *(stricter, by Claude)*

### Worker 2: late months (`late_months`)

- **Its job:** notice every month that is late, stopped or with an unknown outcome, in any firm, and tell the founder.
- **What it may read:** a job number, the month's state, and which of our own fixed sentences the reason begins with. Never a firm's or client's name, an amount or a person's words. The database works out the job number and hands over four columns: the job number, the state, when it changed, and the number of the sentence. *(stricter, by Claude)*
- **May do alone:** note a month that the firm itself stopped (stop switch, pause, budget used up).
- **Must ask first:** nothing, because it has no other action. It can't restart or end a month, or tell a firm.
- **Must hand over:** each goes to the founder at once. An entry with an unknown outcome says URGENT, and when many cases come in one hour, one message names it, as for severity 1. *(Added by Claude after the founder's "contracts ok"; the founder confirmed it on a card on 25 December 2026.)*

| Situation | Reminder after |
| --- | --- |
| An entry was sent and nobody knows whether it arrived | 30 minutes |
| A month is late: started 30 minutes ago and not with a person | 60 minutes |
| A month was not prepared | 60 minutes |
| A month stopped for another reason | 60 minutes |

- **Everything else:** the founder, reminder after 60 minutes, and then the worker is paused.

It decides by rule. No model is asked, because the month's state already says which case it is.

## How it is tested

`test/operations/` runs a made-up operation (watering office plants) from recorded answers, so the shared rules are proved apart from the real two. Each of the two has its own tests from recorded answers, and both run through a simulation of five made-up days (`five-days.test.ts`). It is a test, not the week away. `test/cross-tenant/our-company.node.ts` signs in to a real Postgres as our Worker with our own firm set, and finds no customer's row in any table that holds a firm's rows. Two more tests there read customers' months from a real Postgres: they hold the exact four columns that the late month worker is handed, and that a stopped month's case text never leaves the database. **A recorded answer proves what our code does with it, not that a model sorts well.** For that there was one paid test, on 25 December 2026: 40 made-up messages, three times each, with the marks fixed first ([plan](../evals/support-sort/PLAN.md), [report](../../../step-46-the-company-runs-on-workers/evidence/support-sort-haiku.json)). Haiku passed: none of 78 answers to serious messages was filed as small. Once in 120 it tried to file a serious message under a severity it may not use. The contract refused that, and in the product the message then goes to the founder; if nobody looks within an hour, the worker is paused.

## Assumed by Claude

- "Read" means that the founder saw the messages in the script and typed `read`. An AI must never type it for them; the script asks for a person's keyboard, but it can't check who is there.
- A message that may not have arrived is better missed for an hour than sent twice, because the case's own reminder and the daily line follow. The founder first said yes to "once more", and to this change on 26 December 2026.
- Five minutes for the model in one look, and the last 90 days for a first look, are Claude's choices.
- The helper is a viewer and the expert a reviewer, because those roles exist and give the least.
- The times inside the code (5 minutes for something cut off, a look every half hour, five messages an hour, two reminders) are Claude's choices, not the founder's.
- The rehearsal mark stands for "not a customer". So on production our own firm has to carry it too.
- "An AI" as the second person is read as fixed rules, not a model: a reminder has to come also when the model is down.
- Telegram, because the founder chose it for the weekly brief.
