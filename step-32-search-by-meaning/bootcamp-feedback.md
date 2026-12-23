# Bootcamp feedback: step 32

| Date | What happened (Claude) | What I learned (mine) |
| --- | --- | --- |
| 2026-12-22 | I asked whether this step could run beside step 31. Most of it could: only the masking, the planted-name tests and the release wait. | |
| 2026-12-22 | Two of my picks pulled against each other: stay silent on all 7 questions with no answer, but show weak matches with a warning. Claude pointed it out and argued for silence with a private log. | |
| 2026-12-22 | Breaking the guards on purpose found a weak test: removing the rule "one upload at a time" broke nothing. A test with eight uploads at once now notices it. | |
| 2026-12-22 | The first score with the real embeddings model failed: 16 of 17 found, but silent on only 3 of 7. No cut-off on closeness could pass. A second check, "does this line answer the question?", was built and is not scored yet. | |
| 2026-12-22 | I told Claude to pick the best and continue. Claude's pick is recorded as its own, with its reason, not mine. | |
| 2026-12-22 | With the second check: 17 of 17 and 7 of 7 on the first questions, then 11 of 12 and 8 of 8 on 20 fresh ones. The one wrong line was on tolls. | |
| 2026-12-22 | Codex's review found that a slow older upload could replace a newer policy, which was one of my own three fears. All the tests had passed. Fixed, with a test. | |
| 2026-12-23 | Search and the privacy filter are on staging. Claude quoted the right lines and said when the documents were silent. The filter sleeps after ten quiet minutes and refuses messages for up to 45 seconds while it wakes. | |
| 2026-12-23 | I asked why the grade was 7.5 for an engineering step. Claude had wrongly taken off half a point for made-up companies. We then closed three gaps together: hidden instructions, two test passwords and the cost. | |

## Assumed by Claude

- None.
