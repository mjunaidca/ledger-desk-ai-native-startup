# Where personal data goes

Step 31, 22 December 2026. The facts were written by Claude from the code. The Action, Why and "If the filter is down" columns are the founder's choices, placed by Claude. **On staging and production since then** (this line said "not on staging or production" until 27 December 2026). The code is `src/privacy/`; the proof is `test/privacy/`.

The five actions:

| Action | What happens |
| --- | --- |
| pass | The text goes as it is |
| mask | Names and numbers are replaced with a label such as `[PRIVATE_PERSON]`, for good |
| mask and restore | They are replaced with numbered labels; our own database keeps the real values, and code puts them back where needed |
| route | The text goes only to a model allowed to see personal data |
| refuse | The text does not go |

## My choices (22 December 2026)

*(Picked by me in groups and placed on the flows by Claude. "Why" names the group; the reasons are in `venture/docs/decision-log.md`.)*

| Group | My choice |
| --- | --- |
| 1. What people type or say, and text receipts, to Claude | Pass names. Mask phone numbers, emails, home addresses, account numbers and passwords |
| 2. What Claude reads from the books | pass |
| 3. Photos, PDFs and voice recordings | pass |
| 4. Answers to the firm's own people and apps | pass |
| 5. Our logs, feedback and test files | mask |
| 6. Live customer data my coding agent sees | refuse (confirmed by me, 22 December 2026) |
| 7. The search index (step 32) | mask |

**If the filter is down:** refuse, and say why, so the person and the AI worker both know the reason (my choice: "b refused with a reason for agent context").

**Which mistake costs more where we hide things:** both the same (my choice: "both"): a private piece that slips through, and a business name or an amount hidden by mistake.

## 1. Text that goes to an AI model

Every flow here goes through our AI Gateway, which is told to keep no copy. Step 29's policy lets Anthropic and Cloudflare's models see all three kinds of data, personal included, and stamps both kinds of work `personal`.

| # | Flow | Personal data it can carry | What the destination does with it | Can a text filter read it? | Action | Why | If the filter is down |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | A person's chat message, from the web, WhatsApp or Telegram, to Claude | Whatever they type: names, phone numbers, account numbers, pay | Claude works out what is asked and picks a tool | Yes | mask all but names | group 1 | refuse, with the reason |
| 2 | A voice note's sound, to Whisper on Cloudflare | Anything said aloud, and the voice | Turns it into words | **No:** it is sound until Whisper has heard it | pass | group 3 | no change: nothing is filtered here |
| 3 | A voice note's words, to Claude (inside the chat message, or when the file is opened) | As flow 1 | As flow 1 | Yes | mask all but names | group 1 | refuse, with the reason |
| 4 | A photo or PDF, to Claude (`open_document`) | Names, addresses, phone numbers, card endings, account numbers, signatures | Claude reads the shop, date, amount and what was bought | **No:** the whole picture or PDF is sent | pass | group 3 | no change: nothing is filtered here |
| 5 | A receipt sent as text, to Claude (`open_document`) | As flow 4 | As flow 4 | Yes | mask all but names | group 1 | refuse, with the reason |
| 6 | What our tools read from the books, to Claude: suppliers, who owes money, entries, bank lines, workpapers | Names of customers, suppliers and subcontractors, some of them people; words in a line's memo | Claude explains, matches, or drafts from it | Yes | pass | group 2 | no change: nothing is filtered here |
| 7 | Questions the worker asked, and people's answers in their own words, to Claude | Names, and why a payment was made | Claude finishes the document the question was about | Yes | mask all but names | group 1 | refuse, with the reason |

Names stay in every flow here, so nothing has to be put back later, and no table of real names is kept anywhere. A voice note's own file and its unmasked words stay in R2 beside each other, as evidence under the firm and client.

## 2. Text that goes to people and other apps

| # | Flow | Personal data it can carry | What the destination does with it | Can a text filter read it? | Action | Why | If the filter is down |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 8 | What our connector returns to Claude or ChatGPT, under the person's own account | As flows 4, 6 and 7, `open_document`'s pictures included | The person reads it; that company keeps it under the person's own account and settings | Text yes, pictures no | pass | group 4 | no change: nothing is filtered here |
| 9 | Our answers sent to WhatsApp or Telegram | Names and amounts in the answer | The person reads it; the platform keeps its copy | Yes | pass | group 4 | no change: nothing is filtered here |
| 10 | The public API, to a firm's own software | Names and amounts, only for the clients on its key | The firm's own system stores it | Yes | pass | group 4 | no change: nothing is filtered here |
| 11 | `close.ready`, `month.ready_to_sign` and the connector's events | None by design: client ID, month, link | Tells the firm's software a month is ready | Yes | pass | group 4 | no change: nothing is filtered here |

## 3. Text that is kept as a side effect

| # | Flow | Personal data it can carry | What the destination does with it | Can a text filter read it? | Action | Why | If the filter is down |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 12 | Our log lines (Workers Logs, at most 7 days) | None by design. Until this step three lines printed an error's own words; now a failed channel message and a failed or skipped deletion print only the error's kind. One still prints the error's words: "Telegram could not be connected", which handles no message | We read them to find faults | Yes | mask | group 5 | no change: the words are never printed, so no filter is needed |
| 13 | Web addresses in Cloudflare's own request log | Firm and client IDs; a signed approval link. No name by design | As above | Yes | mask | group 5 | no change: no text is in an address |
| 14 | AI Gateway's log | Model, cost, time, job number. Copies of questions and answers are switched off | Shows cost and faults | Yes | mask | group 5 | no change: copies are switched off |
| 15 | OpenTelemetry traces | We send none today | Not used | Yes | mask | group 5 | no change: none are sent |
| 16 | The conversation's own storage (Pi Durable) | Everything in flows 1 to 7, for as long as the conversation is kept | Each later message sends the earlier ones to Claude again | Text yes, pictures no | mask all but names | group 1: it keeps what flows 1 to 7 sent | refuse, with the reason |
| 17 | Feedback a person sends about the product | Their words. The tool asks for no names, and the filter and rules check them before the item is kept | The founder reads it each week, on their Mac | Yes | mask | group 5 | refuse, with the reason |

## 4. Text used for building

| # | Flow | Personal data it can carry | What the destination does with it | Can a text filter read it? | Action | Why | If the filter is down |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 18 | Test and eval sets, in public Git | Made-up people only, by rule. `venture/toolkit/privacy-check` looks for emails, phone numbers and account numbers in staged lines; it does not look for names | Anyone can read them, for good | Yes | mask | group 5 | no change: the check before a commit uses the plain rules only |
| 19 | Production data read by the founder's coding agent while fixing a fault | Anything the command prints | Goes to that agent's company | Yes | refuse | group 6, confirmed by me. It is a rule we follow: nothing in the software stops a command that prints production data | no change: nothing is filtered here |

## 5. Not built yet

| Flow | When |
| --- | --- |
| The search index (search by meaning): **mask**, my choice for group 7. `maskDocument` in `src/privacy/clean.ts` hides names too and keeps every line's number; when it can't check a part, the document is not kept | Step 32 |
| The uploaded original of an indexed document, kept unmasked in R2 (`evidence/<firm>/<client>/documents/`): as flow 4's files | Step 32 |
| A person's search question, sent to the embeddings model (bge-m3 on Cloudflare): **mask all but names** (my choice, 22 December 2026: "hide phones, addresses and account numbers but keep names"); if the filter is down, refuse with the reason | Step 32 |
| The second check of a search: the cleaned question and up to ten lines (five masked ones from the client's documents, five from our approved rules) go to Claude Haiku 5.5 through our AI Gateway, to say which lines answer. Same cleaning as the row above; if the filter is down, nothing is sent | Step 32 |
| The worker's experience (`experience`, `experience_items`): the words of a line a reviewer placed. **Mask, names too** (`names_too`, as the search index): built in step 43, on production since 25 December 2026. Only for a firm whose learning is switched on; from any other firm nothing is collected (since 26 December 2026). If the filter is down, nothing is kept that night and the next night tries again | Step 43 |
| The worker's memory (`lesson_candidates`, `memory`): a sentence our own code writes from masked words, an account number and months. Never a model's or a line's own text. The one exception is the judge's short reason, kept in the gate's report: it is masked first, names too, and not kept if the filter is down | Step 43 |
| A way of working proposed for the rulebook (`procedure_drafts`): our own step names, rule numbers and the case files' IDs, which name the firm and the client and stay in the database. The draft document leaves them out. No model is asked. Built 27 December 2026 and on staging and production since that day, where learning is switched off | Step 43 |
| The dream and its judge: the masked words and accounts of a client's recent answers go to Claude through our AI Gateway. Haiku 5.5 proposes and Sonnet 5.5 judges (my choice, 24 December 2026). On production since 25 December 2026; this is sent once a week, only for a client with three finished months. A hidden name is never read as a word. If the filter is down, no dream starts | Step 43 |
| A line's words, looked up among a client's lessons (embeddings model, Cloudflare): masked first, names too, and only when that client has a lesson. If the filter is down, the line is asked about without a suggestion | Step 43 |
| A client's own test cases (`lesson_cases`): a person writes the words, and they are **stored as written**. They are masked, names too, before the gate tries them or a model sees them. If the filter is down, that lesson waits for next week | Step 43 |
| A test case a reviewer types (step 44) goes through our own privacy filter before it is kept. If the filter is down, it is not kept | Step 44 |
| The check of a release (step 31's planted details, every lesson in the release, and the client's own test cases) goes through our own privacy filter and nowhere else. Only counts are kept. If the filter is down, the release is not checked and can't be tried | Step 44 |
| The firm owner's activity log says who approved or took back a lesson, added a test case, or chose a release, with the client's ID or the release's number, never a lesson's words | Step 44 |

Each gets a row and an action before it is built.

## How long the table of real values is kept

No flow is "mask and restore" (my choice, 22 December 2026), so there is no such table. What is masked is hidden for good.

## Assumed by Claude

- The list comes from reading the code on 22 December 2026 (`e984a15`). It was not compared with live logs or traces; the canary tests of this step do that.
- "None by design" repeats what the code says it does, not a test result, except the gateway's setting, which step 29 saw on staging.
- The clients are US trades contractors, so a customer or supplier is often a person or a business named after one.
- Files kept in R2 and rows in Postgres are in `stores.md`, not here: they are where the data belongs, not a flow out of it.
- Group 1's choice covers flow 16, because a conversation keeps what flows 1 to 7 sent.
- Dates and web addresses the filter marks are left in place in group 1; my choice named phone numbers, emails, home addresses, account numbers and passwords.
