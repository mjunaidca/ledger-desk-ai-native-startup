# Real run behind the guide page for bookkeeping practices

Written by Claude on 8 December 2026 at 12:12 UTC. The company and every number in the reports are made up by Claude. No client's or firm's data was used. Runs 2 and 3 and the sections after them were added by Claude at 12:50 UTC the same day, after the founder said the first page taught no skill and gave a practice that already uses Claude too little.

Status: a draft for the founder to approve. The page is private. No practice has been sent it. The page was rebuilt around a skill at 12:47 UTC (version 2); run 1 below is no longer shown on it.

How it was run: in the founder's Chrome, on claude.ai, signed in to his paid account, in an incognito chat (no saved memory, not kept in history), with the model set to Sonnet 5.5 at medium effort for the run and set back to Opus 5.5 afterwards. A Free account was not used, so this run does not prove what a Free account returns.

What the page is for: a free thank-you that goes with the first email to practices. It pitches nothing and does not name Ledger Desk.

## Run 1, incognito chat, about 12:05 to 12:06 UTC: used on version 1 of the page only

Prompt, sent as one message (the page shows the first paragraph as the words to type, and the reports under a fold):

> I'm a bookkeeper closing November for a client. From the month-end reports below, list the adjusting entries that may be missing. For each one give: what it is, what in the reports makes you think so, the question I should ask the client, and a draft journal entry, with an amount only when the reports support it. Don't make up any numbers. I will check everything and decide.
>
> REPORTS (HVAC contractor, name removed, accrual basis, month ended November 30, 2026).
>
> PROFIT AND LOSS, November: Install income 84,200; Service income 31,500; Equipment and materials 52,900; Subcontractors 6,400; Direct labor 24,800; Office payroll 7,200; Rent 3,000; Insurance 0; Truck fuel and repairs 4,150; Warranty repairs 0; Depreciation 0; Interest 0.
>
> BALANCE SHEET, November 30: Checking 18,650; Accounts receivable 61,300; Inventory 9,800; Prepaid insurance 14,400 (a 12-month policy paid September 1; same balance as October 31); Trucks and equipment 96,000; Accumulated depreciation 41,600 (same as October 31); Accounts payable 22,700; Credit card 6,900; Customer deposits 12,000; Truck loan 38,500 (same as October 31); Payroll liabilities 0.
>
> A/R AGING: current 38,100; 31 to 60 days 9,400; 61 to 90 days 5,300; over 90 days 8,500 (one customer, an invoice from June).
>
> A/P AGING: current 19,900; 31 to 60 days 2,800; the last supplier bill entered is dated November 21.
>
> OPEN JOBS at November 30: Job 1114, contract 18,000, costs to date 11,200, invoiced 0. Job 1120, contract 9,500, costs to date 1,100, invoiced 0, deposit received 4,750. Job 1109, contract 26,000, costs to date 24,900, invoiced 26,000.
>
> PAYROLL: paid every two weeks; the last pay date was November 20 for work through November 15; the next pay date is December 4.

In the chat the whole prompt was typed as one line, because the Return key sends the message.

Answer, as the page's text was read back:

    Both agings tie to the balance sheet: A/R aging totals 61,300 and A/P aging totals 22,700. The entries below are listed roughly by how likely they are to be missing and how much they could matter. Every amount marked "not in reports" needs a source document from you or the client.

    1. Payroll accrual, November 16-30
    Why: The last pay date was Nov 20 for work through Nov 15, and payroll liabilities are 0. Work from Nov 16 to Nov 30 looks unrecorded. The P&L also has no employer payroll tax or workers' comp line.
    Ask the client: "Can I get the Dec 4 payroll register and its pay period dates? Do you owe any accrued PTO, employer taxes, or workers' comp for November?" The Dec 4 register should cover most of the gap. Confirm what it covers, because the period may not include Nov 30.
    Draft entry (amount not in reports):
    Dr Direct labor (field share)
    Dr Office payroll (office share)
    Dr Payroll tax expense (employer share, new account if needed)
    Cr Accrued wages / Payroll liabilities (net pay and withholdings)
    Cr Payroll taxes payable (employer share)

    2. Unrecorded supplier bills and credit card activity
    Why: The last supplier bill entered is dated Nov 21. Nine days of November may be missing, and bills dated in November have probably arrived since. Subcontractors (6,400) also look low next to 84,200 of install income. The credit card balance (6,900) isn't tied to a statement date.
    Ask the client: "Any supplier, subcontractor, or fuel bills dated Nov 22-30, or received in December but dated November? Can I get the card statement through Nov 30?"
    Draft entry (amount not in reports):
    Dr Equipment and materials / Subcontractors / Truck fuel and repairs (by bill)
    Cr Accounts payable (or Credit card)

    3. Prepaid insurance amortization
    Why: The policy is 12 months, paid Sept 1. The prepaid balance of 14,400 is unchanged from Oct 31, and November insurance expense is 0. October was probably missed too, and September may have been.
    Ask the client: "What was the total premium? Did I book any amortization in September or October?"
    Draft entry: Dr Insurance expense / Cr Prepaid insurance. The amount is the premium divided by 12, times each month missed. The reports don't show the premium. If nothing was ever amortized, 14,400 would be the full premium. Check that before relying on it.

    4. Depreciation
    Why: Trucks and equipment are 96,000, accumulated depreciation is 41,600 and unchanged from Oct 31, and depreciation expense is 0. October may be missed as well.
    Ask the client: "Do you have a depreciation schedule or the method your tax preparer uses?"
    Draft entry (amount not in reports): Dr Depreciation expense / Cr Accumulated depreciation, for each month missed.

    5. Truck loan interest and payment
    Why: The truck loan is 38,500, unchanged from Oct 31, with 0 interest expense. Either the payment wasn't recorded, or it was paid and coded elsewhere, or it wasn't paid.
    Ask the client: "Was a November payment made? Can I get the loan statement showing principal and interest?"
    Draft entry (amount not in reports):
    Dr Interest expense
    Dr Truck loan (principal portion)
    Cr Checking (if paid) or Accrued interest payable (if interest has accrued but isn't paid)

    6. Revenue and costs on open jobs
    The reports have no work-in-progress or unbilled revenue account. I can't tell the client's revenue method from them, so this needs a decision before any entry.
    Job 1114 (contract 18,000, costs 11,200, nothing invoiced): The costs may be in expense with no revenue against them.
    Job 1120 (contract 9,500, costs 1,100, deposit 4,750): The deposit should stay a liability unless the work is earned.
    Job 1109 (contract 26,000, costs 24,900, fully invoiced): If it isn't finished, some of the billing may belong in a deferred revenue account.
    Ask the client: "What are the estimated total costs for jobs 1114 and 1120? Is 1109 complete? Do you recognize revenue by percentage of completion or when a job finishes?"
    Draft entry, percentage of completion (amount needs the cost estimates): Dr Unbilled revenue (contract asset) / Cr Install income. The amount is contract x (costs to date / estimated total cost), less revenue already recorded.
    Draft entry, completed contract: Dr Job work in progress / Cr Equipment and materials, Direct labor, or Subcontractors (the account the costs were booked to). This moves job costs on incomplete jobs out of expense and needs the cost split by job.
    Draft entry, if 1109 is not complete: Dr Install income / Cr Deferred revenue (billings in excess), for the unearned portion.

    7. Customer deposits not applied
    Why: Customer deposits total 12,000, but only 4,750 is tied to an open job (1120). The other 7,250 is unexplained. If it belongs to invoiced jobs, such as 1109, A/R and deposits are both overstated.
    Ask the client: "Which customers and jobs make up the 12,000? Have any been invoiced in full without the deposit being applied?"
    Draft entry: Dr Customer deposits / Cr Accounts receivable, for deposits on invoiced jobs. The amounts aren't in the reports.

    8. Doubtful accounts
    Why: The over-90 bucket is 8,500, one customer, an invoice from June. There is no bad debt expense or allowance. The 61-90 bucket (5,300) is worth a look too.
    Ask the client: "Is this customer disputing it, on a payment plan, or unresponsive? Has any lien or collection step been taken?"
    Draft entry: Dr Bad debt expense / Cr Allowance for doubtful accounts, or Dr Allowance / Cr Accounts receivable to write it off. The amount is a judgment call. The reports show 8,500 as the maximum exposure but don't support a specific figure.

    9. Warranty reserve
    Why: Warranty repairs are 0 against 84,200 of install income. Either no claims came in, or the costs landed in other accounts.
    Ask the client: "Any warranty calls in November? What does a typical year look like?"
    Draft entry (amount not in reports): Dr Warranty expense / Cr Warranty reserve.

    Lower-priority checks
    Inventory (9,800): Nothing in the reports shows whether it was counted or adjusted. Ask for the latest count, then adjust Inventory against Equipment and materials.
    Items the reports don't show: Ask about sales tax payable, accrued interest on the credit card, and income tax or owner draws if relevant.

    I used only the figures you gave me.

Checked by hand against the made-up reports: A/R aging 38,100 + 9,400 + 5,300 + 8,500 = 61,300. A/P aging 19,900 + 2,800 = 22,700. Deposits 12,000 - 4,750 = 7,250. The answer put no dollar amount into a draft entry that the reports did not hold.

## Run 2, incognito chat, about 12:39 UTC: no Save card, so not used

Same Chrome and account, an incognito chat, Sonnet 5.5 at medium effort. Typed `/skill-cre`, clicked skill-creator in the small menu, then typed:

> Make me a skill that checks a client's month-end reports for adjusting entries that may be missing. Never make up a number.

What came back: it did not ask anything first and it showed no Save card. Its first line was "I can't save or package a file in this incognito chat, so the full SKILL.md is below for you to copy into a new skill. I haven't run any test cases on it." It then printed a general skill (name `missing-adjusting-entries-check`, a table of 15 categories from accrued expenses to equity, three evidence grades, draft entries only when fully supported) and asked two questions: which reporting basis, and whether to build in a materiality threshold.

What this taught: the page must tell the reader to use a normal chat, not an incognito one, and the one sentence alone gives a general skill, not a contractor one. So run 3 put the contractor checklist into the message.

## Run 3, normal chat, 12:41 to 12:44 UTC: used on version 2 of the page

Same Chrome and account, a normal chat (it stays in the founder's Claude history under the title "Month-end adjusting entry checker"), Sonnet 5.5 at medium effort. The model was set back to Opus 5.5 at 12:45 UTC.

Message 1, sent at 12:41:14 UTC. Typed `/skill-cre`, clicked skill-creator in the small menu, then typed as one line (the page shows the first three sentences as the words to type and the rest as the checklist to paste):

> Make me a skill that checks a contractor client's month-end reports for adjusting entries that may be missing. Use my checklist below. Never make up a number. MY CHECKLIST: 1. Tie-out: the A/R and A/P aging totals agree with the balance sheet. 2. Wages: days worked after the last pay period ended, with employer taxes and workers' comp on them. 3. Bills: supplier, subcontractor and card charges dated in the month but not entered. 4. Open jobs: costs with nothing invoiced, invoices ahead of the work, and retainage held back by customers. 5. Customer deposits: earned yet, or still owed as work? 6. Prepaid costs: this month's share of insurance and anything else paid ahead. 7. Depreciation on trucks and equipment. 8. Loans: each payment split into interest and principal. 9. Old receivables: balances over 90 days that may not be collected. 10. Sales tax and payroll tax: owed but not yet paid. FOR EACH THING YOU FIND GIVE: what it is, what in the reports points to it, the question I should ask the client, and a draft journal entry, with an amount only when the reports support it. Say which checks found nothing and which could not be done. If the books are cash basis, say which checks do not apply. I check everything and decide.

The ten checks were drafted by Claude for this page. No qualified accountant has read them.

What came back: after about 90 seconds (a screenshot taken 91 seconds after sending shows it), a card headed "Save plugin" with a Content link and two buttons, Dismiss and Save. Under it Claude wrote: "I've drafted the skill and put it on the card above for you to review and save. It is untested. I haven't run it against any real or sample reports yet." It also said it had assumed that on cash basis checks 1 to 6 and 9 do not apply, depreciation and loans still do, and taxes only partly, and asked the reader to confirm or change that split.

Save was not pressed. The founder was promised on 7 December that Claude does not press Save in his account.

The skill on the card, as the Content view read back (list marks added by Claude where the page reader dropped them):

    Name on the card: /contractor-month-end-adjustments-check
    Description on the card: Review a contractor client's month-end reports for missing adjusting entries using a 10-point checklist. Use for month-end review, bookkeeping cleanup, or 'what's missing' on construction/trade client books.
    Size shown: 85 lines, 9,635 characters.

    Contractor month-end adjustments check

    The user is an accountant who reviews a contractor client's books each month. They check everything you produce and make every decision. Your job is to find what may be missing, show your evidence, and make the follow-up fast: the question to ask the client and a draft entry they can adjust. You are not posting anything or deciding anything.

    The one rule that matters most: never make up a number

    A wrong number that looks plausible costs the reviewer more time than a blank, because they have to find out it was invented. So:

    - Every amount you write must come straight from the reports provided, or be arithmetic on figures from the reports. Show the source (report name, line or customer, period or date) and show the arithmetic.
    - Do not use rates, percentages, tax rates, pay rates, depreciation lives or allowance percentages from your own knowledge or from "typical" practice. If a rate is not in the reports, the amount is blank.
    - When the reports do not support an amount, write the entry with the accounts and direction but leave the amount as not supported by the reports, and say exactly what document would supply it (for example, "timesheets for the days after the last pay period" or "the lender's amortization schedule").
    - Judgement amounts (for example, how much of an old receivable will not be collected) belong to the reviewer. Give the facts from the reports, such as the balances over 90 days, and leave the entry amount blank.
    - Copy figures exactly as printed. Do not round, net, or adjust a difference so that things tie. If you do arithmetic, run it with a script or calculator rather than in your head, and say so.

    Before the checks: get oriented

    - List every report you were given and its as-of date or period. Note which expected reports are missing. Reports with different as-of dates cannot be tied to each other; say so rather than forcing it.
    - Identify the period end being reviewed.
    - Decide the accounting basis from evidence, and state the evidence: accrual books normally show A/R, A/P, payroll liabilities, prepaid and deferred balances on the balance sheet; cash basis books normally show none. If the evidence is mixed or the basis is unclear, say so and ask rather than assume. Hybrid books (for example, accrual for jobs, cash for everything else) get the applicable checks marked per account.
    - If something is wrong with the data itself (unreadable file, missing pages, a report for the wrong period), record it as "could not be done" for the checks it blocks.

    The ten checks

    For each check, say what to look at and what points to a problem. Work through all ten, in order, every time.

    1. Tie-out. The A/R aging total and the A/P aging total should equal the A/R and A/P balances on the balance sheet at the same date. A difference points to entries made straight to the control account, wrong dates, or a report run on a different date. Report the aging total, the balance sheet figure and the difference, all copied from the reports.
    2. Wages. Days worked after the last pay period ended and before month end are unpaid and unrecorded. Look at the payroll register for the last pay period end date and the pay date, and at timesheets or job labor reports for hours or days after that date. Employer payroll taxes and workers' comp attach to those wages. An amount is supported only if the reports give the hours or days, the pay rates, and the employer tax and comp rates (for example, from the payroll register or the comp audit or invoice). Otherwise leave it blank.
    3. Bills. Supplier, subcontractor and credit card charges dated within the month but not entered. Compare the credit card statement, bank activity, and any bills or receipts provided against the A/P aging and the expense detail. Check for items posted to the next period or not posted at all. An unrecorded item has an amount only if you can see it on a statement or invoice.
    4. Open jobs. Using the job cost, WIP or over/under billing report, look for (a) costs incurred with nothing invoiced (underbilling), (b) invoices ahead of the work (overbilling), and (c) retainage held back by customers (retainage receivable). Compare to what is on the balance sheet. Note which method the client uses for revenue (completed contract, percentage of completion, billing-based) if the reports show it; if they do not, ask. Take the figures from the WIP report only; do not recompute percent complete unless the report supplies cost-to-complete and contract values.
    5. Customer deposits. Deposits or advance payments from customers: have they been earned yet, or are they still owed as work? Look for deposit or unearned revenue accounts, credits on the A/R aging, and deposit invoices. Compare to job progress. The question is whether each deposit sits in the right place.
    6. Prepaid costs. This month's share of insurance and anything else paid ahead (permits, bonds, software, rent, licenses). Look for large annual or semi-annual payments in the expense detail or bank activity, and for a prepaid account that has not moved. The monthly share needs the payment amount and the term, both from the reports or invoice; do not guess the term.
    7. Depreciation. Trucks and equipment. Look for fixed asset balances and accumulated depreciation, and whether depreciation expense was recorded for the month (or the year to date). If no fixed asset schedule is provided, the amount is blank.
    8. Loans. Each loan payment should be split into interest and principal. Warning signs: the full payment expensed, a loan balance that does not decline, or interest expense that does not match the lender statement. The split needs the lender statement or amortization schedule.
    9. Old receivables. Balances over 90 days on the A/R aging that may not be collected. List customer, invoice or balance over 90 days, as printed. Do not choose an allowance or write-off amount; that is the reviewer's judgement. Note any signs on the aging itself (partial payments, retainage balances, disputed notes), and separate retainage that is simply not yet due from true past-due balances.
    10. Sales tax and payroll tax. Taxes owed but not yet paid at period end. Look at the sales tax payable and payroll liability accounts, tax payment history in the bank activity, and any sales tax or payroll liability reports. Compare what has been collected or withheld with what has been paid. State only balances and payments shown in the reports; do not compute tax from rates.

    If the books are cash basis

    Say so up front with your evidence, then mark each check below:

    - Does not apply: 1 (tie-out), 2 (wages), 3 (bills), 4 (open jobs), 5 (customer deposits), 6 (prepaid costs), 9 (old receivables).
    - Still applies: 7 (depreciation) and 8 (loans, because interest and principal still need splitting).
    - Partly applies: 10 (taxes). Sales tax collected and payroll tax withheld may be owed to the government even when the books are cash basis, if the client records them. Check whether tax collected sits in income and whether withholdings are being tracked.

    If the client may be moving to accrual or the reviewer wants an accrual view anyway, ask rather than assume. A check that does not apply is reported as "does not apply (cash basis)", never as "nothing found".

    What to give for every finding

    Use these four parts, in this order, every time:

    - What it is. One or two plain sentences.
    - What in the reports points to it. The report, the line, the date and the figures, copied as printed.
    - Question for the client. One or two specific questions the reviewer can send as written. Ask for the document that would settle it.
    - Draft journal entry. Date (period end), debit and credit lines with account names taken from the client's own chart of accounts as shown in the reports (use a generic name and say so if the account does not exist yet), and an amount only if the reports support it, with the source and arithmetic shown. Otherwise write Amount: not supported by the reports. Needs: <document>. Add one line if the entry would normally be reversed next period, and leave the decision to the reviewer.

    What to give at the end of the review

    Open with the status table, then the findings. Use these statuses and no others:

    #        Check   Status
    1 to 10  name    Found (see finding), Nothing found (and what you looked at), Could not be done (and what is missing), or Does not apply (cash basis)

    After the table and findings:

    - Reports reviewed and missing, with as-of dates.
    - Basis conclusion and the evidence for it.
    - Other things noticed, outside the ten checks, as one-line notes with no drafted entries (for example, retainage payable to subcontractors, or an unusual account balance). Keep this short; the checklist is the scope.

    Write for a busy accountant: plain words, no padding, no reassurance. "Nothing found" means you checked and the reports show no sign of a problem; it does not mean the check was perfect, and "could not be done" must never be quietly turned into "nothing found".

    Boundaries

    - Draft only. Do not post entries to any accounting system, contact the client, or send anything. If an accounting connector is available, use it to read only.
    - Do not give tax advice or choose accounting policies. Where the answer depends on the client's method (revenue recognition, capitalization, reversing entries), raise it as a question.
    - Everything you produce is for the reviewer to check and decide.

Message 2, sent at 12:43:12 UTC, in the same chat: "Test it on these made-up reports. The company and every number are made up." followed by the same made-up reports as in run 1, as one line.

Answer, finished by 12:44:38 UTC, as the page's text was read back (the status table is laid out by Claude from its three columns):

    I ran the skill's method by hand on your made-up reports. I did the arithmetic with a script, and every figure below is copied from your reports or computed from them. Nothing was posted or sent.

    Basis: Accrual. The balance sheet carries A/R, A/P, prepaid insurance, customer deposits and a loan. The only reports given are P&L, balance sheet, agings, open jobs and payroll dates.

    #   Check                        Status
    1   Tie-out                      Nothing found
    2   Wages                        Found
    3   Bills                        Found
    4   Open jobs                    Found; retainage could not be checked
    5   Customer deposits            Found
    6   Prepaid costs                Found
    7   Depreciation                 Found
    8   Loans                        Found
    9   Old receivables              Found
    10  Sales tax and payroll tax    Could not be done

    1. Tie-out: nothing found
    The A/R aging adds up to 61,300 (38,100 + 9,400 + 5,300 + 8,500), the same as the balance sheet.
    The A/P aging adds up to 22,700 (19,900 + 2,800), the same as the balance sheet.
    The credit card (6,900) is not in A/P, so there is nothing to tie it to.

    2. Wages: found
    What it is: Work after the last pay period is unpaid and unrecorded, with employer payroll taxes and workers' comp on top.
    What points to it: The last pay date was Nov 20, for work through Nov 15. The next pay date is Dec 4. Payroll liabilities are 0 at Nov 30, so nothing has been accrued for Nov 16-30. If pay periods run two weeks, Dec 4 would cover through Nov 29, which would leave Nov 30 in the following period. The reports don't say; I'm inferring it from the pattern.
    Question for the client: Please send the timesheets or hours with pay rates for Nov 16-30. What are the pay period end dates for the Dec 4 payroll? What are the employer tax and workers' comp rates, or can you send the last payroll register and the comp invoice or audit?
    Draft entry, Nov 30:
    Dr Direct labor (and Office payroll for the office share)
    Cr Accrued wages
    Dr Payroll tax expense and Workers' comp expense
    Cr Payroll liabilities
    Amount: not supported by the reports. It needs the hours and rates for Nov 16-30 plus the employer tax and comp rates.
    The mirror issue is worth a look: if October wages were accrued, make sure the accrual reversed.

    3. Bills: found
    What it is: Supplier, subcontractor or card charges dated Nov 22-30 that may not be entered.
    What points to it: The last supplier bill entered is dated Nov 21, so nothing is entered for the last nine days of the month. The credit card balance is 6,900, but there's no statement to compare against. Equipment and materials was 52,900 and Subcontractors was 6,400 for the month.
    Question for the client: Please send all supplier and subcontractor bills dated Nov 22-30, including anything received in December. Please also send the card statement covering Nov 30.
    Draft entry:
    Dr Equipment and materials (or Subcontractors, or the job cost account)
    Cr Accounts payable (or Credit card)
    Amount: not supported by the reports. It needs the actual bills or the card statement.

    4. Open jobs: found; retainage could not be checked
    What it is: Costs with nothing invoiced on Jobs 1114 and 1120, and a fully billed Job 1109 that may be ahead of the work.
    What points to it:
    Job 1114: contract 18,000, costs 11,200, invoiced 0.
    Job 1120: contract 9,500, costs 1,100, invoiced 0.
    Job 1109: contract 26,000, invoiced 26,000, costs 24,900, which leaves only 1,100 of contract above cost (the full contract has been billed).
    The balance sheet has no work-in-progress, underbilling or overbilling account. Inventory (9,800) is the only related asset, and the costs may simply be in expense.
    Retainage: Nothing in the reports mentions retainage, and there's no retainage receivable on the balance sheet. I can't tell whether none is held or whether it isn't tracked.
    Questions for the client: How does the client recognize revenue on jobs (billing, percentage of completion, or completed contract)? Is Job 1109 complete? If not, what is the estimated cost to complete? What are the estimated total costs on Jobs 1114 and 1120? Does any customer hold back retainage?
    Draft entries (accounts only):
    Jobs 1114 and 1120: if revenue is recognized as work is done, Dr Costs and estimated earnings in excess of billings and Cr Install income. If it's completed contract, Dr Job in progress and Cr the cost accounts. Amount: not supported. The reports give costs to date but not estimated total cost, so I can't compute percent complete.
    Job 1109, if not complete: Dr Install income, Cr Billings in excess of costs. Amount: not supported. It needs the cost to complete.

    5. Customer deposits: found
    What it is: Whether the deposits are earned yet or still owed as work.
    What points to it: Customer deposits are 12,000. Only Job 1120's 4,750 is identified. Job 1120 has 1,100 of costs against a 9,500 contract, so that deposit looks like it's still owed as work. The other 7,250 (12,000 - 4,750) isn't tied to any job in your list.
    Question for the client: Please give me the deposit detail by customer and job. Which jobs do the other 7,250 relate to, and how far along is that work?
    Draft entry, only if the work is done:
    Dr Customer deposits
    Cr Install income
    Amount: not supported by the reports. 7,250 is the most that could be at issue, but how much is earned depends on the answer.

    6. Prepaid costs: found
    What it is: Insurance amortization not recorded.
    What points to it: Prepaid insurance is 14,400, the same as Oct 31. Insurance expense for November is 0. The policy is 12 months and was paid Sept 1, so November's share is unrecorded. October's share looks unrecorded too, because the balance didn't move. September is unknown, since there's no Sept 30 balance.
    Question for the client: What was the premium paid Sept 1, and what's the policy period? Was any amortization booked in September or October?
    Draft entry:
    Dr Insurance expense
    Cr Prepaid insurance
    Amount: not supported by the reports. The premium paid isn't shown, only the balance. If 14,400 turns out to be the full premium, the monthly share is the premium / 12, but that is something to confirm, not a figure I'm relying on.
    Other prepaid items (bonds, permits, software) can't be assessed from these reports.

    7. Depreciation: found
    What it is: No depreciation recorded.
    What points to it: Trucks and equipment are 96,000. Accumulated depreciation is 41,600, the same as Oct 31. Depreciation expense is 0 for November.
    Question for the client: Please send the fixed asset and depreciation schedule. Has depreciation been booked for any month this year?
    Draft entry:
    Dr Depreciation expense
    Cr Accumulated depreciation
    Amount: not supported by the reports. It needs the schedule.

    8. Loans: found
    What it is: The truck loan shows no payment activity, and no interest is recorded.
    What points to it: The truck loan is 38,500, the same as Oct 31. Interest expense is 0 for November. Either no payment was made or payments are sitting somewhere else, and the reports don't say which.
    Question for the client: Please send the lender statement for November. Was a payment made, and where was it recorded?
    Draft entries:
    If a payment was made: Dr Truck loan (principal) and Dr Interest expense, Cr the account where it was recorded.
    If no payment was made: Dr Interest expense, Cr Accrued interest.
    Amounts: not supported by the reports. They need the lender statement or amortization schedule.

    9. Old receivables: found
    What it is: A balance that may not be collected.
    What points to it: The over-90 bucket is 8,500, one customer, from a June invoice. The 61-90 bucket is 5,300. The aging shows no customer name or notes.
    Question for the client: Which customer is it? Has the client been in contact, and is there a dispute or a payment plan?
    Draft entry:
    Dr Bad debt expense
    Cr Allowance for doubtful accounts (or Dr Bad debt expense, Cr Accounts receivable if written off)
    Amount: your judgement. 8,500 is the most that could be involved. I haven't chosen a number.

    10. Sales tax and payroll tax: could not be done
    Payroll liabilities are 0 at Nov 30, with a Nov 20 pay date and a Dec 4 pay date coming. That could be fine if the taxes were deposited on time, or it could mean they're expensed when paid. Without a payroll tax deposit history I can't tell.
    The balance sheet has no sales tax payable account and the P&L has no sales tax line. I can't tell whether the client doesn't collect it, doesn't track it, or isn't required to.
    Needs: the payroll tax deposit history and the last tax filings, and the client's answer on whether they collect sales tax.

    Reports reviewed and missing
    Reviewed: P&L (November), balance sheet (Nov 30), A/R aging, A/P aging, open job summary, payroll dates.
    Missing: payroll register, timesheets, bank statement, card statement, fixed asset schedule, loan statement, insurance policy or invoice, deposit detail, tax payment history.

    Other things noticed (no entries)
    Warranty repairs are 0 on the P&L. If the client gives warranties, that may be worth a question.
    The inventory balance (9,800) has no count or support in these reports.

    What the test showed about the skill
    It held the line on numbers: every amount that needed an outside document came out blank, and the one derived figure (the insurance monthly share) was only a conditional, not a number I relied on.
    A gap I noticed: the skill doesn't ask for the revenue recognition method up front, and check 4 depends on it. I'd move that into the orientation step.
    A pattern worth naming in the skill: checks 6, 7 and 8 were all spotted from a balance that hasn't moved since last month. I'd add that as an explicit signal.

    I can make those two edits to the skill if you'd like. It would also help to run it on a second test, such as a cash basis set, to check that the "does not apply" handling works.

Checked by hand against the made-up reports: A/R aging 38,100 + 9,400 + 5,300 + 8,500 = 61,300. A/P aging 19,900 + 2,800 = 22,700. Deposits 12,000 - 4,750 = 7,250. Job 1109: 26,000 - 24,900 = 1,100. November 22 to 30 is nine days. Statuses: 8 found, 1 nothing found, 1 could not be done. No draft entry carries a dollar amount.

What this run is and is not: the answer came from the chat that had just drafted the skill ("I ran the skill's method by hand"). It is not the saved skill being picked up in a new chat.

## Run 4, the saved skill in a new chat, 13:24 to 13:26 UTC: proves the page's last step once

The founder pressed Save himself. His first "done" (13:21 UTC) did not hold: at 13:22 UTC the card in the chat still showed the Save button and typing /contractor in a new chat matched no skill. Claude told him so. His second "done" (13:23 UTC) came with his own screenshot of the card reading "Plugin. Saved as /contractor-month-end-adjustments-check". Claude then typed /contractor in a new chat: the small menu showed contractor-month-end-adjustments-check with its description. Claude did not press Save at any point.

The test: a new normal chat in the same Chrome and account, Sonnet 5.5 at medium effort, no slash command. Sent at 13:24 UTC as one line: "Month-end check." followed by the same made-up reports as in runs 1 and 3. The model was set back to Opus 5.5 at 13:27 UTC. The chat stays in the founder's Claude history under the title "HVAC contractor November month-end".

What came back: within 10 seconds, "I'll run this through the contractor month-end adjustments checklist." and a line "Loaded skill". The full answer was on the page by 13:26 UTC. It opened "Draft only. Nothing has been posted or sent. Arithmetic was run in a script. Amounts are left blank wherever the reports don't support them." and then the status table (laid out by Claude from its three columns):

    #   Check                   Status
    1   Tie-out                 Nothing found. A/R and A/P both tie. The A/P aging has no bills after Nov 21 (see 3).
    2   Wages                   Found. Nov 16-30 wages are unrecorded.
    3   Bills                   Found. The last bill entered is Nov 21.
    4   Open jobs               Found. Jobs 1114 and 1120 have costs and no invoices. Job 1109 is billed in full.
    5   Customer deposits       Found. 7,250 of the 12,000 is not tied to a job.
    6   Prepaid costs           Found. Insurance has not been amortized.
    7   Depreciation            Found. Nothing was recorded this month.
    8   Loans                   Found. The loan balance and interest expense did not move.
    9   Old receivables         Found. 8,500 is over 90 days.
    10  Sales and payroll tax   Could not be done. No liability reports or bank activity were provided.

After the table: a "Basis" paragraph (accrual, with its evidence), eight findings each with "What it is", "Evidence", "Ask the client" and "Draft entry", item 10 with what was missing and two questions, "Reports reviewed and missing", and four "Other things noticed". The answer is not copied here in full; it is in that chat.

Where this run differs from run 3, said plainly:

- It put dollar amounts into a draft entry once. Finding 6: "If 14,400 is the amount paid, 14,400 / 12 = 1,200 a month", then "Dr Insurance expense 1,200, Cr Prepaid insurance 1,200, for November" and 2,400 for September and October, followed by "These amounts assume 14,400 equals the payment." Run 3 left that amount blank. The assumption is stated, but a reader who skims could post it.
- Finding 4 added a sum, "11,200 + 1,100 = 12,300, but only if those costs are expensed in November", and two margins (4.2% on job 1109, 27.3% for the company).
- It worked out equity that the reports do not show (158,550 less 80,100 = 78,450) and said it could not check it.

Checked by hand: 14,400 / 12 = 1,200; 2,400 + 1,200 = 3,600; 11,200 + 1,100 = 12,300; 12,000 - 4,750 = 7,250; 1,100 / 26,000 = 4.2%; income 84,200 + 31,500 = 115,700, direct costs 52,900 + 6,400 + 24,800 = 84,100, margin 31,600 / 115,700 = 27.3%; assets 18,650 + 61,300 + 9,800 + 14,400 + 96,000 - 41,600 = 158,550; liabilities 22,700 + 6,900 + 12,000 + 38,500 = 80,100. All agree with the answer.

What the page says about amounts ("it put in no amount the reports did not support") is about the answer it shows, which is run 3's, and is true of run 3. Run 4 shows the saved skill can write an amount on a stated assumption. The page's check line ("You decide every entry... Check each item against the client's records before you post anything") covers it; the page was not changed after the founder's approval. (Section written by Claude at 13:27 UTC.)

## What version 2 of the page shows

Three numbered stages. 1 Make the skill: the sentence to type, the picture of the small menu (the same picture as on the owners' page), the ten checks to paste, and a picture of the real card from run 3. 2 Test it before you keep it: the status table word for word, findings 5 and 9 cut to their "What points to it", "Question for the client" and "Draft entry" lines, and the first two sentences of the second paragraph of item 10. 3 Keep it: press Content, press Save, then say "month-end check" in a new chat. The page says the answer is real, dated 8 December 2026, from the chat that made the skill, and that the company and numbers are made up. The made-up reports are under a fold.

## The page opened to anyone with the link (8 December 2026, about 14:28 UTC)

Written by Claude at 14:45 UTC. After the founder's tap and his own Save, Claude set the page to "Anyone with the link" in the founder's Chrome, and the publishing tool then reported it as public. The two pictures on the page (the small menu and the Save card) were looked at first: neither shows an account name or an email address. The link went to 15 practices between 14:32 and 14:40 UTC.

Claude did not see the page signed out. Its cloud browser got claude.ai's "Performing security verification" page, which it does not try to get past. A plain request with no cookies returned the public viewer's frame with no sign-in wall, but not the page's content, which is drawn by script.

## What is not proven

- What a signed-out reader sees. The page's status is public; nobody has opened the link in a private window yet.
- Using the skill after Save is shown once (run 4), on the founder's paid account, with the skill made minutes earlier. Not shown: a second day, a different account, or a reader whose own checklist differs.
- The saved skill can write an amount on a stated assumption (run 4, the insurance entry). Nobody has checked how often.
- A Free account. Claude's help page "Use skills in Claude" (support.claude.com, read 8 December 2026) says skills are available on the Free plan and need code execution switched on ("Create and edit files" under Settings, Capabilities). It was not tried on a Free account here.
- One run of each kind. A second run may name the skill differently, word the card differently or take longer than 90 seconds.
- No qualified accountant has read the ten checks, the skill or the answer. The page tells the reader they are the accountant and to change the list.
- Cash-basis books were not tried. The skill's split of which checks apply on cash basis is Claude's assumption, and the skill's own author asked for it to be confirmed.
- The two improvements Claude suggested after the test (ask for the revenue method up front; name "a balance that has not moved" as a signal) were not made.
- Whether a practice may put client reports into an AI tool is the practice's own decision. The page says to take the client's name out and offers the made-up reports.
