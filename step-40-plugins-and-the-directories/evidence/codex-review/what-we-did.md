# What we did with the first Codex review (24 December 2026)

The review itself: [`round-1.md`](round-1.md). Codex read the code and ran no tests. It gave 4 out of 10 as the step stood.

| # | Finding | What we did |
| --- | --- | --- |
| 1 | A stranger who types an email from `FIRM_OWNERS` gets a firm that counts as approved | Fixed for open sign-up: once it is on, only a firm's ID on our list counts. While sign-up is closed, a named owner still counts, as before step 40, so today's firms don't break. Test and broken guard added |
| 2 | Two requests at the same moment could open two firms, or pass the day's limit; deleting a firm freed a place | Fixed: each place is one database row that only one request can get, and none is given back. Tested with 30 requests at once over Postgres. Broken guard added |
| 3 | Billing is off in production's settings, so nobody is refused there | Not changed. The founder turns it on after Stripe's own message is proven (step 37). Until then "an unpaid firm gets no paid work" is true in tests only |
| 4 | A firm without a plan could have entries drafted in many months without using its free one | Fixed: nothing is drafted before a month starts unless the firm has a plan in good standing. Tests and a broken guard added |
| 5 | A person trying Ledger Desk can still type real details into the chat or feedback; a phone linked before stays linked if approval is taken back | Not changed. The privacy page and the terms ask for made-up details only, and the privacy page says typed words are kept. Taking an approval back doesn't yet cut a linked phone |
| 6 | Some tests would pass with the check disconnected | Partly fixed: the coordinator's test now fails if the check's "no" is ignored (broken guard added). A signed-in ChatGPT call from end to end is still to be seen on staging |
| 7 | The setup skill could start from a plain question, and left out a next step | Fixed: it asks first, and follows the next step a tool returns. It ships only once sign-up is open |
| 8 | No support address; "stops all work" was too strong; deleting is done by hand; nothing records a firm's acceptance of separate terms | The wording is fixed. The address is the founder's to choose. Separate terms come with the first real firm |
| 9 | The rules tables were out of date | Fixed |

## Each finding against today's files (25 December 2026, 07:49 UTC)

*Checked by Claude by reading the files on main at `f09aebf`. No test was run for this table and nothing in the product was changed.*

| # | State today | Where to look |
| --- | --- | --- |
| 1 | Holds. The test still reads "once it is open, only the firm's ID counts". Open sign-up is on in production's settings, so the firm's ID is the rule that applies there today | `venture/product/test/tenant/open-sign-up.test.ts` line 85; `venture/product/cloudflare.config.ts` line 116 |
| 2 | Holds. A place is one row that only one request can get, counted by the day and not given back | `venture/product/src/auth/open-sign-up.ts`, `take` and `whyNoFirm` |
| 3 | **Still open.** Production's settings still say billing is off, so an unpaid firm is refused in tests only | `venture/product/cloudflare.config.ts` line 111 |
| 4 | Holds. An entry before the month starts never uses the free month | `venture/product/src/billing/gate.ts`, the `"draft"` case |
| 5 | **Still open.** Nothing stops a person typing real details into the chat, and taking an approval back doesn't cut a linked phone. A search of `venture/product/src/channels/` for the firm-approval check found none | `venture/product/src/channels/handle.ts` |
| 6 | Partly open, as on 24 December. The route test still sets the app's identity itself; no signed-in ChatGPT call from end to end was found in step 40's evidence folder | `venture/product/test/mcp/route.test.ts` |
| 7 | Holds, and the line above is out of date: sign-up has been open since 24 December, so "it ships only once sign-up is open" is met. The skill asks before it calls a tool and follows the next step a tool returns | `venture/plugin/skills/get-started/SKILL.md` |
| 8 | Changed since the line above. The founder chose a contact form instead of an address; the support page has it, and says a posting already under way may finish. Deleting is still done by hand, and nothing records a firm's acceptance of separate terms | `venture/product/web/public/support.html` |
| 9 | Holds for the rules tables. The saved guard evidence now lists 27 guards, all caught; Codex counted 14 saved against 18 in the script on 24 December | `venture/docs/listing/claude/rules.md`; [`guards-broken.txt`](../guards-broken.txt) |

**Open after this check:** 3, 5, and the end-to-end part of 6. Codex has not graded the step again.

## Assumed by Claude

- None beyond what each line says.
- For the 25 December table: "holds" means the file reads as the fix describes. It was read, not run.
- Line numbers are those on main at `f09aebf`.
