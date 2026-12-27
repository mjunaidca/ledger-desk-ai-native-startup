# Integration audit: what customers have built on us

*Step 45, 24 December 2026. Drafted by Claude from this repo's records, confirmed by the founder, 26 December 2026.*

> **Nobody has built anything on Ledger Desk, because there are 0 customers.** No real firm has started a month ([PMF verdict](pmf-verdict.md)). So nobody depends on us, and switching away costs nobody anything.

## Today

| Customer segment | Customers | Reports they rely on | Processes started by our events | People trained on our screens | Cost to switch |
| --- | --- | --- | --- | --- | --- |
| Accounting firms | 0 | 0 | 0 | 0 | None |
| Trades owners | 0 | 0 | 0 | 0 | None |

**Not counted:** the rehearsal firms on production and staging. AI or we ourselves ran them.

## What there is to build on

Built and tested is not the same as used.

| What | Built in | Used by a real firm |
| --- | --- | --- |
| Public API with a company key: read a month, draft an entry | Step 29 | 0 |
| `close.ready`: tells the firm's own software that a month is signed | Step 29 | 0 |
| Connector and screens in Claude and ChatGPT | Steps 21 to 23, 38 | 0 |
| `month.ready_to_sign`: tells one client's accountant that a month waits for a signature | Step 45, on production since 26 December 2026 and switched off there | 0 |
| QuickBooks Online adapter: we work in the books the client already has | Step 45. The shared contract passes on our own fake, and all 17 checks passed in Intuit's sandbox (the last 4 on 26 December 2026, before one later check was added). Switched off, with no page to connect | 0 |

## The integration built in this step: `month.ready_to_sign`

**Built, documented and tested. Switched off everywhere we deploy, staging too, by the release of 26 December 2026**, with every other webhook, because a notice whose answer is lost is sent again and we know of nobody who uses one yet. *(27 December 2026: switched on for one test on staging only, where one reached our own test receiver ([the run](../evidence/staging-2026-12-27/webhook-3.txt)), and off again.)* [What must happen before it goes on](../product/docs/deploy.md#switched-off-until-signed-off-step-45).

The firm's owner adds an address for one client's accountant and names the clients it may hear about. When one of those months waits for a signature, we post a signed message there.

| Promise | How it is kept |
| --- | --- |
| Only its own clients | The clients are checked when the address is added and again for each message |
| Only its own firm | Addresses and months are read inside one firm |
| Signed | Standard Webhooks, with a secret of its own, shown once |
| A repeat can be told | The same message keeps its ID when it is sent again. We may send one twice, so **the receiver must keep the IDs it has acted on and drop a repeat.** We can't promise that for it |
| Ends when removed | The address is looked up again before every message. One already on its way at that moment still arrives |
| Versioned | `version: 1` in the message; a breaking change gets a new number |
| Nothing private | Client ID, month, time and a link. No amount and no name |

It is documented in [`openapi.json`](../product/docs/openapi.json) and [`platform-policy.md`](../product/docs/platform-policy.md#6-messages-a-firms-software-may-subscribe-to). Tests: `product/test/cross-tenant/ready-to-sign.test.ts`.

**The case against it:** nobody asked for it. It is the step's own example. It becomes evidence of a moat only when a firm points something real at it.

## What would create a switching cost, and what wouldn't

*Claude's view, to be tested on the first firms.*

| | Would it hold a firm? |
| --- | --- |
| Signed months with their evidence, kept over time | Possibly. But the firm can export them, by our own promise, so leaving stays easy |
| A client's answers and settings, learned over months | Possibly. A rival would have to ask again |
| The message above, wired into a firm's own task list | A little. Another tool can send a message too |
| The QuickBooks adapter | No. It makes starting easier and leaving easier: the books stay in QuickBooks |

## What to ask the first firm

1. What would you have to do by hand again if Ledger Desk stopped tomorrow?
2. The last time you changed a tool, what took longest?
3. Who else sees something that comes from us, and what do they do with it?

## Assumed by Claude

- "Customer" means a real firm that has started a client month. There is none.
- The accountant in the step's example is anyone outside the firm's own Ledger Desk seats who signs, or waits for a signature.
