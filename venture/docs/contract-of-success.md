# Ledger Desk pilot: contract of success (one page)

*Template drafted by Claude on 19 December 2026 from `metrics.md` (fb8740d). Fill in one copy with each firm's sponsor. Roles only, never names, in any copy kept in Git. The signed original stays outside Git. A redacted copy goes in `venture/evidence/pilots/`.*

**Pilot firm (code, not name):** PILOT-__  **Sponsor (role):** ____________ (the person who wants this result and can say yes to paying)
**Ledger Desk side (role):** founder  **Start date:** ____  **End date:** 31 January 2027 (or ____)

## 1. The result, in the firm's own words
"______________________________________________"
(For example: "One client's month prepared, reviewed and signed by our reviewer, with every difference explained.")

## 2. How it is measured (from `metrics.md`)
| Measure | Pass for this pilot |
| --- | --- |
| First month signed by the firm's reviewer on Ledger Desk's page | within 14 days of start |
| Entries recorded again in week 2 | yes / no |
| Month two started without a nudge from us | yes / no |
| Review time per month (from usage rows) | ____ minutes (firm's own number now: ____) |

## 3. Who signs it off
The sponsor confirms on the end date whether item 1 was reached. The firm's own reviewer signs each month. Ledger Desk never signs for the firm.

## 4. Price after the pilot
The pilot is free. "If month one is signed, we pay **$25 for each client file with up to 200 transactions in the month, and $37 for each bigger one, plus $0.25 for each transaction above 400,** for month two." Sponsor agrees: yes / no / not yet (a "no" is useful evidence too).

## 5. Data and safety
- The firm's client data stays in Ledger Desk's production system. It never goes into Git, a demo, or another firm's view.
- The firm confirms it may share this client's records with Ledger Desk (pilot terms and privacy notice attached).
- Nothing is posted to the client's books, and nothing is signed, without the firm's reviewer approving it with a passkey.
- Either side can end the pilot at any time. On request, the firm's data is deleted and the deletion is confirmed in writing.

## 6. Feedback
The firm sends bugs, requests and confusions through the feedback form. The founder reads them each week before the AI does. A firm that is quiet for 14 days gets asked: "Busy, or not useful?"

**Signed (sponsor, role):** ________ **Date:** ____  **Signed (Ledger Desk founder):** ________ **Date:** ____

## Assumed by Claude
- The $25 price (two prices by size since 23 December 2026, step 36), the 14-day window and the 31 January 2027 end date come from `metrics.md` (fb8740d, per the coordinator's handoff). I read the step 25 draft copy in the project folder, not that commit.
- The review-time row is my addition, so each firm states its own baseline. Delete it if you don't want it.
- "Delete on request, confirmed in writing" assumes step 24's pilot terms say the same thing. Check before sending.
- (25 December 2026, read by Claude) `pilot-terms.md` clause 5 says the firm's data is deleted within 30 days of the pilot ending and confirmed in writing; it does not say "on request" in those words, so the two should be read side by side before a firm signs. Deletion itself is built (step 30, `../product/docs/deletion.md`).
- (25 December 2026) Section 6 says "the feedback form". What exists today is the `send_feedback` tool in Claude or ChatGPT and the contact form on the support page; there is no feedback form on the home page.
- This is not legal advice. The step 24 list still has a lawyer read pending.
