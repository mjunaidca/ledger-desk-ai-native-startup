# The API

*Drafted by Claude, 24 December 2026. The full description is [`openapi.json`](../../product/docs/openapi.json), made from the code.*

For your firm's own software: practice management, a dashboard, a bot.

## A key

Only the firm's **owner** makes one. It is shown once and we keep only its fingerprint. Send it as `Authorization: Bearer <key>`.

| Scope | May |
| --- | --- |
| Viewer | Read, for the clients named on the key |
| Preparer | The same, and draft entries and start a month |

- **No key can approve, sign, or invite.**
- 60 calls a minute each.
- The clients are fixed when the key is made. Cancelling it works at once.
- The firm comes from the key. There is no field for it.

## Calls

| Call | For |
| --- | --- |
| `GET /api/v1/months/{clientId}/{month}` | Where one month stands |
| `POST /api/v1/tools/month_status`, `what_needs_me`, `list_breaks`, `list_accounts`, `get_workpaper`, `explain_balance`, `ask_books` | Reading |
| `POST /api/v1/tools/draft_entry`, `start_month` | Preparing. A month that has started is not started twice |

A `200` answer can still be a refusal: read `status`, which is `ok` or `refused`. `400` the request is wrong, `401` the key is, `403` this key may not.

## Being told

You can give an address for one event, `close.ready`: a client's month is signed. It carries the client, the month and a link, never an amount or a name. It is signed, sent again when it fails, and has an ID, so you can ignore a second copy.

## Not here yet

An export of everything, account provisioning (SCIM), and a write path into QuickBooks or Xero.

## Assumed by Claude

- None
