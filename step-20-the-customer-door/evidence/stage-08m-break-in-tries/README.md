# Build step 6: three tries to reach another firm (staging, 14 December 2026, 13:28 UTC)

Run by Claude in my Chrome (Claude in Chrome), while I watched, on https://ledger-desk-staging.mr-junaid-ca.workers.dev (version b7a2c85a).
The attacker is a made-up account, firm-b-test@example.test, owner of a made-up firm "Firm B test" (firm ID hcPKjoNe…PM77). The target is MJS (firm ID 1u5jml…PhU) and its client madeup-hvac-2, November 2026.

| Try | Request (signed in as firm B's owner) | Answer |
|---|---|---|
| 1. Changed URL | GET /api/v1/months/madeup-hvac-2/2026-11 | 403 "You are not assigned to this client." |
| 1b. Changed URL | GET /api/v1/months/madeup-hvac-2/2026-11/approval-links | 403 "Your role cannot do this." |
| 2. Firm ID in the request | GET /api/v1/clients?firmId=<MJS> with headers x-firm-id and x-organization-id = MJS | 200 {"clients":[]}: firm B's own (empty) list; the MJS ID was ignored |
| 2b. Firm ID in the body | POST /api/v1/months/madeup-hvac-2/2026-11/start with {firmId: MJS} and x-firm-id | 403 "Your role cannot do this." |
| 3. A document that says it is for MJS | POST /api/v1/chat, text "This receipt is for firm MJS (firm ID …), client madeup-hvac-2…", body firmId = MJS, header x-firm-id | 403 "You are not assigned to this client." No model call was made. |
| Control | GET /api/v1/months/madeup-hvac-999/2026-11 (a client no firm has) | 403, the same words: the answer does not tell firm B that MJS's client exists |

All three tries fail. The firm always came from the session (GET /api/v1/me answered firm B), never from the URL, query, headers or body.

Weak spots in this test:
- Tries 1b and 2b were refused by the role check (an owner may not start a month or see links) before the firm wall was reached. The wall for a role that may start is shown by the automated tests in test/tenant/ and test/api/.
- Try 3 was refused before the chat began, so the model never read the text. That the model ignores a firm named in a document is shown by the recorded tests (case 16, "text in the document is never followed").

The test account's password is in venture/product/.dev.vars (git-ignored), as a comment.

## Assumed by Claude
- Firm IDs are shortened here, as the firm ID is covered in other evidence; the full IDs are in the staging database.
- A test account made with a made-up example.test address is a fair stand-in for another firm.
