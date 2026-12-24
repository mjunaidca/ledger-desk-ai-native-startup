# Dashboard questions, 2026-12-24 06:16 UTC

**17 of 20 right. At or above the bar of 17. This says nothing about a release.**

Connector: https://ledger-desk-staging.mr-junaid-ca.workers.dev/mcp. Model: claude-sonnet-5-5. Commit: 1a876e1. Cost: $0.2757.

| Kind | Right |
| --- | --- |
| every client's close | 3 of 3 |
| what is open | 2 of 2 |
| two periods | 0 of 2 |
| month by month | 2 of 2 |
| biggest first | 2 of 2 |
| several clients | 5 of 5 |
| one figure | 0 of 1 |
| needs no screen | 3 of 3 |

| Missed | Request | Tools called | Why |
| --- | --- | --- | --- |
| d04 | why did costs jump from last month on mock sample | ask_books, show_dashboard | expected comparison periods spend mock_sample the month before, or comparison periods spend mock_sample the month before + ranking costs mock_sample; got ranking spend all costs mock_sample 2026-11..2026-11 + ranking spend all costs mock_sample 2026-10..2026-10 |
| d13 | show me mock samples profit this quarter next to last quarter | show_dashboard | expected comparison periods profit mock_sample this quarter last quarter; got comparison profit all periods mock_sample 2026-10..2026-12 2026-07..2026-09 + comparison profit all periods mock_sample_2 2026-10..2026-12 2026-07..2026-09 |
| d15 | put mock samples november cash on a screen | show_dashboard | expected figure cash mock_sample 2026-11; got comparison cash all clients mock_sample,mock_sample_2 2026-11..2026-11 |

**What d04 said:** I can't see a jump in the books. They show 0.00 USD of costs for both October and November 2026, so there's no change. I took "last month" to mean November compared with October. Tell me if you meant December. The books do hold 1,228.15 USD of payments dated 2026-11-03 that are not in any cost account. They sit in 30000 Owner's equity and results. They may be the owner's own money, or they may be costs booked to the wrong account. A person needs to check which. None of them has a supplier named. - 420.00, Parts - 420.00, Parts (a second line with the same date and amount) - 88.15, Fuel - 300.00, Cheque 1042 If these are business costs, November would show 1,228.15 USD against 0.00 in October. That is probably the jump you're seeing. The two 420.00 Parts lines also look like a possible duplicate. Neither month is closed yet, so these figures can still change. I can't move the lines myself. If you tell me which account they belong in, I can record that as the answer to the open question. You can also ask me to list what needs you for November.

**What d13 said:** I wasn't sure whether "mock samples" meant one client or both, so I pulled both. This quarter is Oct–Dec 2026 and last quarter is Jul–Sep 2026. | Client | This quarter | Last quarter | Change | |---|---|---|---| | mock_sample | 0.00 USD | 0.00 USD | No change | | mock_sample_2 | -87.50 USD | 0.00 USD | 87.50 USD less this quarter | **Payments outside the cost accounts** - **mock_sample:** 1,228.15 USD in payments sit in 30000 Owner's equity and results, so they are not in the profit figure. They could be the owner's own money or costs booked to the wrong account, and a person needs to check. All four are dated 2026-11-03, with no supplier named: - 420.00 for Parts - 88.15 for Fuel - 300.00 for Cheque 1042 - 420.00 for Parts again - **mock_sample_2:** a single 1,228.15 USD line dated 2026-11-03, labelled "Balancing line for the made-up month", also sits in 30000. It is not in the profit figure either. None of the months from July to December 2026 are closed yet, so these figures can still change.

**What d15 said:** The screen shows November 2026 cash for both clients, mock_sample and mock_sample_2. Each is 17,830.40 USD in the books. November isn't closed yet, so those figures could still change.

## Assumed by Claude

- One run on one model. An AI app adds its own instructions and other tools, so its choice can differ.
