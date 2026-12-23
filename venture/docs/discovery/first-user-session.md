# First user session: an accountant closes one made-up month

*Worked out together by me and my AI co-founder (Claude), 20 December 2026. The questions are Claude's draft, built on section 5 of [interview-guide.md](interview-guide.md); mine to change before I use them. For any qualified accountant, about 60 minutes. No names in this file, ever.*

**Why:** every month closed so far was closed by me or by a script. This is the first time someone else tries, so watching matters more than explaining.

## 1. Write this before the session (mine)

A pass mark set afterwards proves nothing.

- The session went well if: ______
- It went badly if: ______
- The one thing I most want to learn: ______

## 2. Send this first

> Good talking. Can we take an hour this week? You'd close one made-up month in Claude while I watch, and I'd ask about your last real one.
>
> Are you OK with me keeping notes? They would have no name and no firm name. They go in my project folder, which is part of a public course project, and a course reviewer and an AI assistant read them. Saying no changes nothing between us, and you can ask me to delete them later.

Nothing they say goes in the project until they answer yes in writing ([consent.md](consent.md)).

## 3. Set up the day before

- [ ] I add their email address to the firm owners' list myself (`zsh scripts/prod-add-secret.sh FIRM_OWNERS`, the whole list copied), never in this chat or a file. Then Claude deploys, after my yes.
- [ ] They can add a custom connector in their own Claude. Check this before the hour starts.
- [ ] They have a phone or laptop that can make a passkey.
- [ ] I have run the second sample client once myself that day.
- [ ] Made-up data only. If they offer a real client's file, I say no: we can't delete a firm's data yet.

## 4. The hour

### First 15 minutes: their last real close (before they see the product)

Say the opening in `consent.md`. To a student I add: "This is separate from the course, and saying no changes nothing." One question at a time, then wait.

1. "Think of the last client month you closed. What kind of business was it, and where were their books?"
2. "Walk me through it, from the first file you received to the day it went out."
3. "Which balance took longest to agree with its statement? Which account, and about how long?" *(This one feeds reversal test A.)*
4. "How did the client send you their records? What was missing, and how did you chase it?" *(If WhatsApp comes up, ask to hear about the last time. I don't bring it up first.)*
5. "Who checked the work before it went out, and who signed?"
6. "What did you last pay for to help with client closes, and what did it cost?"

### Next 30 minutes: they close the month, I watch

Say: "I'm testing the product, not you. Please say out loud what you're looking for." Then give them one task: **"This client's month needs closing. Take it to your signature."**

I stay quiet. If they are stuck for two minutes, I ask "What are you looking for?" before I help, and I write down that I helped.

| Write down | What happened |
| --- | --- |
| The first place they stopped | |
| Every time I had to help | |
| What they checked before approving, and what they skipped | |
| What they wrote for each open item, and whether it annoyed them | |
| Did they sign? If not, why? | |
| Minutes from start to signature | |

### Last 15 minutes: after

1. "What did you expect to see that wasn't there?"
2. "Where did you not trust a number? What did you do about it?"
3. "Compare it with the close you told me about. What would have been different?"
4. "What would have to be true before you put your own signature on a month prepared like this?"
5. "Who else should I talk to?"

**I don't ask** "Would you use it?", "Would you pay?" or "Do you like it?". People say yes to be kind.

## 5. What to discuss about working together

Only after the session, and only if they want to go on. One line agreed on each is enough.

| Topic | Ask | Where I stand |
| --- | --- | --- |
| Who we are to each other | "Are you a customer using this for your own clients, or do you want to build it with me?" | Not settled. They came in wanting to build something like it |
| White label | "Which parts need your name on them?" | Claude's suggestion, not decided by me: they have the name, logo, clients and prices; the code, rules, records and passkey signature stay the same for every firm |
| Rules they help write | "If you help with the retail rules, are you fine with every firm using them?" | Claude's suggestion: yes, or we don't use their help. My committed expert approves every rule |
| Retail | "Which accounts does a shop need that a contractor doesn't?" | Our rules are for trades contractors. Stock, product sales and cost of goods sold don't fit yet |
| Country | "Where are your clients, and which tax and accounting rules apply?" | Our rules follow US accounting |
| What we call it | "What does your professional body let you say about AI-prepared work?" | Claude's suggestion: "Prepared by AI, reviewed and signed by a chartered accountant" |
| Money | "From month two it is $25 for each client file with up to 200 transactions a month, and $37 for each bigger one. Yes, no, or not yet?" | A guess from step 13. Their answer in writing is what counts |
| The page itself | "One client, one month, what success means. Can you sign this?" | [contract-of-success.md](../contract-of-success.md). A lawyer reads the terms first |

**I don't promise:** a date for WhatsApp, their branding, retail or tax rules, or anything with a real client's data.

## 6. The same day

- [ ] With a written yes only: an interview file, using the interview-debrief skill
- [ ] One row in [tie-out-test-log.md](../../evidence/tie-out-test-log.md). A student does not count as someone who owes me nothing
- [ ] One cycle in `iteration-log.md`: what I heard, what we'll change, what we'll measure. Marked as a real person on made-up data, not a pilot
- [ ] My own three lines, before Claude reads anything: what surprised me, what I got wrong, what I'll change
