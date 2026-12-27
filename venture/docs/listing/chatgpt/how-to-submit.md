# How to submit Ledger Desk to ChatGPT

*24 December 2026, from OpenAI's [submission guide](https://developers.openai.com/plugins/deploy/submission), opened that day. Nobody here has walked these screens yet, so a button may read differently. The founder chose Claude only for now; this page is for when that changes. Texts to paste: [listing.md](listing.md). Rules: [rules.md](rules.md).*

One directory serves ChatGPT and Codex. You submit on **platform.openai.com**, OpenAI's site for developers, not inside ChatGPT.

## Before you start

| Needed | Who | Now |
| --- | --- | --- |
| An OpenAI Platform organization you own | Founder | Not checked |
| Your identity (or a company) verified under [organization settings](https://platform.openai.com/settings/organization/general). The directory shows that name | Founder | Not done, as far as we know |
| Whether a free ChatGPT plan is enough | | **Not known.** The guide names the Platform organization and its verification, not a ChatGPT plan. Trying our connector in ChatGPT beforehand may need a paid plan |
| The four public pages live, with a way to reach us | Claude deploys on the founder's yes | Live on production, with a contact form (looked at on 27 December 2026) |
| Open sign-up on, on production | Claude, on the founder's yes | On since 24 December 2026 |
| A reviewer account with an email and password only, with made-up data | Claude prepares it, founder keeps the password | Not made. [Steps](reviewer-account.md) |
| The ZIP: listing details, our server's address and its sign-in settings, icons, eight tests | Claude | Built and checked against OpenAI's written limits: [the package](../../../plugin-chatgpt/README.md). It still needs the video's address and the countries |
| A short video of the tests, at a web address | Founder, or footage by Claude labelled as such | Not made |

## The steps

1. **Upload.** Open [platform.openai.com/plugins](https://platform.openai.com/plugins), choose **Upload new or existing plugin**, pick your verified **Developer identity**, then **Upload plugin** and the ZIP. The server must be in this first ZIP: it can't be added later to a plugin that began without one.
2. **Read the checks.** Under **Metadata & Skills**, wait for them to finish. If something is wrong, press **Copy issues** and give the text to Claude. Upload the corrected ZIP.
3. **Connect our server.** Under **MCPs**, select it and press **Connect**. OpenAI shows a word that proves the address is ours. Claude puts it in the server's settings and it is served at `/.well-known/openai-apps-challenge`. Then sign in with the reviewer account.
4. **Read the scan of our tools.** Fix what it finds on our side, then press **Rescan**.
5. **Fill in the review details.** The reviewer's email and password go straight into OpenAI's form, typed by you, never in this chat or in Git. Check the five tests that should work, the three that should be refused, the video address and the release notes.
6. **Submit for review.** Write the date in step 40's `NOTES.md`. Only one review can run at a time.
7. **If refused,** the email says why. Fix and send a corrected ZIP, or reply to that email to appeal.
8. **If approved,** nothing is public until you press **Publish plugin**.

## After it is live

- A change to our tools at the same address is scanned daily and goes live once it passes. A changed or new tool that fails is held back.
- A change to the texts, icons or skills needs a new ZIP and a new review.

## The one thing most likely to get us refused

Rule 1.2 says "Trial or demo plugins will not be accepted." A stranger who finds us can use only the made-up client until you approve their firm. Two ways to lower the risk: approve a firm quickly enough that real use is normal, or wait until firms can bring their own books without your approval. Neither is decided.

## Assumed by Claude

- One person can verify as an individual and publish under their own name; the guide says so, but which countries and papers it accepts wasn't read.
- "May need a paid plan" to try the connector in ChatGPT is a guess, to check before that day.
