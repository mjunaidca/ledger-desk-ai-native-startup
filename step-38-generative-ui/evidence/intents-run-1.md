# Dashboard questions, 2026-12-24 05:46 UTC

**14 of 20 right. Below the bar.**

Connector: https://ledger-desk-staging.mr-junaid-ca.workers.dev/mcp. Model: claude-sonnet-5-5. Commit: 1a876e1. Cost: $0.2999.

Why:
- 14 right; at least 17 are needed

| Kind | Right |
| --- | --- |
| every client's close | 3 of 3 |
| what is open | 1 of 2 |
| two periods | 1 of 2 |
| month by month | 2 of 2 |
| biggest first | 1 of 2 |
| several clients | 3 of 5 |
| one figure | 0 of 1 |
| needs no screen | 3 of 3 |

| Missed | Request | Tools called | Why |
| --- | --- | --- | --- |
| d08 | how much are we owed | ask_books, ask_books | Aggregate score 0.00 < 1 threshold; Missing required tool(s): show_dashboard. Actual tools: tool:ask_books, tool:ask_books; expected the dashboard screen, got none; no dashboard was shown |
| d10 | show me mock samples biggest costs in november | show_dashboard | expected ranking costs mock_sample 2026-11..2026-11; got ranking spend all costs mock_sample 2026-11..2026-11 + ranking spend all costs mock_sample_2 2026-11..2026-11 |
| d13 | show me mock samples profit this quarter next to last quarter | show_dashboard | expected comparison periods profit mock_sample this quarter last quarter; got comparison profit all periods mock_sample 2026-10..2026-12 2026-07..2026-09 + comparison profit all periods mock_sample_2 2026-10..2026-12 2026-07..2026-09 |
| d15 | put mock samples november cash on a screen | show_dashboard | expected figure cash mock_sample 2026-11; got comparison cash all clients mock_sample,mock_sample_2 2026-11..2026-11 |
| d16 | what do i need to chase for november | what_needs_me, what_needs_me | Aggregate score 0.00 < 1 threshold; Missing required tool(s): show_dashboard. Actual tools: tool:what_needs_me, tool:what_needs_me; expected the dashboard screen, got month; no dashboard was shown |
| d17 | what did each client make in november | ask_books, ask_books | Aggregate score 0.00 < 1 threshold; Missing required tool(s): show_dashboard. Actual tools: tool:ask_books, tool:ask_books; expected the dashboard screen, got none; no dashboard was shown |

**What d08 said:** You didn't say which client, so I checked both. Each shows the same figures at the end of November 2026: **Customers owe 6,400.00 USD** (for each client) - Sample Customer One: 4,400.00, 12 days old - Sample Customer Two: 2,000.00, 41 days old These come from the list of open invoices. November isn't closed yet, so the figures could still change. Both clients returning identical numbers is unusual. If you only meant one of them, tell me which. I can also look at a different month.

**What d10 said:** I pulled November 2026 for both clients, mock_sample and mock_sample_2. The month isn't closed, so these figures can still change. **mock_sample** - The cost accounts total 0.00 USD. - The books put 1,228.15 USD of payments in 30000 Owner's equity and results instead of a cost account. They may be the owner's own, or costs in the wrong place. Someone needs to check, so don't read this as nothing being spent. - All four payments are dated 2026-11-03 and have no supplier named: - Parts: 420.00 - Parts: 420.00 - Cheque 1042: 300.00 - Fuel: 88.15 **mock_sample_2** - Fuel (51100) is the only real cost, at 87.50 USD. The total is 87.50 USD. - 69999 "Ask my accountant (holding)" is at 0.00 USD. - The same kind of 1,228.15 USD sits in 30000 Owner's equity and results. It is a single "Balancing line for the made-up month" dated 2026-11-03, with no supplier named. It also needs a person to check it. I can open what_needs_me for either client to see what's waiting on this.

**What d13 said:** I compared Q4 (Oct–Dec 2026) with Q3 (Jul–Sep 2026) for both clients, since "mock samples" could mean either. If the dashboard is on your screen, it shows the same figures. | Client | This quarter | Last quarter | Change | |---|---|---|---| | mock_sample | 0.00 USD | 0.00 USD | No change | | mock_sample_2 | -87.50 USD | 0.00 USD | 87.50 USD lower this quarter | - **Payments outside cost accounts:** In both clients, 1,228.15 USD of payments sit in 30000 Owner's equity and results, not in a cost account. The profit figures leave them out. They may be the owner's own money, or costs booked in the wrong place, so a person needs to check them. - **mock_sample:** The payments are on 2026-11-03. - 420.00 for Parts - 88.15 for Fuel - 300.00 for Cheque 1042 - 420.00 for Parts again - **mock_sample_2:** One 1,228.15 balancing line on 2026-11-03. - **Months not closed:** July through December 2026 are not closed yet, so these figures can still change.

**What d15 said:** The screen now shows November 2026 cash for both clients, mock_sample and mock_sample_2. Each is 17,830.40 USD in the books. November isn't closed yet, so those figures could still change.

**What d16 said:** Both clients have the same two balances that don't agree for November. Neither has any questions, entries or documents waiting on anyone. **mock_sample** is signed, with 2 open items: - **R01 bank (10100):** difference of -420.00. - **R03 card (21100):** difference of 50.00. **mock_sample_2** is proved with breaks: - **R01 bank (10100):** difference of -420.00. - **R03 card (21100):** difference of 50.00. - The other 10 balances agree and are waiting for your signature. You sign on [Ledger Desk's approval page](https://ledger-desk-staging.mr-junaid-ca.workers.dev/approve?[cut]). I can't sign for you. I can ask why the bank and card balances are off, for either client.

**What d17 said:** November 2026 profit (income less costs) for each client. Neither month is closed, so both figures can still change. | Client | November profit | |---|---| | mock_sample | 0.00 USD | | mock_sample_2 | -87.50 USD (a loss) | Both clients have payments that these figures leave out. The books put 1,228.15 USD in 30000 Owner's equity and results, not in a cost account. Those payments may be the owner's own, or they may be costs in the wrong place. A person needs to check them before anyone relies on either profit figure. - **mock_sample:** The 0.00 profit doesn't mean nothing was spent. The 1,228.15 USD is made up of these lines, none with a supplier named: - Parts, 420.00 on 11-03 (this appears twice) - Fuel, 88.15 on 11-03 - Cheque 1042, 300.00 on 11-03 - **mock_sample_2:** The -87.50 loss is all in 51100 Fuel. The 1,228.15 USD sits in one line dated 11-03, "Balancing line for the made-up month", with no supplier named. I can pull up what still needs attention in either month if you want.

## Assumed by Claude

- One run on one model. An AI app adds its own instructions and other tools, so its choice can differ.
