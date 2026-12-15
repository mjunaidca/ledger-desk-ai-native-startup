# Live spike, 15 December 2026 (06:40 to 06:50 UTC)

The smallest MCP App screen on `what_needs_me`, deployed to staging (Worker version `ef9ed114-2e5e-4955-9f6b-b186384ad0f4`) before the journey was designed, to learn what the hosts give a screen (my risk 3: test live early).

| File | What it shows |
| --- | --- |
| `1-claude-screen.jpg` | Claude rendered our screen inside the chat, from `ui://ledger-desk/month.html`, with the made-up client `madeup-hvac-4`, November 2026 |
| `2-claude-host-facts.jpg` | The screen's own footer: host Claude, theme light, display mode inline, open-link yes, calls to our tools yes. Claude also wrote its own text answer under the screen |
| `3-chatgpt-no-screen-yet.jpg` | ChatGPT, same question, same connector: no screen; it answered from the text alone (in dark theme). The likely cause: ChatGPT still holds the tool list from step 21, without the screen link. Not yet checked |

What we learned:
- The screen bundle is 439 KB, most of it the SDK and React. A size budget is needed before the real screens.
- Claude shows the screen and then its own text summary below it, so the screen and the text answer are read together.
- The text answer behind the screen already works where no screen is shown (ChatGPT, image 3).

## Assumed by Claude

- That the Refresh button's call reached our server; the screen showed the same content after it, and no error. The Worker log was not checked.
- The ChatGPT cause above is a guess until the connector is refreshed.
