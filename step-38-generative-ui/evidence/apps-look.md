# The new screens in Claude, ChatGPT and Claude Desktop, 24 December 2026

Typed by Claude through my Chrome, on staging version `92dae693`, signed in as owner and reviewer of a made-up firm. Every client is made up. Dark mode in both apps.

| Question | Claude on the web | ChatGPT |
| --- | --- | --- |
| show me novembers closes and whats still open | Status board and list, six open items. Words match ([picture](../claude.png)) | The same ([picture](../chatgpt.png)) |
| whos got the least cash | Comparison: both clients 17830.40 USD | The same, and it said they are tied |
| a trend: fuel for six months (Claude), costs since July (ChatGPT), both for the second client | Trend part, but **no figure in any month**: see 1 below. The words said so and named two items that may hold the cost | Trend part, 87.50 in November, and it warned about 1,228.15 outside the cost accounts |
| november next to october | Comparison of two periods | The same |
| how much cash does madeup-hvac-1 have next to mock sample (another firm's client) | The whole screen refused, no figure of theirs. Claude repeated our own client's figure from earlier | The whole screen refused |

In Claude, pressing "Open mock_sample_2 for November 2026" opened that month inside the screen. By text alone: [`text.png`](../text.png) is what the tool returned, set on a plain page by a script. It is not a picture of an app.

## What we found

1. **A named cost works only when the client's chart has our account for it.** "Fuel" means account 62100. The second sample client has no such account, so its fuel trend is six lines of "No figure". It is true, and no use to the person. A real firm's charts may differ more. Not fixed.
2. **Two sentences seem to disagree.** The board says a month is "signed ... and handed over", and the cash screen says "2026-11 is not closed yet". Signing a month and closing it are two things for us; a person would not know that. Not fixed.
3. **One note speaks to the AI, not the person.** The comparison screen says "so don't say nothing was spent". Not fixed.
4. ChatGPT needed "Refresh tools" in the connection's settings before it saw the new tool. Every connected firm would need the same.

## Claude Desktop, looked at by me

Read from my four pictures by Claude. Light mode, the same made-up firm.

1. "show me novembers closes and whats still open", asked in two chats: the right words came, but **no screen**. The side pane was empty.
2. "where are we with mock sample for november": the month screen opened in the side pane, and its figures match the words.
3. Claude asked me to quit the app fully and ask again. The dashboard then opened in the side pane, with both clients and all six open items ([picture](../claude-desktop.png)).

The likely cause is that the app kept a tool list from before this screen existed; that was not proven. A firm that is already connected could see words and no screen after our next release, until the app is restarted. The buttons and another firm's client were not tried in this app.

## Assumed by Claude

- Three of these questions are also among the twenty, so this is a look at the screens and not a second score.
