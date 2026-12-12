# What Intuit's connector gives, read once. 12 December 2026

Read by Claude through the Intuit QuickBooks connector in my Claude app, after I confirmed the connected company holds only made-up data. Five reads, no writes: the chart of accounts, the Trial Balance for November 2026, the A/R and A/P Aging Detail as of 30 November 2026, and the General Ledger for November 2026. None of the company's names or lines are copied here.

## What tied

- Trial Balance: 4 accounts with a balance, debits equal credits.
- A/R Aging Detail: 12 open items; their total equals the Trial Balance's receivables balance to the cent.
- A/P Aging Detail: 9 open items; their total equals the Trial Balance's payables balance to the cent.

## How it differs from an export file

- **Every account has an ID and a type.** The chart of accounts gives `id`, `type`, `classification` and `fully_qualified_name` for all 38 accounts. This is what the General Ledger's signs need, and it ends the question of names against numbers.
- **Rows say what they are.** Each report row is marked `Header`, `Data` or `Summary`, with its group path. No title rows, no footer, no guessing where the total is.
- **Amounts come twice:** an exact string in `cells` and a floating-point number in `values`. Our code must read the string. One made-up amount here has 11 digits before the point, where a float starts to lose cents.
- **The Trial Balance takes a range**, and says balance-sheet accounts show their balance at the range's end.

## What is the same, and still needs our own check

- **Past due is counted to today, not to the as-of date.** The A/P report as of 30 November shows days counted to 12 December, as the export did. We keep counting in code.
- **A vendor credit has the due date `0-00-00`.** Our aging reader refuses a due date it cannot read. Whether a credit with no due date is refused or aged from its own date is a rule to decide.
- **Payables amounts are positive** in the aging report and a credit balance on the Trial Balance, as in the export.

## What this company cannot show

- It has no activity in November 2026: the General Ledger has opening balances and no lines.
- No bank or card account has a balance, so there is nothing to reconcile to a statement.
- So it cannot stand in for the made-up client in the contract suite. Intuit's sample company, read by export, is the fuller set.

## Not done

Nothing here runs through the door. These reads were made by Claude in a chat, not by the worker. Under the architecture a figure that arrives this way is reported until the reviewer confirms the source. A connector adapter is not built, and the connector allows changes, so it must sit behind the door before the worker ever uses it.
