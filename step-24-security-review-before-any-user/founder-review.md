# My short review of sign-in, secrets and data handling (step 24)

**This is a short founder review, not a full security check.** I answered one question per area in the chat on 16 December 2026; I did not read the code line by line. The questions are Claude's, the answers are mine, unchanged.

| Area | Question | My answer |
| --- | --- | --- |
| Sign-in | Emails are not checked, so someone holding an invitation link who knows the address could sign up as that person. They can't approve until the owner confirms them. Is that safe enough for one pilot firm? | "THIS IS SAFE AS ITS CLOSED PILOT WE ADD EMAIL SERVICE ONCE WE START" |
| Secrets | Does anyone else use the Mac that holds the staging keys, or is the file copied anywhere, such as a backup? | "only I use this Mac" |
| Data handling | Data can reach Anthropic, Cloudflare, Neon, Intuit, WhatsApp or Telegram, and Claude or ChatGPT. Would you tell a firm's owner that list? | "the list is fine" |

## Notes (Claude's)

- **Sign-in:** the question left out that an impostor could also **read** any client assigned to them. Told to the founder afterwards. Until emails are checked, the owner should phone a new person before assigning a client, and confirm each reviewer by phone or video call. Both are Claude's suggestions; the founder was asked to object if they disagreed and has not.
- **Secrets:** Claude checked the Mac the same day without opening the file: no Time Machine backup is set up, iCloud does not sync Documents, the repo is not in the OneDrive folder, git ignores both keys files, only this user account can read them, and the disk is encrypted.
- **Before the first real client's books:** someone who knows security should read the code.

## Places to open in that fuller review

Claude first prepared eleven questions; the founder asked whether they were essential, and they were cut to the three above. The places are kept for later.

### Sign-in

| # | Open | Question | |
| --- | --- | --- | --- |
| 1 | `venture/product/src/auth/invite-only.ts:23` | Who can make an account? What happens if an invitation link reaches the wrong person? | asked |
| 2 | `venture/product/src/auth/reviewer-check.ts:69` | Who confirms a reviewer, and what must they touch? Would you do this in person or by phone? | |
| 3 | `venture/product/src/auth/passkey-guard.ts:14` | Which changes need a passkey touch? Is one missing from this list? | |
| 4 | `venture/product/src/auth/sign-in-limit.ts:8` | Ten tries in 15 minutes: right for your pilot firm? | |

### Secrets

| # | Open | Question | |
| --- | --- | --- | --- |
| 5 | `venture/product/src/app.ts:55` | Which secrets does the product need, and where does each one live? | |
| 6 | `venture/product/src/worker/close-worker.ts:45` | Where could the AI ever see a secret? Try asking the chat for one. | |
| 7 | `venture/product/evals/redteam/judge.mjs:5` | Which leaks does the red team look for? Which would it miss? | |

### Data handling

| # | Open | Question | |
| --- | --- | --- | --- |
| 8 | `venture/product/src/auth/tenant.ts:18` | Where does the firm come from? Find any place where the request itself could name it. | |
| 9 | `venture/product/src/approval/page.ts:135` | Who can open a receipt? Which checks run before the file is sent? | |
| 10 | `venture/product/src/auth/connector.ts:22` | What does Claude or ChatGPT get to see, and what stops it after a disconnect? | |
| 11 | `venture/docs/privacy-notice.md:22` | Is every company that sees customer data on this list? | |

## Assumed by Claude

- One question per area meets "a human review of sign-in, secrets and data handling" for a step with no real client data. A grader may want more.
