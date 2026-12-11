# Accountant check pages

Practice pages that ask an accountant whether they would accept Ledger Desk's work. They belong to step 13, beside the price check page (`venture/toolkit/cost-model/page/`). Written by Claude, as my developer.

- **10 December 2026:** two pages, after I asked (my words, spelling fixed only): "You can make a few more 2-3 and they shall be real interactive ask as accountant will they accept approve".
- **11 December 2026:** one page, **Would you approve it?**, replaces both, after I said (my words, spelling fixed only) "they are really bad or I can not understand the entry" and "or I could not understand", and picked "B: rebuild around approve".

Every page uses a made-up heating firm. Every rule, entry and check it shows is quoted from Ledger Desk Rulebook v1 (still a draft, not adopted until signed off) or its review contract, and tests fail if a quote drifts. The pages send nothing a reader types anywhere; they load only their fonts, from Google. Answers stay in the reader's browser, and the approve page's Copy puts them on the reader's clipboard, to paste where they choose.

## Published (private to me until I share them from claude.ai's Share menu)

- **Would you approve it?** ("Ledger Desk approve check", https://claude.ai/artifact/F8W6VP1KTbd3Aw6FRYWuex): published by Claude from the files in `pages/approve/` at 21:39 UTC on 10 December (02:39 on 11 December, Pakistan time), after I saw its ten items and six screenshots and said "Yes, publish both". It loaded on claude.ai in my Chrome, Start worked, and no console error showed. Its foot links the price check, which was updated at its own link at the same time.
- Replaced, and deleted from claude.ai on 11 December (Pakistan time): **Would you sign November?** ("Ledger Desk month sign-off", https://claude.ai/artifact/QLDBjUfhMVqCn1R4m1Jb6W) and **How would you book it?** ("Ledger Desk booking check", https://claude.ai/artifact/2pch7NyNtHqXNASAxRHsx9). As written on 10 December: published by Claude from the files in `pages/`, after the tests passed; both loaded on claude.ai with no console errors; each footer links to the other page and to the price check (https://claude.ai/artifact/3pkGusaFSY7kiGBXjKWvgX), so a link only works for a reader once that page is shared too. I said "Yes, delete both" at 22:50 UTC on 10 December (03:50 on 11 December, Pakistan time), and Claude deleted both between 22:51 and 22:53 UTC; only I could open them, so no one else lost a page. Before deleting, every published file matched its file in `pages/close/` or `pages/book/` byte for byte, so those folders hold exactly what was published. Both links now answer "not found" (`evidence/deleted-old-pages-2026-12-11.txt`). The files are kept unchanged, so each page's link to the other now leads nowhere.

After any change to `pages/`, a published page needs publishing again, or it no longer matches these files.

## Would you approve it? (`pages/approve/`, logic in `approve.ts`)

The opening is one sentence and a Start button: "Here is how an AI bookkeeper, following Ledger Desk's draft rules, would record 10 everyday sales and costs for a made-up heating firm. Approve each one, or send it back." (Claude's wording, changed on 11 December after the review below: it first said an AI "recorded 10 everyday jobs".) The first item is already on screen below it.

Each item shows, in this order:

1. **What happened** and **What the AI would record**, in plain words (Claude's wording; tests check every amount in them against the entry, the date, and for seven items what the entry means, and fail on bookkeeping words).
2. **The rule it followed:** the worked example's number, its rule and its check, quoted from the rulebook.
3. **Show the entry (for accountants)**, folded: the event as the rulebook writes it, the accounts and amounts, and the rulebook's entry text.

The reader answers **Approve**, **Send back** (with one of five reasons: wrong account, wrong amount or date, needs more evidence, the rule itself is wrong, something else) or **Not sure**, and can add a note. At the end they see what they sent back and why, can say whether they are an accountant, a bookkeeper or a business owner, and copy their answers as plain text to send me. No name is asked, and the page says the answers approve nothing.

The ten items are the rulebook's worked examples 1, 6, 9, 14 and 19 (the five Codex disputed on 10 December) and 7, 10, 11, 16 and 18 (chosen by Claude to cover other kinds of work: a maintenance plan paid ahead, a free warranty callback, materials on the business card, a technician's week split across jobs, and a personal charge on the business card). Each shows the rulebook's own entry: no slip is planted.

## The two replaced pages (kept)

Their files stay in `pages/close/` and `pages/book/` with their tests, so their evidence still runs; the approve page reuses `book.ts` for its ten items. The three paragraphs below are as written on 10 December.

**Would you sign November?** (`pages/close/`, logic in `close.ts`). An AI preparer has prepared November's close. The reader is the reviewer under review contract version 2 and Rulebook Part D: they read eleven workpapers (audit log, the preparer's checklist and confidence scores, lines that moved more than S15, jobs, reconciliations, holding accounts, payroll, owner money, others' entries, close journals and flags), accept each item or send it back with a written instruction, carry or hold the open flags, and sign only when nothing blocks the lock. Six items hide a slip; the debrief shows which were caught, the close record D4.5 asks for, and the time taken against the price check's guess of 30 minutes for a review. Three closing questions (would you sign a month prepared this way; what would you change; minutes for a real month) make a summary the reader can copy.

The packet is shortened for practice, and the page says so: it leaves out the balance sheet comparisons (review contract, section 2), 22 of the 27 reconciliations, the sample of ordinary entries (section 4) and each journal's workpaper and evidence. The preparer's corrections are scripted: whatever the reader writes, the page makes the correction shown, and it counts a slip as caught when the reader sends it back.

**How would you book it?** (`pages/book/`, logic in `book.ts`). Twenty events from the rulebook's worked examples, separate from the sign-off page's November. The reader picks one of three entries first, then sees the rulebook's entry and its check, and says whether they would accept the rule for a real client (accept, book it differently, or it depends) with a note. A trial balance beside the examples shows their books against the rulebook's, marks the accounts that differ, and names the examples that differ only in a Project tag or memo. Two closing questions and a copyable summary end it.

## Claude's choices, mine to change

- On the approve page: the five extra items, all the plain wording, the five reasons, the four roles, the order on each item (plain words, then the rule, then the entry folded), and "Start · about 3 minutes".
- On the replaced pages (as listed on 10 December): both concepts, the page wording and the closing questions; the made-up November: its figures, the six slips (confidence score below S18 posted anyway, a guessed fuel explanation, a condenser on the wrong job, $56 of labor left off the jobs, a personal streaming charge booked as an expense, a repayment booked as a second expense), the five fine items and the call on check #1184; on the booking page, the two wrong choices for each example and every note on them (the rulebook's entries are copied unchanged); and making "Accept" and "Carry" the main buttons, so accepting everything is as easy as it would be in a real tool.
- Keeping answers in the browser only, and on the approve page copied to send: collecting real people's answers would bring in step 12's consent rules.

## Run it

```bash
npm install
npm test
npm run typecheck
npm run pages
npm run browser
```

`npm run pages` writes each page's logic file from the tested TypeScript with only the types stripped (`build-pages.ts`): `pages/close/close.js`, `pages/book/book.js`, and `pages/approve/approve.js` with its copy of `book.js`. To look at the pages locally, start the `accountant-pages` preview in `.claude/launch.json` (127.0.0.1:8766).

`npm run browser` runs `browser-check.mjs`: it serves `pages/` on 127.0.0.1, drives the approve page in the installed Google Chrome through a global Playwright (`npm install -g playwright`; it downloads no browser), blocks outside requests, and reports 19 steps. It is not part of `npm test`.

## What the tests guard (96 tests)

| File | Guards |
| --- | --- |
| `approve.test.ts` | The ten items are examples 1, 6, 7, 9, 10, 11, 14, 16, 18 and 19, the five disputed ones among them, each with the rulebook's own rule, event, entry, check and lines, and each balancing with at least two lines; each entry posts the accounts, sides and amounts of a table written by hand from the worked examples file, not copied from `book.ts`; every amount in the plain words is in the event or the entry, every amount the entry records is in the plain words, each event's date is in them, and no bookkeeping word or code appears in them; for examples 6, 7, 9, 14, 16, 18 and 19, the plain words say what the entry means (no due date on the holdback, the visits still owed, the tax on the reduced part, one cost entered once, wages before deductions, personal spending and the card debt, the debt to the owner); only the page's three verdicts count, never a name every object has; what a browser kept is cleaned before use; a send back counts only with a reason; the tally; a note is cut at 400 characters; the copied text is checked row by row for all ten items, asks for no name, keeps only a role the page offers, and says the answers approve nothing |
| `close.test.ts` | The month's figures (revenue, costs, net income for both months), the lines over S15 and their explanations, job and payroll arithmetic, owner money, working-day ages, the carry rule's edges (A4.5.2 to A4.5.4), every blocker, the careless and careful paths through the review, the D3.4 question to the accountant for the depreciation not posted, and the A4.8 reasons on two flags |
| `book.test.ts` | All 20 examples balance, each has exactly one choice equal to the rulebook's entry, the rulebook's choice moves position, wrong choices carry a note, the full trial balance, and the differences that show only in a Project tag or memo |
| `sources.test.ts` | Every quoted rule is in Rulebook v1 word for word, each setting's name and default match its row, and every entry and check equals the worked examples file |
| `pages.test.ts` | Each page's logic files equal their TypeScript; no network call and only font and claude.ai addresses; the head has its title and search line; both colour themes; the client labelled made-up; no repository address, local path or word of the founder's name (read from git when the test runs). For the approve page: the opening is a title, one sentence and a Start button, at most 40 words before Start, with no bookkeeping term or code, says whose draft rules the AI would follow and claims no AI recorded anything; the foot says the firm is made up, the rules a draft, the plain words Claude's, that answers approve nothing and stay in the browser; it links the price check and neither page it replaces; the page cleans what a browser kept with `approve.ts`, hands no answers to the host page, and announces what Copy did as a status. The network check reads the generated logic files too, and the name check fails if git gives no word to check |
| `browser-check.mjs` (not in `npm test`) | In Chrome: a send back needs a reason; a note that looks like page code stays text; the right arrow, "See my answers", Back and Start again each move focus where the reader is; going to an item or pressing Next closes the answers, and a note typed while they are open shows at once; Copy copies the answers exactly and, when copying is refused, selects the text; answers a browser kept with names like "toString" don't stop the page; no outside request but the fonts, and no script error |

## The second AI's review (10 December, of the replaced pages)

Codex, an AI from another company, role-played a skeptical US accountant, read only and without Claude's grades. It is a second opinion, not evidence from a real accountant.

- **First review:** it recomputed the figures and found them correct, would not sign the month because the packet lacks the balance sheet and reconciliation evidence, and would accept 15 of the 20 rules.
- **One fix round by Claude:** the D3.4 question the unposted depreciation needed, the A4.8 reasons on two flags, labels saying the packet is shortened and the corrections scripted, and more accurate notes on nine booking examples. The new tests failed first.
- **Regrade:** the same verdicts, for the same reasons (the shortened packet is now labelled, not filled in). Its one new problem, a sample sentence missing "or all of them when there are fewer than 20", was fixed afterwards with one other wording point, without a further review.
- Its disagreements with five of the rulebook's own entries (examples 1, 6, 9, 14 and 19) are for me and the expert, listed in step 13's `NOTES.md`. Claude changed no rule. They are the five disputed items on the approve page.

## Checks of the approve page and the new price check opening (11 December)

All three are AI opinions or AI stand-ins, run by Claude: none is evidence about real readers.

- **Cold read:** a fresh Claude agent, given only phone screenshots of five openings under letters A to E, scored how quickly an owner who isn't an accountant would know what to do (1 lost, 5 at once). The replaced pages scored 1 and 2 and the price check's old opening 3; the approve page scored 5 and the price check's new opening 4. Its two confusions ("10 everyday jobs" and the price check's short tab names) were changed. The new openings were not read cold again.
- **Codex review** (read only, not shown Claude's grades) of both pages: 24 findings, 1 high, 14 medium and 9 low. The high one: on the price check, a box changed to a number the page can't use left the old comparison on screen.
- **One fix round by Claude**, tests first (13 new or changed tests failed first here and 11 in the cost model): the plain words of examples 1, 6, 7, 9, 14, 16, 18 and 19; the opening; only the page's own verdicts accepted; what a browser kept cleaned before use; focus after each move; Copy announced as a status; no hand-off to the host page; tests written by hand instead of copied from the code; a browser check for each page. The price check's side of the fixes is in `venture/toolkit/cost-model/SPEC.md`.
- **Codex regrade** (given its own review, not Claude's list of fixes): 10 fixed, 11 partly fixed, 3 not fixed, and 3 new problems, all low. It found the amounts and dates right in all ten items, and five whose wording could say more.

Still open after the regrade (by my rule of one fix round, nothing more was changed; Claude's reasons, mine to overrule):

| Finding (the regrade's number) | Why Claude left it |
| --- | --- |
| Examples 6, 7, 10 and 11 could say more (4, 17, 18, 19): the holdback's release condition, $120 of income as each visit is done, that November is the open month, the exception for written tax instructions. Example 18's sole proprietor is only in the foot (7) | The rule and its check are shown under the plain words on every item. More words make the item harder to read. I review the ten items before publishing |
| The opening names Approve and Send back, not Not sure (8) | Each item shows all three answers, and the opening stays one sentence |
| The test for amounts in the plain words matches amounts as a set, so swapping example 6's $18,000 and $2,000 in the wording could pass (14). The date check matches part of a date, so "23 November" passes for "3 November" (new) | Not fixed in the round |
| The browser check doesn't check that the text is selected when copying is refused (new) and never clicks the page's links (24), and its little server can fail on a malformed address (new) | Not fixed in the round |
| Both pages load their fonts from Google (13, 24) | The fonts carry nothing a reader types |
| The name check reads the name from git on the machine that runs it (24) | Writing the name in a file would put it in the repo |

## Evidence in `evidence/`

File names carry the date in Pakistan time; times inside are in UTC, so a run at 21:30 UTC on 10 December is in a file dated 11 December.

| File | What it shows |
| --- | --- |
| `failing-first-2026-12-10.txt` | The first two pages' tests failing before their code existed |
| `failing-first-review-fixes-2026-12-10.txt` | The three tests for the review fixes failing first |
| `passing-54-2026-12-10.txt` | The full passing run and the type check, 10 December |
| `broken-guards-2026-12-10.txt` | Eleven guards broken on purpose, each caught by its test, every file restored |
| `accountant-review-codex-2026-12-10.md` | The first review, with the brief it was given |
| `accountant-regrade-codex-2026-12-10.md` | The regrade after the fix round |
| `failing-first-approve-2026-12-11.txt` | The approve page's tests failing before `approve.ts` and the page existed |
| `passing-79-2026-12-11.txt` | The full passing run and the type check after the approve page was built |
| `broken-guards-approve-2026-12-11.txt` | Seventeen guards of the approve page broken on purpose, each caught by its test, every file restored |
| `cold-read-openings-2026-12-11.md` | The cold read of five openings by a fresh AI, labelled an AI stand-in, with how it was run and its answers |
| `pages-review-codex-2026-12-11.md` | Codex's review of the approve page and the price check, with the brief it was given |
| `failing-first-review-fixes-2026-12-11.txt` | The review fixes' tests failing first: 13 failed, 83 passed |
| `passing-96-2026-12-11.txt` | The full passing run and the type check after the fix round |
| `browser-check-2026-12-11.txt` | The browser check after the fix round: 19 steps passed |
| `broken-guards-review-fixes-2026-12-11.txt` | Twelve guards from the fix round broken on purpose, each caught (the name check on a second try, recorded in the file), every file restored |
| `pages-regrade-codex-2026-12-11.md` | Codex's regrade after the fix round, with the brief it was given |
| `deleted-old-pages-2026-12-11.txt` | The two old pages before and after Claude deleted them from claude.ai: who could open them, every published file matching its file in `pages/` byte for byte, and both links answering "not found" afterwards |
