# Inside ChatGPT, on staging (15 December 2026)

Version fb05c9ca on `ledger-desk-staging`. Claude added the custom MCP server "Ledger Desk (staging)" in the founder's ChatGPT, with the founder's leave given in chat on 14 December 2026 at 22:57 UTC, and allowed it on Ledger Desk's own screen for the firm MJS. Made-up data only. Screenshots are full browser frames.

| Asked | Answer | Verdict |
| --- | --- | --- |
| What needs me for madeup-hvac-4 in December 2026? (`1-what-needs-me.png`, also `../../chatgpt.png`) | Four waiting entries, prop_162 a possible duplicate of prop_157, one voice note unread, no approval link open, nothing posted | Right: the same list Claude gave |
| Why doesn't the bank agree for madeup-hvac-5 in November 2026? (`2-why-not-agree.png`) | Books 17,830.40, statement 18,550.40, difference -420.00; two lines fit, L1 and L1-again, "Parts" on 3 November, both cleared; it can't say which one is the extra; check the statement first | Right: it names the real lines and does not guess |

## What went wrong first

The first connection (14 December, 23:03 UTC) expired by the time of the first question (00:34 UTC) before the first question: ChatGPT showed "connection has expired" (`0-expired-after-15-minutes.png`). Our sign-in gives a 15-minute token, and ChatGPT had asked for scope `ledger` only, so it got no refresh token. Claude deleted that ChatGPT app and added it again with `offline_access` in its base scopes (ChatGPT's own Advanced OAuth settings); the sign-in then asked for `offline_access ledger`. Our authorization server already lists `offline_access`; our resource metadata lists only `ledger`, as the MCP guidance says it should. OpenAI's help says a provider should advertise `offline_access` in its discovery data: [Connecting custom MCP servers in ChatGPT](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt), and [MCP authorization tutorial](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/authorization). A customer adding us by hand would hit the same expiry; the fix on our side is a step for the connector guide, not code.

## Renewal checked

At 00:54 UTC, about 20 minutes after the second sign-in, ChatGPT asked again and got the same list with no reconnect (`3-after-renewal.png`).

## The fix in the product (15 December 2026, version 2eba5279)

Muhammad's answer: the 15-minute logout is ours to fix ("our session shall be long, with access and refresh tokens, where refresh renews"). Since version 2eba5279 our sign-in adds `offline_access` itself when an app asks for `ledger`, so a connection renews whatever the app asks for, and the Allow screen says it stays connected until it is removed or unused for 30 days. Test first: `test/mcp/sign-in.test.ts` ("an app that asks only for ledger still gets a refresh token"), red before the change, green after. Claude then deleted the ChatGPT app and added it again with ChatGPT's default settings (no base scopes): ChatGPT received a refresh token at 01:56 UTC, and at 02:13 UTC, after that first token's 15 minutes, it answered again with no reconnect (`6-renewed-default-settings.png`).

| Asked (after the fix) | Answer | Verdict |
| --- | --- | --- |
| Why doesn't the bank agree for madeup-hvac-4 in November 2026? (`4-wrong-month-statement.png`) | The only statement is dated 30 December, so it was not used; send November's | Right: the "I don't know without the right document" answer |
| What needs me for madeup-hvac-1? (`5-unassigned-client-refused.png`) | Refused: this account is assigned only to madeup-hvac-4 | Right: the assignment check, live |

## Not shown yet

- A receipt turned into a new draft inside ChatGPT.
- Which of L1 and L1-again is the extra one: the test material gives the lines no supplier, and our "recorded twice" check needs one, so the answer stays "two lines fit". Honest, but weaker than it could be.

## Assumed by Claude

- The ChatGPT account in the founder's Chrome is his own, and adding a staging connector to it is covered by his 22:57 UTC message.
