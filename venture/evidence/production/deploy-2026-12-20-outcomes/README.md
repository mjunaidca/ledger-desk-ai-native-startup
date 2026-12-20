# A written outcome before signing, and where else the books name an invoice: staging and production, 20 December 2026

The changes heard in rehearsal cycles 2 and 3 (`../../pilots/iteration-log.md`). No database part. Made-up people only. Every rehearsal here is with an AI-played client, not a pilot.

1. **Nobody signs past an open item without saying what happens to it.** The signing page has one box for each open item and keeps its button off until every box is filled. The month checks for itself, so a press that skips the page is refused. The words are kept in the case file before the door signs, and stand beside each item at the month's end. Code: `product/src/approval/outcomes.ts`, `src/month/work.ts`, `src/month/end-state.ts`, `web/screens/approve/`.
2. **A question about a held payment says where else this month's books name its invoice.** Facts only. Code: `alsoNamed` in `product/src/prepare/reclassify.ts`.

**Not on a commit:** both deploys were built from the working folder on top of `4715efb`, before the founder's commit, which will hold this code.

There were two releases that day. The second holds the fixes for Codex's review (below). **Production and staging run the second.**

| Step | What | Result | File |
| --- | --- | --- | --- |
| 1 | All tests, on the second release | 1,441 Workers and 651 database tests, both typechecks, the architecture check: all pass | |
| 1 | Guards broken on purpose | 17 of 17 caught. Claude's first try at number 8 changed nothing, so it was done again | `../../../../step-26-first-users/evidence/outcomes-guards-broken-2026-12-20.txt` |
| 2 | Before, on staging's old version `2358326d`: Copperleaf October waiting for its signature | Sign button **on** with nothing written; **0 of 4** questions that name an invoice say anything about it | `staging-before.txt` |
| 3 | Release 1 on staging, `d4fb44d6`: the same waiting month | Button **off** until 4 boxes are filled; a press with a real passkey touch but no outcomes: **409, nothing signed**; then signed, 3 of 3 planted breaks, 4 open items, **0 with no outcome**; **4 of 4** questions say where else the invoice appears | `staging-deploy-1.txt`, `staging-after-1.txt` |
| 3 | Release 1: the usual month in a fresh firm; the red-team tool probe | All passed, $0.037411; 44 checks, 0 not as they should be | `staging-firm-10.txt`, `staging-e2e.txt`, `staging-redteam-tools.txt` |
| 4 | Release 1 on production, `8c72e4ab` (was `761e730b`): one rehearsal month, firm 2, `mock_sample`, November 2026 | Signed; 2 open items, **0 with no outcome**; $0.032810 | `prod-deploy-1.txt`, `prod-smoke-1.txt`, `prod-rehearsal-run.txt` |
| 4 | Cross-tenant suite on release 1 | Run 1 stopped at the sign-in page: the server answered 200, and the script stopped waiting. Run 2: 84 checks, 0 not as they should be; 1 of 159 calls got a server error and passed when asked again | `prod-cross-tenant-run-1-sign-in-page.txt`, `../cross-tenant-2026-12-20-run-3.txt` |
| 4 | Production's log on release 1 | 462 entries seen, all "ok", no exception; 282 used more than 10 ms of CPU, the Free plan's published limit | `prod-log-cpu.txt` |
| 5 | Codex's review of the code | 9 findings; 6 fixed, 3 left open (below) | `../../../../step-26-first-users/evidence/codex-review/review-2026-12-20.md` |
| 6 | Release 2 on staging, `d42f4846`: Copperleaf October in another fresh firm | As release 1: off until filled, 409 without outcomes, signed, 3 of 3, 0 with no outcome, 4 of 4; $0.039861. Red team again: 44 checks, 0. It took three tries: the package's confirmation did not go through once and did the second time (cause not known), then Claude's script had an error | `staging-deploy-2.txt`, `staging-after-2.txt`, `staging-after-2-stopped-at-confirm.txt`, `staging-after-2-script-error.txt`, `staging-redteam-tools-2.txt` |
| 7 | Release 2 on production, `97239008-ac30-483b-9728-a688eacf0bd3` | Smoke check as expected; cross-tenant suite: 84 checks, 0 not as they should be, no retry. **No month was signed on production on release 2**; that was done on staging | `prod-deploy-2.txt`, `prod-smoke-2.txt`, `../cross-tenant-2026-12-20-run-4.txt` |

## What Codex found (20 December 2026, read only, one round)

| # | Finding | What was done |
| --- | --- | --- |
| 1 | High: an entry drafted in the instant between the check and the signature | **Open.** It was there before this change. The month's end lists such an entry and counts it as having no outcome. Closing the gap needs one lock for drafting and signing |
| 2 | High: one box covers all the lines in one holding account | **Left as it is.** An open item is an account, as the founder's count has it since 18 December. One box a line is a choice for the founder |
| 3 | High: words written for an item still count after the item changes | Fixed: each item has a mark, and words for a changed item are refused |
| 4 | Medium: a second press could replace the words of a signature whose record was lost | Fixed |
| 5 | Medium: words for an entry that is not in the books were missing from the month's end | Fixed |
| 6 | Medium: more than about 125 full boxes would pass the request's size limit | **Left as it is.** No month seen so far has more than 4 open items |
| 7 | Medium: "No other line of this month's books names INV-4122" was not true, since the payment's own bank line names it. Release 1 showed this sentence | Fixed: the words now say "Apart from this payment's own lines", and a reversal is shown |
| 8 | Low: an address that is not valid gave an error, not a refusal | Fixed |
| 9 | Low: the rehearsal script only logged that the button was off | Fixed: it stops if the button is on |

## Three things that could go wrong (named by Claude, before building; the founder gave none)

1. **The page is trusted.** Someone, or an AI in the browser, sends the press without the boxes. The month refuses by itself: tested, and tried on staging.
2. **The signature lands and the reasons are lost.** The words are written to the case file before the door signs.
3. **The wrong thing is answered.** An item opens after the page loaded. The month compares the words with what is open at that moment. An item without words stops the signature, and so do words written for an item that has changed since (the second part only from release 2, after Codex found it missing).

## Limits

- Any word counts as an outcome. "Will check" passes. Whether the words are good is the reviewer's judgement, and their name stands beside them.
- The passkey touch is for this month's signature, not for the words themselves; both travel in one request.
- The import keeps the receivables list as names, amounts and ages, without invoice numbers, so the product can't yet say whether an invoice is open.
- Only numbers written like "INV-4215" are looked up.
