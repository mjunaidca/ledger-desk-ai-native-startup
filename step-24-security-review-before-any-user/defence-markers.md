# Defences 1, 2 and 3: markers for recording

*Update, 25 December 2026: the three videos are linked at the top of steps 6, 15 and 24's `NOTES.md`. This page is the plan as it was written before.*

My plan (7 December 2026) is to record all three together. Each is its own recording, up to five minutes, with my voice, and its link goes at the top of that step's `NOTES.md` (`SUBMITTING.md`, section 10). These are **markers, not a script**: a question to answer out loud in my own words, what to have on screen, and where the facts are, so I never read and never guess a number. The grader's rule is "talk, don't read".

Before recording: open every file in the "Show" column in tabs, in order, and run nothing that costs money.

## Defence 1: step 6, measure an AI worker (build milestone)

| Time | Marker (answer out loud) | Show | Facts at hand |
| --- | --- | --- | --- |
| 0:00–0:45 | **It works.** What does the worker do, and what does one eval run show? | The Promptfoo viewer, or `venture/toolkit/tiny-worker/eval/results/eval-report.md` | Sonnet 29 of 30, Haiku 25 of 30; a repeat run gave 29 and 26 (step 6 NOTES) |
| 0:45–2:00 | **One job through the code.** One bank line: where does it enter, where is the model called, where is the answer checked? | `venture/toolkit/tiny-worker/` source, then one case in `golden/` | The category check and the trajectory check are separate; trajectory was 30 of 30 for both |
| 2:00–3:15 | **One call from the trace, with its cost worked out.** Pick one call. Tokens in, tokens out, price per million, the sum on screen | That call in the report or the viewer, and a calculator | Sonnet about $1.59 per 300 lines against Haiku's $0.10 (step 6 NOTES) |
| 3:15–5:00 | **One decision that was mine.** Sonnet or Haiku: what I weighed, what I rejected and why, what would make me change. Then one thing the AI proposed that I changed or fixed | Step 6 NOTES, "The model I would choose"; the decision log row | The whole difference is on the 10 hard lines (9 against 5); h05 and h09 relabelled after a run; Codex's six flaws fixed and every case rerun |

## Defence 2: step 15, the Idea gate (stage gate)

| Time | Marker (answer out loud) | Show | Facts at hand |
| --- | --- | --- | --- |
| 0:00–1:30 | **The evidence for and against**, and where it lives | `venture/docs/idea-gate.md`, the discovery tracker, the interview notes | Gates: 1 not passed, 2 partly, 3 not passed (0 signals against 2), 4 not passed (step 15 NOTES, "The gate") |
| 1:30–2:30 | **My decision.** What did I decide, and what exactly is the new hypothesis? | `idea-gate.md`, `vertical-decision.md` | Pivot to a tie-out layer on a client's books, sold to accounting firms, piggyback first through MCP apps |
| 2:30–4:00 | **The strongest argument against it, and my answer.** | Step 15 NOTES, "Second AI review" | Claude recommended a service first; Codex said the evidence supports testing the firm pivot, not building it yet (5 of 10) |
| 4:00–5:00 | **One thing I changed** because of the evidence or the argument | `venture/evidence/tie-out-test-log.md`, the reversal tests | Reversal tests A and B: 5 talks with accountants or firms by 31 December 2026, a month of client books by 31 January 2027 |

Where the reversal tests stand today is worth one sentence: check `tie-out-test-log.md` the morning I record.

## Defence 3: step 24, the security review (build milestone)

| Time | Marker (answer out loud) | Show | Facts at hand |
| --- | --- | --- | --- |
| 0:00–0:50 | **It works.** What does a reviewer see before approving or signing, and how does it end? | The signing page on staging, then the month's end. My own screenshots: `evidence/staging-deploy/live-2026-12-19/` | My real Touch ID signature on 19 December 2026: "signed by a self-confirmed reviewer with 3 open items" |
| 0:50–2:15 | **One job through the code and its trace.** Who starts a month, where does the firm come from, where is the passkey checked, where is the decision recorded before the answer? | Start on our own page (F-13), `src/auth/tenant.ts`, `src/month/work.ts`, `src/approval/page.ts`, `src/dsor/door.ts`; the case file printed in `evidence/staging-deploy/solo-2026-12-18.txt` | The firm comes from the signed-in session, never from input; the door records the decision before it answers |
| 2:15–3:15 | **One isolation or approval decision.** What stops another firm's data reaching this job, or an approval without a passkey, and which test proves it? | `evidence/redteam-tools-2.txt`, then one test run | 49 tool attacks refused; 20 of 20 chat attacks passed on the fixed version; no chat tool can approve |
| 3:15–4:00 | **One finding I fixed, with its test.** What was the hole, and which test failed before the fix? | `venture/docs/security-review.md` (F-01 or F-31), `venture/product/test/tenant/passkey-guard.test.ts` | F-01: adding a passkey needed no touch of an existing one. F-31: my own challenge, "Self-confirming brings that risk back" |
| 4:00–5:00 | **One decision that was mine, and one the AI proposed that I changed.** Options, the one I rejected, what would change it | `venture/docs/decision-log.md`, 16 and 18 December 2026 | Mine: invite-only sign-up instead of an email service; the firm of one. Changed: Claude offered to stop testing before an approval was reached; my answer, "if you don't test end to end who will?", led to the second sample client |

## Changed since these were written (20 December 2026)

- **Defence 3, "It works":** the product is now on production too. A month can no longer be signed until the reviewer writes what happens to each open item, so today's signing page has more on it than my screenshots of 19 December. Say which one is on screen.
- **Defence 2, the reversal tests:** `tie-out-test-log.md` has no rows yet. Test A ends on 31 December 2026. Say so plainly if it is still empty.
- **Defence 4** has its own markers: `../step-27-the-pmf-verdict/defence-4-markers.md`.

## Assumed by Claude

- Written 19 December 2026 from the three steps' NOTES, the decision log and the evidence folders; each fact names its file, so it can be checked the morning of recording.
- The times are a guide for five minutes, not a rule.
- Which decision to talk about, and every reason, is mine to choose and say; the "Facts at hand" column only says where the facts are.
