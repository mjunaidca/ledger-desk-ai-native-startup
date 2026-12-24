# Second AI review, 24 December 2026 (Codex, of the uncommitted work)

Its words, unchanged except that file links are shortened. What was done about each is below.

1. **A refused refresh leaves the previous dashboard on screen.** `Look again` updates only the status message when the server refuses the request. A reviewer who loses access to Client A can refresh and still see Client A’s supplier names and figures in the open dashboard. Clear the rendered dashboard on an authorization refusal and show the refusal in its place. [main.tsx](../../venture/product/web/screens/dashboard/main.tsx:42)

2. **An incomplete action list reports a firm-wide total.** With one readable client at zero and another unreadable, the response says `0 open in all.` before explaining that the second client was excluded. The same wording appears when the client cap omits part of the firm. Label the count `open among clients read` whenever a client was omitted or unreadable. If no client was read, show that the total is unavailable. [build.ts](../../venture/product/src/dashboard/build.ts:79) · [Parts.tsx](../../venture/product/web/screens/shared/Parts.tsx:100) · [say.ts](../../venture/product/src/dashboard/say.ts:14)

3. **Ledger figures can carry the wrong currency, and a trend can compare different currencies on one scale.** `ask_books` takes the currency from the first chart account. If that account is USD and the selected cash account is GBP, the cash figure is labeled USD. Separately, a trend draws bars for `100 USD` and `100 GBP` at the same length. Validate the currency of the contributing accounts before summing or computing a change, and suppress shared trend bars when the returned currencies differ. [ask.ts](../../venture/product/src/books/ask.ts:101) · [build.ts](../../venture/product/src/dashboard/build.ts:109)

4. **The response can exceed the 128 KB budget through figure notes.** The list cap limits action items, but comparison rows carry the full notes, including up to 20 payment memos per period. The MCP response repeats those notes in the dashboard object, returned text, and text content. A local two-client, four-part fixture with 20 notes of roughly 1 KB per client produced a response of about 490 KB. Bound the serialized response, summarize long evidence lists with an omitted count, and retain warnings about incomplete or provisional figures. The current size test covers four document lists only. [ask.ts](../../venture/product/src/books/ask.ts:156) · [server.ts](../../venture/product/src/mcp/server.ts:464) · [dashboard.test.ts](../../venture/product/test/dashboard/dashboard.test.ts:283)

5. **Open relies on the model to make a second tool call, and its test bypasses the click.** The button sends a chat message. A host can accept that message and the model can answer in prose without opening the month review. The test calls `what_needs_me` directly for an unassigned client, so it still passes if the click handler is removed or sends the wrong client or month. Make the click invoke the checked read and surface the review through the host’s supported path. Test the actual click and assert the tool name, client, and month. [main.tsx](../../venture/product/web/screens/dashboard/main.tsx:49) · [dashboard.test.ts](../../venture/product/test/dashboard/dashboard.test.ts:300)

6. **The same untouched document appears as new in every month.** The month reader loads all client documents and filters by whether they were used or discussed, with no month restriction. An untouched December receipt can therefore appear under `Open items for November` and inflate that month’s count. Scope documents to the requested month using their recorded assignment, or label and count them separately as an undated client backlog. [needs.ts](../../venture/product/src/needs/needs.ts:26) · [build.ts](../../venture/product/src/dashboard/build.ts:85)

7. **Trend provenance can hide a later month’s unconfirmed source.** The trend strips each row’s source note and displays only the first successful month’s source. An observed September result followed by a reported November export would show September’s provenance and drop November’s `not yet confirmed` warning. Keep provenance per row when it differs, and combine only identical notes. [build.ts](../../venture/product/src/dashboard/build.ts:110)

8. **The intent eval can accept the wrong dates and reject a tool choice the descriptions support.** I confirmed that `d13` accepts November compared with itself for a quarter-over-quarter request. The matcher checks only fields present in the expectation, so the six-month trend in `d05` can also pass with any valid duration. Conversely, `d04` requires a dashboard for a single-client money comparison, which `ask_books` explicitly offers. Assert the requested periods and duration, use an explicit as-of date for relative fixtures, and either ask for a screen in `d04` or accept the applicable text tool. [intents.jsonl](../../venture/product/evals/intents.jsonl:4) · [checks.mjs](../../venture/product/evals/connector/checks.mjs:49) · [index.ts](../../venture/product/src/tools/index.ts:475)

9. **Initial dashboard results are silent to screen-reader users.** The loading text and newly inserted parts sit outside the live region. `ontoolresult` updates the dashboard but leaves the `role="status"` region empty. A user waiting on the initial request gets no announcement that the dashboard is ready. Put the loading and completion messages in the existing status region, with a short completion message that preserves focus. [main.tsx](../../venture/product/web/screens/dashboard/main.tsx:30) · [main.tsx](../../venture/product/web/screens/dashboard/main.tsx:66)

I ran `git status`, reviewed the requested diff and untracked files, traced the firm, assignment and viewer checks, and ran the read-only checklist scan and targeted local reproductions. I skipped the generated screen bundle and changed no files. The full test suite, live Neon isolation, paid intent eval, and Claude, ChatGPT and screen-reader behavior remain unverified. The checklist scan found the three required host and text screenshots missing.
## What was done

All nine were real. Eight are fixed. For the sixth, the screen now says what the count means; the count itself is unchanged.

| Finding | Fix | What shows it |
| --- | --- | --- |
| 1. A refused refresh left the old screen | The refusal takes the screen's place | `scripts/dashboard-usable.mjs`, last check |
| 2. A count called complete without every client | "open among the clients that were read", or "not known" | Tests, two guards broken |
| 3. Wrong or mixed currency | The currency comes from the figure's own accounts; two currencies are refused, or not drawn together | Tests, two guards broken. This also corrects `ask_books` |
| 4. The answer could pass 128 KB | Rows count the payments behind a warning in place of listing them; a screen still too big is refused | Tests, two guards broken |
| 5. Open relied on the AI | Open now makes the checked call itself and shows the items under the row | `scripts/dashboard-usable.mjs`, the real press |
| 6. New documents counted in every month | Not changed in `what_needs_me`, which works this way since step 19. The screen now says so | Test, guard broken |
| 7. A trend hid an unconfirmed source | Kept on each month when they differ | Test, guard broken |
| 8. Test questions passed wrong dates | Dates are checked on the day of the run; d04 accepts an answer in words; d10 now asks to be shown | `evals/connector/checks-tests.mjs` |
| 9. The first screen was not announced | "Ready:" and what came | `scripts/dashboard-usable.mjs`, first check |

These tests were written together with the fixes, not before them. Removing each guard afterwards ([result](guards-broken.txt)) is what shows that they notice.

## Assumed by Claude

- None.
