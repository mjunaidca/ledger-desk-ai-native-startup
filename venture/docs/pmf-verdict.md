# The PMF verdict

**Status: interim verdict, 20 December 2026.** The targets in [metrics.md](metrics.md) run to 31 January 2027, and no real firm has used Ledger Desk. Sections 1 to 4 were written by Claude from this project's files; sections 5 and 6 were drafted by Claude as co-founder; section 7 holds my picks (19 December 2026, after Claude argued against my first pick). `step-27-done-v2` replaces this with the pilot's own numbers.

## 1. The numbers against the targets

The targets were committed on 19 December 2026 (`fb8740d`, then the Day 7 change in `8ad3c44`), before any pilot firm. They are copied here unchanged.

| Measure | Target by 31 January 2027 | On 20 December 2026 | Met? |
| --- | --- | --- | --- |
| Activation | 2 reviewers sign their first month within 14 days of starting | 0 reviewers signed (0 real firms have started) | Not yet |
| Retention, Day 7 | 2 firms | 0 | Not yet |
| Retention, Day 30 | 2 firms start month two without a nudge | 0 | Not yet |
| Revenue | 1 firm signs the $25 line | 0 | Not yet |
| Referral | 1 referral that meets the rule | 0 | Not yet |

**Not counted:** the four signed rehearsal months on production (`../evidence/pilots/week-01.md`). One was signed by me, three by a script, in firms played by AI. Counting them would be the first false positive.

**Also not counted:** talks about a first engagement. Nothing is signed.

**Timing:** a firm that starts in January can't show Day 30 retention by 31 January unless its first month is signed early in the month. The target stays as it is. If it is missed for this reason, the verdict says so.

## 2. The Sean Ellis survey

0 answers. Nobody can be asked yet: the survey goes out after a firm's second signed month ([sean-ellis-survey.md](sean-ellis-survey.md)), and no real firm has signed a first.

## 3. The effort test

There is no customer to keep, so whether the effort is shrinking can't be measured. This is what one new firm would need from me by hand today ([onboarding.md](onboarding.md)):

| By hand today | Who |
| --- | --- |
| Add the firm owner's address to the list, then a production deploy | Me, and Claude |
| Bring in the client's month with a script, because there is no upload page | Claude, with the firm |
| Send the survey and the 14-day question | Me |

The pilot will count minutes per firm per week, so the trend can be seen.

## 4. The verified autonomy rate

No real rate yet. The baseline from step 25 comes from 100 made-up jobs: 8 of the 10 decided in the report's week were accepted without correction (`../evidence/step-25/weekly-report-dev-2026-12-19-2.txt`). Made-up jobs prove that the count works, not how good the work is. The first real rate comes from the first real firm's jobs.

## 5. The case against

*Drafted by Claude as co-founder, arguing as a sceptical investor, from our own files only (19 December 2026, updated 20 December from the iteration log).*

1. **No firm has used it.** Zero real firms have started a month. Every measure in section 1 is 0, so there is no fit to measure, only a hope of it.
2. **The pipeline is thin and warm.** The only live leads are 2 warm introductions and one engagement in talks, none signed (`../../step-26-first-users/NOTES.md`). Warm introductions say yes to be kind; their yes says little about strangers.
3. **The buyer already doubts the need.** In step 8 a qualified CA running an AI-native firm already does this work in Claude (`../../step-08-the-founding-pair/NOTES.md`, line 51), and our own expert builds month-end work with his own agent team, so firms may build rather than buy.
4. **A free rival sits in the same chat.** Intuit put QuickBooks inside Claude, with an accountant suite in beta (8 December 2026; `../../step-17-architecture-scope-and-claude-md/NOTES.md`, line 65, with Intuit's press release). A firm can try that free, today, inside the tool we planned to reach them through.
5. **The pilot window hits audit season.** The pilot ends on 31 January, in firms' busiest weeks. Even a willing firm may not start, and Day 30 can't be met unless a first month is signed early in January.
6. **Rehearsals prove skill, not demand.** The three cycles show the month runs end to end and that each change moved its number, but cycles 2 and 3 were heard only from an AI that had read our own records (`../evidence/pilots/iteration-log.md`). Nothing in them says a firm wants this.

*Added by Claude on 27 December 2026, from what we learned after the verdict. The verdict and my answer below are unchanged and answer points 1 to 6 only.*

7. **What we speed up is not what is slow.** In three newer talks with people at accounting firms, checking was the slowest part in none and waiting for the client was in all three. Where a checking time was given it was 10 to 20 minutes ([synthesis 2](../evidence/interviews/synthesis-2.md)). If there is a need, it is in the 6 to 20 hours of preparing, and no firm has said so.
8. **Point 4 was too kind.** It named one rival. Double and Basis sell AI month-end work to accounting firms, with a person at the firm signing off or reviewing ([market.md, section 8](market.md#8-read-again-on-27-december-2026)). So "a month that a qualified reviewer signs" does not set us apart from them, whatever it does against Intuit.

*Neither point changes a number in section 1. Both make the case for "adjust" stronger, and the case for launching weaker.*

**My answer** (my picks from Claude's options, 19 December 2026, 18:50 UTC):
- I accept point 1: no firm has used it.
- I accept point 5: the pilot window falls in audit season.
- I dispute point 4: Intuit's free tool records entries; Ledger Desk delivers a month that a qualified reviewer signs, with evidence. *Unverified: no firm has told us they would pay for that difference. Checked in the next cycle (section 7).*

## 6. The diagnosis

Every measure missed (so far), because no firm started.

1. **Is one segment responding differently?** Not known: no segment has started. The only reactions come from conversations. Accountants who already use AI (our expert) lean towards building it themselves; the warm introductions are the only open door. *Unverified: does a firm that doesn't use AI react differently? Checked by asking each firm approached.*
2. **Positioning or product?** The miss comes before both: nobody has reached the product. The step 8 doubt points to need or positioning, not a broken product; the rehearsals say the product completes and signs a month.
3. **What would have to be true** to reach the targets by 31 January 2027? Both warm introductions sign the contract of success by about 31 December, each starts a client month in the first week of January, and both reviewers sign within 14 days, in audit season. *Plausibility, in Claude's judgement: low to medium. It rests on 2 or 3 people.*

## 7. The decision

*My picks from Claude's options, 19 December 2026, 18:50 UTC. My first pick was Launch; Claude argued against it (section 1 reads 0 of 0, and metrics.md's own rule sends activation 0 back to step 26 or 15).*

**Decision:** Adjust and run more cycles. An interim verdict, as of 20 December 2026; the pilot runs to 31 January 2027.
**Why:** I chose adjust because the evidence shows 0 real firms have started, so there is nothing to launch, and whether a firm needs and pays for a signed month is still unknown.
**What would reverse it:**
*Claude's picks after the Codex review, accepted by me ("take yours", "approving your picks", 20 December 2026), so that both lines match metrics.md:*
- 2 reviewers sign their first month within 14 days of starting, by 31 January 2027, **and** at least one of Day 30, the $25 line or a referral is met: launch.
- 0 reviewers sign a first month by 31 January 2027: back to step 26 or step 15, as metrics.md says.

**Moved on 26 December 2026:** both days are now **28 February 2027**, in line with [metrics.md](metrics.md). The company is parked until Part II is done, by 10 January, and the first firm is asked by 22 January. Proposed by Claude, agreed by the founder. The verdict and the lines above stay as they were written.

**Next cycle:** if both warm introductions say no, firm number three comes from the 15 bookkeeping practices emailed in step 12. Every firm is asked: why pay us when QuickBooks in Claude is free? We don't know yet.
**How I continue:** steps 28 to 51 on Ledger Desk while the pilot runs (SUBMITTING section 9: a learner who doesn't launch continues and says so). Step 28 asks for "a decision to launch"; its NOTES will explain that deviation. `step-27-done-v2` when real data is in.

## Assumed by Claude

- "As you suggested" (19 December, 18:50 UTC) was read as the example reply in Claude's message: accept 1 and 5, dispute 4 with "signed month, not entries", decision B, reason k, both reverse lines, firm three from the step 12 practices, the free-rival question unknown.
- Point 3 reads the step 8 note as "firms build it themselves"; point 4's figures are Intuit's claims, not checked.
- The 15 step 12 practices can still be reached: not checked.
- The plausibility in 6.3 is Claude's judgement.
