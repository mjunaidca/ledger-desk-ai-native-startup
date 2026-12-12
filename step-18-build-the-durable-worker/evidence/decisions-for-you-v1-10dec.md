# Step 18: what you decide, and in what order

*Written by Claude on 10 December 2026, 15:50 UTC, while you were away. Nothing here is decided. The main decision shows no pick from me; I fixed mine in my notes before writing this and will show it only after you choose, with your reason.*

## Before anything: your three risks

Name three things that could go wrong in step 18. After the build and the reviews, I'll put them beside what the tests and Codex found.

## The main decision (yours first, then I argue against it)

**What must wait for a named person's approval before the worker changes a customer's books?**

- **A.** Every posting waits for the reviewer. The worker only proposes; a person approves each one.
- **B.** The rulebook's way: post on its own when an admitted rule matches and confidence is at or above S18 (0.95); everything else waits.
- **C.** Like B, but only under an amount (for example the S15 threshold, $1,000); above it, or below 0.95, it waits.
- **D.** Nothing posts in step 18: the worker proposes, and the month's postings happen only after the reviewer approves the whole month (in the close process, step 19).

Things to weigh, not a recommendation: the academy fails "a side effect that can happen ... without approval"; in the expert-pack test on 9 December only 20 of 104 made-up events reached 0.95; every approval costs the reviewer time, which step 13's price has to pay for; and if your step 17 slice only reads the books, the same question applies to what reaches the customer.

Please give: your letter (or your own option), one reason, and what would make you change it (a number or an event, and the step).

## Smaller choices (my pick marked; one letter each)

1. **The two other foundations from step 16** (their kill test fails by design, so `npm test` is never fully green):
   a) move them and their tests to `venture/toolkit/foundation-trial/`, still runnable *(my pick)*; b) delete them from the product; the step 16 commit keeps them; c) keep them in the product.
2. **Order of work while your step 17 slice is open:**
   a) write the slice-independent failing tests now (approval link, crash after posting, two messages at once, door contract suite), and the slice's own tests after your pick *(my pick)*; b) wait for the slice before any test.
3. **Neon dev branch** (project `ledger-desk`): create the worker's tables, forced row-level security, and an app role that doesn't own the tables:
   a) yes, dev branch only, production untouched *(my pick)*; b) not yet.
4. **R2 bucket for receipts on the dev Worker:**
   a) yes, one dev bucket *(my pick)*; b) wait until step 20.
5. **How long an approval link lives** (the spec draft says 7 days):
   a) 7 days *(my pick)*; b) 3 days; c) until the owner's deadline S37.
6. **The fifty priced jobs** (live model calls, on my key):
   a) cap at $2, I price it from the pricing page that day and stop at the cap *(my pick)*; b) cap at $1; c) your number.
7. **KSoR version the worker cites:** the current build lock says `dirty: true` (built from uncommitted files).
   a) after you commit, rebuild with `ksor build` from that commit, and the worker cites that build *(my pick)*; b) use today's lock as it is.
8. **`agents` 0.35.0 to 0.35.1** (a patch; Pi stays on 1.8 either way):
   a) stay on 0.35.0 until something needs 0.35.1 *(my pick)*; b) take 0.35.1 now.

## Yours to write (I'll grade a draft and give a frame, never the words)

- **Done when**, at the top of `NOTES.md`. A frame: "Step 18 is done when [which tests] pass on [which commit], [the crash and approval tests] fail when their guard is broken, [fifty] jobs cost [what, compared with step 13], and [one thing a person checks], by [date]."
- Later in the step: what you found with book lesson 33.8's five mistakes (by hand, not me), the co-founder interview, the three reflection lines, any deviation paragraph.

## Assumed by Claude

- Step 18's main decision is the approval question, because the README's talk-it-through names it among its examples and it is the choice that most changes what a customer sees. If you think another choice is the main one (conversation to object mapping, or link lifetime), say so and it becomes the main one.
- Smaller choices 3 and 4 create cloud resources, so they wait for your yes; nothing was created.
- The $2 cap is a guess from step 16's measured cost per question plus room for receipt images; I have not opened today's prices.
