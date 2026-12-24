# What we did with the first Codex review (24 December 2026)

The review itself: [`round-1.md`](round-1.md). Codex read the code and ran no tests. It gave 4 out of 10 as the step stood, with the live test, the reflections and the expert's approval still open.

| # | Finding | What we did |
| --- | --- | --- |
| 1 | An AI app that already listens for a firm's months goes on hearing them after its person's role is barred | Fixed: the connect rule is asked again before each round of messages. Test and broken guard added |
| 2 | One passkey touch could approve a different version from the one on the screen | Fixed: each touch is asked for one exact change and counts for nothing else. Test and broken guard added |
| 3 | A barred person's app can still renew its sign-in | Not changed. The renewed sign-in opens nothing, because every call checks the rule. Refusing the renewal would also end the connection for good if the owner changes their mind |
| 4 | An error told a reviewer whether another client's draft exists | Fixed: the answer is the same either way. Test and broken guard added. The page's list still makes two reads, a moment apart, so someone taken off a client in that moment could see its rules one last time |
| 5 | A page left open could approve rules already taken back, and say it worked | Fixed in the database and on the page. Tests and a broken guard added. Taking back stops every version so far, also one that arrived after the page was opened: that is the safe side |
| 6 | A save that waits while a firm is being erased could still write | Fixed for a save that waits: its checks now run after the wait. A save already under way at the moment erasure begins is the same for every table in the product, and is not solved here |
| 7 | The page kept old words on the screen after a refusal | Fixed: it clears them |
| 8 | Sending the same draft or the same choice twice made two rows | Fixed: the same words are one draft, and the same choice adds nothing. Tests added |
| 9 | A firm's skill holds only typed rules, not its accounts or its approval limit; and the plan claimed that every refusal is logged | Explained in `NOTES.md`; the plan is corrected |
| 10 | The page said Claude and ChatGPT can load the rules, which we have not seen yet | Fixed: it says some apps can |

## Assumed by Claude

- Codex's severities were kept as given; the order here follows its table.
