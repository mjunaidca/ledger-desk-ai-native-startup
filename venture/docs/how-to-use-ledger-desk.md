# How to use Ledger Desk: who does what, from the start of a month to its signature

Written from what Ledger Desk really did on staging on 18 December 2026, when a made-up firm ("Made-up Test Firm 2", then again as "Made-up Test Firm 3") closed a made-up client's month (`mock_sample_2`, November 2026) from start to signature. The run's own record is `step-24-security-review-before-any-user/evidence/staging-deploy/e2e-2026-12-18-firm2.txt`; what each person was shown is in `step-24-security-review-before-any-user/evidence/walkthrough/what-each-person-sees.md`, with a screenshot of each home page. Everything here is made up: no real firm, client or person.

## The four people in a firm

Each person has one account and, in each firm, one role or more: an owner who works alone is also the firm's reviewer (see **Working alone**). Every answer in Claude or ChatGPT says "Signed in as <roles> at <firm>." (for example "owner and reviewer") and, when the roles do not do something, who does. Ledger Desk's home page says "Working as <roles> at <firm>."

| Role | What they do | What they never do |
| --- | --- | --- |
| **Owner** (or **admin**) | Creates the firm, invites people and gives each a role, confirms each reviewer (after checking with them in person or by phone), adds a client, sees what the firm's AI work has cost this month | Start a month, approve or sign, unless they are also a reviewer. On the home page there is no Start button for them; it says "Months are started by a preparer or reviewer." |
| **Preparer** | Starts the month, answers the worker's questions (in the chat in Claude or ChatGPT), sends documents | Approve or sign. A preparer who opens the reviewer's link is told "This link was made for another reviewer." |
| **Reviewer** | Approves entries and signs the balances, each with their own passkey on Ledger Desk's page. May also report facts: an expense, a receipt, an answer to the worker's question (since 18 December 2026) | Prepare an entry in a month they review (rule 0.3.1). The AI is the preparer of what it drafts, also from what a reviewer reported, and each entry says who reported it. |
| **Client contact** | Sends bills and receipts, asks how the month stands | Anything else |

Ledger Desk's AI worker is the fifth member, one per client: it reads the books, proves the balances, drafts entries and asks questions. It never approves or signs.

## Setting up a firm (once)

1. **Owner:** sign up on Ledger Desk's page, then **Create firm (you become its owner)**. On staging, only addresses on the firm-owner list can do this.
2. **Owner:** add a passkey (**Your passkeys**). Inviting, confirming and approving all need a touch.
3. **Owner:** for each person, **Invite someone to this firm**: type their address, pick the role, press **Invite as … (touch your passkey)**, and send them the invitation link yourself.
4. **Each person:** open the link, create an account, press **Accept invitation**.
5. **Reviewer:** add a passkey.
6. **Owner:** meet or call the reviewer, ask "is this your account, and did you add a passkey on <the date shown>?", then **They said yes: confirm (touch your passkey)**. Until then the reviewer cannot approve or sign.
7. **Owner, in Claude or ChatGPT:** "Add the sample client" (or "the second sample client", which has a month with something to approve). Everyone already in the firm who prepares or reviews is assigned to it, so invite people first.

## Working alone (a firm of one)

The founder's decision of 18 December 2026. One person is the firm's owner and its reviewer; the AI still prepares every entry.

1. **Owner:** create the firm and add a passkey, as in steps 1 and 2 above.
2. **Owner:** on the home page, under **Your reviewers**, press **I also review and sign (touch your passkey)**. You are now owner and reviewer, and the home page says "You: self-confirmed reviewer".
3. **Owner, in Claude or ChatGPT:** add the sample client, start the month, answer the worker's questions and tell it about expenses. The AI drafts each entry from what you reported.
4. **Owner, on Ledger Desk's page:** approve and sign, each with a passkey touch.

What is different from a firm with a second person:

- Nobody else checked that this account and passkey are yours, so everything you approve or sign says "self-confirmed reviewer", and the month ends "signed by a self-confirmed reviewer with N open items".
- Each entry on the approval page says who reported it.
- No email tells you that your account was made a reviewer: Ledger Desk sends no email. Your home page shows it (`security-review.md`, F-31).
- Run once on staging on 18 December 2026 as "Made-up Solo Firm 1" (made-up owner, the second sample client): the owner made themselves a reviewer, started November, answered the worker's question, approved the drafted move and signed, all alone; the month ended "signed by a self-confirmed reviewer with 2 open items" in 135 seconds, for $0.030951 in model calls (`step-24-security-review-before-any-user/evidence/staging-deploy/solo-2026-12-18.txt`).
- Open question for the expert: does approving an entry the AI drafted from what you yourself reported meet rule 0.3.1 (`product/spec.md`, Still open)? Nothing in the code holds solo firms back meanwhile; it is checked again before the first pilot in step 26.

## One month, from start to signature

As it happened on staging, with times from the run's start:

| Time | Who | What they do | What Ledger Desk does |
| --- | --- | --- | --- |
| 8 s | Owner | Tries to start the month | Refuses: "Your role cannot do this." |
| 10 s | **Preparer** | Presses **Start 2026-11** on the home page (or asks in the chat) | Starts the month: reads the books, proves the balances against the statements (two do not agree: bank −420.00, card 50.00), and finds a card charge of 87.50 sitting in a holding account |
| 48 s | **Preparer** | Answers the worker's question in the chat: "Fuel for the service van, the receipt from Sample Fuel Stop shows it" | Drafts the entry that moves 87.50 from the holding account to the fuel account (rule D3.16; 62100 Vehicle fuel since 19 December 2026, when the sample's chart was matched to the rulebook; this run used the old sample's 51100 "Fuel"), with the receipt as evidence, and waits for the reviewer. Nothing is posted. |
| 104 s | Preparer | Opens the reviewer's approval link | Refuses: "This link was made for another reviewer." |
| 118 s | **Reviewer** | Opens the approval page, reads the entry and the receipt, presses **Approve** and touches their passkey | Records the approval as the reviewer's, then posts the entry to the books |
| 123 s | Reviewer | Opens the same link again | "This link was already used, or the month has moved on." Nothing is approved twice. |
| 149 s | **Reviewer** | Opens the signing page and signs the 10 balances that agree, with a passkey touch | Records the signature as the reviewer's |
| 160 s | – | – | The month ends "signed with 2 open items": the two balances that do not agree are handed over as breaks for the firm to explain; no entry is made to hide them. (The words are from the run on "Made-up Test Firm 5", `e2e-2026-12-18-firm5.txt`; the firm-2 run said "finished".) |

Where each person sees what needs them:

- **In Claude or ChatGPT:** ask "What needs me for mock_sample_2 in November?" The month screen shows the questions, the entries waiting and what to sign. Questions are answered in the chat.
- **On Ledger Desk's home page:** each client's month, where it stands, and the page that waits for you (approve or sign).
- **Approving and signing only happen on Ledger Desk's own page**, with your own passkey, never by typing in a chat.

## What it costs

The firm's owner can see this month's AI cost against its budget (`/api/v1/spending`, owner or admin, added on 18 December 2026). The month above, run again in "Made-up Test Firm 3", cost **$0.031426** in model calls: $0.00 before the run, $0.031426 after, out of the firm's $1.00 monthly budget (the firm's own count at the model's list price, `step-24-security-review-before-any-user/evidence/staging-deploy/e2e-2026-12-18-firm3.txt`). That run passed every check in 117 seconds.

## Known gaps (18 December 2026)

- **A question still open at signing.** The reviewer may sign before the preparer answers. Then the holding account's balance is not signed: it is handed over as an open item, with the question and the amount, and the other balances are signed. The month ends "signed with N open items", and every place that shows the month says so: the home page, the month screen, `what_needs_me`, and the job's status in Claude or ChatGPT. Founder's decision, 18 December 2026; the expert is asked to confirm (decision log). *Since 20 December 2026* the reviewer must also write what happens to each open item, and the Sign button stays off until they have.
- **A client contact cannot yet be given a client** from any page, so a client contact sees no month.
- **A one-person firm** (one person who reports facts and approves) waits for the expert's answer to the 0.3.1 question; see the decision log, 18 December 2026.

Assumed by Claude:
- The times are from one run on staging; a real month waits on people, so its steps are hours or days apart.
- "Owner" here includes an admin: they have the same rights in the role table, except that only the owner confirms reviewers.
