**Done when:** no firm's sign-on lets anyone into another firm, the sandbox renews itself every night on staging, every service promise links to a measurement, and the status board opens in under 3 seconds for three clients. *(Picked by me on 26 December 2026, a and b together.)*

*(Beside the words "every night", by Claude: one real night has been seen, on 27 December: the new sandbox was there at 03:01 UTC, with nothing moved. Before that, on 26 December I decided to close the step with the time adjusted, so on staging the sandbox was given yesterday's date, and a run by Cloudflare's own scheduler, at an extra time added that day, renewed it at 09:51 UTC. What that shows and what it doesn't: [the test](evidence/sandbox-renewal-staging.md).)*

# Step 47 notes

**Production:** https://ledger-desk-prod.mr-junaid-ca.workers.dev · **Staging:** https://ledger-desk-staging.mr-junaid-ca.workers.dev

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.** *(24 to 26 December 2026.)*

## Before the build (mine)

**Main decision:** A, the growing practice. My reason: accounting firms are already our buyer. *(The pick is mine, 25 December 2026. The reason was picked on 26 December, after the build.)* My first words, Claude's argument against it and my final pick are in the [decision log](../venture/docs/decision-log.md).

**Things that could go wrong:** nobody that size comes. *(Picked by me on 26 December 2026, after the build. The step asks for three; I named one.)*

The options, as they were shown without a recommendation, are in [options-for-the-founder.md](../venture/docs/enterprise/options-for-the-founder.md).

## Where it stands (table begun on 24 December 2026, last changed on 28 December)

| The step asks | Now |
| --- | --- |
| Gap analysis for three accounts, no names | [Drafted](../venture/docs/enterprise/gap-analysis.md) from public rules and one public buyer's requirements. **It should also rest on talks with larger prospects. There have been none** |
| Customer documentation | [Eight pages](../venture/docs/product/README.md), drafted, each claim checked by Claude against the code or an earlier record |
| Support playbook | [Drafted](../venture/docs/enterprise/support-playbook.md). I agreed the hours: weekdays, 7 to 11 PM in Karachi. Answer times are still proposals. No second person yet |
| Service levels backed by step 35 | [Drafted](../venture/docs/enterprise/service-levels.md). Three can be offered. Uptime and "99.5% of closes on time" can't be backed, and it says so |
| Single sign-on per company | Built with Better Auth's plugin, OpenID Connect and SAML. On staging and production since 26 December. **Tried on 26 December with a real provider's software, Keycloak, which we ran ourselves:** each firm's person got in to their own firm, and firm A's person was refused by firm B, with both kinds of sign-in (the trial with Keycloak: [record](evidence/real-provider/README.md)). **No firm's own provider has been tried,** and it did not run on staging or production |
| The owner may switch passwords off | Built on 26 December, after I agreed it. Whoever has never come in through the firm keeps a password too, so nobody is locked out. On staging and production since 26 December, where nobody could try it: it needs a firm's own provider first |
| Sandbox, reset nightly, and a demo | Built, off by default. [Demo script](../venture/docs/enterprise/demo.md) written. On staging since 26 December; on production it is switched off. **Shown to nobody** |
| Tenant isolation | A provider can only sign people in to its own firm, and a sandbox visitor reaches no other firm: [sign-on tests](../venture/product/test/native/sso.node.ts), [sandbox tests](../venture/product/test/native/sandbox.node.ts), and the [every-table test](../venture/product/test/cross-tenant/every-table.node.ts) |
| Mock procurement call | [Five questions](../venture/docs/enterprise/mock-procurement-call.md). **The buyer was made up and played by Claude.** Two answers would stop a deal: who pays for a wrong entry, and how fast we tell a firm about a leak |
| Second review (Codex) | Four readings, the last with an automatic fail on 26 December. Each time Claude fixed what was found afterwards. Codex also looked at the first version of the fourth repair and found one more hole; the repair of that hole hasn't been read. See below |
| Security review of the sign-in code (a separate Claude, not Codex) | Done, on the version before the fixes: not safe to release. See below |
| On staging | Since about 09:06 UTC on 26 December, version `0e501586`: [staging, 26 December](evidence/staging-26-dec.md). The repaired version, `667f0eaf`, since about 10:10 UTC: its looks passed too. The repaired sign-in itself was only tested, because staging has no real identity provider |
| On the main branch and on production | Live since 10:46 UTC on 26 December, commit `510d970c`, version `eed0394b`: [production, 26 December](evidence/production-26-dec.md). The 84 cross-tenant checks on this version [all passed](evidence/cross-tenant-production-2026-12-26.txt). The repaired support form is live since 16:47 UTC: commit `1d921d89`, version `13aab63e`, and all 84 checks passed again ([record](../step-51-capstone-demo-day/evidence/release-26-dec.md)). The repairs of 27 December are live since 14:00 UTC that day, version `a06565d8`, and the 84 checks passed once more ([record](../step-51-capstone-demo-day/evidence/release-27-dec-first.md)). A second release that day, 17:07 UTC, version `680dc900`, passed them too ([record](../step-51-capstone-demo-day/evidence/last-release.md)) |
| The status board under 3 seconds for three clients | **Met on staging:** 1.8, 1.6 and 1.8 seconds, three runs on 26 December; 6.1 just before ([measurements](evidence/status-board-staging.md)). The repaired version: 2.0, 1.4 and 1.3. A screen with four parts at once took 3.0 to 3.6 |
| The sandbox renewing itself every night on staging | **Shown once with the clock moved, on 26 December, and seen after one real night, on 27 December.** The first was on version `0e501586`, before the last fixes, which don't touch it: [the test](evidence/sandbox-renewal-staging.md) |

**Tests, on Claude's cloud machine with a local database only:** [results](evidence/tests.txt). **Guards broken on purpose:** [the last full run](evidence/guards-full-run.txt), [the earlier ones](evidence/guards-broken.txt).

**The pages, with made-up answers in place of the server:** [sign-in](evidence/sign-in-sandbox.png), [proving the domain](evidence/firm-sign-in-prove.png), [SAML set-up](evidence/firm-sign-in-saml.png), [the passwords switch](evidence/passwords-switch.png).

## Two reviews, and what was done about them

Both read this step on 24 December 2026, before the fixes below. Nothing they found was ever live: sign-on and the sandbox were not deployed then. Claude made one round of fixes the same day. Codex read it again on 25 December; that is the last part of this section.

**Codex** said the step doesn't pass yet. **A separate Claude**, given the sign-in code and not the earlier answers, reviewed only its security and said it must not be released as it was. A review by Claude of Claude's work isn't independent in the way Codex's is.

| Found by | What was wrong | What was done |
| --- | --- | --- |
| Both | **The one-firm wall could be taken down.** Once a person's link to a provider was removed, they could join a second firm, and whoever ran the first firm's provider could follow them in. This is one of the step's automatic fails | **Fixed.** The tie to a firm is kept apart from the link, written only by the database, and never removed while the account exists. The link can't be removed by its owner, and removing a provider ends every session and app connection it gave |
| Codex | A replaced provider could open an old person's account by reusing a number | **Fixed.** Removing a provider removes its links |
| Both | An address given to a new person: the advice on the page didn't help, and with SAML the new person got the old account | **Fixed.** Remove the old member and invite the address again: the new person gets a new account, and the old one's ways in stop |
| Claude | A stranger's page could sign you in to their account with SAML | **Fixed.** Only the browser that started the sign-in can finish it |
| Codex | The passkey touch named neither the firm nor the action | **Fixed.** It is for one firm and one change |
| Both | Sandbox visitors could use tools that cost money, or leave typed words and a phone number | **Fixed.** A short list of what they may use, checked again at every call |
| Both | Turning the sandbox off left it open for up to 27 hours | **Fixed.** Off is at once, visits included |
| Claude | One address could use up the day's visits; someone's firm or email could block the nightly run | **Fixed** |
| Codex | A night that stopped half way was never finished; two gaps when a firm is deleted | **Fixed** |
| Claude | A crafted link could send a person to another site after sign-in, or show words of the sender's choice | **Fixed** |
| Codex | The redirect test passed without its guard; `faq.md` promised 4 hours; `demo.md` left out a database file | **Fixed.** The 4 hours stand only in `service-levels.md`; I agreed them on 26 December |
| Claude | The set-up answer repeated the client secret | **Fixed** |

Not fixed, and why:

| What | Why it stays |
| --- | --- |
| Client secrets and tokens are not encrypted by us | It needs a key and a way to change it. To be done before a firm asks for it in a contract. **27 December 2026: a firm's client secret is sealed now** (below) |
| A domain is proved once, and not checked again | A firm that loses its domain is rare. To be done before the tenth firm |
| Someone who opens an account with a firm's address before they are invited must accept the invitation with that password first | Handing the account over would be worse |
| A passkey added while a provider was in the wrong hands still works after the provider is removed | It opens that one firm only. The owner removes the member to end it |

**Codex, second reading, 25 December 2026**, on the version joined with steps 44 to 46. Claude checked each finding against the code. All seven held, at least in part. Each code fault has a test that failed before the fix.

| What was wrong | What was done |
| --- | --- |
| **One firm's deletion could remove another firm's sign-on.** The provider belonged to the person who set it up. If they left that firm and were later deleted with another, it went too, and its people were signed out | **Fixed.** The provider belongs to the firm. The same fault in invitations, found on the way, is fixed too |
| A new provider can hand a leaver's account to a new person | Not fixed then, only warned about. **Fixed on 26 December**, below |
| Two changes at once could pass the one-firm wall, in a mode of the database we don't use | **Fixed** |
| A sandbox visitor's look added two rows for step 44's releases | **Fixed.** A look adds only the door's record that it happened |
| When the database or the books didn't answer, a month's counts looked complete | **Fixed.** A lost database: "could not be read". Books that don't answer: counted as an open question |
| The sandbox opened before its balances were checked, a half-finished night waited a day, and old visits came back when it was switched off and on | **Fixed** |
| Promises ran ahead: telling a firm within the hour, a monthly report for each firm, deletion dates | **Fixed.** The hour was taken out of the service page. *(Later on 26 December I decided that we do tell a firm within one hour after we have seen it. How fast we see it, at night above all, is not promised.)* The report has a line for each firm and month, and the page says deletion is started by hand and was practised on made-up firms only |

**Codex, third reading, 26 December 2026**: "holds the release", and below the pass mark. It read a version from before staging. Claude checked each finding against the code: all four faults were real. Each has a test that failed before the fix.

| What was wrong | What was done |
| --- | --- |
| **After a change of provider, the next holder of an address could get a leaver's account,** if nobody had removed the leaver here | **Fixed.** An account that is already here is linked only from a browser that is signed in to that very account. The person does it once; the owner does nothing. Whoever can't is removed and invited again |
| **Passwords off could lock people out:** someone in two firms, or a client with an address at the firm's domain | **Fixed.** It works only for people who have come in through the firm. The owner sees by email who keeps a password |
| The board showed no open question when the lines were read and the balances weren't; and a refusal by the books could hide a lost database | **Fixed.** It counts as an open question and says why |
| The faster board could ask a reviewer for a decision they had made a moment before | **Fixed.** While a month waits for a person, the board looks at its pages once more, after the month's state |
| A test stayed green with its guard removed | **Fixed.** A second test sees it |
| Staging had not been measured | Measured since, on the version before these fixes. Keycloak, a real provider's software, was tried on 26 December ([record](evidence/real-provider/README.md)). A firm's own provider: still not tried |

**Codex, fourth reading, 26 December 2026: an automatic fail** for one fault, on the version that was live. Claude checked it against the code, and it was real, though nobody had seen it happen:

| What it found | What was done |
| --- | --- |
| **A message from the support page could be kept twice and alert me twice:** when the store's answer was lost the page said "send it again", and a second sending or a double press took a new place | **Fixed.** The same reply address, firm and words count once on their day and the next, also at the same moment and on both sides of midnight. Eight tests failed before the fix. Codex then read the fix and found one hole in it: a place that couldn't be read counted as another message. Closed too, with five more tests that failed first. Thirteen guards were broken on purpose. **What stays:** the same words sent again on the same or the next day, because the trouble is back, count as the first message; the Thank-you page asks for new words in that case |
| The trial's guide and the customer pages were loose about the sandbox link, "under three minutes" and the deletion dates | **Fixed** in those pages |
| The script that breaks the guards took any failing test as proof | **Fixed.** Each of the 106 guards names the test that must notice it, and each test file also runs once with nothing broken. [The full run](evidence/guards-full-run.txt): all 106 noticed. It carries the build stamp of the released code |

Left open from the third and fourth readings, and why:

| What | Why it stays |
| --- | --- |
| **In the customer chat channels (Telegram and WhatsApp), one message can get two different answers from us.** When we send an answer and don't hear whether it arrived, we send a second text. Codex would call that an automatic fail if the channels were on | The channels are off on production: `/channels/*` answers 404 there. **The repair is a condition before a channel is switched on. Repaired on 27 December 2026** (below). The work behind a message is done once, and a person approves every entry |
| If a connection drops while the board reads a client, that client is read again, and a lesson may be looked up twice | It costs a fraction of a cent and changes nothing |
| A sandbox visitor's look still adds to the count of tool uses | It is our own meter, with no words of theirs. The sandbox is off on production |
| A sandbox check that takes longer than ten minutes could overlap with the next | Not seen: in our tests a check takes seconds. The repair is a database change; to be done before the sandbox is switched on in production |
| The service levels' report shows no calls and no credits. The weekly brief still counts a month that a firm stopped itself as a broken promise | The product records neither calls nor credits, so I add them by hand; the report says so. In the report itself a month the firm stopped in its first 4 hours is counted apart since 26 December. The brief's count is a database change, and waits for the next release that has one |
| The deletion page can still be read as a deadline | It says that deletion is started by hand. A lawyer should read it with the contract |
| If the old holder of an address only ever used a password here, the new holder can't get an account at that address without writing to us | Nobody gets in who shouldn't; it costs one message |
| An amount left in a holding account from an earlier month is held back from signing, but isn't counted as an open question on the board | Found by Claude on the way, not by Codex. It was so before this step |
| From the fourth reading: a claim on a sandbox check that has run out, and how long old sandboxes stay | With the overlap named above, before the sandbox is switched on in production |
| From the fourth reading: a way back after a firm's own provider was broken into, and that provider's secret kept unencrypted in the database | Before the first firm uses its own sign-in. **The secret: done on 27 December 2026** (below). The way back is still open |

**Repaired on 27 December 2026** *(in the code and its tests, and on staging since that day. On production since the same day too ([record](../venture/evidence/production/release-2026-12-27/README.md)))*:

- **A firm's client secret is sealed** before it is written to our database, with a key only the product has. The seal covers the provider's addresses too: someone who changes a row can't have the secret sent to an address of their own. A secret from before is sealed at that firm's next sign-in, and our key can be changed without the firms doing anything. **Shown on staging on 27 December 2026** with a made-up sign-in: the database row held the sealed form only, and the server never sent the secret back ([output](../venture/evidence/staging-2026-12-27/off-and-sealed.txt)) ([how](../venture/product/docs/deploy.md#changing-sign-ins-secret-27-december-2026)).
- **One message in WhatsApp or Telegram gets one answer.** We send a second text only when the platform itself said that it refused the first. If we don't know, we send nothing more. The limit: a person may then get no answer and has to write again. Both channels stay off on production. This was not tried live.

Each new guard was broken on purpose, and the test written for it noticed ([output](evidence/guards-27-dec.txt)).

## Deviations

The step says the gap analysis comes from conversations with larger prospects. I have had none, so it uses public sources, says so at the top, and lists what is still only believed. It must be corrected after the first real talk.

The passwords switch is narrower than its name. The sheet I agreed to said only "the owner may switch passwords off". Claude left owners out, because a provider that breaks would otherwise lock the whole firm out with nobody able to switch it back. Since Codex's third reading it also leaves out everyone who has never come in through the firm, because for some of them the password is the only way in. A member who never uses the firm's sign-in therefore keeps a password; the owner sees their names.

Sandbox visitors can look and ask, not prepare a month. That keeps strangers from spending AI money and from reading each other's typed words. The demo call shows the rest.

"Done when" says the sandbox renews itself every night on staging. For the closing I had the time adjusted instead of waiting for a night: the sandbox is made with yesterday's date, by a script that touches staging's database only, and a real scheduled run then renews it. So as not to wait for 5 PM either, one extra time was added to staging's schedule for that day and taken out again. The product's rule and the database's clock are unchanged. That shows one renewal, not a night, and not "every night". The run at 8 AM in Karachi goes through a longer list of jobs first, and only a real morning shows that.

## What sign-on does not do yet

- One provider and one email domain a firm.
- Passwords work beside it until the owner switches them off. That works for people who have come in through the firm, not for owners or anyone who hasn't yet, and it ends no open session.
- Someone with an account here signs in to it once more the first time they use their firm's sign-in, and again after a change of provider.
- Someone switched off at the provider can't sign in that way again, but an open session lasts up to seven days. The owner removes them to end it at once.
- The provider's client secret is sealed in our database since the release of 27 December 2026; before that it was there in the clear. One kept from before is sealed at that firm's next sign-in. No firm uses its own sign-in yet.
- SAML signatures and the domain check were tested in Node against Postgres, not on Cloudflare. That holds for the trial with Keycloak too.

## The release

The order: the design release first, then this step on staging, then production only with my own yes.

1. Run the new database parts before the new code, in this order: `src/auth/sso-schema.generated.sql`, `src/auth/sso.sql`, `src/sandbox/schema.sql`.
2. Deploy to staging: done on 26 December with the version before Codex's third reading. The repaired version went on after it the same day, with no new database part. Keycloak was tried on 26 December on Claude's cloud machine ([record](evidence/real-provider/README.md)). Still open: try sign-on on staging with a hosted provider's free plan.
3. The sandbox renewed by a scheduled run on staging: done on 26 December, with yesterday's date set by hand ([the record](evidence/sandbox-renewal-staging.md)). One real night was seen on 27 December. On production it stays off until I say yes.
4. Measure the status board for three clients on staging: done on 26 December, **1.6 to 1.8 seconds** ([the measurements](evidence/status-board-staging.md)). The repaired version: 1.3 to 2.0 seconds. Still to measure: a board with a month that waits for a person.
5. Production: done on 26 December ([the record](evidence/production-26-dec.md)), with the sandbox off. The 84 cross-tenant checks passed on it, over an older kind of connection than usual, because the Mac's network reset the usual one.

## What this step cost

*(26 December 2026. US dollars.)*

| What | Cost | Source |
| --- | --- | --- |
| Calls to AI models by the product | $0.00 | None was made: every test uses recorded answers ([tests](evidence/tests.txt)) |
| Hosting and database | No cost of its own recorded | It runs on staging, inside the plans already paid for; the tests ran on a throwaway local database |
| Building with Claude, and Codex's four readings | Not recorded | Done inside my subscriptions |
| Later, if used: a firm's identity provider | Not known | A free plan is to be tried on staging |

## Practice

Score: **6 of 10**, 26 December 2026. All four misses (questions 3, 4, 8 and 10) are in Domain 5, Trust, so that is the domain to read again.

## Grades

*(Claude's grade after the first day on staging, 26 December 2026, after it went live, against the rubric in `SUBMITTING.md`. A grade by the one who built it.)*

| Part | Of | Grade | Why |
| --- | --- | --- | --- |
| Real evidence | 2 | 0.75 | Public rules and one public buyer's requirements. No talk with a larger prospect. The buyer in the mock call was made up |
| Builds what the step asks | 2 | 1.75 | All built and live. Not a full 2: on production the sandbox is off, so no prospect can use it, and no firm has signed in its own way |
| Tested and measured | 2 | 1.5 | Full tests, each guard broken on purpose, the board measured on staging. When this was graded, no real identity provider had been tried. Keycloak was tried later the same day ([record](evidence/real-provider/README.md)); the grade is not changed |
| Honest reasoning | 1 | 1 | The main decision, the argument against it and the final pick are logged; what can't be promised is named |
| Safety, isolation, privacy, spend | 2 | 1.5 | Codex's third reading found a way into another person's account inside one firm, and a lockout. Both are fixed. The fourth found a support message that could arrive twice; fixed too, after this grade. Nobody but Claude has read that last fix |
| Notes in my own words | 1 | 0.5 | The reflection is filled in, drafted together and confirmed, but not typed by me |
| **Total** (Gilsdorf round) | 10 | **7** | 7 out of 10. On the pass mark, with nothing to spare. A stricter reader could go lower, for the notes' words or for having no larger buyer. |

Codex graded lower four times, the last time with an automatic fail for the support message that could arrive twice. Each time before the fixes that followed.

## Reflection

- What I learned: A customer's own sign-in closes one door and opens another, so we must prove whose account it is.
- What was hard, and how I got past it: Codex found real faults three times after we thought we were done; each now has a test that failed first.
- What I will learn next on my own: By 31 January 2027 I will ask 3 practices which 1 of our gaps would stop them.
- On the main decision: "If we don't speed up those screens and all, then how can it work at all?" *(Typed by Muhammad on 25 December 2026, added here on 27 December, spelling fixed. It was the objection to leaving the speed for later, and the small speed fix was moved forward because of it.)*

## Assumed by Claude

- (28 December 2026, Pakistan time) The heading's date, the count of Codex's readings and what was left unread were corrected to match the reviews described further down.
- The three accounts, their sizes and what is "must" or "nice" for each.
- Being signed in to an account is enough to show that it is yours.
- 100 visitors a day and 10 a day from one address are Claude's numbers.
- "The board" in "Done when" is the status board in the AI apps, all clients, measured on staging for a person with three clients.
- The founder's answer "2a 3a 4a + b 5 looks ok" is recorded as picks; nothing was added to the one risk.
- Keycloak, run by us with made-up firms, counts as a real provider's software and not as a firm's provider.
- (27 December 2026) The line on the main decision is a question typed on the day of the decision, not an answer to a reflection question.
