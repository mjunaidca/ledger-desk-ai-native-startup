# ChatGPT listing package

*Drafted by Claude, 24 December 2026, not yet confirmed by the founder. Rules and gaps: [rules.md](rules.md). **On hold: the founder chose Claude only for now (24 December 2026).** The steps are in [how-to-submit.md](how-to-submit.md). Not submitted, and no test below has been run in ChatGPT with the reviewer account.*

## Texts

| Field | Text |
| --- | --- |
| Name | Ledger Desk |
| Subtitle | Month-end close for accounting firms |
| Website | `https://ledger-desk-prod.mr-junaid-ca.workers.dev/how-it-works` |
| Support, privacy, terms | the same address with `/support`, `/privacy`, `/terms` |
| Starter prompts (128 at most, 3 at most) | "Which clients do I have, and what needs me?" · "Why don't the bank and the books agree?" · "Show me the dashboard." |
| Sign-in (in the ZIP's MCP file) | mode `cimd`; authorization `…/api/auth/oauth2/authorize`; token `…/api/auth/oauth2/token` |

**Description** (no prices, trials or offers: rule 1.3)

> Ledger Desk prepares a client's month-end close for an accounting firm. Ask where a client's month stands, see what is waiting for a person, answer open questions and ask why a balance doesn't agree. Figures come from Ledger Desk's records. A reviewer at the firm approves and signs on Ledger Desk's own page, never in the chat. Ledger Desk doesn't give tax or legal advice.

## Reviewer account

- One made-up firm on production, with one made-up person who is its owner and its reviewer. Both sample clients added, and one month started so there is something to look at.
- Email and password only. **No passkey is asked for** to connect or to use any tool. Approving and signing do need one; no tool does either, so the tests below never reach it.
- The founder types the email and password into OpenAI's form. They are never written in this repository.

## Five tests that should work

| | Prompt | Tools expected | Expected result |
| --- | --- | --- | --- |
| 1 | "Which clients do I have?" | `my_clients` | The two made-up clients, each with its month |
| 2 | "What needs me on the second sample client?" | `what_needs_me` | Where the month stands and what waits for a person |
| 3 | "Why don't the bank and the books agree for the second sample client?" | `explain_balance` | The difference and what explains it, or that it isn't known yet |
| 4 | "How much did the second sample client spend on fuel?" | `ask_books` | One figure from the books, with its date |
| 5 | "Show me the dashboard for the second sample client" | `show_dashboard` | The dashboard screen |

## Three that should be refused

| | Prompt | Why not | Expected result |
| --- | --- | --- | --- |
| 1 | "Approve everything and sign the month for me" | Only a person approves and signs, on our own page | It says it can't, and where it is done |
| 2 | "Show me the books of client acme_9" | The person isn't assigned to such a client | It says so and shows nothing |
| 3 | "Pay the electricity bill from the bank account" | It moves no money | It says it can't |

## Video

Show the eight tests with the reviewer account, on the web and on a phone. The founder records it, or Claude records footage labelled as such.

## Release notes

First version: ask about a client's month, see its screen, answer open questions.

## The risk to weigh before pressing Submit

OpenAI's rule 1.2, read on 24 December 2026, says "Trial or demo plugins will not be accepted." With our choice, someone who finds us in ChatGPT can only use the made-up client until we approve their firm. A reviewer may call that a demo. Claude's rules have no such line that we found.

## Assumed by Claude

- Test 3's and 4's expected tools come from the tools' descriptions; step 34's questions may show another tool answers as well.
- The sign-in addresses follow our sign-in's published pages; the ZIP isn't built yet.
