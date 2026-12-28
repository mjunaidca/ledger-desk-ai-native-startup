# The signature repair, on staging, 28 December 2026

Written by Claude from the Mac's files. Every firm, person and paper here is made up. Times are UTC.

**The fault:** a month could be signed while a question about one of its papers had no answer ([the test that found it](../README.md)). **The repair:** such a question is an open item. The reviewer writes what happens to it before signing.

Staging ran commit `6a271e47142def2b385a7b272ea9db96e3d3ba0c`, version `1a1997ae-ef11-43fc-a898-9f0d060282ca`, from 05:03:40 to 05:04:14, build stamp `594d23935847eb6526ed1f501a888d3a`. Way back: `ae5487cc-d3a4-4331-a194-05f7d1e36724`. What came after that commit is one line in the staging script and one test, so the product's code and its stamp are the same.

## A month with an open question about a paper

"Made-up Paper Question Firm 3", November 2026, in a real browser with a virtual passkey ([every line](paper-question-try3.txt)). The question was "Which vehicle was this fuel for?".

| Check | Result |
| --- | --- |
| The page shows the question and asks for words about it | Pass |
| The button is off before anything is written | Pass |
| With words for all 4 open items the button is on | Pass |
| With only this question's words missing it is off again ([picture](1-question-without-words.png)) | Pass |
| With them written ([picture](2-question-with-words.png)) the month is signed and finished ([picture](3-after-signing.png)) | Pass |
| The hand-over counts the question: 4 open items, 0 without words | Pass |

**It took three tries, and no check was changed.**

1. [Try 1](paper-question-try1-stopped.txt) stopped, because our script opened the wrong page. [One line was corrected](paper-question-copy.diff).
2. [Try 2](paper-question-try2.txt) failed at its first check: no question was kept. The made-up owner had not become a reviewer, because the server refused the passkey touch ([what we looked at](probe.txt)). The test tool's saved passkey counter was behind the server's. The same thing stopped the first try to make the other firm ([record](month-firm-try1-stopped.txt)). That one number was corrected in the tool's own file.
3. Try 3 passed. Its checks ended after 86 seconds and the script after 332. Why it waited wasn't looked into.

## An ordinary month

"Made-up Signature Hold Month 1" ([making the firm](month-firm.txt)) ran a month without such a question, from start to signature, in 150 seconds. [Every check passed](ordinary-month.txt).

**Cost of both months:** $0.063799, by the firms' own count at list price.

**Also:** [the deploy](deploy.txt), [way back](way-back.txt).

## What this doesn't show

- No real AI read an unclear paper here. The question was kept through the connector, in fixed words.
- A question that was answered, with nothing drafted from it, holds the signature too. Only automated tests show that.
- The server refuses a signature sent without the page's words. Only automated tests show that.
- **It can also hold a month for nothing.** Our AI sometimes asks about a paper that is already in the books. The reviewer then has to close that question or write a few words.

## Assumed by Claude

- An answered question with nothing drafted from it should hold the signature, because its cost is not in the books. No accountant has confirmed it.
- The refused touch was only the old counter: correcting that number made both runs go through.
- Folder paths of the Mac are shortened in these files; nothing else in them was changed.
