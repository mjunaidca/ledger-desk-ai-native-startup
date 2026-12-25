# Moving a booked entry by chat: three failed tries, and the fix

25 December 2026. Written by Claude. Made-up firm, made-up client, staging.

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

**What changed.**

- A preparer's message can now correct one booked entry. The AI names the entry; our code looks it up and checks it.
- The entry goes to the reviewer alone, marked "No document", with the preparer's own words and the name of the paper first used. It is never approved in a batch.
- It can only move an amount out of the account it was booked to. It can't touch the bank, the card, what is owed to suppliers or the holding account. It must have the same date, and one booked entry can have one correction at a time.
- If the client has no such account, the answer lists the ones it has.
- The chat tells the AI the client and the month, from what we stored, never from the person's words.
- Only a person in our own chat can do this, not an AI app.

**What was checked.** 28 of the first 29 new tests failed before the fix; 30 of 30 pass now. The same story passes on a real database: wrong account, corrected, approved, posted once. Each guard was broken on purpose and a test noticed. All 2,943 product tests pass. In the database tests two script tests fail on the cloud computer used here, with and without this change; everything else passes.

**What is not shown.** No real AI has been asked since the fix. `scripts/staging-move-by-chat.mjs` asks it on staging, and has not been run yet. A signed month still can't be corrected by chat: the worker says that the month is signed and that the reviewer must say how.

## Assumed by Claude

- A preparer's word is enough to propose a correction in an open month, because rule D3.16 speaks of "the flag answer". The expert has not been asked about this reading.
- A correction without a paper goes to the reviewer with "No document", as rule A4.8.1 does for other entries.
