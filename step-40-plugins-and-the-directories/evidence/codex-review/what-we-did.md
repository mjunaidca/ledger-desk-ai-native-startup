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

## Assumed by Claude

- None beyond what each line says.
