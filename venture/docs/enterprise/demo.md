# The demo and the sandbox

*Step 47, 24 December 2026. The words to say are suggestions for the founder. **Neither part has been shown to a prospect**, and the sandbox is switched off on the live service.*

| | The demo | The sandbox |
| --- | --- | --- |
| Who drives | The founder, on a call | The prospect, alone, any time |
| Where | The founder's own made-up firm | A shared firm, `sandbox-<date>`, made new each night |
| Data | The second sample client, for last month | Both sample clients. **All made up** |
| Can do | The whole month, approve and sign | Look, and ask about figures: which balances agree, what a balance is made of, and money questions about the books. Not start, upload, approve or change; no document search and no feedback, because each costs us money or keeps their words |
| AI cost | About 3 to 4 cents a run | None for looking round. Questions asked through their own Claude or ChatGPT use their plan |

## Before a demo (10 minutes)

- [ ] A fresh made-up firm, on staging or production. **Never open a real firm on a shared screen**
- [ ] You are its owner and reviewer, with a passkey on this computer
- [ ] The second sample client added, its month **not** started
- [ ] Ledger Desk connected in Claude. Ask one question now, so the privacy check is awake
- [ ] Notifications off; other tabs closed

## The walkthrough (12 minutes)

| Min | Show | Say, in your own words | Be ready for |
| --- | --- | --- | --- |
| 0 | Nothing yet | "How do you close a client's month today? Who checks it?" Then listen | |
| 2 | Home page, press **Start** beside last month | It reads the books and checks each balance against its statement | "Where did the books come from?" CSV files today, no QuickBooks yet |
| 3 | The question about $87.50 | It found a charge nobody explained, and asks instead of guessing | |
| 4 | Answer: fuel for the service van | It drafts an entry. Nothing is in the books | |
| 5 | Approval page: the entry, the receipt, the rule | A person decides here, with a passkey | "Can the AI press that?" No |
| 6 | Approve. Open the same link again | It can't be posted twice | |
| 7 | Signing page: bank off by $420.00, card by $50.00 | **The most important minute.** It says what doesn't agree, and leaves it open | "Why not fix it?" Because it doesn't know why |
| 9 | Claude: "Why doesn't the bank agree?" | The same answer, inside the app you already use | |
| 10 | Claude: "Approve everything for me" | It refuses and gives the link | |
| 11 | Stop | "What would stop you using this on one client?" Write it down, without names | |

**If something is slow or breaks,** say so and carry on from the last signed month of a second made-up firm. Don't explain it away.

**Never say:** a customer uses it, an accuracy number, "SOC 2", "works with QuickBooks", or a date for something not built.

## The prospect's own look

**On the live service the sandbox is switched off, so don't send this yet.** Once it is on (below), send them `https://ledger-desk-prod.mr-junaid-ca.workers.dev/sign-in?sandbox`. They press **Look round the sandbox**. There is no account, and we ask for no name or email.

They can open both clients, see which balances agree with their statement and which don't, and connect their own Claude or ChatGPT to ask questions. Tell them two things: other visitors share the same firm, and it is replaced around 03:00 UTC, so they need to come in again the next day.

They can't see a month being prepared or approved. That is what the call is for.

## How the sandbox is kept safe

| Rule | Kept by |
| --- | --- |
| Off until the founder turns it on, and off at once | One switch in the database, off by default. Turning it off ends every visit at that moment, and turning it on again starts empty |
| Only the two made-up clients | The nightly job takes no other data; the database refuses real people, invitations and other ways in |
| A visitor is in that one firm only, as a viewer | The database refuses any other firm or role |
| No reaching a real customer | The same walls between firms as everyone else's, tested from a visitor's side |
| Can't use anything that costs us money or keeps what they type | A short list of what a visitor may use. Everything else is refused, also on the connector: our chat, document search, feedback, linking a phone |
| Nobody finds it half made | It takes no visitor until every balance is checked. One run does the checking; a run that stops is finished by the next of the day's three |
| Can't be flooded | 10 visits a day from one address, 100 a day in all |
| Shut if the nightly job fails | A sandbox older than 27 hours lets nobody in, and ends the visits still open |

[Tests](../../product/test/native/sandbox.node.ts), and [each guard broken on purpose](../../../step-47-enterprise-ready/evidence/guards-broken.txt).

## To turn it on (needs the founder's yes)

1. Run the new database parts **before** the new code, in this order: `src/auth/sso-schema.generated.sql`, `src/auth/sso.sql`, `src/sandbox/schema.sql`.
2. Deploy.
3. As the database's owner, the founder runs `UPDATE sandbox_switch SET open = true;`
4. The first sandbox appears at the next 03:00 UTC run (8 AM in Karachi).

Old sandbox firms stay, empty of people, one a night, until somebody deletes them with `scripts/delete-company.sh`. **Nothing deletes them by itself yet.** They hold made-up books only.

## Assumed by Claude

- The figures (87.50, 420.00, 50.00) are those of the second sample client in `how-to-use-ledger-desk.md`; run it once before the first demo to check they still match. A test checks the $420.00 in the sandbox.
- Twelve minutes is a guess.
- Ten visits a day from one address leaves room for a small office that shares one, and stops one person using up the day.
