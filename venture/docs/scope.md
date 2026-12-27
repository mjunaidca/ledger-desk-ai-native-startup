# Ledger Desk: MVP scope

*Version 3, 12 December 2026, worked out together for the slice I chose that day (`decision-log.md`). The evidence rule (changed once the same day) and the feature refused are my choices; the wording and the "waits" table are Claude's draft, not confirmed by me yet. Version 2 (10 December 2026, one shop as the customer) is in `step-17-architecture-scope-and-claude-md/evidence/drafts-v2/`.*

## What the MVP does

For an accounting firm, one client company and one month:

1. **Prepares the month.** The worker reads the client's QuickBooks, sorts and records the month's lines under Rulebook v1 as proposals, each with its rule.
2. **Proves twelve balances.** Seven against a third party's statement and five against the books' own lists, one workpaper each, with every break listed.
3. **Stops for the reviewer.** Nothing posts until the firm's reviewer approves: one batch approval for routine entries that follow an approved rule and tie out, and a single approval for each break, each new vendor and each entry above the firm's limit.
4. **Posts what was approved, and only that,** then rebuilds the workpapers for the reviewer to sign.
5. **Keeps the evidence.** What was read is stored as it was read, with the time and a fingerprint, in one case file per client per month.
6. **Keeps every firm and every client walled off.**

7. **Reads spreadsheet books, to prove only.** For a client whose books are a spreadsheet, the worker reads an export, prepares the entries and proves the balances. It returns the approved entries as a file for the firm to enter. It never writes to the spreadsheet.

It also ships one skill that runs the same method through Intuit's connector in a firm's own Claude. That output is a draft and cannot be signed.

It runs on made-up data (Intuit's sandbox and a made-up client) until a firm gives written permission and the deletion path of step 30 is built and tested (`data-permission.md`).

*Checked against the product on 25 December 2026 (Claude; the list above is kept as written on 12 December):*

- **Item 1 and "Intuit's sandbox":** the product does not read QuickBooks itself. Since step 18 the books are our own ledger or an export file from QuickBooks or a spreadsheet; our own QuickBooks adapter is not built (`venture/product/spec.md`, "The job, in one line"; `venture/product/src/dsor/adapters/`).
- *(27 December 2026, Claude: the QuickBooks adapter exists since step 45. It passed in Intuit's sandbox, is switched off, and has never read a real company's books. So the product still reads our own ledger or an export file.)*
- **The deletion path of step 30** is built and tested ([step 30 NOTES](../../step-30-tenant-walls-and-deletion/NOTES.md)). Written permission from a firm is still missing, so the data is still made up.
- **The "WhatsApp" row is out of date:** chat channels were built in step 20 by my Done when for that step ([step 20 NOTES](../../step-20-the-customer-door/NOTES.md), decisions table, 13 December 2026), without a row here showing they passed the rule below.

## What it deliberately does not do, and why each waits

| Tempting feature | Who wanted it | Why it waits |
| --- | --- | --- |
| Financial statements | Me (9 December 2026); it is the next rung after the close | Refused by the evidence rule; applied below |
| The other fifteen balances in the rulebook's list | Me, in the 12 December discussion | They need registers and workpapers kept every month, which is more preparing; no firm has asked |
| Forecasting and financial planning | Me (9 December 2026) | No firm has asked; it needs months of proved books first |
| The lead outreach system from step 12 | Me (9 December 2026) | A different buyer's problem; no firm has asked |
| A Pakistan sales tax check | My gate build order, item 3 | No approved rules for it; no firm has described it as a problem yet |
| Writing approved entries back into a client's spreadsheet | The 12 December discussion | A spreadsheet has no audit trail and anyone can edit it; reading and proving joined the slice as an exception (below), writing did not |
| Other ledgers (Xero and others) | A firm's clients may use them | No firm has told us which systems its clients use |
| A page for the client's owner | My gate decision | Needs a firm as a pilot first; the owner is not a member in the slice |
| A view across all of a firm's clients | Firms with many clients | The slice has one client; a view across clients crosses the second wall by design and needs its own tests |
| WhatsApp | The old product | The buyer is now a firm working in Claude; nobody has asked |
| Tax decisions and filings | Rulebook 0.4 (the tax boundary) | The accountant makes every tax decision |

## The evidence rule

**Changed on 12 December 2026.** In the morning I accepted a rule that needed two firms to describe a problem before a feature joined. The same day I replaced it (`decision-log.md`): I build features during engagements. The four tests below are Claude's wording of my choice.

A feature joins the scope only when **all four** are true, written down with the evidence's file:

1. **A real engagement needs it.** A firm has agreed in writing to an engagement, and the feature is needed to deliver that engagement's month. A wish, a talk or a role-play does not count.
2. **The data is there.** The firm has handed over what the feature needs, with written permission (`data-permission.md`).
3. **Rules approved.** If it changes the books or what a workpaper shows, the expert's approved rules cover it before any code.
4. **Fits the core.** It reuses the door, the two walls and the case file, and adds no rule to a face.

A feature that fails goes in the table above with what would change it.

**What this rule gives up:** something built for one firm may be wanted by no other. The first rule guarded against that; this one does not.

**Two things in the slice that pass neither rule.** There is no engagement yet, so the slice itself rests on my Idea gate decision and its reversal tests (`idea-gate.md`). Reading and proving spreadsheet books joined on 12 December as my own exception; the challenge that raised it came from Claude playing a partner.

## The rule applied: financial statements

| Test | Result | Evidence |
| --- | --- | --- |
| 1. A real engagement needs it | **Fails.** There is no engagement. Three people at local firms said they prepare and review statements; none asked for help with it | `venture/evidence/interviews/INT-01.md` to `INT-03.md` (my reports of the talks, written from memory on 11 December 2026) |
| 2. The data is there | **Fails.** No firm has given any data | `data-permission.md` (request not sent yet) |
| 3. Rules approved | **Fails.** Rulebook v1 has no rule for preparing statements; two of its documents only mention them | `venture/ksor/knowledge/rules/` (searched 12 December 2026) |
| 4. Fits the core | Passes, as far as a design can show: statements would read the proved books through the door | `venture/product/docs/architecture.md`, the ladder, rung 5 |

**Refused for the MVP on 12 December 2026**, under the first rule and again under this one. What would change it: an engagement whose month cannot be delivered without statements, the firm handing over a set to work from, and the expert approving rules for it.

## Assumed by Claude

- 25 December 2026: that step 20's chat channels joined by that step's Done when and not under this rule; Claude found no row for them in the table above and did not ask me.

- "Twelve balances" are the rows named in `venture/product/docs/architecture.md`; I agreed the number and Claude chose the rows.
- The three talks in INT-01 to INT-03 are my reports from memory, not notes taken at the time; they count as weak evidence that firms do this work, and as no evidence that it hurts.
- "Who wanted it" for each waiting feature is taken from `NOTES.md` and `idea-gate.md`; none came from a buyer.
