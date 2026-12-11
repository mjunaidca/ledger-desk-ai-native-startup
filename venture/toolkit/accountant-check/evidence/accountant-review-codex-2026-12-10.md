# Second AI review: a skeptical accountant role-play (Codex, read only), 10 December 2026

Run by Claude, the founder's developer, from the shell with `codex exec -s read-only` (codex-cli 0.175.0), about 70,000 tokens. Codex is an AI from another company doing a role-play of a US accountant: this is a second opinion, not evidence from a real accountant. It was not shown Claude's grades. The report is copied unchanged; the brief it was given follows it.

## Report

**Verdict, page 1 — No.** I would withhold my signature because the packet lacks the balance sheet and reconciliation evidence I need to substantiate the close.

**Verdict, page 2 — 15 of 20 as written.** I would send back these five.

- **1:** Keep the $385 entry for completed work. Replace the invoice-date rule with recognition when earned, including unbilled work under D3.8.
- **6:** Establish how much of the $20,000 was earned. For GAAP reporting, present holdback conditional on further performance with the contract balance. [FASB retainage guidance](https://fasb.org/page/PageContent?pageId=%2Fprojects%2Frecently-completed-projects%2Fpresentation-of-contract-assets-and-contract-liabilities-for-construction-contractors.html)
- **9:** Keep the $150 credit memo and tag the 49100 line to J-2055. The rendered entry omits the tag required by the chart.
- **14:** Keep the payable if owed. Confirm receipt and use before expensing the ductwork. A bill date and job number alone establish neither cutoff nor cost classification.
- **19:** Use Due to owner once the written reimbursement claim is documented. The receipt alone falls short of C3.4.

**Findings**

1. **Blocker — `close.ts:106–136,328–343`; review contract §4.** The checklist claims all 27 reconciliations are prepared, but five summaries appear. Four confidence scores stand in for 214 postings, and the required 10% sample of eligible entries, with a minimum of 20 or all if fewer, is missing. Provide the reconciliation workpapers, comparative balance sheet, YTD and available prior-year financials, margins by line of work, A/R and A/P aging, clearing and liability schedules, open-job measurement and loss review, journal register and reversals, and audit trail. Confirm the named S08 reviewer.

2. **Should fix — `close.ts:159–198`; close `app.js:87–143`.** All six planted errors are discoverable. **Confidence:** 0.91 fails S18; 0.95 clears the threshold subject to posting tests. **Fuel:** the second van explains the increase; spend alone cannot establish fuel prices. **J-2058:** the PO points to J-2061; cite the Project assignment rule alongside the margin review trigger. **Payroll:** the $56 mismatch is visible; provide the timesheet to substantiate the callback correction. **Personal:** S11 supports the draw. **Repayment:** C3.5 supports clearing 25300. After correction, refresh J-2041’s cost detail and label the original postings as such.

3. **Should fix — `close.ts:163–206,213–218`.** Of the five “fine” items, 40100’s bridge ties, subject to invoice support. Flag 51100’s bridge: $1,260 + $2,340 + $45 ties, but fails to show where the $189 return and $1,620 misassigned bill sit. Show the 39100 clearing entry and written direction; provide the invoice edit diff and tax rollforward for the grouped audit checks. Depreciation may remain unposted, but D3.4 requires a filing-level accountant question and report disclosure. For check #1184, obtain clearing or vendor evidence. For P-01 and N-03, show supplier history supporting their different A4.8 treatments.

4. **Blocker — `close.ts:275–325`; close `app.js:191,229,268`.** Arbitrary instructions trigger canned corrections, and Q-11 posts the preset Project regardless of the answer. “The rules let you sign” overstates the gate. Keep the missed-slip teaching path, label corrections as scripted, and distinguish completing the exercise from satisfying Part D. P-02 correctly escalates after two carries; record the direct-call decision in writing if selected.

5. **Should fix — `book.ts:39–172,195–216`.** All 40 alternatives differ by timing, account, amount or Project; the account-only comparison hides #10’s Project-only contrast. Show Project deltas. Keep callback labor explicit in every #10 choice and label #16’s synthetic credit as a payroll allocation bridge. Clarify #2’s check is undeposited; #4/#7 assume settlement is pending; #5’s wrong revenue entry duplicates sales and leaves clearing unresolved; #6’s note assumes the stage was earned; #9’s bank alternative is a refund; #11/#14 need receipt/use facts; #12’s threshold includes equality. In #17, “nothing was owed” conflicts with #19’s outstanding $96 in the shared timeline. Specify the $2,000 was a separate withdrawal.

6. **Nit — both page introductions; book `index.html:179`.** The fictional client, draft status, service in design and practice-only decisions are clear. Attribute the booking text to *Worked Examples v1*, and describe the close as prepared for review, since “closed November” precedes sign-off.

**Arithmetic checked and correct**

- October/November revenue **$64,000/$74,305**, job costs **$41,590/$46,579**, gross profit **$22,410/$27,726**, expenses including interest **$15,906.10/$17,916.24**, net **$6,503.90/$9,809.76**. Corrected November net **$9,921.75** with rental reposted, **$10,381.75** while held.
- Job margins **$3,819/$29/−$620**; corrected J-2041 **$3,763**, J-2058 **$1,000**. Gross wages **$23,286** both sides; **$56** moves office to field. Personal charges **$15.99**; Due to owner **$96 → $0**.
- Pending **$372**. Working-day ages P-01/P-02/Q-07/N-03/Q-11 **13/58/10/18/0**, using the stated holiday. Tax movement **$1,231.40**; processor fee **$197.50**; loan split **$548.15 + $64.25 = $612.40**.

AI role-play second opinion. No files edited. Tests read, figures independently recomputed. Files read: 12 unique, 0 referenced from memory.
## The brief

```text
You are reviewing two practice web pages for accountants, built for a bookkeeping venture called Ledger Desk (a working name; nothing is sold yet). Play a skeptical US accountant (a CPA) who reviews monthly closes for HVAC and plumbing contractors with 5 to 20 staff on QuickBooks Online. You are an AI doing a role-play: your review is a second opinion, not evidence from a real accountant. Do not edit any file. Read only.

Files to read (repository root is the current folder):
- venture/toolkit/accountant-check/close.ts and its page venture/toolkit/accountant-check/pages/close/index.html and app.js ("Would you sign November?"): a made-up HVAC client's November close prepared by an AI. The reviewer accepts or sends back each item, carries or holds flags, then signs or not. Six items hide a slip the AI made; the rest are meant to be fine.
- venture/toolkit/accountant-check/book.ts and its page venture/toolkit/accountant-check/pages/book/index.html and app.js ("How would you book it?"): 20 events; the reader picks one of three entries, then sees the rulebook's entry and says whether they would accept the rule. The rulebook's entries are copied from the worked examples; the two other choices and their notes were written by Claude as plausible mistakes.
- The sources they quote: venture/docs/rulebook/LedgerDesk_Rulebook_v1.md (Part D, sections A2.6, A4, C2.17, C3.3 to C3.5, 0.4.4, the settings table and the chart of accounts), venture/docs/rulebook/worked-examples-v1.md and venture/docs/review-contract.md.
- The tests that pin the figures: venture/toolkit/accountant-check/close.test.ts, book.test.ts, sources.test.ts.

Check, as that accountant would:
1. Arithmetic and figures: the October and November income statement, the job margins, payroll against the provider's report, owner money and due to owner, the pending total, the working-day ages. Recompute what you can and say where a number is wrong or inconsistent between files.
2. Each of the six slips: is it really a slip under the rule the page quotes, and is it fair (can a reviewer find it from what the page shows)? Each fine item: is it really fine, or would you flag it?
3. The booking choices: for each of the 20 examples, is the rulebook's entry sound US small-business accrual bookkeeping, are the two other choices really different from it, and is each note on them accurate? Say which examples you would book differently from the rulebook and why.
4. Rule readings: anywhere the pages state or apply a rule differently from the rulebook text.
5. Honesty: any claim on either page that overstates (for example that Ledger Desk is a working service, that the rulebook is adopted, that the reader's answers approve anything, or that the made-up client is real).
6. What a real close packet would include that is missing, and anything an accountant would find confusing in the flow or the labels.

Answer in this format, under 1,000 words:
- Verdict, page 1: would you sign a month prepared and presented this way? Yes, yes with changes, or no, and the one reason that decides it.
- Verdict, page 2: of the 20 rules, how many would you accept as written; list the others with one line each.
- Findings: numbered, each with severity (blocker, should fix, or nit), file and line or the on-page text, the problem, and the fix.
- Arithmetic you checked and found correct, in one short list, so the founder knows what was covered.
Do not soften findings, and do not invent problems you cannot point to in the files.
```
