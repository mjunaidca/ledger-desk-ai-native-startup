# Runbook: when something goes wrong with Ledger Desk

For whoever is on hand, not only the founder. Follow it line by line; you don't need to know the code. Drafted by Claude from the product's code and its deploy notes, 23 December 2026; then used by an AI that had never seen the product, first on paper and then on staging (`incident-drill.md`). A second AI used it on paper on 25 December, for data seen across firms. No person has tried it yet.

**Three rules**

1. **Stop first, understand second.** A stopped month waits safely. Nothing already posted is undone by stopping.
2. **Never enter by hand an entry whose outcome is unknown.** It may still arrive, and then it is in the books twice.
3. **Never paste a password, key or connection string into a chat.** Where access is kept is at the end of this page; the values are not.

## Start here (two minutes)

1. Write down the time. On paper or in a note, keep three columns: the time, what you saw, what you did.
2. Came here from a GitHub mail? Open the run it links to: the red line says what is wrong, in the words of the table below. Otherwise open the status page (its address is under "Addresses").
3. Find the line that fits:

| What you see | Go to |
| --- | --- |
| The page says "Not working properly", or people can't open Ledger Desk | Incident 2 if there was a release today, otherwise incident 3 |
| "Some months are taking longer than usual", or "could not be prepared" | Incident 1 |
| "We do not know yet whether they reached the books" | Incident 4 |
| A person's typed message is refused because "the check that hides personal details is not answering" | After a quiet spell this can happen, most often to messages from a phone: ask them to send it again in a minute. Still refused after five minutes: call the founder, who looks for `privacy_filter_failed` in the Worker's logs. Nothing goes out unchecked meanwhile |
| A person says a figure, a name or an entry is wrong, or is not theirs | **Incident 5, at once** |
| The status page itself doesn't open | Look at [Cloudflare's status](https://www.cloudflarestatus.com/). If Cloudflare is down, nothing of ours can be fixed: go to "Tell customers" |

4. If you can't tell which line fits in five minutes, treat it as incident 5: stop the work, then call the founder. If only months are late, stay in incident 1, even when you don't know why.

## If the founder doesn't answer

The founder's number belongs on the printed copy of this page, never in the repository (**not written on one yet**). Call twice, five minutes apart. After that: the second person with access acts instead (**nobody yet; chosen on 23 December 2026: before the first real firm starts**). If you are not that person, you may look, run what this page says "only reads", phone firms, and ask them to press their stop switch. Don't roll back, close the address, publish a notice or touch the database. One exception, for data seen across firms:

**The helper may close Ledger Desk for everyone, until the founder wakes** (the founder's decision, 25 December 2026). Only when all four are true:

1. The caller sees a client or a figure that they say isn't theirs. A wrong amount alone never closes anything.
2. You asked them to read out the name and to check that it isn't an old or renamed client of their own.
3. That firm's stop switch is on.
4. You called the founder twice, five minutes apart, with no answer.

Then close the address as in incident 5, write down the time, and keep calling. You don't open it again: the founder does.

**Not in force yet.** It starts when the helper has their own access to that one switch and the list of firms' contacts exists. Until then, phone the firms you can reach and ask them to press their stop switch, and close nothing. Know what that leaves open: a stop switch stops the AI's new work and hides nothing, so what was seen can still be seen until the founder answers.

## Addresses

| | Staging (made-up firms, drills) | Production |
| --- | --- | --- |
| Ledger Desk | `https://ledger-desk-staging.mr-junaid-ca.workers.dev` | `https://ledger-desk-prod.mr-junaid-ca.workers.dev` |
| Status page | `https://ledger-desk-staging-status.mr-junaid-ca.workers.dev` | `https://ledger-desk-status.mr-junaid-ca.workers.dev` (not deployed yet) |
| Worker name in commands | `ledger-desk-staging` | `ledger-desk-prod` |

Commands run in the folder `venture/product`. Ask Claude Code to run them: it shows each one, and the founder says yes to anything that changes production.

## The stop switch

It stops the AI's new work, in months and chats, for **one firm**.

- **On:** sign in to that firm, open the home page, find "Stop switch", press **Stop all AI work**. Any of the firm's staff may.
- **Check:** the box now says "Ledger Desk is stopped for your firm". A month that is already running stops at its next step, so it can go on for some minutes. Reload the page then: a red box, **"Needs a person"**, names the client and month, with the reason "The firm's stop switch is on." A month that only waits for a person ("waiting for approval", "waiting for signature") wasn't running, so it keeps saying that. If the red box doesn't come within five minutes, none was running, and the stop still holds.
- **Don't be misled:** the box below, "The AI's month work: on", is a different and smaller control. It can go on saying "on" while the firm is stopped. You don't need it.
- **Off:** a **reviewer** of the firm presses **Let the work go on**. Only once the founder says the cause is found, or that it was a false alarm. Months that stopped stay stopped: the reviewer presses **Carry on** beside each one in the red box, and uses their passkey. Then check: the box says "Stop switch: off".
- **We can't press it for a firm.** Only its own people can, signed in as themselves. Phone them and ask. In a drill you play one of them, so there you do press it. If several firms are affected, use the rollback in incident 2, or close the address as in incident 5.

## Incident 1: a month is late, or was not prepared

**Find which firm.** The alert names none, because the status page is public. Open the Neon console, project **ledger-desk**, branch **production**, **SQL Editor**, database **ledger_desk**. Paste everything in [`late-months.sql`](late-months.sql) and press Run. It only reads. Each line is one stuck month: the firm, the client, the month, its state, how many minutes since it last moved, and its job number.

| State | What it means | Go to |
| --- | --- | --- |
| `starting` or `started` | Late: it has not reached a person | On with this page |
| `stopped` | It gave up, or somebody stopped it. The firm's home page shows the reason | On with this page |
| `outcome_unknown` | An entry was sent and no answer came | Incident 4 |

**Find where it stopped.** This only reads too. The last word is how many days to look back:

```sh
zsh scripts/trace.sh <job number> production 1
```

Each line is one piece of work: how long after the start, how long it took, `ok` or `ERROR`, and which part of the product did it. Look at the last lines:

| The last lines | What it means |
| --- | --- |
| `ERROR` and `model_call` | The AI did not answer. Look at [Claude's status](https://status.claude.com/) |
| `ERROR` and anything else | A fault of ours. Give the founder the job number and that line |
| All `ok`, but old | The work stopped between two steps. The same: job number and line to the founder |
| "No span of ..." | It never began, or it is older than the logs. The same |

**Stop.** Nothing to stop: a month that is not prepared has posted nothing.

**Fix.**
- **Our own account is refused** (a `model_refused` line whose message names usage limits or the credit balance, or whose type is `authentication_error`): waiting doesn't help before the date in that line. Raise the limit in the Claude Console, for the workspace and the organization, or replace the key, and then a reviewer carries the month on. Since 27 December 2026 people are told that it is ours to fix. Nothing warns us before a limit is reached.
- Claude is down: wait. Do not press "carry on" again and again, because each try costs the firm part of its budget. Once Claude is back, a reviewer carries the month on.
- The reason says the budget is used up, the work is paused, or the stop switch is on: that is the firm's own setting, not a fault. Tell them which.
- Anything else: keep the job number and give it to the founder.

**Tell customers** before 4 hours have passed since the month was started: that is what we promise. Sooner if its due day is today.

## Incident 2: a release broke it

**Find.** List the releases, newest first, with their times:

```sh
npx cf workers deployments list --worker ledger-desk-prod --per-page 3
```

If the trouble began after the newest one, it is the release until proven otherwise.

**Stop and fix.** Put back the version before it. The founder says yes, then:

```sh
npx cf workers deployments create --worker ledger-desk-prod --strategy percentage --versions '[{"version_id":"<VERSION BEFORE>","percentage":100}]'
```

**If the version before is older than `93d8249d` (23 December 2026), Cloudflare refuses it.** That release added a part that can't be taken away, so `93d8249d` is the oldest we can go back to. The same is true of any later release that adds such a part; `deploy.md`, "How far back", names them. Then the only way is a fixed new release: close the address as in incident 5 if the fault harms anyone, post a notice, and have the founder start the fix.

**Check.** The sign-in page opens and the home page loads. The database is not rolled back, and doesn't need to be: database changes only add. **One trap:** a version from before step 35 has no health check, so the status page goes on saying "Not working properly" after such a rollback. Then trust the sign-in page, and post a notice.

**Afterwards.** Look at every month that was running at the time: it goes on with the old code.

### If it is a release of lessons (step 44, on production since 25 December 2026; no firm learns there yet)

Suggestions got worse at one firm, and no new version of the worker went out. The founder looks, and goes back with one command. Nothing is deployed, and a job in progress gets the earlier lessons at its next question:

```sh
zsh venture/product/scripts/release.sh status <FIRM ID>
```

```sh
zsh venture/product/scripts/release.sh rollback <FIRM ID> <RELEASE NUMBER>
```

If another release was on trial, taking back the one in use ends that trial too, also for the months already in it. The same command twice goes back once. Entries that a reviewer already approved stay as they are: correct them as in incident 5.

## Incident 3: the database can't be reached, or data is gone

**Find.** Look at [Neon's status](https://neonstatus.com/). Then open the Neon console, the project's **production** branch: is it there, and is its compute running or suspended for a limit of the plan?

**Stop.** If the data is **wrong or missing**, not only unreachable, every hour counts: the free plan keeps only [6 hours of history](https://neon.com/docs/postgres/backup-restore/history-window) (opened 23 December 2026). Write down the last time the data was right. Ask each firm to press its stop switch.

**Fix.**
- Neon is down: wait. Months wait too, and go on by themselves for the steps that can be tried again.
- A limit of the plan is reached: the founder decides whether to pay for a bigger one.
- Data is wrong or missing: **restore to a new branch, never over production.** In the console, Branches, create a branch from `production` at the time you wrote down. If that is over 6 hours ago, use the newest snapshot or the newest file in `~/ledger-desk-backups/`. Compare it as in `restore-drill.md` before anyone decides to use it. Moving production to it is the founder's decision.

**Tell customers** at once if anything they entered may be lost, with the time from which.

## Incident 4: nobody knows whether an entry reached the books

**Find.** The home page names the month: "Look in the books for the entry before anything else is done."

**Stop.** Tell the firm: **do not enter it by hand, and do not approve it again.** Ledger Desk does not send it twice.

**Fix.** Somebody who can see the firm's books looks for the entry, by its amount and date.
- It is there: give the founder the month and what you saw. The record is settled from what the books say.
- It is not there: wait 30 minutes and look again, then give it to the founder. There is no button that settles this yet.

**Tell customers** by phone, the same day. This is about their money.

## Incident 5: a wrong entry, or somebody saw what is not theirs

Treat a report as true until it is shown to be false.

**Stop comes first here.** Ask the firm to press its stop switch, or press it yourself in a drill, and ask the questions after. **Then call the founder**, after the first answers. Call at once, in the middle of the questions, if anything may belong to another firm.

**Find.** Write down: the time of the call, the person and their firm, a number to call back, the client, the month, which entry and on which page, what it says and what they expected, and when they saw it. **Ask: "Does anything you see belong to another firm or client?"** The answer changes what you do next. Then ask: "Has anyone approved it?" "I don't know" is a common answer. Then ask them to find out and to approve nothing meanwhile, and treat it as approved until you know. Take no screenshot of a customer's figures into a chat or the repository.

**What the stop does to an entry.** An entry approved but not yet sent stays unsent while the firm is stopped, and is sent when the month is carried on. One already sent is not called back. A month that waits for approval can still be approved or rejected while the firm is stopped, so tell them to approve nothing. A month in the red box takes neither.

**Stop more, if needed.** **If one firm saw another firm's data, close the whole product first.** A client's name that nobody at the firm knows is enough; don't wait for the logs. The founder (or the helper, under "If the founder doesn't answer") closes the address in the Cloudflare dashboard (the Worker, Settings, Domains & Routes, switch off `workers.dev`). Nobody can use Ledger Desk then, and that is right. A rollback alone is not enough: the version before may have the same fault. Work already started in the background goes on. Closing also shuts the approval pages and every firm's stop switch, so nobody can reject an entry or stop their own work until it opens again.

**Fix.**
- A wrong entry nobody has approved: it is only a proposal and is in nobody's books. Tell them not to approve it. Their reviewer presses the link beside the month under "Your clients" ("Open the month's approval page", "Open the page for entry …" or "Open the signing page"). Opening and reading changes nothing: approving, signing and rejecting each ask for a passkey. There they choose **Reject with your passkey**. No correcting entry is needed.
- A wrong entry that was approved: it is in the books with who approved it. It is not deleted; the firm's reviewer has a correcting entry made and approved, as their own accounting rules say.
- Data across firms: the address stays closed until the exact case that was reported has been tried again on the version going back up, and is refused, every test in `test/tenant` passes, and someone other than the founder has looked. If it was a false alarm, the founder opens it again as soon as they see that, without these three. The founder reads the logs for that time and works out exactly which firm's data was seen and by whom. The tests that must be red first, then green: `npx vitest run test/tenant`.

**Ending it,** once the founder says the cause is found, in this order: the firm's reviewer rejects the wrong entry if nobody approved it; then presses **Let the work go on**; then **Carry on** beside a month in the red box. If the month was in the red box already, its entries can't be rejected until it is carried on and asks for approval again. Rejecting a month's entries before any was approved ends that month: tell the founder, who says how it is prepared again.

**Tell customers.** A wrong entry in one firm: whoever took the call tells that firm, by phone or in writing, within the hour, with the second text under "Tell customers". Data seen across firms: whoever took the call tells the firm that called, within the hour, with the third text. The founder phones the other firm the same night, as soon as the logs show whose data it was, and phones the first firm with what was found. The law may give a deadline in hours for telling an authority: ask a qualified adviser the same day. Nothing here is legal advice.

## Incident 6: a bill is missing, wrong, or a firm that paid can't start a month (step 37)

1. Look in the Worker's logs for `billing_firm_failed` or an error that names `BILLING`. The daily run is at 03:00 UTC and tries again by itself the next day. Running it twice never charges twice.
2. **A firm paid but new months are still refused:** the next daily run reads the bill again from Stripe. To wait less, send the bill's last event again from Stripe's dashboard.
3. **"A draft bill does not add up to its charges":** somebody changed the draft in Stripe. Nothing was sent. Delete the extra line in Stripe, never one of ours.
4. **A firm says a month is wrong:** its owner disputes it on the billing page. Only the founder decides: `zsh scripts/billing-dispute.sh list`, then `uphold` or `refuse`.
5. **Never void a bill in Stripe to correct it.** The product reads a void bill as cancelled for good: its months are not billed again, and a credit for one of them is never made. Uphold a dispute instead.
6. **Stop all billing:** set `BILLING` to `off` and deploy, with the founder's go-ahead. No bill is made and no month is refused for one. Months signed meanwhile by a firm that agreed to a price are billed when it is on again.

## Tell customers

1. **The status page's notice.** Add a line at the top of `status/notices.json`, then ask Claude Code to publish it, with the founder's yes:

   ```sh
   zsh scripts/deploy-status.sh production
   ```

2. **The firms affected, directly**, by the contact they gave us. The contacts are kept in a shared password manager (chosen on 23 December 2026, **not set up yet**; there is no real firm today), never in this repository. Never name one firm to another.

What to write, filled in, in plain words:

> Since [time, with the time zone], [what does not work]. What you have approved and posted is safe [only if you have checked]. You don't need to do anything [or: please do not enter ... by hand]. We will write again by [time], also if nothing has changed.

For a wrong entry:

> At [time] you told us that an entry for [client], [month] looks wrong. At [time] the AI's new work for your firm was stopped. Please don't approve the entry, and don't enter a correction by hand. Please tell us if anyone has approved it. We will write again by [time, within an hour], also if nothing has changed.

For data that may be another firm's, to the firm that called (leave out what is not true yet, and never name the other firm):

> At [time] you told us that an entry for [client], [month] looks wrong. At [time] the AI's new work for your firm was stopped. Please don't approve the entry, and don't enter a correction by hand. The name you didn't recognise may belong to another firm; we don't know yet, and we are checking. [We closed Ledger Desk at [time] while we check, so it won't open for you now.] Please tell us if anyone has approved the entry. We will write again by [time, within an hour], also if nothing has changed.

To the firm whose data was seen, by phone, by the founder: "Between [time] and [time] somebody at another firm could see [exactly what] about your client [name]. We closed Ledger Desk at [time]. We are checking whether anything else was seen, and I will call you again by [time]." Say only what the logs show.

If we closed Ledger Desk over a false alarm, to every firm the same morning: "We closed Ledger Desk from [time] to [time] because of a report that we took seriously. It was a false alarm: no firm's data was seen by another [only if you have checked]." Then write down what set it off, and change the four checks if they let it through.

For a false alarm: "We looked at the entry you reported at [time]. [What it was, in one sentence.] Nothing was changed in your books, and the AI's work is on again since [time]." The write-up below is then one line, not a report.

And after a fault: "Fixed at [time]. What happened: [one sentence]. What we changed so that it doesn't happen again: [one sentence]."

## Afterwards, within two days

The founder writes what happened, when each thing was noticed, and one change to the product, a test or this page. If somebody had to guess at a step, that step is rewritten.

## Where access is kept (never the values)

| What | Where | Who has it |
| --- | --- | --- |
| Cloudflare, for logs, releases and rollback | The founder's Cloudflare account; signed in on the founder's Mac | The founder |
| Neon, for the database | The founder's Neon account | The founder |
| GitHub, for the code and the alert mails | The founder's GitHub account | The founder |
| Production's secrets | Set in Cloudflare; can be replaced there but not read back. The names are in `deploy.md` | The founder |
| Made-up people for drills | `.staging-test-accounts.json` on the founder's Mac | The founder |

**The weak point, said plainly:** everything needs one person and one computer. If the founder can't be reached, a helper can tell customers by phone and ask firms to press their stop switch, and look at what only reads, and nothing more. **The fix is a second person with their own access, before the first real firm starts.** Until then no real firm starts.

## Every month

- Open GitHub, Actions, "status watch", and see that scheduled runs from today are listed. If there are none, no alert mail can come: turn the workflow on there. GitHub disables schedules in a fork by default, and after 60 days with no activity in a public repository.
- Run the outside check by hand once on the same page (Run workflow).
- Take a Neon snapshot or run `scripts/backup-branch.sh`, and see that the newest file is recent.

## Assumed by Claude

- Two calls five minutes apart are enough before a helper goes on without the founder.
- The dashboard's place for switching off the address is from memory; look at it once before the drill.
- These five are the most likely, from the product's design and past steps' findings. No real incident has happened to rank them by.
- The months of a firm go on by themselves after a short database outage because each Workflow step is tried again; this was not tried with the database really off.
- 25 December 2026: the third text and the words for the other firm were drafted by Claude; no lawyer has read them.
- 25 December 2026: that rejecting a month's first entries ends it was read from `src/month/monthly-close.ts`, not tried.
- 25 December 2026: what the stop does to an entry was read from the code and from three tests in `test/month/workflow-edges.test.ts`, not tried on staging. That rejecting works as approving does while a firm is stopped was read from the code only.
- 27 December 2026: the line on our own refused account was added after the workspace's monthly limit was spent that day; that a raised limit counts at once was seen once.
