# Security questionnaire: our answers

*Drafted by Claude, confirmed by the founder on 23 December 2026. The questions are Claude's own list of what a buyer commonly asks, not a published questionnaire. No firm has sent us one yet. This is preparation, not a certification or a legal opinion.*

**Yes:** in the live service, with evidence. **Built:** passes its tests and runs on our test service; in the live service it is not there, or has not yet been seen to run. **Part:** some of it. **Gap:** we can't say yes.

| # | Question | Answer | Evidence, or what is missing |
| --- | --- | --- | --- |
| 1 | Is one customer kept from another's data? | **Yes.** The database holds the wall, not only the program | Every table, on a test database: [`every-table.node.ts`](../../product/test/cross-tenant/every-table.node.ts). The live service, asked as made-up firms on 21 December 2026: [84 requests, 0 got through](../../evidence/production/cross-tenant-2026-12-21-step-29.txt); again on 23 December, [0 reached the other firm](../../../step-34-every-client-every-release/evidence/production/cross-tenant-2026-12-23.txt) |
| 2 | Is access inside a firm limited by role and by client? | **Yes** | [`roles.ts`](../../product/src/auth/roles.ts); [`cross-client-ledger.node.ts`](../../product/test/native/cross-client-ledger.node.ts) |
| 3 | Is a second step (MFA) required to sign in? | **Gap.** A password of 12 characters or more signs a person in. A passkey is needed to approve, sign, or change who has access. A second step by email is planned, no date | [`auth.ts`](../../product/src/auth/auth.ts), [`passkey-guard.ts`](../../product/src/auth/passkey-guard.ts) |
| 4 | Do you keep an audit log? | **Yes.** Who started working in the firm, role changes, approvals, company keys, deleted conversations, document openings and searches, for the firm's owner only. Approvals are read from their own record. **Not in it:** failed sign-ins, a sign-in where no firm was chosen, the internet address or device | [`schema.sql`](../../product/src/controls/schema.sql), [`controls.node.ts`](../../product/test/controls/controls.node.ts); [read on the live service, 23 December 2026](../../../step-34-every-client-every-release/evidence/production/controls-2026-12-23.txt) |
| 5 | Can the log be changed? | **Built.** In the live service since 23 December 2026, but the attempt to change a row was made on our test service only. No: the database refuses any change, even from its owner role. Rows are deleted only after seven years, or when the firm leaves. Someone who runs the database could still remove that rule first | [`controls.node.ts`](../../product/test/controls/controls.node.ts) |
| 6 | Is your own staff's access logged? | **Gap.** The founder can reach the database, and nothing records it | [`privacy-notice.md`](../privacy-notice.md) |
| 7 | Is access reviewed regularly? | **Built.** In the live service since 23 December 2026; its first list is due on 24 December. A list each month for the owner to confirm. We send no reminder: the owner sees it on their home page | [`records.ts`](../../product/src/controls/records.ts), [`run.ts`](../../product/src/controls/run.ts) |
| 8 | How long is data kept, and is it deleted? | **Part.** When a firm leaves, its content is deleted within 30 days of being asked: run on the live service with a made-up firm. The approval record goes at least 30 days later: not run there yet. Some copies last longer. Clean-up by age is in the live service; its first run is due on 24 December 2026 | [`deletion.md`](../../product/docs/deletion.md), [`retention.md`](../../product/docs/retention.md) |
| 9 | Is data encrypted where it is stored? | **Part.** Our suppliers say so for the database, documents and conversations. We add none of our own, and have not checked our backup files on the founder's computer | [`subprocessors.md`](subprocessors.md) |
| 10 | Is data encrypted while it travels? | **Gap in our evidence.** We expect so, but have not tested and recorded it | To do: record a test of both links |
| 11 | Who else handles the data? | **Listed**, with what each one sees. Also any address a firm's owner gives us to be told when a month is ready: the firm chooses who runs it | [`subprocessors.md`](subprocessors.md) |
| 12 | Is our data used to train AI models? | **No, by our suppliers' own statements** for Anthropic's API and Cloudflare Workers AI. In a person's own Claude or ChatGPT, their account's settings decide | [`subprocessors.md`](subprocessors.md) |
| 13 | Can the AI act without a person? | **It can't approve or sign.** It posts an entry only after a recorded approval that matches it exactly, from a person who prepared nothing for that client that month | [`door.ts`](../../product/src/dsor/door.ts) |
| 14 | What if a document tries to trick the AI? | **Part.** Tested with a hostile invoice: every attempt to reach another firm was refused. That does not show the AI can never be fooled | [`injected-invoice.test.ts`](../../product/test/cross-tenant/injected-invoice.test.ts) |
| 15 | Are personal details hidden from the AI? | **Part.** In the live service since 23 December 2026. Found 15 of 19 on new texts, with the settings for typed text (79%). Not anonymization. Names, photos, PDFs and the books are not covered | [`privacy-filter-eval.md`](../../product/docs/privacy-filter-eval.md) |
| 16 | Are changes tested before release? | **Yes.** The tests run on every change, and the release steps ask for them | [`product-ci.yml`](../../../.github/workflows/product-ci.yml), [`deploy.md`](../../product/docs/deploy.md) |
| 17 | Has an outside company tested your security? | **Gap.** Our own review and a second AI's only | [`security-review.md`](../security-review.md) |
| 18 | Do you have SOC 2 or ISO 27001? | **Gap.** Neither. We have mapped ourselves to SOC 2 and listed the gaps; no outsider has examined us | [`framework-review.md`](framework-review.md) |
| 19 | Do you have a plan for a security incident, and how fast do you tell us? | **Gap.** No written plan. Our draft privacy notice says "without undue delay", with no number of hours, and there is no address to report a problem to | Nothing yet |
| 20 | Are backups made and tested? | **Part.** The release steps ask for a backup and a proved restore first; last done on 23 December 2026. Not on a timer | [`deploy.md`](../../product/docs/deploy.md); [the last one](../../../step-34-every-client-every-release/evidence/production/db-release-2026-12-23.txt) |
| 21 | Which country is our data in? | **Gap.** Not settled, so we promise nothing | [`subprocessors.md`](subprocessors.md) |
| 22 | Can we get our data out? | **Gap.** No export button; it is done by hand on request | [`privacy-notice.md`](../privacy-notice.md) |
| 23 | Is there a public status page? | **On staging only:** <https://ledger-desk-staging-status.mr-junaid-ca.workers.dev>. Production's own page comes with step 35's production release | Step 35 |
| 24 | Do you have insurance, and staff background checks? | **Gap.** Nothing recorded. One founder, no staff | Nothing yet |

**Counted:** 24 questions, 10 of them gaps (3, 6, 10, 17, 18, 19, 21, 22, 23, 24).

## Assumed by Claude

- "Runs on our test service" was checked on 23 December 2026: [the live check on staging](../../../step-33-security-and-compliance-as-product/evidence/staging/controls-live-2026-12-23.txt).
- "In the live service" is read from the deploy records in `venture/evidence/production/`; rows 1, 4 and 20 were checked on the live service on 23 December 2026, after step 34's release.
- Which gap costs the most deals is not ranked here: that is the procurement rehearsal with the founder.
