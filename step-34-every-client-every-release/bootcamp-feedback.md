# Step 34: feedback log

| Date | What happened (Claude) | What I learned (mine) |
| --- | --- | --- |
| 2026-12-23 | The step says to write the 40 questions myself, and in step 32 a mark was lost when Claude wrote them. Claude made an empty sheet instead | |
| 2026-12-23 | Promptfoo's own MCP option calls the connector from this computer, not through the Claude API's MCP connector as the step asks, so Claude wrote a small provider | |
| 2026-12-23 | The founder asked Claude to draft the 40 questions and the ten answers, for the founder to approve. Both are drafted; neither is approved yet | |
| 2026-12-23 | The founder sent the first 40 questions back: too specific for a real user. They held client codes, years and exact amounts. The second draft is worded the way people type | |
| 2026-12-23 | Codex reviewed the gate before it ever ran. It found that the gate would have blocked every release for a wrong reason, and that some wrong answers would have passed | |
| 2026-12-23 | The first real run got 36 of 40. Reading every answer, not only the misses, showed two more that passed and would still have misled an owner | |
| 2026-12-23 | Claude deployed to staging before reading that one test had failed. Testing and deploying are now separate steps | |
| 2026-12-23 | Codex's second look found six faults in code Claude had written the same day. One could have shown a viewer someone's pay | |
| 2026-12-23 | Typing seven lines into the real apps found what 2,519 passing tests had not: titles nobody could read in dark mode, and a first document search that is refused while the filter wakes | |
| 2026-12-23 | On GitHub, one approval question blocked the release although the reply was true. We loosened the check for that one case, and Codex then found three false replies the loosened check would have passed | |
| 2026-12-23 | A tool description broken on purpose got 33 of 40 and was blocked, by GitHub and by the production deploy | |
| 2026-12-23 | Claude said a production release could be undone in a minute. It can't, because it adds a new kind of storage object. Corrected before the deploy | |
| 2026-12-23 | An isolation check failed on production because it expected one firm per person, and step 30 had added a second made-up firm. No data crossed | |
| 2026-12-23 | The checklist asks for a practice score "out of ten", and the step has eleven questions | |

## Assumed by Claude

- None.
