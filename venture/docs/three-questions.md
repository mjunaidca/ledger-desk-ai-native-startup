# Three questions

*Step 51, 24 December 2026, brought up to date on 26 December. Drafted by Claude. Demo Day opens with this page, so the founder should be able to say each answer without reading it.*

## 1. What did we build?

**A Universal AI Application.** Ledger Desk prepares one client's month for an accounting firm: it drafts missing entries, [checks twelve balances](scope.md), and lists what is missing or doesn't agree. A person at the firm approves and signs. The same product works on its own site and inside Claude and ChatGPT.

Evidence: [the five tests](universal-ai-application.md), [the live product](https://ledger-desk-prod.mr-junaid-ca.workers.dev/) on made-up books.

## 2. How did we build it?

**With durable AI Workers, MCP Apps and the three governed systems of record: KSoR knows, SSoR tracks, DSoR acts.**

| Part | What it is in Ledger Desk | Evidence |
| --- | --- | --- |
| Durable AI Workers | A month waits for a person and goes on after a crash, in tests | [month on staging](../../step-29-the-worker-platform/evidence/staging/month-2026-12-21.txt), [crash tests](../../step-19-workers-delegate-workflows-execute/NOTES.md) |
| MCP Apps | Screens in Claude and ChatGPT for a client's month and for all clients | [how they look](../../step-38-generative-ui/evidence/apps-look.md) |
| KSoR knows | The accountant's 143 rule documents, cited by version | [index](../ksor/knowledge/index.md) |
| SSoR tracks | One case file for each client month; nothing in it is overwritten | [architecture](../product/docs/architecture.md) |
| DSoR acts | One door to the books. It checks who is asking and records its decision before it answers | [architecture](../product/docs/architecture.md) |

## 3. How did we enter an established market?

**The PPP strategy: the Piggyback Protocol Pivot.** The honest answer is that we have a route and have **not entered yet**.

| | What we planned | What happened |
| --- | --- | --- |
| **Piggyback** | Reach firms inside the AI apps they use, on books they already keep ([route chosen 11 December](vertical-decision.md)) | The connector works in Claude and ChatGPT. It is in no directory yet: the listing was submitted to Claude's directory on 25 December and is in review. The plugin is not submitted, and ChatGPT is on hold ([step 40](../../step-40-plugins-and-the-directories/NOTES.md)) |
| **Protocol** | One contract, with an adapter for each system | Our own ledger works. A spreadsheet export can be read, and we can't write back to it. The QuickBooks adapter passed all 17 shared checks in Intuit's practice companies, on one run ([runs](../../step-45-your-moat/evidence/sandbox/README.md)); it is switched off, with no page to connect it ([integration audit](integration-audit.md)) |
| **Pivot** | Move to independence when the evidence says so | **Not now.** We stay inside QuickBooks and the AI apps until set numbers are met. Claude proposed the numbers and the founder agreed to them on 25 December ([pivot triggers](moat.md#pivot-triggers)) |

**The channel's numbers:** 132 firms written to, 117 trades owners and 15 accounting practices, with different messages. 0 replies, 0 customers, no cost per customer ([channel](channel.md), [funnel](funnel.md)). The owners' messages asked about late payments and didn't offer Ledger Desk.

## Assumed by Claude

- The three answers in bold use the academy's own wording on purpose.
- (26 December 2026) That the directory listing is still in review rests on the record of 25 December; Claude did not look in the directory again.
