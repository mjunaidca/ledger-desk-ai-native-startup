# The pipeline: outreach, content and a weekly report

*Step 48, 24 December 2026. Drafted by Claude. No message was sent and nothing was published. The founder paused all outreach and its scheduled tasks on 9 December 2026, and only the founder can restart them.*

**What is scheduled, plainly: two things.** The weekly report runs on a timer once it is on main. Since 26 December 2026 a **Monday drafting task** is set up as well: every Monday at 8:47 am in Karachi it drafts one short piece and up to 5 requests for an introduction, with placeholders instead of names, into the project's files, and tells the founder. It sends nothing and uses no mailbox. The company was parked on 26 December 2026 until Part II of the academy is done, so **until 18 January 2027 it drafts only the piece, and no request for an introduction.** **Set up on 26 December 2026 at 09:40 UTC. It has not run yet; its first run is due on 28 December 2026.** Its instructions are in [monday-drafts.prompt.md](../../toolkit/gtm-pipeline/tasks/monday-drafts.prompt.md). **Cold outreach and its three older scheduled tasks stay paused,** and the outreach task below has no schedule, until the founder writes "resume". The days and times beside them in the table are a proposal, not a timer. On 26 December 2026 the founder first decided against a drafting task, and later the same day chose a "Done when" that includes one ([decision log](../decision-log.md)).

## What runs, and who decides

| Part | When (proposed, Karachi time) | Claude does | The founder does | State |
| --- | --- | --- | --- | --- |
| **Weekly report** | Monday 07:30 | Counts firms by segment and stage, and cost by channel. Uses no AI and no key | Reads it, picks one number to move | Built, run by hand ([25 December](pipeline-report.md)). **Starts when the founder pushes it to main** |
| **Content, and requests for an introduction** | Monday 8:47 am, the Monday drafting task | Drafts one short piece from a result already in the repo, and up to 5 requests for an introduction with placeholders | Approves, changes or rejects each. Publishes and sends them themselves | **Set up 26 December 2026. First run due 28 December; not run yet. Until 18 January 2027: the piece only, no requests** |
| **Outreach to firms the founder doesn't know** | Tuesday 09:00, proposed only | Drafts up to 10 messages for the open segment | Approves each one | **Paused, no schedule.** Needs "resume" and the checklist below |

Every draft stops at the founder. No part of this can send or publish: the task instructions forbid it, and the report has no way to.

## 1. The weekly report

The [tool](../../toolkit/gtm-pipeline/) reads the tracker, a list of stages reached after the first talk, and the hours and money of each channel. It compares each channel's cost per customer with step 41.

The report is public. So every label it prints is fixed in its code, and the file the founder updates holds only numbers, dates and a state from a short list. A name typed there as a label, a state, a count or any new field stops the report, and the error doesn't repeat it. The log of the run is public as well: the report checks the three files first, the tests run after it, and neither prints a value from the files when it fails. What is printed, because it is the report: counts, sums of hours and money, the hourly rate and valid dates. No single number above 99,999 is taken, no rate above 999 and nothing with more than two decimal places; a sum can be larger. What is not checked: the `about` and `source` lines take any text. They are never printed, but the file itself is public in Git, so no name goes there either. A tracker error can repeat an interview ID, which is a letter and three digits. Writing down an hour, some money or an ask doesn't stop the report: the tests use their own fixed figures.

**Step 41 won no customer, so its cost per customer is "none won yet", not $0 and not $25.** The report says this until a firm pays.

**The schedule:** `.github/workflows/pipeline-report.yml`. It starts once the founder's commit is on main; the founder accepted Monday 07:30 on 24 December 2026. The report appears on the workflow's page every Monday, half an hour before step 42's morning brief. It writes nothing to the repo.

## 2. Outreach, by segment

| | Accounting firms near the founder (Pakistan) | US accounting practices | US trades owners |
| --- | --- | --- | --- |
| **How we reach them** | Introductions from people the founder knows, then a call | Research email, then a made-up month for those who answer | Closed. If reopened: phone, not email |
| **Why this way** | The first 5 talks came through people the founder knows. 10 were held by 26 December, and how the newest 5 were reached is not written up | 0 of 15 replied, too few to judge | 0 of 117 replied |
| **What 0 replies suggest, if every message arrived** | Nothing: we never recorded how many people were asked | A reply rate below about 18% | A reply rate below about 2.5% |
| **First batch** | 10 people asked for an introduction, by 31 January 2027 | 40 research emails. **There is no list for them yet:** all 15 practices in the tracker were written to in December, and every firm still "listed" is a trades owner. Finding 40 practices is a job of its own, about 4 hours, and it is paused too | None |
| **Go on if** | 3 made-up months tried by a reviewer | 2 talks | |
| **Stop if** | 0 made-up months tried | 0 replies | |
| **The founder's time** | About 5 hours | About 3 hours | |

The founder writes the target before the first message goes out, as in step 41. The "go on" and "stop" lines above are Claude's proposal.

### Before any outreach restarts

- [ ] The founder says "resume" (accepting the order of segments on 24 December was not a "resume")
- [ ] The founder approved the exact wording
- [ ] The target is written and committed before the first message
- [ ] A test message reached the inbox of a new address at a provider other than Gmail (step 41's check used mailboxes that knew each other)
- [ ] An advertisement has a postal address and a way to stop
- [ ] Everybody who said "no" is off the list

### The rules on unsolicited messages

**In the US,** the law covers business email too: "The law makes no exception for business-to-business email." A commercial message must have an honest sender and subject, say that it is an advertisement, give a valid postal address, say how to stop, and stop within 10 business days. Each email that breaks the rules can cost up to $53,088 ([FTC guide](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business), opened 24 December 2026).

So the two kinds of message in [messages.md](messages.md) stay apart. The research version sells nothing and doesn't name Ledger Desk. The product version is an advertisement, and **can't be sent today because there is no postal address.** We don't need one while the first segment is firms nearby. Before the first US advert, get a registered company address or a rented mailbox, never the founder's home, because every reader sees it.

**In Pakistan,** section 25 of the 2016 electronic crimes law says that a direct marketer must let people unsubscribe. We read this in [a news report from 2022](https://digitalrightsmonitor.pk/pta-restricts-telemarketers-with-promotional-text-messages/) about text messages; the law's own text didn't open. **Not verified:** whether it covers email, and whether it has changed. A local adviser checks before any cold message to a firm there. Until then, only people the founder knows, or was introduced to.

### The first batch, firms near the founder

**Dates, set on 26 December 2026** when the company was parked until Part II is done ([parked](../operations/parked.md)): the first firm is asked by 22 January 2027, and 10 people by 31 January (10 January before).

1. The founder lists 10 people who could introduce a firm. Names stay in the private list; the tracker gets IDs.
2. Go back to the people already met before asking anyone new, and offer each the same next step: a 20-minute made-up month.
3. In each talk, ask what a client month costs them now, and how they would pay a foreign company.
4. Each talk follows the talk sheet of 25 December and ends with [the pilot request](sales-playbook.md#the-talk). The sheet is in the project's files, not in Git yet.
5. Record every ask on the day it is made, also the ones that go nowhere: a date and a count in `introduction_asks` in [channels.json](../../toolkit/gtm-pipeline/channels.json), never a name. The weekly report then shows the asks before any talk happens; a firm enters its tables only once it is met. In December nobody recorded the asks, so we can't say how well introductions work.

**Lawyer:** no real client's books before a local lawyer who works on data and contracts has read the [pilot terms](../pilot-terms.md) and the [privacy notice](../privacy-notice.md). Until then, made-up books only. **Changed on 26 December 2026:** this page used to say "by 10 January 2027". The founder decided in step 49 to wait with the lawyer until a firm is close to signing, so that the money is spent only when a firm needs it ([decision log](../decision-log.md)). The rule itself is unchanged. What the change costs: a firm that is ready has to wait for the lawyer's reading before its first real month, and nobody knows yet how long that takes. The founder still asks a qualified accountant they know for a lawyer's name now, so that the reading can start the day a firm is close.

## 3. Content

One short piece a week. Its job is to give the people who look us up something true to read. We don't expect it to bring customers by itself.

**Where the ideas come from:** only results already in the repo: a rehearsal, a fault we found, a price we changed, a rule our expert approved. No customer story until a customer agrees in writing.

| Week | Piece | For | Real result behind it | State |
| --- | --- | --- | --- | --- |
| 1 | [The open item nobody wrote down](content/01-open-items.md) | Reviewers | Rehearsal 2, 20 December | Draft, not approved |
| 2 | [What 132 messages taught us](content/02-no-replies.md) | Founders and partners | Step 41's funnel | Draft, not approved |
| 3 | What our AI is not allowed to do, and how we check | Partners | [Security page](../security/security-page.md) | Idea |
| 4 | Why we charge only for a signed month | Partners | [pricing.md](../pricing.md) | Idea |

**From draft to published:** Claude drafts in the [brand voice](brand-voice.md). A line above the text lists each claim with its file. The founder approves or changes it. Anything about accounting practice goes to our expert first. The founder publishes it and adds the date and link here.

**Where to publish:** the founder's own LinkedIn profile, because partners look up the person before the product. Claude's recommendation, accepted by the founder on 24 December 2026. The founder posts; Claude never does.

## Assumed by Claude

- "What 0 replies suggest" uses a 95% limit for zero replies: 1 − 0.05^(1/n), which is 18% for 15 firms and 2.5% for 117. It assumes that the messages arrived and that these firms are like the others in the segment. We checked neither.
- "Close to signing" means a firm has agreed to a pilot and named a reviewer and a client. The founder didn't define it.
- How long a lawyer's reading takes is not known. If it takes more than about two weeks, a firm that agrees after mid-February can't start a real month by 28 February 2027.
- The batch sizes, the hours and the Monday and Tuesday times are Claude's suggestions.
- Finding 40 US practices takes about 4 hours. Nobody measured it; step 12's lists were built by a scheduled task that is paused.
- A research email that sells nothing isn't an advertisement under the US rules. That is Claude's reading, not a lawyer's. The FTC guide looks at a message's primary purpose, and a founder's research could be read as the start of a sale.
