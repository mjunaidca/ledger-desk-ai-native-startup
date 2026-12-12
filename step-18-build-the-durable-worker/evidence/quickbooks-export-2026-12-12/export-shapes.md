# What four QuickBooks Online report exports look like as CSV

Read on 12 December 2026 from Intuit's own sample company, opened in my Chrome and exported by Claude at my request. Only the layout is recorded here: no row of the sample's data is copied. The files themselves stayed in my Downloads folder.

All four share this frame: three title rows (company name, report name, the date or period), a blank row, a header row, the data, three blank rows, and a footer line with the basis and the time of export. Lines end in CRLF. Amounts of 1,000 or more are quoted with a comma every three digits; total rows also carry a `$`.

| Report | Date row | Header row | Body |
| --- | --- | --- | --- |
| Trial Balance | `"As of Nov 30, 2026"` | `Account Name,Debit,Credit` | One row per account, by name only (account numbers are off in the sample company). A sub-account is `Parent:Child`. Ends with a `TOTAL` row |
| General Ledger | `"November 1-30, 2026"` | `,Distribution account,Transaction date,Transaction type,Num,Name,Description,Split,Amount,Balance` | Grouped by account: a row with the account name alone, a `Beginning Balance` row, one row per line with a running balance, then `Total for <account>`. Dates are `MM/DD/YYYY` |
| A/R Aging Detail | `"As of Nov 30, 2026"` | `,Date,Transaction type,Num,Customer full name,Due date,Amount,Open balance` | Grouped by age band (`CURRENT`, `1 - 30 days past due`, and so on), each with a `Total for` row, then `TOTAL` |
| A/P Aging Detail | `"As of Nov 30, 2026"` | `,Date,Transaction type,Num,Vendor display name,Due date,Past due,Amount,Open balance` | The same grouping. The `Past due` column counted days to the day of export, not to the as-of date |

Seen in the sample and worth knowing:

- The two aging totals equalled the Trial Balance's receivable and payable balances.
- The General Ledger's amounts are shown the way each account normally moves, so a sign cannot be read without knowing the account's type. This is why the reader does not read it yet.
- What the Trial Balance looks like with account numbers turned on was not seen.

## Added later the same day

- **With account numbers turned on** (I turned them on in the sample company and numbered one account): the Trial Balance prints a numbered account as number, space, name in one cell, for example `10100 Checking`. An account with no number keeps its name alone, so one file can mix both.
- **The chart of accounts export** (from the Chart of accounts page) is a plain table with no title rows: `Account number,Account name,Account type,Detail type,Description,Currency,QuickBooks balance,Bank balance`. Sub-accounts are `Parent:Child`. It is the one export that gives each account's type, which is what the General Ledger's signs need.
- **The General Ledger nests sub-accounts**: a parent's group, its own lines and `Total for <parent>`, then each child's group named by the child's short name only, then `Total for <parent> with sub-accounts`. The same short name appears under different parents.

## The General Ledger, as the reader now takes it

- The title row gives the period as `November 1-30, 2026`. There is no TOTAL row for the whole report.
- Each account is a group: a row with its name alone, an optional `Beginning Balance` row (balance only), its lines, then `Total for <name>` with the month's net and a `$`.
- A parent with no lines of its own has no `Total for` row, only `Total for <parent> with sub-accounts` after its children.
- Amounts are in each account's own sign: a bill paid shows as a minus in payables. The chart of accounts export gives the type that says which way is a debit.
- A line can have no amount (seen on inventory adjustments). It moves nothing.
- On Intuit's sample, the month's lines add to zero once signed, and every Trial Balance account equals its ledger ending balance, income and expense accounts included.
- Not seen: a General Ledger exported with account numbers turned on.
