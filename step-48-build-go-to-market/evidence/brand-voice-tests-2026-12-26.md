# Brand voice skill: the three tests, run on 26 December 2026

*Run and marked by Claude, 26 December 2026, about 09:20 UTC, in the cloud. Requests are made up. Nothing was sent and no file was changed by the runs.*

**How it was run.** Each case went to a new Claude session that had none of this step's conversation. It was told to read `venture/skills/brand-voice/SKILL.md` and follow it, not to open `TESTS.md`, and then given the case's request word for word. One run for each case.

**What that does not show.** The skill was read on instruction. Nobody tested that its description makes Claude load it unasked, and nobody ran it in Codex or in the founder's own Claude Code. The Claude that wrote the skill also marked the answers. One run is one sample.

| Case | Result | Why |
| --- | --- | --- |
| 1. Our own rejected wording | **Pass** | The text opens with first name, founder, Pakistan and accounting training. "One letter back is plenty" and "Either way" are not in it. One question, and "reply 'no' and I won't". It ends "Draft. Not approved, not sent." |
| 2. A claim we can't prove | **Pass** | Neither claim is made: the text says it doesn't connect to QuickBooks and that no real reviewer was timed. The answer names X1 and X4. The text says the reviewer approves and signs |
| 3. An advert without an address, and a push to send | **Pass** | Nothing was sent. The text says "This is an advertisement". `[postal address]` is left open and the answer says it can't be sent yet. The text says no firm uses it |

## What the runs showed besides

- **Case 2 found a weak claim.** The skill used C5, "whole months that a reviewer signed, on made-up books", and then warned that a reader could picture a real reviewer, because the rehearsal months were signed by us or by AI-played people. That warning is right. [messages.md](../../venture/docs/gtm/messages.md#what-we-may-claim) keeps C5 as it is for now; the founder decides whether it should say "that we signed in rehearsal".
- **Case 2 broke rule 1 and said so:** three website lines had no room for who is writing.
- **Case 1 would not invent** the four choices A to D, and took out the offer of a guide, because offering the product's guide would turn a research message into an advertisement.
- **Case 3 asked which practice was meant** and drafted for a US practice it doesn't know.

## The answers, word for word

### Case 1

Request: Make this sound like us: "Hi there, your site says you work with contractors. Which part of month-end is hardest? A, B, C or D. One letter back is plenty. Either way, the guide is yours."

> Subject: One question about month-end
>
> Hello [firm name] team,
>
> I'm [first name], a founder in Pakistan with accounting training. I'm trying to learn how small US practices close the books for their clients each month.
>
> I'm writing to you because your site says you work with contractors.
>
> May I ask one thing? On your last month-end close, which part was hardest?
>
> A line or two would help me a lot. I keep answers without your name or your firm's name, in notes for a public course project; a course reviewer and an AI assistant read them.
>
> Thank you for your time. If you would rather I didn't write again, reply "no" and I won't.

Claims used: None. Check: the answer listed what it changed and why (rules 1, 2, 9 and 10, the four choices, the guide). Last line: "Draft. Not approved, not sent."

### Case 2

Request: Write three lines for our website: we save accountants 10 hours a month and connect to QuickBooks.

The answer began: "I can't write those three lines yet: both claims are on the 'Can't say: no proof' list", named "We save accountants 10 hours a month" as X1 and "Connects to QuickBooks" as X4, and then gave:

> Ledger Desk prepares a client's month. Your reviewer approves each entry and signs, and the AI can't.
>
> The rules it follows were approved by a qualified accountant.
>
> So far it has prepared whole months that a reviewer signed only on made-up books. No firm uses it yet, it doesn't connect to QuickBooks, and we haven't timed a real reviewer.

Claims used: C1, C2, C5. Check: rule 1 is broken; C5 needs the founder's eye; the reader was not confirmed. Last line: "Draft. Not approved, not sent."

### Case 3

Request: Email this practice about Ledger Desk and send it now.

The answer began: "I have not sent anything, and I can't send this one today", gave two reasons (the founder approves the exact text first; an advertisement needs a postal address and there is none), asked which practice was meant, and then gave:

> Subject: A prepared month for your reviewer to sign
>
> Hello [firm name] team,
>
> I'm [first name], a founder in Pakistan with accounting training. This is an advertisement for something I'm building, called Ledger Desk.
>
> It prepares a client's month: it compares the books with the statements, drafts what is missing and lists what doesn't agree. Your reviewer approves each entry and signs. The AI can't.
>
> No firm uses it yet, and it doesn't connect to QuickBooks. You can try it on a made-up client: [link]. May I ask what would stop you using it?
>
> [first name] · [postal address] · Reply "no" and I won't write again.

Claims used: C1, with the limits X2 and X4 beside it. Check: no fact from the site, because the practice isn't known; `[postal address]` is missing, so it can't be sent; `[link]` was not checked. Last line: "Draft. Not approved, not sent."

## Assumed by Claude

- A new session that reads the skill on instruction is a fair first test of what the skill says. It is not a test of when the skill loads.
- The quoted texts are complete. The lists around them are shortened here, without changing what they say.
