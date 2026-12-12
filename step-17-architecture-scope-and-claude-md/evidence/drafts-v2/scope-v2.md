# Ledger Desk: MVP scope

*Drafted by Claude on 10 December 2026 (version 2 after the redesign, 15:41 to 15:51 UTC; version 1 in `step-17-architecture-scope-and-claude-md/evidence/drafts-v1/`) from step 17's README, my words in the step 17 thread (9 December 2026, 03:37, 05:55 and 07:09 UTC, quoted in `step-17-architecture-scope-and-claude-md/NOTES.md`) and the rulebook. Not confirmed by me yet. The slice is a placeholder until I choose mine in step 17.*

## What the MVP does

1. **Closes one month for one company**: imports the month's bank and card lines, sorts each under Rulebook v1 with the rule cited, reconciles, proposes the close journals with evidence, lists open questions, and hands the month to a named human reviewer, who approves or rejects it through a signed link or a screen in Claude or ChatGPT. Then it locks the month and sends the close report.
2. **Takes an expense told in a message** (WhatsApp, or a chat in Claude or ChatGPT) with a receipt photo, and records it, or asks one question back.
3. **Answers a question from the books** ("what did we spend on parts in November?"), computed in code, with the month, the line count and the date the books are current to, or says it can't answer.
4. **Keeps every company walled off**, including a firm's accountant who reviews several client companies (a `reviewer` in each, one active at a time).

It runs on made-up data until a pilot customer gives written permission (`data-permission.md`).

## What it deliberately does not do, and why each waits

| Tempting feature | Who wanted it | Why it waits |
| --- | --- | --- |
| The weekly cash note and a cash forecast | Me (9 December, "forecasting"); the step 14 prop | The prop has had 0 sessions; no owner has asked for it yet; it reads closed books, so it needs the close first |
| Financial planning | Me (9 December) | No customer has asked; it needs a year of closed months |
| Financial statements under other standards (IFRS, IAS 8 and others) | Me (9 December, 07:09 UTC); one accountant I talked to (my report, 9 December) | Rulebook v1 is US GAAP for heating and air; another framework needs its own approved rules first. The architecture already carries a `framework` setting per company, so this waits on rules, not code |
| The lead outreach system from step 12 | Me (9 December) | A different customer's problem; 0 replies from the owners it reached as last checked (9 December 2026); applied below |
| A QuickBooks Online connection | Step 7's entry route | Needs Intuit's sandbox and review; QuickBooks in Claude (8 December 2026) already sorts lines inside QuickBooks; step 45 builds the first outside adapter |
| Payroll | Rulebook C3.7 (from the provider's reports) | We record the provider's figures; running payroll is another product with legal duties |
| Tax and sales tax filings | Rulebook 0.4 (the tax boundary) | The owner's accountant makes every tax decision |
| Plumbing and electrical firms | `venture/AGENTS.md` | Rulebook v1 covers heating and air only |
| Xero and other ledgers | A firm's clients may use them | No firm has told us which systems its clients use yet |
| A dashboard of all of a firm's clients | Firms with many clients | Needs a firm as a pilot customer first; today the accountant switches company one at a time, and a view across companies would need its own wall design |

## The evidence rule

A feature joins the scope only when **all** of these are true, written down with the evidence's file:

1. **Asked unprompted**: at least 2 pilot customers (a firm counts as one, whatever its number of clients) ask for it in a real conversation or pilot, without us suggesting it. *(The number is mine to set; 2 is Claude's draft because step 26 needs only two pilot companies.)*
2. **Data handed over**: at least one of them gives, with written permission, the data the feature needs.
3. **Rules approved**: if it changes the books, the expert's approved rules cover it (KSoR) before any code.
4. **Fits the core**: it reuses the door, the tenant module and the case file; it adds no rule to a face.

Drafted from my plan that the scope grows as we deploy (my words, 03:37 UTC, summarized) and Claude's guardrail "add an item only when a deployed customer asks unprompted and hands over the data" (both 9 December 2026, step 17 thread). I have not said yet whether I keep the guardrail as written. A feature that fails the rule goes to the "waits" table above, with the date and what would change it.

## The rule applied to one of my ideas

**The lead outreach system from step 12.** Asked unprompted by a pilot customer: no (0 pilot customers; 0 replies from the owners reached as last checked on 9 December 2026; reply checks paused since then). Data handed over: no. Rules approved: not a books feature. Fits the core: it would need its own records and a different buyer. **Refused for the MVP.** What would change it: two firms or owners asking us to find them customers. *Applied by Claude; waiting for my yes before it goes in `decision-log.md`.*

## Assumed by Claude

- The slice is the README's until I choose mine.
- "2 pilot customers" in the evidence rule is a draft number.
- The one accountant's IAS comment counts only as my report of a conversation, not as an interview, until it has its own anonymized file (step 12).
- The reply count is from the last check on 9 December 2026 (the outreach thread resumed checks on 10 December and owns them; this page was not updated from them).
