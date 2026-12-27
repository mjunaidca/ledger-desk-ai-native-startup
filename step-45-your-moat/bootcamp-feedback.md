# Bootcamp feedback: step 45

| Date | What happened (Claude) | What I learned (mine) |
| --- | --- | --- |
| 2026-12-24 | The step needs an expert's real cases and a QuickBooks sandbox, and had neither. The runner, a fake QuickBooks and the drafts were built first, each marked for what it doesn't prove. | |
| 2026-12-24 | The step's own example of a hard case, a supplier's credit note, can't be recorded by our worker at all: its drafting tool takes positive amounts only. | |
| 2026-12-25 | **Correction to the row above.** Run through the real code, the drafting tool does take a credit note, if the cost is named as the account that paid. Nothing tells the AI that, so it would most likely ask. I had read the code's own comment and not tried it. | |
| 2026-12-25 | No person was found to give the hard cases, so an AI plays the expert. The cases are kept and counted apart, because an AI's agreement with an AI proves little. | |
| 2026-12-25 | The AI expert's 32 cases passed a second AI's check with none struck. Set against our own rulebook, six had a different answer and most others had to change, often in the date or in how the books are fixed. A check by the same kind of AI missed that, because it never saw our rules. | |
| 2026-12-24 | Going back one release would have sent an accountant's new address every client's months, because the older code reads the same list. New addresses are now kept where the older code doesn't look. | |
| 2026-12-24 | The checks that prove each guard first failed for a reason of their own: the test runner couldn't start in the copy. A broken test run looks like a caught guard unless the failing test is named. | |
| 2026-12-24 | Intuit's rules bar using QuickBooks data to improve a product. That cuts into the data moat the step asks about. | |
| 2026-12-25 | The founder chose that two firms can't connect one QuickBooks company. The wall between firms hides each firm's rows from the other, so the code can't look the other firm up. The database's own key settles it instead, also when both ask at the same moment. | |
| 2026-12-25 | A free rehearsal of the paid run found two faults that money would have found. Our worker's requests ask for room for 128,000 tokens, so the $3 limit would have stopped the run inside its first cases. And plain Claude had room for only 4,000, its thinking included, which could have cut its answers off and made us look better than we are. | |
| 2026-12-25 | The sandbox test only said that Intuit had changed our sign-in token, and threw the new one away. The next run would have been locked out. It now saves it before using it. Intuit's sample company also has no account numbers, and our adapter works only by number. | |
| 2026-12-25 | The first paid run of our worker measured nothing: $1.05 spent on a broken test set-up. The free rehearsal passed, because its made-up AI only asked a question and never used a tool. A rehearsal must do what the real run does, and give the right answer, so that anything else means the set-up is at fault. | |
| 2026-12-25 | Plain Claude got 20 of the 26 hard cases right. Our product can't take 6 of them, so the most it can reach is 20, and it needed 5 more than plain Claude to win. That sum could have been done before paying. | |
| 2026-12-25 | The first run in Intuit's practice company failed on something 241 tests had passed: QuickBooks writes ten cents as "-.10". Our fake wrote it our way, so it could not catch it. Intuit's own samples had shown the shape in reports we hadn't read. A fake is only as good as the pages behind it. | |
| 2026-12-25 | Our worker got 5 of 26 hard cases right and plain Claude 20. It drafted nothing, because the chat can only draft purchases. Our own test notes had predicted that before any money was spent, and nobody acted on them. | |
| 2026-12-25 | Two of its replies were cut off by a phone's limit before the question, because quoted rules came first. 2,300 tests had missed it: none looked something up and then finished a paper in one go. | |
| 2026-12-25 | The founder saw what narrow fixes hid: plain Claude won because it was free to do the accounting, and ours was held to a purchase form. The worker now proposes any entry that balances. The code checks safety only, and a person still approves every entry. | |
| 2026-12-25 | We had been saying "our rulebook" while the worker held 8 of its 126 numbered rules in the paid run. Before asking whether something helps, check that it was there. | |
| 2026-12-25 | Whether our rules help was never tested, because every comparison was our whole product against plain Claude. The next test takes only the rules out, and its cases can't rest on our own rulebook, or our rules would win because we wrote them. | |
| 2026-12-25 | The three-way test could not be won: plain Claude got all 30 new cases right, so nothing could be ahead of it. Run the cheap one first, and go on only if it leaves room. That would have cost $0.35 and not $2.96. | |
| 2026-12-25 | Cases one Claude writes and another Claude checks are cases a third Claude solves. Hard cases have to come from real work. | |
| 2026-12-25 | Before the cut-off rehearsal I read our pages and wrote that a month with a question would wait for ever without Claude's app. The run finished in under two minutes: a month is signed with its question handed over. Reading the pages without the code behind them gave a confident, wrong answer. | |
| 2026-12-25 | Intuit fills every practice company with the same sample books, so two of them look the same. The checks between two clients would have proved little. One small entry left in the second company tells them apart. | |
| 2026-12-25 | $2.50 went on a second model that never saw the papers. The free rehearsal's stand-in doesn't read them, and the three paid examples were only checked for having an answer. One look at what they said would have stopped it. Before a paid run, read a real answer; don't only count them. | |
| 2026-12-25 | All tests passed, and the first person to ask our chat on staging to move a booked entry got nothing, three times. The tests called the tool with a fingerprint in hand; a person never has one. Test with the words a person would write, not with the inputs the tool wants. | |
| 2026-12-26 | Codex held the release. The fix that let a preparer move a booked entry by chat trusted the AI to say what the person had asked for. All our tests passed, because each one gave the AI an honest request. The rules now sit where an entry is saved, and the person says yes to the exact move. | |
| 2026-12-26 | A lost answer to "register this address" made a second registration, and every message went out twice. We had written that down as acceptable, because the owner could see both. Codex calls it an automatic fail: it was a real side effect happening twice. | |
| 2026-12-26 | With a second practice company, all 17 checks passed at Intuit on the first run. The bar was written before the run. | |
| 2026-12-26 | Codex held the release a second time. Our repair proved who had asked for a correction, but the rule asks for proof that it is right. So we switched the whole thing off instead of repairing it again. | |
| 2026-12-26 | A message that is sent again when its answer is lost is normal practice for webhooks, and the course's rubric fails a side effect that can happen twice. We know of nobody who uses ours yet, so they are off, on staging too, until someone wants one. | |
| 2026-12-26 | We left webhooks on for staging, because only made-up firms are there. Codex still saw the automatic fail: the rubric grades what the product does where it runs, and staging is what the grader opens. | |
| 2026-12-26 | Two database tests were written down as "fail on this computer" in two rounds. The cause was one folder the test user couldn't write to. Find the cause of a red test the first time. | |
| 2026-12-26 | The one staging run of the correction proved nothing: our script stopped answering questions too early, and then went on after its own check had failed. It cost three times the plan. | |
| 2026-12-27 | While building the page for an entry we lost sight of in QuickBooks, we found that a month which had ended for that reason could not be carried on by anyone, in any books. An old test's last line had said so as a leftover. It is repaired. | |

## Assumed by Claude

- None
