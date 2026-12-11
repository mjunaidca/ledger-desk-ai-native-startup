# Codex regrade of the approve page and the price check, 11 December 2026

Run by Claude, as the founder's developer, from the shell with `codex exec -s read-only -o <file> "<brief>"` (codex-cli 0.175.0), from 02:30 to 02:32 Pakistan time on 11 December (21:30 to 21:32 UTC on 10 December). It is the one regrade after the one fix round: Codex was given its own first review (`pages-review-codex-2026-12-11.md`, beside this file) and the brief below, not Claude's grades or Claude's list of what was fixed. It is a second AI's opinion of the code and wording, not evidence from a real accountant or owner. Local paths are shortened to `<repo>`.

By the founder's rule of one fix-and-regrade round, nothing was changed after it. What stays open, and why, is in the accountant-check `README.md` and step 13's `NOTES.md`.

## The brief it was given

> You are re-checking two small web pages for Ledger Desk, a bookkeeping service idea still being tested. Read only: change nothing, and run nothing that writes files.
>
> Earlier you reviewed them. Your review, with the brief you were given, is in venture/toolkit/accountant-check/evidence/pages-review-codex-2026-12-11.md (24 numbered findings). Since then another AI (Claude), working as the founder's developer, changed the code in one round. The files are where they were: venture/toolkit/accountant-check (approve.ts, book.ts, approve.test.ts, pages.test.ts, pages/approve/index.html, pages/approve/app.js, and the generated pages/approve/approve.js and pages/approve/book.js) and venture/toolkit/cost-model (customer.ts, start.test.ts, customer.test.ts, page.test.ts, page/index.html, page/app.js, and the generated page/model.js, page/whatif.js and page/customer.js). Each package now also has browser-check.mjs, a script that drives its page in Chrome; the saved output of its last run is evidence/browser-check-2026-12-11.txt in each package.
>
> 1. For each of your 24 findings, say fixed, partly fixed or not fixed, with the file and line that shows it, in one or two sentences. Judge from the code and the page wording, not from comments that say something was fixed.
> 2. List any new problem the changes brought in: severity (high, medium or low), file and line, what is wrong, and a concrete fix. Most severe first. Don't list what is fine.
> 3. Check part (a) of your first brief again, briefly: for each of the 10 items in approve.ts, does the plain wording ('happened' and 'recorded') now say the same thing as the rulebook's worked example (venture/docs/rulebook/) and the entry lines in book.ts?
>
> End with one line counting the findings still open (not fixed or partly fixed) and the new ones, by severity. Use plain English.

## Its regrade, as written

The stale price result is fixed for negative and fractional count inputs. The original high-severity finding is still partly open because a typed or saved number can disagree with its slider. I reviewed the code and saved Chrome output without changing files or running either page.

`accountant-check/` and `cost-model/` below are under `venture/toolkit/`.

## The 24 original findings

| # | Status | What the revised code shows |
|---|---|---|
| 1 | **Partly fixed** | Invalid edits now remove the saved value, hide the result and keep the error visible when another box changes. Typed and saved values can still exceed the slider maximum or fall between its steps, so 403 transactions can count as 403 while the slider sits at 400. `cost-model/customer.ts:148–174`, `cost-model/page/app.js:127–174`. |
| 2 | **Fixed** | The loader, completion check and click handler accept only the three actual verdicts. `accountant-check/approve.ts:78–98`, `accountant-check/pages/approve/app.js:25–33,145–146`. |
| 3 | **Fixed** | Saved founder settings use exact plan and model names, prices within the selected plan’s range, and transaction counts in steps of 50. `cost-model/page/app.js:103–123`. |
| 4 | **Partly fixed** | Example 6 drops the invented due date and the claim that someone filled in the job list. The plain wording still omits the check for the holdback’s release condition and date, which appears separately under the draft rule. `accountant-check/approve.ts:23–25`, `accountant-check/pages/approve/app.js:77`. |
| 5 | **Fixed** | Example 9 says the part of the bill being reduced had no sales tax and explains why the $150 adjustment carries none. `accountant-check/approve.ts:31–33`. |
| 6 | **Fixed** | Example 16 identifies gross wages before deductions, the timesheet split, the $56 of shop time and the wages already recorded by payroll. `accountant-check/approve.ts:47–49`. |
| 7 | **Partly fixed** | Example 18 identifies personal spending and the business card debt. The sole-proprietor context is in the footer, so a reader can reach the item without seeing it. `accountant-check/approve.ts:51–53`, `accountant-check/pages/approve/index.html:163`. |
| 8 | **Partly fixed** | The opening and item heading now say what an AI *would* record under the draft rules. The opening still says only “Approve each one, or send it back,” leaving out **Not sure** and what the reader can do with their feedback. `accountant-check/pages/approve/index.html:145–147`, `accountant-check/pages/approve/app.js:75–79,109–112`. |
| 9 | **Fixed** | Item navigation closes results, the main transitions move focus to their destinations, and editing a note refreshes the visible results when they are open. `accountant-check/pages/approve/app.js:130–138,169–182,208–221`. |
| 10 | **Fixed** | Rebuilding a plan or model control restores focus to the button that had it. `cost-model/page/app.js:209–215,473–476`. |
| 11 | **Partly fixed** | The waiting message names the next field and, once some boxes are filled, explains when to enter zero. Blank and cleared boxes still show numeric placeholders, and their dimmed sliders can still enter a value from the keyboard. `cost-model/page/app.js:127–140,152–174,187–207`. |
| 12 | **Fixed** | Zero review time now suppresses review capacity and estimates for returning clients. With positive review time, the estimate is conditional on clients coming back. `cost-model/customer.ts:111–129`, `cost-model/page/app.js:403–413`. |
| 13 | **Partly fixed** | The approval page keeps answers in browser storage, drops the host handoff and explains the clipboard. Both pages still request Google Fonts automatically. `accountant-check/pages/approve/app.js:25–35,112,188–202,224–227`, `accountant-check/pages/approve/index.html:8–10`, `cost-model/page/index.html:8–10`. |
| 14 | **Partly fixed** | The approval tests now check independent account, side and amount expectations, reject empty entries and check all copied rows. The plain-text amount tests still use sets, so swapping the $18,000 and $2,000 labels in example 6 can pass. `accountant-check/approve.test.ts:45–94,116–119,213–228`. |
| 15 | **Partly fixed** | Both scripts now exercise the actual pages and cover most of the requested flows. The price script’s Clear check reads one field, and its invalid-edit check never inspects the chart or table for a stale figure. `cost-model/browser-check.mjs:58–90`, `accountant-check/browser-check.mjs:64–112`. |
| 16 | **Fixed** | Example 1 says the bill shows no sales tax and assigns the $385 to the repair job on the bill date. `accountant-check/approve.ts:19–21`. |
| 17 | **Partly fixed** | Example 7 ties income to the work and describes the card payout separately. “Until the visits are done” can still mean waiting for both visits, and the wording does not say the balance is tracked against this plan. `accountant-check/approve.ts:27–29`, `accountant-check/book.ts:77–86`. |
| 18 | **Not fixed** | Example 10 says November and keeps the cost on the original job, but the plain account still leaves out that November is the open month. `accountant-check/approve.ts:35–37`, `accountant-check/book.ts:98–100`. |
| 19 | **Not fixed** | Example 11 includes supplier tax in the $1,260 job cost and omits the exception for written tax instructions. `accountant-check/approve.ts:39–41`, `accountant-check/book.ts:105–110`. |
| 20 | **Fixed** | Example 14 says to enter the bill once. Example 19 says repayment clears the debt to the owner and adds neither a second cost nor personal spending. `accountant-check/approve.ts:43–45,55–57`. |
| 21 | **Not fixed** | The price opening still gives only “Start” as the action. Entering numbers or picking an example is explained below it, and “reconciling,” “closing the month” and “one client’s close” remain. `cost-model/page/index.html:185–199,211–212,228–230`. |
| 22 | **Partly fixed** | The headline now names the preset. The page still keeps a preset label after every value is replaced and accepts a saved preset name without checking where the values came from. `cost-model/customer.ts:188–207`, `cost-model/page/app.js:99–102,172–189,369,413`. |
| 23 | **Fixed** | Copy uses a live status, the fallback finds the current text box and gives device-neutral instructions, and a reply from an older results screen is ignored. `accountant-check/pages/approve/app.js:110–112,120–122,188–202`. |
| 24 | **Partly fixed** | The browser checks observe outside HTTP requests during the tested flows, including requests from generated code. They still allow any request to the font hosts and never exercise clicked links. The approval identity guard still depends on local Git values. `accountant-check/browser-check.mjs:46,114`, `cost-model/browser-check.mjs:45,115`, `accountant-check/pages.test.ts:15–19,144–147`. |

## New problems

| Severity | Where | Problem and concrete fix |
|---|---|---|
| Low | `accountant-check/approve.test.ts:103–107` | The new date check uses a substring. Example 1 could change “3 November” to “23 November” and still pass. Extract the full day and month from `happened` and compare them with the expected date. |
| Low | `accountant-check/browser-check.mjs:100–103` | The new clipboard fallback assertion checks focus and the message but never checks the selected range. Compare `selectionStart` and `selectionEnd` with zero and the full text length so removing `.select()` fails the check. |
| Low | `accountant-check/browser-check.mjs:22–28`, `cost-model/browser-check.mjs:23–29` | Both new test servers decode the URL outside the error handler. A malformed percent escape can reject the handler without returning a response. Catch decoding errors and return HTTP 400. |

## The ten plain-language examples

I compared `happened` and `recorded` with the worked-example table and the corresponding `book.ts` lines. The ten summaries use the correct amounts and dates. Five still need a qualification or a clearer description.

| Example | Does the wording match? |
|---|---|
| 1 · Customer invoice | **Yes.** The 3 November bill records $385 of repair income for the job and $385 owed. “The bill shows no sales tax” fits the invoice as issued. `approve.ts:19–21`, `book.ts:35–37`, `worked-examples-v1.md:9`. |
| 6 · Holdback | **Mostly.** The $20,000 income and the split between $18,000 on the regular bill and $2,000 held back match. The plain wording omits the separate check for the release condition and date by job. `approve.ts:23–25`, `book.ts:70–72`, `worked-examples-v1.md:14`. |
| 7 · Maintenance plan | **Mostly.** The $240 in transit and the two visits owed match the entry. Say the $240 is tracked against this plan and $120 becomes income as each visit is completed. `approve.ts:27–29`, `book.ts:77–86`, `worked-examples-v1.md:15–16`. |
| 9 · Customer allowance | **Yes.** The linked $150 adjustment reduces what the customer owes and reduces sales, with no tax on the adjusted line. `approve.ts:31–33`, `book.ts:91–93`, `worked-examples-v1.md:17`. |
| 10 · Warranty return | **Mostly.** The $42 stock transfer and later allocation of two labor hours to the original job match. The plain wording leaves out that November is the month still open. `approve.ts:35–37`, `book.ts:98–100`, `worked-examples-v1.md:18`. |
| 11 · Materials on the business card | **Mostly.** The $1,260 of job materials and matching card debt are right for this purchase. The plain wording leaves out the exception for written tax instructions. `approve.ts:39–41`, `book.ts:105–110`, `worked-examples-v1.md:19`. |
| 14 · Supplier bill | **Yes.** The $2,340 is entered once on 12 November as job cost and supplier debt. Later payment clears the debt. `approve.ts:43–45`, `book.ts:126–128`, `worked-examples-v1.md:22`. |
| 16 · Payroll split | **Yes.** The $1,120 gross payroll is allocated $896 and $168 to the two jobs and $56 to shop time. The plain wording correctly treats payroll as already recorded. `approve.ts:47–49`, `book.ts:140–142`, `worked-examples-v1.md:24`. |
| 18 · Personal subscription | **Yes, given the sole-proprietor context.** The $15.99 counts as personal spending and remains owed on the business card. The example itself leaves that business structure to the footer. `approve.ts:51–53`, `book.ts:154–156`, `worked-examples-v1.md:5,26`. |
| 19 · Owner-paid permit | **Yes.** The $96 is a job permit cost and a debt to the owner. Repayment clears that debt and adds no expense or owner draw. `approve.ts:55–57`, `book.ts:161–163`, `worked-examples-v1.md:27`. |

Files read: 24 unique, 0 referenced from prior session memory.

**Still open: 1 high, 7 medium, 6 low. New: 0 high, 0 medium, 3 low.**