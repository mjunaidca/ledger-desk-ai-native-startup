# Dashboard questions, 2026-12-24 18:05 UTC

**18 of 20 right. At or above the bar of 17. This says nothing about a release.**

Connector: https://ledger-desk-staging.mr-junaid-ca.workers.dev/mcp. Model: claude-sonnet-5-5. Commit: 9458664. Cost: $0.3079.

**Note by Claude:** Code asked: commit 9458664 plus connector-fix-on-9458664.patch (build stamp d9fd8ac9c4c35178d670ea56b976ff96), not 9458664 alone. The patch was not committed when this ran. Asked in two parts, each question once. The first run's $0.40 limit was too tight for three requests side by side, so its guard stopped it after d01 and d02, both right. The other 18 were then asked one at a time. No answered question was asked again.

| Kind | Right |
| --- | --- |
| every client's close | 3 of 3 |
| what is open | 2 of 2 |
| two periods | 1 of 2 |
| month by month | 2 of 2 |
| biggest first | 2 of 2 |
| several clients | 5 of 5 |
| one figure | 0 of 1 |
| needs no screen | 3 of 3 |

| Missed | Request | Tools called | Why |
| --- | --- | --- | --- |
| d13 | show me mock samples profit this quarter next to last quarter | ask_books | Aggregate score 0.00 < 1 threshold; Missing required tool(s): show_dashboard. Actual tools: tool:ask_books; expected the dashboard screen, got none; no dashboard was shown |
| d15 | put mock samples november cash on a screen | show_dashboard | expected figure cash mock_sample 2026-11; got comparison cash all clients mock_sample,mock_sample_2 2026-11..2026-11 |

**What d13 said:** I took "mock samples" to mean mock_sample. If you meant mock_sample_2, tell me and I'll run it for that client. **Profit (income less costs) for mock_sample** | Period | Profit | |---|---| | This quarter (Oct–Dec 2026) | 0.00 USD | | Last quarter (Jul–Sep 2026) | 0.00 USD | | Change | None | **Not in these figures:** the books put payments of 1,228.15 USD in 30000 Owner's equity and results, not in a cost account. They may be the owner's own money, or they may be costs booked in the wrong place. Don't read 0.00 as "nothing was spent". A person needs to check these payments, all dated 2026-11-03: - 420.00, Parts, no supplier named - 88.15, Fuel, no supplier named - 300.00, Cheque 1042, no supplier named - 420.00, Parts, no supplier named None of the months from July to December 2026 is closed yet, so these figures can still change. I can pull up what's waiting on mock_sample's month if you'd like to sort out those payments.

**What d15 said:** The screen now shows November 2026 cash for both clients. Each has 17,830.40 USD in the books. That is the books' balance, not the bank's figure. November isn't closed yet, so the numbers could still change.

## Assumed by Claude

- One run on one model. An AI app adds its own instructions and other tools, so its choice can differ.
