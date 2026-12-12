# Step 18: bootcamp feedback

| Date | What happened | What I noticed or learned | Suggestion for the bootcamp |
| --- | --- | --- | --- |
| 10 Dec 2026 | While I was away, Claude prepared step 18 before step 17 closed: checked versions (Pi 1.9 is out but `agents` 0.35.1 still needs Pi 1.8), read Pi's docs, and ran a spike of the signed approval link and the crash after posting: 6 of 6 passed, and one broken guard (ignoring an expired wait) still passed until the test checked what the model was told | *(mine)* | The README could say that Pi checks nothing about who sends a signal, so the signed link and the reviewer's authority check are the founder's own code, and that tests should assert the reason for a block, not only that nothing was posted |
| 12 Dec 2026 | Step 17 closed with a different slice (an accounting firm, books in QuickBooks). Claude re-checked the step 18 prep: the approval question it had prepared as the main decision was already settled by step 17, so the main decision moved to how a timed-out QuickBooks post is settled; the README's receipt tool is not in our slice | *(mine)* | Steps 17 and 18 overlap: step 18's approval question is often answered in step 17's spec, so the README could point step 18's main decision at what step 17 left open |

## Assumed by Claude

- "What I noticed or learned" is mine to write.
