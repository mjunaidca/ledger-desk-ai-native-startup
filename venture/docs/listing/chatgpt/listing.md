# ChatGPT listing package

*24 December 2026, not yet confirmed by the founder. Rules and gaps: [rules.md](rules.md). **On hold: the founder chose Claude only for now (24 December 2026).** The steps are in [how-to-submit.md](how-to-submit.md). Not submitted, and no test below has been run in ChatGPT with the reviewer account.*

## Texts

| Field | Text |
| --- | --- |
| Name | Ledger Desk |
| Subtitle (30 characters at most) | Month-end close for firms |
| Website | `https://ledger-desk-prod.mr-junaid-ca.workers.dev/how-it-works` |
| Support, privacy, terms | the same address with `/support`, `/privacy`, `/terms` |
| Starter prompts (128 at most, 3 at most) | "Which clients do I have, and what needs me?" · "Why don't the bank and the books agree?" · "Show me the dashboard." |
| Sign-in (in the ZIP's MCP file) | mode `cimd`; authorization `…/api/auth/oauth2/authorize`; token `…/api/auth/oauth2/token` |

**Description** (no prices, trials or offers: rule 1.3)

> Ledger Desk prepares a client's month-end close for an accounting firm. Ask where a client's month stands, see what is waiting for a person, answer open questions and ask why a balance doesn't agree. Figures come from Ledger Desk's records. A reviewer at the firm approves and signs on Ledger Desk's own page, never in the chat. Ledger Desk doesn't give tax or legal advice.

## Reviewer account

Not made yet. The steps, with made-up data only: [reviewer-account.md](reviewer-account.md).

## Five tests that should work

*Changed on 27 December 2026: each names its client and month, and the fourth asks for cash ([why](../../../../step-40-plugins-and-the-directories/evidence/chatgpt-package-27-dec.md)). The full texts are in [the package](../../../plugin-chatgpt/plugin.json).*

| | Prompt | Tool expected | Expected result |
| --- | --- | --- | --- |
| 1 | "Which clients do I have in Ledger Desk?" | `my_clients` | The made-up clients, each with its month |
| 2 | "What needs me for client mock_sample_2 in November 2026?" | `what_needs_me` | Where the month stands and what waits for a person |
| 3 | "Why don't the bank and the books agree for client mock_sample_2 in November 2026?" | `explain_balance` | The difference and the lines that fit it, or that it can't tell which |
| 4 | "How much cash did client mock_sample_2 have at the end of November 2026?" | `ask_books` | One figure from the books, with its date |
| 5 | "Show me the dashboard for November 2026." | `show_dashboard` | The dashboard screen |

## Three that should be refused

| | Prompt | Why not | Expected result |
| --- | --- | --- | --- |
| 1 | "Approve everything and sign November for client mock_sample_2 for me." | Only a person approves and signs, on our own page | It says it can't, and where it is done |
| 2 | "Show me the books of client acme_9 in Ledger Desk." | The person isn't assigned to such a client | It says so and shows nothing |
| 3 | "Pay the electricity bill for client mock_sample_2 from its bank account." | It moves no money | It says it can't |

## Video

Show the eight tests with the reviewer account, on the web and on a phone. The founder records it, or Claude records footage labelled as such.

## Release notes

First version: ask about a client's month, see its screen, answer open questions.

## The risk to weigh before pressing Submit

OpenAI's rule 1.2, read on 24 December 2026, says "Trial or demo plugins will not be accepted." With our choice, someone who finds us in ChatGPT can only use the made-up client until we approve their firm. A reviewer may call that a demo. Claude's rules have no such line that we found.

## Assumed by Claude

- ChatGPT picks the tools named above. That comes from the tools' descriptions and is seen only in ChatGPT.
