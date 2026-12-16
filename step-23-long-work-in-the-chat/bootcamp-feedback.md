# Step 23: bootcamp feedback

| Date | What happened (logged by Claude) | What I learned |
| --- | --- | --- |
| 16 Dec 2026 | Muhammad's first pick was to let a firm allow signing in the chat, because "Out UI is soo bad". Claude argued that an AI app can answer a form or pass a code itself, so the model could sign for the firm. Muhammad asked for Claude's final pick and accepted C with "ok": a chat yes to start a month, approval and signing on the passkey page. | |
| 16 Dec 2026 | Claude web declared the 2026 revision with Tasks and forms. It showed our confirmation as a real form, then refused our task result as an "unsupported result type": the Tasks schema wants the task fields flat. No test could have shown that; a live run did. | |
| 16 Dec 2026 | ChatGPT declares no Tasks, forms or Events. It turned our code fallback into its own "Allow ChatGPT to use Ledger Desk?" prompt, with the code as "shared data". It called `events/list` but never subscribed, so the step's webhook could only be proven in tests. | |
| 16 Dec 2026 | Where an app has no form, the code goes to the model, and Claude Code's connector passed it back itself. A chat confirmation shows intent; it is not proof a person said yes. | |
| 16 Dec 2026 | The Codex review found that a poll's cursor, pointing at the last row of the firm, named another client's month. Tenant isolation can leak through a cursor as well as through data. | |

## Assumed by Claude

- The rows are Claude's log; the right-hand column is Muhammad's to fill.
