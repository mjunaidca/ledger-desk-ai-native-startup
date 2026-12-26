# Step 47: feedback log

| Date | What happened (Claude) | What I learned (mine) |
| --- | --- | --- |
| 2026-12-24 | The step builds the gap analysis on talks with larger prospects. There were none, so public rules stand in, and the file says so | |
| 2026-12-24 | The README's example promises 99.5 percent of closes on time. Our 20 of 20 made-up months can't back that: it would take about 600 without a failure | |
| 2026-12-24 | The sign-in library would let a firm's provider add people by itself. Ours lets in only people the owner invited, checked in code and again in the database | |
| 2026-12-24 | The architecture check refused Claude's first sandbox walls, because they read a role from the wrong table. They were moved | |
| 2026-12-24 | Breaking guards on purpose showed two weak tests. "Two at once" had shared one connection, so nothing ever ran at once. Both were rewritten | |
| 2026-12-24 | Writing the demo script showed that a sandbox visitor would find books and no result. The nightly run now checks the balances, with no AI and no cost | |
| 2026-12-24 | Checking the documents against the code corrected Claude twice: the reject button asks for no reason, and the activity log is already in the live service | |
| 2026-12-25 | Codex's second reading found that one firm's deletion could remove another firm's sign-on. The sign-in library ties a provider to the person who set it up, and Claude had not asked what else is deleted with a person | |
| 2026-12-26 | "The owner may switch passwords off" looked like one switch. Taken word for word it can lock out a whole firm when its provider breaks, and lock out clients the provider never knew. The build had to ask first who keeps a password | |
| 2026-12-26 | Codex's third reading: a warning on a page had stood in for a wall. "We can't tell the two people apart" was true of the provider's answer, not of us: the holder can show that the account is theirs. And making the board faster had made one of its answers older | |

## Assumed by Claude

- None
