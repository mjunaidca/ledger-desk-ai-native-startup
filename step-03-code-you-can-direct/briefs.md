# Step 3: three briefs (my learn-next from step 2)

*How these were made, honestly: Claude gave frames with options; I filled some slots in my own words, picked the rest on cards, and fixed the gaps Claude's grading found. They are briefs for later work; none has been run yet. Graded by Claude out of 10, 3 December 2026.*

## B1: the split search hangs on big lists (8/10)

- **Goal:** stop the split search hanging on big lists.
- **Done when:** a new test with 30 candidates and no exact sum returns `no_match` with note `too_many_candidates` in under 1 second, and tests 1 to 13 still pass.
- **Context:** REVIEW.md finding 1, match.ts lines 74-83; measured 28 candidates = 1.75 s.
- **Format:** a failing test first, then the code; show the test run.
- **Model and limits:** Sonnet; don't change tests 1 to 13; no new behaviour beyond the cap; stop and ask if unsure.

Grade notes: first draft 6/10 (6 candidates proved nothing; "5-7 seconds" was a range; no answer for over the cap). Still missing for 9: SPEC.md needs the cap as a rule before the test.

## B2: "inv-101" and "INV-101" are the same reference (8/10)

- **Goal:** treat references that differ only in case, or in spaces at the ends, as the same.
- **Done when:** SPEC.md rule 5 is updated first; a test with bank "inv-101" and book "INV-101" returns matched T1; a test with bank "INV-101 " and book "INV-101" returns matched T1; tests 1 to 13 still pass.
- **Context:** REVIEW.md, "the mistakes I caught" item 2; match.ts line 47.
- **Format and limits:** as B1.

Grade notes: first draft 7/10 (no id, no space test, no spec change).

## B3: the same transaction listed twice (8/10)

- **Goal:** a recorded transaction id that appears twice is reported, never counted twice.
- **Done when:** a test with bank −200.00 and T1 −100.00 listed twice returns `no_match` with note `duplicate_id`; tests 1 to 13 still pass.
- **Context:** REVIEW.md finding 4.
- **Format and limits:** as B1.

Grade notes: first draft 3/10 (both options and the blank left in). The card I tapped was labelled "Error: invalid_input" but described `no_match` with note `duplicate_id`; the brief uses what the card described.

All three still lose points for the same reason: the frames were Claude's, so the wording is mostly not mine.
