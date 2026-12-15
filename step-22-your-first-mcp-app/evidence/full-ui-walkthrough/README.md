# Full UI walkthrough in Claude (staging, 15 December 2026, 09:06 to 09:09 UTC)

Footage captured by Claude in Muhammad's Chrome, on staging version d1e927fa, signed in as the made-up preparer, made-up client madeup-hvac-4.

| # | File | What it shows |
| --- | --- | --- |
| 1 | `1-front-page-your-clients.jpg` | `my_clients` opens the front page: one client card with "Open December 2026"; Claude says one line |
| 2 | `2-month-screen-inline-lands-on-tasks.jpg` | `what_needs_me` opens the month screen inline; the strip counts 1 to answer, 4 waiting, 0 apart |
| 3 | `3-month-screen-expanded-question-card.jpg` | The same screen expanded to the side pane: the question card with "Use the suggestion" and an answer box; Claude's text under it is one short summary |
| 4 | `4-review-view-notes-and-first-cards.jpg` | Review view from the strip: notes on what still waits and who may approve, "0 of 4 checked", entry cards with Looks right / Question it |
| 5 | `5-review-view-all-four-entries-duplicate-warning.jpg` | All four entries, prop_162 flagged as a possible duplicate of prop_157; footer "Nothing is approved, posted or signed on this screen." |
| 6 | `6-progress-view-no-balance-apart.jpg` | Progress view: "No balance is apart." |
| 7 | `7-approval-page-on-our-site.jpg` | The approval page on our own site (React, strict CSP), refusing a made-up link in words |

Not shown: clicking "Open December 2026" on the front page. Claude asks the person to allow a screen's message ("the app's words, not yours"), and that prompt is the person's to answer, so the month was opened by a typed request instead. Marks are not shown saved: this connector is signed in as a preparer, and only a reviewer keeps marks.

## Assumed by Claude

- The screenshots are of the side pane at Chrome's current window size; nothing was edited.
