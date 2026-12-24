**Done when** (my choice from three wordings Claude offered, 24 December 2026): Done when the plugin installs and both commands work for a made-up firm, an unpaid firm gets no paid work in 10 of 10 tries, and both directories have our submission.

*My first wording, the same day: "Package skills, commands and a connector as a versioned plugin. Prepare a listing package that meets each directory's rules on design, privacy and testing. Take a customer through setup, administrator approval and an update. And keep the paid value on your server."*

# Step 40 notes

## Before the build (my answers, 24 December 2026)

**Main decision, first pick:** Claude and ChatGPT, as soon as the packages are ready. "this means we make all public pages as well". **Final pick:** the same. "we submit now and that is all". The options and Claude's argument are in the [decision log](../venture/docs/decision-log.md).

**What stays free:** the sample client and a firm's first signed month, as today.

**What could go wrong** (spelling fixed only):

| My worry | What the reviews and the walk-through found |
| --- | --- |
| "You submit and miss something" | It nearly happened: Codex found that a typed owner's email would have opened real books, two people at the same moment could pass the limit, and the rules tables were out of date (Claude's log) |
| "Getting live takes time" | |
| "We don't know how to rank or show value to customers who land on their own" | |

## Where it stands (Claude's log, 24 December 2026)

| Part of the step | Now |
| --- | --- |
| Both directories' rules | Read by Claude on 24 December: [Claude](../venture/docs/listing/claude/rules.md), [ChatGPT](../venture/docs/listing/chatgpt/rules.md) |
| Plugin | [First version](../venture/plugin/) with a `get-started` skill that walks a new person through one month, two commands and the connector. `claude plugin validate` passes. It still names the privacy page as missing. Tried on staging in Claude Code on 24 December, from a folder on this computer: it installs, and [both commands and the skill work](evidence/staging/plugin.md) for made-up firms |
| Shared skill in the plugin | Step 39 is merged. Waits for the expert's approval |
| Paid check | Unpaid firms are refused by the server in both apps ([tests](../venture/product/test/api/billing.test.ts)). In ChatGPT the refusal carries no payment link, because its rules forbid one. The step asks for the link; Claude's app still gets it. [One test](../venture/product/test/billing/every-tool.node.ts) calls every tool ten times as an unpaid firm (no month started, nothing drafted) and once as the same firm after it paid (both work). It is a test with a made-up firm on this computer, not yet a try with the installed plugin |
| Open sign-up, made-up client only | On for staging and production since 24 December ([production deploy](evidence/production-deploy.txt), and [84 of 84 checks that one firm can't reach another's data](../venture/evidence/production/cross-tenant-2026-12-24.txt)). Opening a new account was tried on staging only. [A stranger went from sign-up to a signed month](evidence/staging/stranger-one-month.txt), and [a second firm and real books were refused](evidence/staging/stranger-refused.txt) |
| Public pages | Four [pages](../venture/product/web/public/), live on production. Support has a contact form, the founder's pick on 24 December instead of an email address; he reads its messages with `node scripts/support-inbox.mjs` |
| New guards taken out on purpose | [27 of 27 made a test fail](evidence/guards-broken.txt) |
| Four deliverables | [`distribution.md`](../venture/docs/distribution.md) |
| Listing texts, customer setup | Drafted: [Claude](../venture/docs/listing/claude/listing.md), [ChatGPT](../venture/docs/listing/chatgpt/listing.md), [setup](../venture/docs/customer-setup.md). Walked through on staging in part. No screenshots or video yet |
| Second review | Codex gave 4 out of 10. [What it found](evidence/codex-review/round-1.md) and [what we did](evidence/codex-review/what-we-did.md) |
| Billing on production | Off. Until it is on, an unpaid firm is refused in tests only, so the 10 of 10 in my "Done when" can't be shown live |
| Submitted | No. The Claude form was filled in on 24 December and not sent: it asks me to confirm that our tool descriptions hold no instructions to the AI, and the live ones do. [The fix](../venture/docs/listing/claude/rules.md) is built and has to go live first. My "Done when" counts our submission, not their approval: "we just submit, not wait to be approved" (24 December, spelling fixed only). Claude goes first; the sentence asks for ChatGPT too |
| How to submit to ChatGPT | [Step by step](../venture/docs/listing/chatgpt/how-to-submit.md) |

**Staging:** version `d4caeec5` since 24 December 2026, with step 39 and the contact form. Two made-up messages sent at the same moment both arrived, and one sent from another website was refused. Earlier the same day it was `f2315347`. The version before it was `d4bc9139` (step 39). The screens inside the AI apps are byte for byte step 38's, so step 38's looks in the three apps were carried over, not repeated.

## Practice

Practice: 7 of 11 (1 B, C · 2 D · 3 B · 4 C · 5 D · 6 A · 7 B · 8 A · 9 A · 10 A · 11 C)

Missed, all Domain 4 (4.11): 1 (the answer is A, C), 9 (D), 10 (C) and 11 (A). Re-read Key concepts and What you will build.

## Reflection

- What I learned: Packaging was the easy part. Letting strangers in safely was the work.
- What was hard, and how I got past it: I wanted both at once. I chose Claude first and kept a guide for ChatGPT.
- What I will learn next on my own: By 10 January 2027 I will watch 3 people try the setup skill and note where each one stops.

*(Picked by me from Claude's options, 24 December 2026.)*

## Assumed by Claude

- "1b c" means both B and C were chosen for question 1.
