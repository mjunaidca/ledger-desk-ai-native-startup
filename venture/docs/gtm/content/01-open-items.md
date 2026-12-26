# The open item nobody wrote down

*Draft by Claude, 24 December 2026. **Not approved and not published.** For reviewers.*

*Claims: a made-up client's month in rehearsal 2, the AI-played accountant's question, and the change we made ([iteration log](../../../evidence/pilots/iteration-log.md), cycle 2, 20 December 2026). "The three mistakes we had planted" is the "3 of 3" in [week 1's table](../../../evidence/pilots/week-01.md). "One was a payment entered twice": the sample client is built with one parts payment in its books twice (the comment at the top of `venture/product/src/sample/template.ts`), and [the AI-played accountant's notes](../../../evidence/pilots/heard-practitioner-2026-12-20.md) call it a planted break of 420.00. The last paragraph is general advice: our expert checks it before it goes out.*

---

We build a tool that prepares a client's month for an accountant to sign. In December we tested it on a made-up client.

It found the three mistakes we had planted. One was a payment entered twice. Our stand-in reviewer signed the month with that still open.

Then we asked an AI to play a sceptical accountant and read the file. It asked: "you signed knowing about a duplicate payment, so why wasn't it fixed?"

The file had no answer. It showed the difference and the signature, and nothing between them.

So we changed the tool. A month can't be signed now until the reviewer writes what happens to each open item.

You don't need our tool for this. On your next month, before you sign, look at each difference you have accepted and write one line beside it.

This was a made-up client. No firm uses our tool yet.

---

## Assumed by Claude

- "Stand-in reviewer" is a fair short name for a made-up person whom our test script signed in.
