# After the Codex review: fixes seen live (staging de7d9167, 15 December 2026, 09:19 to 09:21 UTC)

Footage captured by Claude, made-up client madeup-hvac-4, signed in as the made-up preparer.

| File | What it shows | Codex finding |
| --- | --- | --- |
| `1-claude-cards-show-every-account-line.jpg` | Each entry card in Claude now shows its memo and every account line, debit and credit | High: the approval page hid the account lines |
| `2-claude-listed-the-items-again-under-the-screen.jpg` | This time Claude listed every item again under the screen, though the result asks for one line. The note at the top worked at 08:29 and 09:07 UTC; it did not hold here. Not fixed: it is the host model's choice | (seen live, not a Codex finding) |
| `3-reject-link-says-reject.jpg` | Our approval page with a reject link: the button says "Reject with your passkey" (the link is made up, so it is refused) | High: a reject could read as an approval |
| `4-unknown-decision-offers-nothing.jpg` | An address with a decision we do not know: "This link does not say what to decide. Nothing was changed." and the passkey button stays off | High (same) |

The month now shows 0 things to answer: q_324 was answered before 09:20 UTC. Claude did not answer it in this session.

## Assumed by Claude

- A real approval link with entries was not opened: none was open for this month.
