# A cold read of five page openings, 11 December 2026

**An AI stand-in, not a person.** A fresh Claude agent with none of this work's context looked at five phone screenshots, one per page, and said what each page is for and what it would do first. It is a quick check that an opening can be read without help, not evidence about real owners or accountants. Run by Claude, as the founder's developer: the screenshots were taken at 02:07 Pakistan time on 11 December (21:07 UTC on 10 December) and the agent read them straight after. That was after the founder said the first pages were hard to follow and accepted this check among Claude's defaults ("yeah build").

## How it was run

- Each opening was screenshotted by Claude in headless Google Chrome (Playwright) at phone size, 390 × 844, scale 2, light theme, after clearing the page's saved answers. Only the top of each page was shown.
- The five were given letters A to E so the reader couldn't tell old from new. The letters were mapped back only afterwards:

| Letter | Page | Version |
| --- | --- | --- |
| A | How would you book it? (`pages/book/`) | old, 10 December, replaced |
| B | Would Ledger Desk cost you less? (the price check, `cost-model/page/`) | new opening, 11 December |
| C | Would you approve it? (`pages/approve/`) | new, 11 December |
| D | The price check's 10 December opening ("What a closed month costs") | old, rebuilt by Claude from the 10 December `index.html` for this test |
| E | Would you sign November? (`pages/close/`) | old, 10 December, replaced |

- The agent was asked, for each: what is this page for, who is it for, what would you do first, what didn't you understand (quote the words), and a score from 1 (lost) to 5 (at once) for "how quickly would a small business owner who isn't an accountant understand what to do here?". It could open only the five images.

## What it said (its words, shortened only by leaving out the headings)

**A. "How would you book it?"** For: "A quiz. You record 20 sample transactions for a made-up HVAC firm, compare your answer with the entry an AI bookkeeper would make, then judge the rule it used." Who: "Bookkeepers (it says 'for a real client'), not owners." First: "Scroll. No button is in view." Unclear: "'Book each one yourself': to an HVAC owner, 'book' can mean scheduling a job. 'post'. 'the events aren't the month on Ledger Desk's sign-off practice': I couldn't make sense of this. 'the other two choices': what choices? 'written by Claude': who is Claude?" Score **1**: "The first task needs bookkeeping skill, and the small print loses me."

**B. "Would Ledger Desk cost you less?"** For: "A quick calculator that compares what my bookkeeping costs now with Ledger Desk's draft prices." Who: "Small business owners, starting with trades owners." First: "Tap 'Start · about 2 minutes'." Unclear: "The tabs. Is 'Practice' a practice round? 'The price' is confusing when the whole page is about price. Do I tap Start or a tab?" Score **4**: "A plain question and an obvious button. Only the tabs puzzle me."

**C. "Would you approve it?"** For: "Check 10 records an AI bookkeeper made for a made-up heating firm, and approve or send back each one." Who: "It doesn't say. It reads as if it's for owners, or anyone curious about AI bookkeeping." First: "Tap 'Start · about 3 minutes'." Unclear: "'10 everyday jobs': are these service calls or bookkeeping tasks? It also doesn't say whose product this is, or what I should judge each record against." Score **5**: "Short and plain, with one button and a time."

**D. "What a closed month costs"** For: "It compares what a month of bookkeeping costs today with two proposed Ledger Desk prices." Who: "Trades owners and accounting practices. Parts of it read like the builders' own notes." First: "Scroll down under 'Trades owner'. No action is stated." Unclear: "'closed month'. 'two first prices'. 'Every price here is a guess until five interviews': whose interviews? 'Nothing is for sale': then why compare?" Score **3**: "I get the idea after reading it twice, but there's no button or instruction."

**E. "Would you sign November?"** For: "Review the month-end books an AI prepared for a made-up HVAC firm, send back its mistakes, and sign off when the rules allow." Who: "Bookkeepers or accountants who sign off a month's books." First: "Scroll down to the workpapers. No button is in view." Unclear: "'sign November', 'November's close', 'workpapers', 'let the month lock', 'its flags', 'review contract, version 2', 'Rulebook v1, Part D'." Score **2**: "The role and the steps are clear ('You are the reviewer'), but almost every key word is accounting jargon."

| Page | Old opening | New opening |
| --- | --- | --- |
| Accountant pages | 1 (booking), 2 (sign-off) | 5 (approve) |
| Price check | 3 | 4 |

## What Claude changed because of it (the same evening, in the fix round)

- The approve page's opening no longer says "10 everyday jobs" (Codex's review flagged the same words): it now reads "Here is how an AI bookkeeper, following Ledger Desk's draft rules, would record 10 everyday sales and costs for a made-up heating firm. Approve each one, or send it back." That says whose rules the records follow, which the stand-in found missing.
- The price check's phone-width tabs, "Trades owner", "Practice" and "The price", now read "Trades business", "Accounting firm" and "How we priced it". The wider screen already used "I run a trades business", "I run an accounting practice" and "How the price was built".
- Not changed: the approve page doesn't say who it is for beyond its question "Would you approve this for a real client's books?" on each item. Whether to name accountants and bookkeepers in the opening is the founder's choice.

The new openings were not read cold a second time.
