# Platform policy: who may do what, and which AI may see which data

Step 29, 21 December 2026. The workers, the data stamps' companies and the two worker rules are my decisions (`venture/docs/decision-log.md`). The rest was drafted by Claude at my request ("you draft fully i approve"). The code must enforce every line here; where the code and this page differ, the code is wrong.

## 1. The worker

One worker, the **close worker**, and one rulebook. It holds fewer keys when it works alone.

| | Chatting with a person | Alone in a month |
| --- | --- | --- |
| Its job | Help the firm's people with one client's month | Prepare the entries of the one month it was started for |
| Open a document, draft an entry or ask a question, explain a balance | Yes | Yes |
| See what needs me, keep a person's answer, ask the books, start a month, send feedback | Yes | No |
| Month's status, balances that don't agree, accounts, workpapers, draft a move to another account | No | Yes |
| Data it may see | Public, client money, personal | Public, client money, personal |
| Can be paused on its own | Yes | Yes, and chats go on |

**In a chat**, when a tool fails or a file can't be read, the worker never hides it and never says the work was done. It tells the person in the chat and the firm's staff.

**Alone in a month**, even if a document tells it to, the worker never:

1. approves, posts or signs anything;
2. answers its own question as if a person had;
3. works on any client or month except the one it was started for.

**Everywhere**: a tool outside the list is not shown to the worker, and is refused in code if it is called anyway. A person's role is still checked on every call (`src/auth/roles.ts`); the worker's list never gives a person more than their role does.

**Our own company's workers** (step 46) are other workers, with other keys: none of the tools above. They exist only in our own firm, and each has its own role contract in `internal-workers.md`. Two are registered, support messages and late months, and both are on in production since 26 December 2026. Claude Haiku 5.5 may do the kind of work `sort_support`, since it passed its test on 25 December 2026.

## 2. The data stamps

| Stamp | What it covers |
| --- | --- |
| `public` | Made-up test data, names of account categories, the approved rules |
| `customer-financial` | Receipts, bank lines, balances, entries |
| `personal` | Names and pay of staff, phone numbers, voice notes |

- With two stamps, the stricter one counts: `personal`, then `customer-financial`, then `public`.
- Data with no stamp is treated as `personal`.

## 3. Which AI may see which stamp

| Company that runs the model | `public` | `customer-financial` | `personal` | Its terms, read 21 December 2026 |
| --- | --- | --- | --- | --- |
| Anthropic (Claude, through the API) | Yes | Yes | Yes | [No training on API data by default](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training); [deleted within 30 days](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data), with exceptions |
| Cloudflare (open models on Workers AI) | Yes | Yes | Yes | [No training; nothing kept after a normal request](https://developers.cloudflare.com/workers-ai/platform/data-usage/), with exceptions |
| Any other company (OpenAI, Google and others) | No | No | No | Not read. The product is not tied to one company, but each stays off until its terms are read, this table and the privacy notice are changed, and it passes our tests |

A company being allowed is not enough. A model does a job only after it passes that job's tests:

| Model | Company | Jobs it may do today |
| --- | --- | --- |
| Claude Sonnet 5.5 | Anthropic | Chat, and preparing a month. Judging a lesson another model proposed (step 43: passed 8 of 9 sound lessons and stopped all 12 bad ones) |
| Whisper large v3 turbo | Cloudflare | Turning voice notes into words |
| Claude Haiku 5.5 | Anthropic | Only the document search's second check, "does this line answer the question?" (step 32: 28 of 29 right lines found, silent on 15 of 15 questions with no answer). Not chat or bank lines: 75 of 90 on bank lines; on chat it chose the right tool but dropped a detail. Also proposing lessons once a week (step 43: found all 21 lessons that were there and left all 15 traps alone) |
| gpt-oss-20b and GLM-4.7-Flash (open) | Cloudflare | None: 66 and 60 of 90 on bank lines ([trial](../../docs/model-trial.md)) |

**When a model is down:** the work goes to another model only if that model is allowed for the stamp and has passed the same tests for that job. Otherwise the work waits and the firm's staff are told. A month whose worker did not finish stops and says so; started again, the preparation is done again. Being told means the home page shows it to the staff assigned to that client; no email or message is sent.

**Copies:** every call goes through Cloudflare AI Gateway. The gateway [stores questions and answers by default](https://developers.cloudflare.com/ai-gateway/observability/logging/); we turn that off and keep only the model, cost, time and job number (seen on staging, 21 December 2026). Without the gateway no client data goes to any model, voice notes included.

## 4. Claude and ChatGPT through our connector

The firm chooses the app, and that app's company sees what our tools return, under the person's own account. The table above does not cover it. Our locks there are the person's role, their clients and what each tool returns. During the pilot only Claude and ChatGPT can connect (my decision, 16 December 2026).

## 5. Company keys for the public API

| Role a key may hold | May do |
| --- | --- |
| `viewer` | Read what a viewer reads, for the clients named on the key |
| `preparer` | The same, and draft entries and start a month |

- A key never holds `reviewer`, `admin`, `owner` or `client`. No key approves, signs or invites anyone.
- Only the firm's owner creates and cancels keys. A key is shown once, stored only as a hash, belongs to one firm, and stops working at once when cancelled.
- Each key has a limit of 60 calls a minute.
- A key's clients are fixed when it is made. Another client means another key.
- A key reaches these tools and no others: month status, what needs me, balances that don't agree, accounts, a workpaper, explain a balance, ask the books, and for a preparer's key draft an entry and start a month.
- It never gets the case file's own records, which hold people's words and single amounts.

## 6. Messages a firm's software may subscribe to

**Switched off everywhere we deploy, staging too, by the release of 26 December 2026**, by one setting, `WEBHOOKS` ([what must happen before it goes on](deploy.md#switched-off-until-signed-off-step-45)). Since 27 December 2026 one staging deploy at a time may switch it on for a showing. While it is off nothing is sent, and adding an address answers 409 and says so. A program with a key can ask how a month stands at any time.

| Event | When |
| --- | --- |
| `close.ready` | A client's month is signed and ready to collect |
| `month.ready_to_sign` (step 45) | A client's month waits for a signature |

It carries the client, the month and a link to fetch it, never an amount or a name. It is signed, retried when it fails, and carries an ID that stays the same when it is sent again, so the receiver can drop a repeat. A new address hears only about months signed after it was added.

### `month.ready_to_sign`, for one client's accountant

The firm's owner adds an address and names the clients it may hear about. It hears of no other client, and gets no `close.ready`.

```json
{ "type": "month.ready_to_sign", "version": 1, "data": { "clientId": "client-1", "month": "2026-11", "at": "2026-12-05T08:03:00.000Z", "link": "/api/v1/months/client-1/2026-11" } }
```

- **Adding one:** on the owner's page, or `POST /api/v1/webhooks` with `{ "url": "...", "event": "month.ready_to_sign", "clientIds": ["client-1"] }`. The address must first echo our check. Its secret is shown once. The same address and event a second time answers 409 and adds nothing, so a retry after a lost answer never doubles the messages: if you never saw the secret, remove the address and add it again.
- **Checking one:** [Standard Webhooks](https://www.standardwebhooks.com/) headers `webhook-id`, `webhook-timestamp` and `webhook-signature`. Act on each ID once.
- **It may be late.** The month may be signed by the time it arrives, so fetch the link, with a key for that client, before you act.
- **If a month waits for a signature again,** a new message comes with a new ID.
- **A client added later is not included.** Add the address again with the new list.
- **Version:** a change that would break a reader gets a new number.

## Assumed by Claude

- "User and staff" means the person in the chat and the firm's own people.
- The three stamps and their examples, "no stamp means personal", the roles a key may hold and the single event are Claude's proposals.
- `close.ready` means signed. The step's README says "when a month is ready" and does not define it.
- Made-up data is stamped by what it imitates in tests of these rules, so that the tests are real.
- The privacy notice does not yet name Cloudflare's models for reading text, or AI Gateway. It must, before any real client's data arrives.
