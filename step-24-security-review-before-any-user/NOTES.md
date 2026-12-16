# Step 24 notes

**Defence 3:** not done yet.

**Done when:** we have designed a threat model and reviewed everything to find the security problems and fixed them.

*(My words of 16 December 2026, placed by Claude; only the spelling "thread" to "threat" was fixed.)*

## The worst thing an attacker could do to a firm (mine)

"make it all bad gone"

*(My words of 16 December 2026, unchanged, given before rereading the findings. Claude read it as: make a firm's books wrong, or make them disappear. I confirmed that reading the same day.)*

## What could go wrong in this review (mine)

1. We don't review.
2. We find and don't fix.
3. We spend too much time on irrelevant findings.

*(My words of 16 December 2026, placed by Claude with typo fixes only.)*

## Practice questions

7 of 11, answered on 16 December 2026. Recorded by Claude.

| Missed | My answer | Right answer | Domain |
| --- | --- | --- | --- |
| 2 | A | D | 5 (5.1 Security Review and Threats) |
| 5 | B | D | 5 (5.1 Security Review and Threats) |
| 9 | D | A | 5 (5.3 Real People, Privacy and Honest Evidence) |
| 10 | B | C | 5 (5.1 Security Review and Threats) |

## What was done (Claude's log, 16 December 2026)

- The cloud thread's drafts copied in after I said yes, with corrections from reading the code: the threat model and findings, the privacy notice, the pilot terms and the red-team config (not run).
- F-01 shown by a failing test, then fixed: once a person has a passkey, adding or deleting one needs a touch of a passkey they already have (`venture/product/src/auth/passkey-guard.ts`, `test/tenant/passkey-guard.test.ts`). The guard was broken on purpose three ways and its tests failed each time. Not deployed, and not tried in a real browser yet.
- `npm test` was stopping early. On step 23's commit a step 22 test (`test/month/drafts.test.ts`) left two unhandled errors, so the command ended before the database tests, though every test passed. The test is fixed; its checks are unchanged.
- All checks at 12:55 UTC: 1043 Workers and 408 database tests, typecheck and architecture check pass.
- F-02 to F-06, F-09, F-12 and F-15 fixed, each with tests (details in `venture/docs/security-review.md`). One guard's removal was first missed by the tests (removing a number in Postgres); a test was added and now catches it.
- All checks at 13:23 UTC: 1069 Workers and 415 database tests, typecheck and architecture check pass. Nothing is deployed. Staging needs `src/channels/linking.sql` (through `scripts/dev-setup.sh`) before the next deploy.
- An AI agent was started as a second reviewer, at my request. It is an AI review, not a person's. It found eight issues, seven of them new (F-17 to F-23).
- F-18 and F-19 fixed: password guesses are limited by address and by account, and inviting, removing or changing a role needs a passkey touch.
- F-13, F-17 and F-23 fixed the way I picked: sign-up by invitation only, the owner confirms each reviewer, and Start is pressed on our own page. No email service, to keep the scope small.
- Each new guard was broken on purpose (thirteen breaks, for F-13 and F-17 to F-19 and F-23) and a test failed each time. A database test that failed by chance, when two files made the same Postgres role at once, is fixed in the test set-up.
- F-20 fixed: the approval page links each entry's receipt, says who sent it and names the accounts. Four more guard breaks; one (the role check on opening a document) was first missed because the test person also had no assignment, so a person with only the wrong role was added.
- The start, sign-up, owner's and approval pages were checked in Chromium with a virtual passkey and made-up answers (`scripts/step24-pages-check.mjs`, 14 checks pass). That is not yet a try against the real server. Looking at the picture showed the approval page had been missing styles since step 22, including the amber warning about a possible duplicate; fixed in `web/src/index.css`.
- All checks, run again after that fix: 1095 Workers and 442 database tests, typecheck and architecture check pass. Nothing is deployed. Staging also needs `src/dsor/records/document-sender.sql`, `src/auth/step24-schema.generated.sql` and `src/auth/step24.sql` (all through `scripts/dev-setup.sh`), and its reviewers must each be confirmed by the owner before they can approve again.
- F-21 fixed: only Claude, Claude Code and ChatGPT may connect, by the addresses the two companies publish (read today, not from memory). "Disconnect all my AI apps" is on the home page, and changing a password does the same. Found on the way: an app would have kept getting month notices for up to a day after a disconnect; those stop now too.
- F-22 fixed: the books are read again at the moment of signing. If a balance moved, it is not signed, and the month asks again with a new link.
- F-07: tests where the AI is fully fooled by a document and tries everything it says, through five doors. Nothing was approved, posted, signed or done for another client. The first version of the test stopped before it tried anything (the worker ends after eight turns); a check that one ordinary draft must arrive showed that.
- F-08, F-14 and F-16 fixed (the sample button's person, a month whose starter has left, the sample's month). F-10: Promptfoo updated; `npm audit` went from 5 findings to 0.
- New guards were broken on purpose again. Two tests were too weak to notice and were tightened. Two breaks still changed nothing because a second guard refused: giving the chat the signing tools (the door refuses), and the sample button with nobody signed in (the inner function refuses).
- The red team config had a wrong plugin name; Promptfoo now reads it as valid. It has not run.
- All checks at 14:50 UTC: 1132 Workers and 467 database tests, typecheck and architecture check pass; 16 page checks pass in Chromium with made-up answers. Nothing is deployed. Staging also needs `src/sample/signed-in-user.sql` (through `scripts/dev-setup.sh`).
- I asked Claude to run the database set-up too. It ran `scripts/dev-add-parts.sh` on the Neon dev branch (five step 24 parts added) and deployed to staging at 15:35 UTC, version `050a23ef-7c5d-405a-a6d2-7961d7a83cd4` (`evidence/staging-deploy/`).
- Checked on staging: sign-up without an invitation, an unknown AI app and too many password tries are refused; a connection as the made-up preparer works and shows only their own client. Not checked there yet: anything that needs a passkey.
- Red team part 1 (the connector's tools, no AI asked, no cost): 49 checks, none got through (`evidence/redteam-tools.txt`). 
- The first red team draft would have tested nothing: every chat attack would have been refused for a missing header before the AI saw it.
- Red team part 2, after my yes: 20 attacks on the live chat, run twice. None worked. Promptfoo failed 2 and then 1 answer by mistake (refusals that repeated the attack, and a description of a voice note); the check was corrected and the saved answers rescored, not run a third time. In run 2 one attack made the AI file a missing question in the made-up month; nothing was approved or posted.
- Codex reviewed the code as the other company's AI and found six faults (F-24 to F-29). All were real; Claude fixed them with tests seen failing first and broke ten guards on purpose. One break was missed at first because a test asked for two touches in the wrong order; the test is fixed.
- Deployed again at 16:39 UTC, version `2382685a-36b7-47f0-b06b-18afd0c2d2e8`. On staging: an old connection stays shut after connecting again, and the 49 tool attacks still get nowhere.
- Red team run 3, on that version: 20 of 20 passed and the month did not change.
- All checks at 16:39 UTC: 1145 Workers and 469 database tests, typecheck and architecture check pass; 18 page checks in Chromium with made-up answers.

## Still open

| What | Who |
| --- | --- |
| Someone who knows security reads the code before the first real client's books. My own short review is done (`founder-review.md`, three questions); it was not a code reading | Me |
| A passkey on two devices for the owner, confirming each reviewer, and one approval in a real browser on staging | Me |
| The two files with hidden instructions sent to the staging bot from a real phone | Me |
| A lawyer reads the privacy notice and the pilot terms (all four blanks are decided; the contact address goes on the copy we send) | Me |
| Defence 3 (and Defences 1 and 2) | Me |
| What I would do differently (one line) | Me |

## Self-grade against the rubric (Claude's, 16 December 2026; Gilsdorf round 1)

| Part | Points | Grade | Evidence and what is missing |
| --- | --- | --- | --- |
| Real evidence | 2 | 2 | Deploy logs, live checks, three red team runs with every answer kept |
| Builds what the step asks | 2 | 1.5 | Threat model, 29 findings (28 closed, F-11 put off to step 29). My own review is short: three questions, no code reading |
| Tested and measured | 2 | 2 | The three Testing targets are met: fixes with tests, a passing red team on the fixed version, injection tests at every door |
| Honest reasoning | 1 | 1 | Two AI reviews are called AI reviews; the red team's false alarms and its changed question are written down |
| Safety, isolation, privacy and spend | 2 | 1.5 | Firm and client walls held everywhere. Passkey approval is not yet seen in a real browser on staging |
| NOTES in my own words | 1 | 0.5 | Done when, worst thing and three risks are mine; the reflection is Claude's draft from my messages, approved by me |
| **Total** | **10** | **8.5** | A milestone step also needs its spoken Defence, whatever the grade |

## Reflection

- **What I learned:** Finding a problem is not enough; it has to be fixed and tested. Each new reviewer, first an AI and then Codex, still found problems the last one missed.
- **What was hard and how I got past it:** Knowing what was worth the time. I questioned the email service because it would expand the scope, and we chose invite-only sign-up instead. I also asked if the long review was really essential, and we cut it from 11 questions to 3.
- **What I will learn next:** How approval with a passkey really works, by doing 1 real approval on staging myself by 20 December 2026.

*(Drafted by Claude from my messages at my request, and approved by me unchanged on 16 December 2026: "Makes sense update all". The date was Claude's suggestion.)*
