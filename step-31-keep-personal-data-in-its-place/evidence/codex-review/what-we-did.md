# What was done about each Codex finding (22 December 2026, by Claude)

| # | Finding | What was done |
| --- | --- | --- |
| 1 | A question the worker keeps can quote a phone number from a photo | Fixed: the question's three texts are checked before it is kept; test added |
| 2 | A redirect could carry the words to another address | Fixed: redirects are never followed; test added |
| 3 | A wrong service that answers "nothing found" is believed | Not fixed. A working filter can also miss something, so no reply can prove a text is clean. The address is this computer or our own container only |
| 4 | "Call 555 0142" was not found; a password written like an amount stays | First part fixed with a rule. Second part kept: an amount must stay, or the books are wrong |
| 5 | A voice note was refused after it was kept, and the reply said nothing was done | Fixed: it is checked before anything is kept. The same delivery is not retried; the person is asked to send it again |
| 6 | "account 51000 450" was hidden whole | Fixed: a chart code and an amount beside it stay |
| 7 | When a receipt could not be checked, only the AI was told | Fixed: the person is told too |
| 8 | Answers kept before this step are not checked | Not fixed: both databases hold made-up data only. To do before a real firm if any old answer is kept |
| 9 | No test noticed the web chat's check being taken out of the app; no test of a filter that hangs | Fixed: both added, and the first is in the break-on-purpose run |
| 10 | The pre-commit check let some real-looking numbers pass as made-up | Fixed: only the reserved 555-01xx numbers and four published test cards pass |
| 11 | "Refuse" for the coding agent is a rule, not a lock | Said so in `personal-data-flows.md`. No lock is built |
| 12 | "Met for addresses" was not true on its own (6 of 9) | Fixed in the report |
| 13 | Notes unfinished, not committed, fork behind the academy | The founder's part, at close |

## Assumed by Claude

- Findings 3 and 8 are safe to leave until a real firm's text arrives, because everything is made up today.
