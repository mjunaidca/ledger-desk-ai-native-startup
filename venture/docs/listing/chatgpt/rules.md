# ChatGPT's directory: its rules, and where Ledger Desk stands

*Rules read by Claude on 24 December 2026. The founder has to read them too: the step asks for it. "Meets" below comes from reading our code and notes; nothing has been submitted.*

Sources, opened that day: [plugin guidelines](https://developers.openai.com/apps-sdk/app-submission-guidelines), [upload and submit your plugin](https://learn.chatgpt.com/docs/submit-plugins). OpenAI now calls every submission a plugin, uploaded as a ZIP, with the connector inside it.

| Rule | Ledger Desk today | State |
| --- | --- | --- |
| No selling of digital services in the app, directly or through free-then-pay offers. The app may say a feature isn't in the person's plan and link to a page that describes plans. **It may not link to a page where they pay, subscribe or upgrade** (5.1) | In ChatGPT a refusal says only that the plan doesn't cover a new month: no price, page or address. Tested; not seen in ChatGPT itself | Built |
| The listing says nothing about price, free trials or offers (1.3) | [Drafted](listing.md) without any | Meets, as drafted |
| No trial or demo plugins (1.2) | No real firm uses the product yet, and production takes no real client data until a lawyer has read the privacy notice | **Risk** |
| Published by a verified person or business (2.1) | Founder to confirm | Ask |
| Published privacy policy with data types, purposes, recipients, how long kept, and choices (4) | Written for the made-up client; not live. The founder chose no lawyer until real books | Waits for the release |
| Public website, support, privacy and terms addresses | All four written, on staging; not on production. Support has a contact form | **Gap** |
| Reviewer account that works at once, with sample data and no code, email link or second step | Sign-in is by password, so this is possible. Approving needs a passkey, which a reviewer won't have; no tool approves, so it should not block them | To make and try |
| Proof that we control the server's address | The server can answer with OpenAI's word; the word comes at submission | Built |
| Read-only, destructive and open-world marks set on every tool (6.3) | All three are set. Whether each is right is still to be checked | Check |
| No card data, health data, government IDs or passwords collected (4.2) | Receipts and bank papers may hold some. The filter covers typed words and text receipts, not photos and PDFs | **Risk** |
| Works on desktop and on phones | Seen in ChatGPT on the web. Not seen on a phone | To do |
| Exactly five tests that should work and three that should be refused, and a video | Tests drafted, not run in ChatGPT. No video | To do |

## The step and this rule pull apart

The step's README asks that an unpaid firm's call "returns the payment link". Claude's rules, as read on the same day, don't forbid that. OpenAI's do. So the two apps get different words for the same refusal: the server refuses in both, and in ChatGPT it says only that the firm's plan doesn't cover a new month.

## Assumed by Claude

- Our billing page counts as a page that starts a purchase, because the owner agrees to the price there.
- "None of the four is published" comes from searching our web pages' code, not from looking for pages elsewhere.
