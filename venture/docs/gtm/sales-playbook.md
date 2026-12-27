# Sales playbook

*Step 48, 24 and 25 December 2026. Drafted by Claude for a first salesperson. The founder hasn't approved it yet. The stages match the [weekly report](pipeline-report.md).*

*(28 December 2026, Pakistan time: the line above is from 25 December and is out of date. The founder approved the wording on 26 December 2026, as the end of [messages.md](messages.md) and the [step's notes](../../../step-48-build-go-to-market/NOTES.md) record. That is not a yes to send anything.)*

**Read this first: nobody has bought yet.** The first two stages come from [step 41's funnel](../funnel.md): 132 firms contacted, 0 replies. "Talk held" comes from 5 talks with people the founder knows. From "Tried a made-up month" on, everything is a plan taken from our pilot papers and rehearsals. No firm has been through those stages.

## What we sell, in four lines

1. An accounting firm gives us one client's month. Ledger Desk prepares it: entries as proposals, each balance compared with a statement, and a list of what doesn't agree.
2. The firm's reviewer approves each entry and signs, on our page, with their own passkey. No AI can do that for them.
3. $25 for a signed client month, or $37 above 200 transactions. Above 400, each transaction adds $0.25: a month of 520 costs $67. The first month is free. No signature, no charge.
4. It works today on made-up clients. **Real client books wait until a lawyer has read our privacy notice and pilot terms.**

Who buys: a partner or owner of an accounting firm. Start with [firms near the founder](segments.md#the-order). We don't sell to trades owners today ([segments](segments.md)).

## The stages

| Stage | It's done when | What you use | What usually goes wrong |
| --- | --- | --- | --- |
| **1. Listed** | The firm fits a segment and has an ID in the tracker. Names stay in the private list | [segments.md](segments.md) | The firm does only tax or audit, not monthly books |
| **2. Contacted** | One approved message was sent, and the date is in the tracker | [messages.md](messages.md), [the rules](pipeline.md#the-rules-on-unsolicited-messages) | **Seen:** 132 contacted, 0 replies |
| **3. Replied** | They answered, even with "no" | Answer within a day, with one question | Sending a pitch when they asked a question |
| **4. Talk held** | You know how they did the **last** client month and who signs, and you asked for a pilot | [The talk](#the-talk) | **Seen:** 5 talks held and no next step dated in any of them |
| **5. Tried a made-up month** | Their reviewer went through a made-up month and said where they would stop | The sample client, the [guide](../how-to-use-ledger-desk.md) | **Seen with our prototype:** 3 of 4 accountants watched the first screen and stopped. It asked them to approve entries one by one |
| **6. Pilot agreed** | One client, one month, a named reviewer, a date, and a signed one-page contract | [Contract of success](../contract-of-success.md), [pilot terms](../pilot-terms.md), [privacy notice](../privacy-notice.md) | **Blocked today:** no lawyer has read the terms. The lawyer is asked when a firm is close to signing (the founder's decision of 26 December 2026; before that the target was 10 January 2027) |
| **7. First month signed** | The firm's own reviewer signed it on our page | [Setting up a customer](../customer-setup.md) | The month stays open because a document is missing |
| **8. Order form signed** | The partner agreed the price in writing | [Order form](../order-form.md), [pricing](../pricing.md) | A happy reviewer who can't approve spending |
| **9. Paying** | The first bill is paid | [Renewal](../renewal.md) | We call a signed form a customer. It isn't one until it pays |

**Two rules for every stage.** A firm moves only when the "done when" is true, not when the talk felt good. Every talk ends with a next step and a date, or with "no", written down.

**When to stop.** Close a firm that says no, or that doesn't answer after one follow-up. "No" is useful: write down the reason.

## The talk

Use the talk sheet of 25 December. It is in the project's files, with a same-day form and a draft pilot agreement, and not in Git yet. Don't write another script. In 20 minutes:

1. **Ask for consent to take notes,** before any question.
2. **Ten minutes on their last close:** how many clients and what kinds, which system the books were in, which part took longest and who did it, who checked it, which tools or AI they used, and what they last paid for.
3. **Four minutes watching.** Open the made-up client's month, give one task, and say nothing.
4. **The request:** "I'm looking for one firm to run one client's month through this in January, free, with your own reviewer approving every entry. Can your firm be that one?" Write down the exact answer. After a "no", ask once what decided it.
5. **Who else should I talk to?**

Every question is about something that happened, never "would you". Fill in the form the same day.

**For a larger firm, ask instead of selling.** Step 47 guessed what larger firms require; none has told us. Ask three of them: "The last time you took on a new software supplier, what did you make them show you, and what stopped one?"

## Objections

**Heard** means somebody said it to the founder, who reported it; we don't have their exact words. The answers are Claude's and haven't been tried on anyone.

| Objection | Heard? | Our answer | What it needs |
| --- | --- | --- | --- |
| "Checking every entry is the same work as making it." | Yes, S-02 | "You shouldn't have to. We compare each balance with its statement and show you what doesn't agree. You start there. On a made-up month I can show you what is left to check." | We have never timed it. Don't promise a saving |
| "This was a waste of time." | Yes, S-04 and S-05, about the first prototype | "That screen asked you to approve entries one by one. We dropped it. May I show you what replaced it, and you tell me if it's still a waste?" | Nobody has seen the new version and told us |
| "How do I know it's reliable?" | Yes, INT-01 to INT-03 | "Don't take my word for it. In three rehearsals on made-up books it found the 3 mistakes we had planted each time. We planted them ourselves, so it's a small test. Try to break it." | A test somebody else sets |
| "A correct close matters, not an automated one." | Yes, S-03 | "I agree. You sign, not the AI, and it shows you what it couldn't prove." | |
| "I already use Claude or ChatGPT with my own prompts." | Yes, INT-01 to INT-03 | "Then you know what they are good at. The difference is what happens around the AI: it can't post or sign, each figure shows where it came from, and your clients are kept apart. If you don't need that, you don't need us." | A side-by-side comparison. We don't have one |
| "We don't let AI near client data." *(added 27 December 2026)* | Yes, as a firm's policy, INT-07 | "That's a sensible rule. Who in your firm decides when a tool is allowed? You can look at a made-up client meanwhile, so no client's data is involved." | Nobody has told us how such a rule gets changed. If the answer is "it doesn't", close the firm |
| "I gave Claude a month and it got things wrong." *(added 27 December 2026)* | Yes, INT-08: two transfers in income | "What did you check after that? Ours will get things wrong too. It compares balances with the statements and lists what doesn't agree, so you know where to look." | On 26 hard made-up cases ours did worse than plain Claude, so never say it makes fewer mistakes |
| "My clients are the slow part, not the books." *(added 27 December 2026)* | Yes, INT-06 to INT-08 | "We don't fix that today. It lists what is missing, so you can ask for all of it at once." | One firm dropped a receipt app because clients uploaded nothing. Don't promise fewer days |
| "Double or Basis already does this." *(added 27 December 2026)* | Not yet; we expect it | "They may be the better choice for you, and they have customers. We are small and work from inside Claude or ChatGPT. What did it cost you, and what did you still check by hand?" | [What their own pages say](../market.md#8-read-again-on-27-december-2026). Never compared side by side |
| "QuickBooks already has AI, and it's in Claude for free." | Not yet; we expect it | "For a firm that lives in QuickBooks, it may be enough. We don't connect to QuickBooks today. What do you do when its answer is wrong?" | The honest answer may lose the sale. Record it when it does |
| "It's too expensive" or "Why so cheap?" | Not yet; we expect it | "The first month is free, and you pay only for a month you sign. What does a client month cost you now?" | Nobody has reacted to the price |
| "Where does my client's data go?" | Not yet; we expect it | "Here is the [security page](../security/security-page.md). It says what we do and what we don't have, such as an outside audit. Today we take only made-up books." | The lawyer's reading |
| "Who else uses it?" | Not yet; we expect it | "Nobody yet. You would be the first, so the founder would do your set-up with you." | A first customer |
| "It's our busy season." | Not yet; we expect it | "Then let's not start now. Which month suits you?" Write the date down | |

## What you may not do

- Promise time saved, uptime, a finish date, a QuickBooks connection, a certificate, or another firm's name ([the list](messages.md#what-we-may-claim)).
- Take a client's real file, even "just to look".
- Change the price. Ask the founder.
- Send anything the founder hasn't approved.
- Write a person's or firm's name in Git. The private list holds names; the tracker holds IDs.

## Your first week

| Day | Do |
| --- | --- |
| 1 | Read this page, then prepare a made-up month yourself, from start to signature |
| 2 | Read the interviews and the prototype sessions. Tell the founder which objection you couldn't answer |
| 3 | Listen to one of the founder's talks, or role-play one |
| 4 | Draft 5 messages for the segment that is open. The founder approves or changes each |
| 5 | Read the weekly report together and agree next week's number |

## Assumed by Claude

- (27 December 2026) The four objections added that day are worded by Claude from the talks' notes and from the rivals' own pages. Nobody said them in these words, and the answers are tried on nobody.
- One follow-up before closing a firm comes from the December plan.
- "Answer within a day" and the first-week plan are Claude's suggestions.
- "No next step dated in any of them" means that none is recorded in the tracker or the interview files.
