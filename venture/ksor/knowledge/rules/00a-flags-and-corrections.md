---
type: Policy
generated: { by: "claude-code/fable-5.2", at: 2026-12-05T10:52:18Z }
title: "Words every rule uses: pending, question open, no document, corrections"
description: "Defines the three flags every rule uses, the three levels of an open question, what happens when the owner has no accountant, and how a locked month is corrected."
status: stable
sources:
  - { id: review, resource: "none", title: "Second AI review of the first drafts, 5 December 2026 (Claude, shared by the founder); not an official source" }
  - { id: dl, resource: "none", title: "Ledger Desk decision log, 5 December 2026 (founder's decision)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-05T10:59:35Z }
---

**Rule.** Every rule uses three flags, and they mean different things. Pending: Ledger Desk does not know what a payment is, so it has no normal account. The amount sits in one balance-sheet account, "Pending: ask owner", never in an income or expense account. Money in and money out are never netted there: the report shows pending deposits and pending payments as two separate totals. Question open: Ledger Desk knows what the payment is and records it in its normal account, on its job if it has one, but something about it is still unanswered, such as a missing form, a tax treatment or a split. The amount does not move; a question is attached. Three rules name a holding or clearing account for money Ledger Desk can identify but cannot yet split or label: the processor clearing account (rule 16), Payroll Clearing (rule 19) and the account for insurance payouts and tax refunds (rule 17). Those are questions open, not pending. No document: Ledger Desk knows what the payment is but has no receipt; it is recorded in its normal account and flagged (rule 12). Every pending item and open question carries the question, who was asked, the date asked and a level. Blocks the close: the month cannot close until it is answered. Needed before a filing: the month can close, but the answer is needed before the related return or form is filed. For information: it changes no balance that matters. Every pending item blocks the close unless the owner agrees in writing to carry it. If an item that blocks the close, whether pending or a question open, has had no answer five working days after it was asked at the close, the month closes with the item carried where it sits, and the report shows it with its amount as carried without an answer. A carried item is asked again at every close. The month-end report shows the count and the dollar total of each flag by level, and an item open for more than 30 days is raised with the owner again at the close. If the owner has no accountant, a question for the accountant stays open, the owner is told in writing, and Ledger Desk does not answer it. A correction to a month already locked is made in the current open month with a note, never by reopening it.

**Real case.** None. This rule defines terms.

**Worked example (made-up numbers unless it says "from that case").** A $4,000 bank deposit nobody can explain: Pending: ask owner $4,000, blocks the close. A $900 payment to a subcontractor with no W-9: subcontractor cost on its job as usual, with a question open, "W-9 missing", needed before a filing. A $312.40 supply-house charge with no receipt: job materials, flagged "no document".

**Why.** "Pending" appeared in most of the first drafts with more than one meaning. With three flags, a cost that is known stays on its job while its question is open, and only money nobody can explain sits in the pending account. Levels keep a small question from holding up a close and a real one from being buried in a list. This comes from several AI reviews of 5 December 2026 and the CA finalist's round 2 comment on rule 11, not from an official source.[^review] Whether a named accountant is a condition of service is the founder's decision and is still open.[^dl]

**When to stop and ask.** An item could be either pending or a question open: treat it as pending until someone says what the payment is.

*Written by Claude on 5 December 2026 and reworked the same day from several AI reviews that the founder shared and the CA finalist's one-line round 2 comments. Sources are official pages and public posts opened that day; every case link was opened again and its summary checked. Not from the committed expert, and not checked by a qualified professional. Real cases are as reported, not verified, with names left out. This rule is new; the CA finalist has not seen it.*

[^review]: Second AI review of the first drafts, 5 December 2026 (Claude, shared by the founder); not an official source
[^dl]: Ledger Desk decision log, 5 December 2026 (founder's decision)
