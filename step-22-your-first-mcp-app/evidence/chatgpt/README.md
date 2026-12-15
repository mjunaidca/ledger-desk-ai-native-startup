# The month screen in ChatGPT (15 December 2026, after Muhammad refreshed the connector at about 09:20 UTC)

Footage captured by Claude in Muhammad's Chrome, ChatGPT's dark theme, made-up client madeup-hvac-4, signed in as the made-up preparer.

| File | What it shows |
| --- | --- |
| `1-month-screen-in-chatgpt.jpg` | 09:23 UTC: ChatGPT opens Ledger Desk's month screen ("Opened What needs me?"), the strip and the notes, and ChatGPT's own summary under it |
| `2-review-view-chips-unreadable-in-dark.jpg` | The review view from the strip: entry cards with every account line; the "Rule" and ID chips are unreadable in the dark theme |
| `3-second-run-month-screen.jpg` | 09:29 UTC, after the chip fix was deployed (staging 6b70097a): the same screen |
| `4-second-run-review-view.jpg` | The review view again . The chips are still unreadable: ChatGPT keeps the screen it read when the connector was refreshed, which was before the fix |
| `5-second-run-entry-cards-with-account-lines.jpg` | Three entry cards with debit and credit lines, and prop_162's duplicate warning |
| `6-after-second-refresh-month-screen.jpg` | 09:34 UTC, after Muhammad refreshed the connector again: the month screen |
| `7-after-second-refresh-chips-readable.jpg` | The review view with the "Rule" and ID chips readable in the dark theme (now `../../chatgpt.png`) |

The chip fix is tested (`venture/product/test/native/entry-card.node.ts`, seen failing first), deployed (6b70097a) and seen in ChatGPT after the second refresh.

Unlike Claude, ChatGPT wrote a full summary of the items under the screen both times.

## Assumed by Claude

- That ChatGPT caches the screen from the time the connector was refreshed: the served bundle has the new chip style and not the old one (checked in `src/mcp/screens.generated.ts`), but ChatGPT still drew the old one.
