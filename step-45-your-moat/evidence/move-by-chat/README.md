# Moving a booked entry by chat: built, tried, and switched off

25 and 26 December 2026. Written by Claude. Made-up firm, made-up client, staging.

**Where it stands: off everywhere since 26 December 2026.** A typed yes shows who asked. It isn't the evidence that rule D3.16 asks for, and no real AI has been shown doing it. A booked entry is corrected with a document that shows the right account, or by the reviewer in the books. What must happen before it goes on is in [the sign-off list](../../../venture/product/docs/deploy.md#switched-off-until-signed-off-step-45). The rest of this page is how it was built and what it does when it is on.

**What happened.** After the freed worker went on staging, a made-up preparer asked our chat three times to move a booked 87.50 out of vehicle fuel. **None of the three tries proposed anything.** Nothing was booked either. The step's promise, "tell the worker and it files the entry for the reviewer", was not met there.

| Try | What the preparer wrote | What the worker said |
| --- | --- | --- |
| 1 | Move it to office supplies, with no client and no month | It asked for the client's ID and the year |
| 2 | The same, with the client and the month | It read the entry correctly, but filed nothing. The month was already signed |
| 3 | The same, with what the owner had said | "The tool that files it needs the sha256 of the document it belongs to, and you didn't give me one. I won't make one up." |

**Why.** The AI was right each time. Four things of ours were in the way:

1. Our tool required a document's fingerprint for every entry. When the paper was the wrong one, there is no right fingerprint to give. The old paper's own would have been refused too, because it already had an entry.
2. The chat knew which client and month it was about, but didn't tell the AI.
3. That November was already signed. A signed month takes no entry. This is on purpose, and it stays.
4. The made-up client has no office supplies account, only job materials and vehicle fuel. The AI had no way to see that.

## The first fix was not safe enough

Codex read the fix on 26 December 2026, before any release, and held it. Claude checked each finding in the code. These were real:

| What could happen | What was done |
| --- | --- |
| The AI could file a move in the preparer's name that they never asked for. We only checked that they had written something | **The worker now asks first.** It names the amount and both accounts. Only a plain, typed "yes" in the very next message files it. Any other answer, a voice message or a photo files nothing |
| Undeposited funds (14000), sales tax, or a bank account with an unusual number could be moved | **Only cost accounts** (numbers starting with 5, 6 or 7), and none that the client's month proves by a balance or keeps for a form |
| The same move could be drafted twice, once by chat and once from a paper, and approved twice | **One correction for one booked entry, however it is drafted.** The door refuses the second draft, and refuses again just before posting |
| The booked entry could change after the draft | The door reads it again just before posting, and stops if it is not the same |
| Our instructions told the AI that a person's word satisfies rule D3.16 | **Taken out.** No expert approved that. What the preparer says is a request, nothing more |

The checks sit in the door, where an entry is saved and posted, not in the AI's instructions.

## How it works when it is on

- The preparer asks. The AI finds the booked entry, and our code checks it. The worker asks "Shall I file this?" with the exact move, and the preparer types yes.
- The entry goes to the reviewer alone, marked "No document". The page shows our question, the preparer's yes, their earlier words and the AI's own working, each apart from the others. It is never approved in a batch.
- It has the same date as the entry it corrects, only moves an amount, and never more than was booked.
- If the client has no such account, the answer lists the ones it has.
- The chat tells the AI the client and the month, from what we stored.
- Only a person in our own chat can do this, not an AI app.

**A cost of this.** Every expense told in our own chat, and every document sent there, now waits for its own approval. The server can't tell what the AI read from what it worked out, so nothing the AI drafts in the chat joins the batch.

**What was checked.** The new tests were run on the old code first: 59 of 314 failed. All pass now. The same story passes on a real database: wrong account, question, yes, approved, posted once. [Each new guard was broken on purpose](../break-guards.txt).

**What is not shown.** `scripts/staging-move-by-chat.mjs` asked a real AI on staging once, on 26 December 2026, and gave no answer to our question. The month reached its signature after 46 seconds with the question about the 87.50 still open. The script stops answering questions at that moment, so nothing was booked that could be moved. It went on to the chat anyway, and the first message broke off with a network fault, "Failed to fetch". The firm's own count was $0.1125, not the $0.04 planned. Before the next run the script must keep answering while a question is open, and stop when nothing is booked. It isn't repaired yet. A signed month still can't be corrected by chat: the worker says that the month is signed and that the reviewer must say how.

## Assumed by Claude

- A typed "yes" to our exact question shows that the person asked for that move. It does not show that the move is right: the reviewer decides that.
- Cost accounts are the ones numbered 5, 6 or 7, as in our own chart. A client with other numbers can't use this.
- A correction without a paper goes to the reviewer with "No document", as rule A4.8.1 does for other entries.
- Two moves of the same amount between the same accounts for one booked entry are the same correction.
