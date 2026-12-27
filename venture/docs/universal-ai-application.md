# Is Ledger Desk a Universal AI Application? The five tests

*Step 51, 24 December 2026, brought up to date on 27 December. Evidence gathered by Claude. Every result is on made-up firms: no real customer has used the product.*

| Test | Today | In one line |
| --- | --- | --- |
| 1. It works where customers work | **Shown in our tests** | One made-up month went from its start to the signature with ChatGPT, and one with Claude, on staging. No customer has done it, and no directory lists it |
| 2. It works on its own | **Shown on made-up books** | A month runs, waits for a person and reaches the signature |
| 3. One core | **Shown** | One codebase and one set of tools behind every face |
| 4. You own it | **Shown, with a gap** | Accounts, records and rules are ours. The chat can run on another provider's model without touching the core, but none has passed the main work yet |
| 5. Safe for every company, in every channel | **Shown in our tests** | No firm has reached another's data. The run on production covers the web pages and the connector, as last released on 27 December; the other channels are covered by [our own tests](../product/test/cross-tenant/). Later releases are not covered, and no outsider has tested it |

## 1. It works where customers work

- **What this rests on:** the database's own record of one made-up month in each app, pictures, seven typed requests in each app, and tests of which tool an AI picks.
- **For:** on 26 December the founder took one made-up month from its start to the signature with ChatGPT, and one with Claude ([record](../../step-51-capstone-demo-day/evidence/months-in-each-app/README.md)). Each was asked for, answered and followed up through the app, and approved and signed on our own page. There are pictures from both apps too ([Claude](../../step-38-generative-ui/claude.png), [ChatGPT](../../step-38-generative-ui/chatgpt.png)). An AI picked the right tool in 40 of 40 questions on production on 23 December ([run](../../step-34-every-client-every-release/evidence/production/connector-eval-2026-12-23.md)).
- **Against:** both months are made up, were run by the founder on staging, and ran on the build of 26 December, not today's. What each app supports differs ([client matrix](../product/docs/client-matrix.md)). Approving and signing happen on our own page, on purpose. Choosing a dashboard was right in 17 of 20 questions, exactly the pass mark, on the second try ([run](../../step-38-generative-ui/evidence/intents-run-2.md)).
- **To close the gap:** a customer's own month. The listing was submitted to Claude's directory on 25 December and is in review (step 40).

## 2. It works on its own

- **For:** three rehearsal months on production each caught 3 of 3 planted mistakes ([week 1](../evidence/pilots/week-01.md)). A month also ran through on staging ([month](../../step-29-the-worker-platform/evidence/staging/month-2026-12-21.txt)). Ten months at once held ([load report](../product/docs/load-report.md)).
- **Against:** we planted those mistakes ourselves. Telegram was tried live; WhatsApp has tests only, as far as Claude found ([Telegram](../../step-20-the-customer-door/evidence/stage-08n-telegram-live)).
- **To close the gap:** one real firm's month.

## 3. One core

- **For:** the chat, the connector and the API use the same tools and the same door to the books. An automatic check fails the build if a tool's file loads the books without that door ([architecture](../product/docs/architecture.md)).
- **Against:** the check reads which files load which, so it can't prove that every path goes through the door. On 26 December every call to the books was watched too, while all the product's tests ran, and the door asked for every one from the product's own code that could be traced; one could not ([record](../../step-51-capstone-demo-day/evidence/door-paths/README.md)). A path that no test walks would still not be seen. Production runs the last release of 26 December, on made-up firms.

## 4. You own it

- **For:** the hosting, database and sign-in run in the founder's own accounts ([architecture](../product/docs/architecture.md)). The harness is open source ([foundation memo](foundation-memo.md)). Letting the chat run on another provider's model changed two files of the worker and added one package. The door to the books, the rules, the approvals and the walls between firms stayed as they are ([what it touches](../../step-51-capstone-demo-day/evidence/other-model/README.md)). That code is on a test branch, not in the product.
- **Against:** no other model is allowed the main work ([model trial](model-trial.md)). One was tried on it on 26 December, on a test branch and not in the live product: 23 of 30 right, 27 needed, on made-up cases, so not a stand-in today ([result](../../step-45-your-moat/evidence/second-model/second-try/README.md)). The adapter for QuickBooks would rest on Intuit's terms ([risk](growth-and-platform-risk.md)).
- **To close the gap:** pass one second model on the main job, then switch to it once as a drill.

## 5. Safe for every company, in every channel

- **For:** after the last production release of 27 December, 84 checks were made and 0 went wrong ([run](../../step-51-capstone-demo-day/evidence/production-cross-tenant-680dc900.txt)). Many are attempts by one firm to reach another's data. The others are a firm's normal requests for its own, which show that a refusal means something. The same kind of test runs in our automatic checks when the product changes.
- **Against:** the run covers the web pages and the connector, on production as it was then. **Nothing released later is covered.** The test browser on the Mac was limited to TLS 1.2 without QUIC, as a precaution. Nobody checked whether it was still needed. Both firms in it are made up, and we wrote the test ourselves. Both hold the same made-up sample, so the figures can't show whose they are ([what it doesn't prove](../../step-51-capstone-demo-day/NOTES.md#tenant-isolation)). No outsider has tested our security ([security page](security/security-page.md)). A run on 23 December marked 4 of 84 as failed; step 34 traced them to an out-of-date check, and the other firm's data never appeared ([notes](../../step-34-every-client-every-release/NOTES.md)).
- **To close the gap:** run it again after each later production release. Then a security test by an outsider.

## Assumed by Claude

- "Shown" means a file in this repository shows it. It doesn't mean a customer has confirmed it.
- Production runs the release of 27 December, by its [record](../../step-51-capstone-demo-day/evidence/last-release.md).
