# Bootcamp feedback: step 35

| Date | What happened (Claude) | What I learned (mine) |
| --- | --- | --- |
| 2026-12-23 | Writing the runbook showed that the stop switch of step 19 had no button, and that nothing in the product could switch it off again. Both are built now. | |
| 2026-12-23 | Cloudflare's ready-made traces would have kept secret links, so the product writes its own lines instead. | |
| 2026-12-23 | The step's restore "from yesterday" isn't possible on our database plan, which keeps six hours. A snapshot a day ahead does it for free. | |
| 2026-12-23 | Codex found 12 things. The most useful: our load test could not have noticed one firm's figures in another firm's chat, and the status page promised that work was safe without checking. Both changed. | |
| 2026-12-23 | Day 1 of the restore drill took under a minute: production counted, then a snapshot. It has to rest a day before it can stand for "yesterday". | |
| 2026-12-23 | The first restore worked: a new branch in under a second, 67 tables and 2,474 rows the same as before. Neon's menu has a second choice beside it that would have replaced production. The steps now say which one to press. | |
| 2026-12-23 | A fresh AI tried the runbook on paper and got stuck in both incidents. The alert said some months were late, and nothing on the page said which firm. It took one new query and a clearer page. | |
| 2026-12-23 | Three promises became one order: accurate, the agreed price, on time. A promise needs a measure, so there is one query for all three. A month that never reached a person counts as broken, not as missing. | |
| 2026-12-23 | The load test broke exactly where we feared: 4 of 10 questions at one moment refused. A longer wait fixed it. An AI did the incident drill on staging and found 12 problems in the runbook, among them a screen that says "on" while the firm is stopped. | |

## Assumed by Claude

- None.
