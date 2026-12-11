# REVIEW: match.ts

Reviewed 3 December 2026 against SPEC.md, when 12 of 12 passed (before test 13). Line numbers were updated to match.ts after the test 13 fix, and again by Claude on 9 December 2026 to match.ts as it is after the rule 7 fix (93 lines; `npm test` passed 17 of 17 that day). Only line numbers changed; no finding or answer was reworded.

## My review, with the step's checklist

*My answers, given in short form; Claude typed them in with typo fixes only.*

| Checklist question | My answer |
| --- | --- |
| Does the code do only what the spec says? | If one split matches we return a match; if more than one split matches we say not matched (lines 82-85). SPEC.md does not say this, so this is behaviour beyond the spec. |
| Did Claude change a test to make it pass? | No change, verified in GitHub Desktop against my commit 8081fff. |
| Is any case in the spec untested? | References in different case: bank "inv-101", book "INV-101" gives `reference_differs` (line 47), a mismatch. The comparison should ignore case. |
| Empty input, wrong type, huge list? | Not answered by me: I asked why this question needed manual work. Claude's findings 1 to 5 below answer it. |
| Anything I can't explain? | None. |

**The mistakes I caught:**

1. **Claude added behaviour the spec doesn't ask for** (lines 82-85): when two different splits both add up, the code answers `ambiguous` with the ids of both merged. SPEC.md says nothing about this, and the step's prompt told Claude not to add behaviour the spec doesn't ask for.
2. **A gap the tests don't cover** (line 47): references are compared exactly, so the same invoice in a different case ("inv-101" and "INV-101") is treated as a different payment. The code follows SPEC.md rule 5 literally, so this is a gap in my spec as much as in the code.

## Claude's strict review

*Drafted by Claude, confirmed by me.* An independent review run on 3 December 2026, with each finding proved by running the code.

| # | Severity | Line | Finding |
| --- | --- | --- | --- |
| 1 | High | 70-79 | The split search tries every combination. 28 same-direction transactions in the window with no exact sum took 1.75 s; each extra one doubles it, so 40 would take about two hours. A busy month-end could hang. |
| 2 | High | 30-32 | Impossible dates roll forward: a bank line dated 2026-02-30 matches a transaction on 2026-03-02 as 0 days apart. A wrong match with no warning. **Fixed:** test 13 (my one extra test) failed first ("expected matched to deeply equal no_match"), then passed after `isRealDate` was added. |
| 3 | High | 58 | 200,000 equal candidates crash with "Maximum call stack size exceeded" (`Math.min(...)`). |
| 4 | High | n/a | The same transaction listed twice can be counted twice in a split. |
| 5 | Medium | n/a | Bad input (date "11/10/2026", amount NaN, fractional cents) returns plain no match, not an error, so the owner thinks the line is unrecorded. |
| 6 | Medium | 64-68, 87-90 (after the fix) | A single candidate with a different reference stops the split search, so a valid split is never tried. This breaks SPEC.md rule 7 ("if no single transaction fits"), since a transaction with a different reference does not fit. **Fixed:** test 14 failed on my Mac, then the split is tried before `reference_differs` is returned. |
| 7 | Medium | 82-85 | Several possible splits return `ambiguous` with the ids of all of them merged. Not in SPEC.md (same as my first answer). |
| 8 | Medium | 36, 43, 47 | Currency and reference comparison is exact: "usd" vs "USD" is no match; "INV-101" vs "inv-101 " is `reference_differs`; an empty reference counts as a reference. |
| 9 | Low | 67 | A split cannot mix a purchase and a credit note. |

Untested: exactly 3 days apart, a transaction before the bank date, a transaction in another currency, splits of three or more parts, several splits, a different reference or already matched inside a split, one side with no reference, invalid input.

## What was fixed and what stays open

*Drafted by Claude, confirmed by me.*

- Fixed in this step: finding 2 (impossible dates), with test 13, SPEC.md rule 8 and case 13. Tests 1 to 12 are unchanged since commit 8081fff.
- Fixed after the second review: finding 6 (test 14). Edges added as tests that already passed: exactly 3 days (15), a recorded transaction in another currency (16), a recorded transaction with an impossible date (17).
- Open: findings 1, 3 to 5, 7 to 9 and my reference-case catch. Three have briefs (briefs.md).
