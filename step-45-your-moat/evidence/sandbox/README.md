# QuickBooks: the runs in Intuit's practice company

*Written by Claude, 25 December 2026. Only the runner's folder path was taken out of the outputs.*

| Run | Code | Result |
| --- | --- | --- |
| [Setup](setup.txt) | `a81a555e` | 89 of 90 accounts were given a number; the other had one |
| [Run 1](run-1.txt) | `a81a555e` | **Not a pass: 4 of 8.** Test 5 failed and the run stopped. It was not repeated with the same code |
| [Run 2](run-2.txt) | `8783a4d7` | **Pass: 8 of 8**, with the fault below fixed |
| [Run 3, the whole shared contract](run-3-whole-contract.txt) | `25048b7e` | **Pass on its one run: 13 of the 17 shared checks**, and the entry taken back. The other 4 can't be shown there |

**Proven in Intuit's sandbox:** sign-in; a trial balance and a month's lines that agree; an unknown account refused; the same entry sent again, also by a later run, making only one; the entry read back as it was sent; the entry taken back by a second one; and the lists of who owes (20 rows) and who is owed (5 rows), each adding up to its account.

**Not proven there:** 4 of the 17 shared checks (below), a lost answer or a slow QuickBooks, a sign-in lasting for days, and a real company. There is no connect page, and QuickBooks stays switched off.

## The fault in run 1

QuickBooks writes ten cents as `-.10`, with no zero before the point. We needed a digit there, so we refused the report. Nothing wrong was read or posted, but no month with an amount under one dollar could have been read.

Our own fake never wrote amounts that way, so 241 tests and the rehearsal passed. The shape was in Intuit's published samples all along, in other reports than the ones we had read.

**Intuit's own report samples were read whole this time** (the [API reference](https://developer.intuit.com/app/developer/qbo/docs/api/accounting/report-entities/generalledger), 25 December 2026):

| Shape | In the samples | Now |
| --- | --- | --- |
| `131.25`, `225.0`, `-30.5`, `0.44` | Yes | Read, as before |
| `.25`, `.40`, `.00` | Yes, in the journal and transaction lists | **Read** |
| `-.10` | No, but Intuit's sandbox sent it | **Read** |
| An empty cell | Yes | Nothing, in a trial balance and in a ledger, where the totals must still agree. In a list of who owes it is now **refused**: it was read as nothing owed |
| `61,50 €` | Yes, in the French reports only | Refused |
| `1,250.00`, `(30.50)`, `$5.00`, `30.50-` | No | Refused |

The fake now writes amounts under one dollar the way Intuit does. With that alone changed, the rehearsal failed at the same test with the same words as the real run. With the fix it passes 8 of 8.

## The entry left behind

Run 1 left one entry of 0.10 dated 1 December (number 145). Run 2 took it back with number 146. A run finds such an entry by our mark, sends the same entry with the same key, which must make nothing new, and then takes it back. So it writes one entry, not two. That also tests something run 1 could not: the same entry sent again by a later run. With two or more left behind it sends nothing and asks for a person.

## The whole shared contract: 13 of 17 checks passed at Intuit

**Run 3, 25 December 2026, 15:23 PKT, about a minute.** It was run once, with the pass marks set before it.

- **Balances:** all 10 asset accounts we could compare agree with what each account says of itself.
- **Who owes and who is owed:** 20 of 20 open invoices and 5 of 5 open bills are in our lists, with the same name, amount and age.
- **Posting:** entry 147 moved only the two accounts it names. The same key made nothing new. Entry 148 took it back, and every balance was what it had been.
- **New to us:** a reversed cost left no open row in the list of who is owed. Our fake had guessed two rows, so the fake was corrected after the run.

Every ledger we connect must pass the same 17 checks (`test/contract/contract.shared.ts`). The 8 checks above were our own shorter list. `test/quickbooks/sandbox.whole.ts` makes the 17 against the practice company. Their titles are read from the shared file, so a check added there fails here until it is answered.

Our made-up books can't be put into Intuit's company without leaving them there. So the run uses Intuit's sample books, and what we'd know from our own is read from Intuit a second way, past our adapter: its accounts, open invoices, open bills and journal entries.

| In the practice company | Checks |
| --- | --- |
| **Can be shown** | 13 of 17 |
| **Can't be shown there: 4** | Different books give a different fingerprint. One client's read never returns another's lines. A key used for one client finds nothing through another. A post to one client leaves the other's books untouched |

**Why those 4 can't:** each needs two clients with a QuickBooks company each, and this run may use one company. They pass on our fake only.

**Shown there only in part:**

- **A document gets an ID.** We keep the document ourselves and send nothing to QuickBooks, so this shows the connection and our own ID.
- **Unloaded books and another firm are refused.** Our side refuses before Intuit is asked, and the run checks that no call was made. It doesn't show how Intuit answers a wrong company.
- **An entry that doesn't balance is refused.** Our side refuses that too, before sending.

**Rehearsed on our fake:** 13 passed and 4 were marked "not shown", also with an entry left behind by an earlier run. [14 of 14 things broken on purpose were caught](break-whole.txt). One was missed at first, because the made-up company had no account standing at zero; it has one now.

**What it writes:** one cost still to be paid of 125.50, as in the shared contract, and its reversal. The 8 checks used the bank account, so this is the first entry to accounts payable at Intuit. 

## Assumed by Claude

- An asset account's own balance at Intuit is its balance at the month's end, unless an entry is dated later than the month.

- Intuit's trial balance writes small amounts the way its ledger does. The sandbox has only shown it in the ledger.
- One run of 8 checks on Intuit's sample books is enough to say the adapter reads and writes there. It says little about a messy real company.
