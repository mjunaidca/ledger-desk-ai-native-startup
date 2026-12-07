# Ledger Desk: market and competitors

Step 10, started 5 December 2026. Desk research only: no owner or practice has been interviewed yet, so nothing here is evidence of what buyers do or want.

**Who wrote what.** Sections 1 and 2 were drafted by Claude on 5 December 2026 (21:46 UTC) from pages Claude opened that day; the choices and the verdict are mine and are labelled where they appear. Every link must also be opened by me in Chrome before the step is done (my Done when). Column "Opened" says who has opened it so far.

**Link check, 5 December 2026, 23:07 to 23:18 UTC** (`step-10-market-and-competitors/link-check.md`): five links no longer show what this file said (Housecall Pro help article, Wishup, NerdWallet, Intuit Developer, and the US Census table for 238220). Claude edited the rows that relied on them, at my request: figures from a page that's gone are marked **unverified**, not repeated as fact. At 23:27 UTC I opened four replacement pages in Chrome (R1 to R4 in `link-check.md`): Wishup's new HVAC page shows $300 a month, and Housecall Pro's accounting page confirms the service but shows no price; the other two were gone.

**Two buyers** (step 9, `problem.md`, version 3): **O** = Florida and Arizona HVAC owners, 5 to 20 staff. **P** = US accounting practices, 1 to 10 staff, 5 or more trades clients, not outsourcing offshore.

**The rival we plan against first** (decision log, step 10, 21:08 UTC): owners, Claude plus QuickBooks; practices, AI tools for firms.

## Summary (Claude, 22:35 UTC, from the sections below)

| | HVAC owners (Florida and Arizona) | Practices (US, under 10 staff) |
| --- | --- | --- |
| Rival we plan against | Claude plus QuickBooks | AI tools for firms (Double, QuickBooks' agents) |
| Done-for-you price today | From $300 a month (Wishup, one working source); Housecall Pro's and QuickBooks Live's prices unverified. Steph's Books: $1,000 to $4,000 a month for $1M to $10M contractors | Offshore: about $2,500 a month per bookkeeper; Double: $10 to $50 per client a month |
| Main complaint about rivals | Nobody answers for a wrong number | Quality and control of offshore work; per-client cost at scale |
| SAM | $11.8 million a year | $40.3 million a year (rests on a guess) |
| SOM, headline | **$118,800 a year (33 owners)** | $402,000 a year (rests on the same guess) |
| Road to scale | $3 million at 2.6x needs about 321 owners; one market can't carry it; next market: the rest of the US | |
| My verdict | A strong profitable company in a smaller market, starting at $10k | |

## 1. Competitors in four tiers

Six per tier across both buyers (my Done when).

### Tier 1: Direct (the same work for the same buyers)

| Competitor | Buyer | Who they serve and what they do | How they charge | Source | Opened |
| --- | --- | --- | --- | --- | --- |
| Housecall Pro Accounting | O | Trade pros on Housecall Pro; monthly books by "a team of professionals", reconciliation, a tax-ready package and reports | **Unverified:** the $300 a month and catch-up fee came from a help article that is now gone; the service page shows no price | [Accounting page](https://housecallpro.com/features/accounting); old [help article](https://help.housecallpro.com/en/articles/9527271-new-accounting-solution-at-housecall-pro-q-a): "That page doesn't exist" on 5 Dec 2026 | Me in Chrome, 23:27 UTC (service yes, price no) |
| QuickBooks Live Full-Service Bookkeeping (Intuit) | O | Any QuickBooks Online business; dedicated bookkeeper, cleanup, monthly reconciliation and close, P&L and balance sheet; no tax | **Unverified:** Intuit's page shows no price; the NerdWallet review that said "from $300 plus a cleanup fee" now redirects to a list page and was blocked | [Intuit](https://quickbooks.intuit.com/live/pricing/); [NerdWallet](https://www.nerdwallet.com/business/software/learn/quickbooks-live-bookkeeping) (redirects, blocked on 5 Dec 2026) | Claude; Intuit page checked 5 Dec |
| Steph's Books | O | HVAC contractors with $1M to $10M revenue, nationwide; monthly books, job costing, 12-month seasonal cash forecasts, reconciles ServiceTitan, Housecall Pro or Jobber with QuickBooks | Quote tool; says most such contractors pay $1,000 to $4,000 a month for outsourced bookkeeping (the firm's own claim) | [HVAC page](https://stephsbooks.com/industries-served/hvac-contractors) | Claude |
| Wishup | O | HVAC businesses; managed virtual bookkeepers | Managed HVAC bookkeeping "starts at $300 per month"; a dedicated bookkeeper "from $999 per month" | [HVAC page](https://www.wishup.co/industry/professional-services/bookkeeping-services-for-hvac-businesses) (no page date; the old address is gone) | Me in Chrome, 23:27 UTC |
| Offshore accounting firms, for example QX Accounting | P | US and UK accounting firms (500+ claimed); staff in India and Mexico | About $2,500 a month per dedicated bookkeeper; $4,000 senior | [QX pricing page](https://qxaccounting.com/usa/accounting-bookkeeping-outsourcing-pricing) | Claude |
| Double (YC S21) | P | Bookkeeping and accounting firms; AI close, review, accruals, client portal, on QuickBooks Online and Xero; 4,000+ firms | Per connected client a month: Core $10, Plus $25, Scale $50 (accruals, AI journal entries); unlimited users | Prices: [G2 pricing page](https://www.g2.com/products/double-double/pricing). What it does: [Double blog, July 2026](https://doublehq.com/?p=2564) (shows no prices). 4,000+ firms from [CPA Practice Advisor, 13 Dec 2025](https://www.cpapracticeadvisor.com/2025/12/13/double-raises-6-5-million-series-a/174948/) (quoting Double's October 2025 rebrand note) | Claude (22:42 UTC) |

### Tier 2: Indirect (the same problem solved another way, including doing nothing)

| Competitor | Buyer | What they do instead | How they charge | Source | Opened |
| --- | --- | --- | --- | --- | --- |
| Claude for Small Business with the QuickBooks connector | O (and P) | The owner runs a 30-day cash forecast, ranks overdue invoices, queues reminders and preps a month-end close packet for the accountant, inside Claude; since July 2026 the connector also creates and sends invoices and reminders. *Added 7 December 2026 (step 12):* the Small Business plugin's own commands include `/close-month` (reconciles the books against payment processors and writes the close packet for the accountant) and `/plan-payroll` (checks cash, chases overdue invoices, prepares the payroll run) ([plugin page](https://claude.com/marketplace/plugins/small-business), stored copy read 6 December 2026, 20:43 UTC) | A Claude plan; no package price stated | [Anthropic, 13 May 2026](https://www.anthropic.com/news/claude-for-small-business); [Intuit, 28 Jul 2026](https://www.intuit.com/blog/news-social/quickbooks-expands-into-claude-and-chatgpt-with-new-sales-invoicing-payroll-and-lending-features/) | Claude |
| QuickBooks Online's own AI agents | O, P | Payments Agent predicts late payments and sends reminders (Intuit claims paid 5 days faster on average, beta data Jan to Aug 2024); Accounting Agent categorizes and reconciles; Finance Agent forecasts (for mid-market) | Inside QuickBooks Online plans | [Intuit, 1 Jul 2025](https://investors.intuit.com/news-events/press-releases/detail/1258/intuit-introduces-ground-breaking-virtual-team-of-ai-agents-to-fuel-growth-for-businesses) | Claude |
| QuickBooks Online's cash flow planner | O | *Added 7 December 2026 (step 14).* Projects cash flow from the owner's QuickBooks invoices, bills and expenses, and lets them add planned items ("buying a new truck"); the owner has to open it under Reports, Financial planning, Cash flow planner. Step 14's prop (the Monday cash note) is pushed to the owner instead and names the jobs behind a gap; whether owners open the planner today is an interview question | Inside QuickBooks Online plans | [Intuit help: use the cash flow planner](https://quickbooks.intuit.com/learn-support/en-us/help-article/budget-forecast-reports/use-cash-flow-planner-quickbooks-online/L2l59mIqe_US_en_US) | Claude (7 Dec 2026) |
| Field-service apps' payment tools (ServiceTitan, Housecall Pro) | O | Get paid at the job: card on site, online portal, reminders, financing. ServiceTitan says Payments customers are paid 40% faster than non-customers | Subscription plus card fees (Housecall Pro: plans $59 to $329 a month, cards from 2.59%) | [ServiceTitan release, 8 Jan 2026](https://www.quiverquant.com/news/ServiceTitan+Launches+New+Accounts+Payable+Automation+and+Expands+Fintech+Suite+for+Contractors); [Housecall Pro pricing](https://www.housecallpro.com/pricing/) | Claude |
| A credit card or credit line | O | Cover the cash gap and pay interest (step 9's "what they do now") | About 22.36% a year on card balances assessed interest, Q3 2026 | [Federal Reserve G.19](https://www.federalreserve.gov/releases/G19/current/default.htm) | Claude (5 Dec, step 9) |
| The owner at midnight, or the spouse | O | Does the books alone in QuickBooks | Their time | None: a belief, step 12 asks | - |
| The practice closes late or turns the client away | P | Step 9's version 3 | Fees not earned | None: a belief, step 12 asks | - |

### Tier 3: Possible acquirers

Each already holds the owner's or the firm's data and could buy reliable closes, or the customers, rather than build. The facts in the middle column have sources; the buying and the case against us are Claude's inference (none has said so).

| Company | Fact (source) | Inference: why it might buy, and its strongest case against us |
| --- | --- | --- |
| Intuit (QuickBooks) | Sells bookkeeping (QuickBooks Live; price unverified, see tier 1) and AI agents inside QuickBooks Online ([Intuit, QuickBooks Live](https://quickbooks.intuit.com/live/pricing/); [Intuit, 1 Jul 2025](https://investors.intuit.com/news-events/press-releases/detail/1258/intuit-introduces-ground-breaking-virtual-team-of-ai-agents-to-fuel-growth-for-businesses)) | Buying adds trades customers and reviewed closes. Case: "your books already live in our product" |
| ServiceTitan | Launched accounts payable automation and expanded its fintech suite for contractors ([release, 8 Jan 2026](https://www.quiverquant.com/news/ServiceTitan+Launches+New+Accounts+Payable+Automation+and+Expands+Fintech+Suite+for+Contractors)) | Case: "every job, invoice and payment is already in ServiceTitan" |
| Housecall Pro | **Unverified:** sold bookkeeping to its trade pros (the help article that said so, at $300 a month, is gone on 5 Dec 2026). Verified: plans $59 to $329 a month and a public API on its MAX plan ([pricing](https://www.housecallpro.com/pricing/); [API overview](https://help.housecallpro.com/en/articles/8505035-api-overview)) | Case: "one app for the whole business" |
| Xero | Bought Melio, a US bill-pay platform, in its 2026 financial year and added 110,000 US customers ([Motley Fool Australia, 14 May 2026](https://www.fool.com.au/2026/05/14/xero-fy26-result-revenue-surges-31-but-profit-dips-due-to-melio-acquisition-costs/), stored copy dated 5 Dec 2026) | Already buys its way into the US. Case: a way into US trades without building it |
| Double | Used by more than 4,000 accounting and bookkeeping firms in North America ([CPA Practice Advisor, 13 Dec 2025](https://www.cpapracticeadvisor.com/2025/12/13/double-raises-6-5-million-series-a/174948/)) | Could buy a trades rules set. Case: "4,000 firms already close inside Double" |
| BILL | Automates payables, receivables and spend for small businesses, with a program for accountants; "close to half a million customers" ([BILL company page](https://www.bill.com/company)) | Case: owners already pay suppliers through it |

### Tier 4: Adjacent players who could move in

| Company | What it does today, and why it could win if it moved in | Source | Opened |
| --- | --- | --- | --- |
| Digits | An AI general ledger; says its agents automate 95% of the bookkeeping workflow. Could win on money and its own ledger | [Accounting Today, 25 Jun 2025](https://www.accountingtoday.com/news/digits-says-its-new-ai-agents-can-automate-95-of-bookkeeping-tasks) (the step 7 file's "nearly $100M raised" is not in this source, so it is dropped here) | Claude (22:42 UTC) |
| Pilot | Done-for-you bookkeeping on QuickBooks for startups and small businesses, $500 to $840+ a month. Could win on brand and trained US bookkeepers | [Sacra](https://sacra.com/c/pilot/) | Claude (stored copy dated 27 Oct 2026) |
| Puzzle | AI-native general ledger for startups and their accountants. Could win by selling through accountants | [Puzzle, 14 Nov 2023](https://puzzle.io/blog/puzzle-raises-an-additional-30m-to-fuel-a-new-era-of-ai-powered-accounting) | Claude (22:42 UTC) |
| Truewind (YC W23) | Accounting AI platform used by accounting firms and in-house teams. Could win the practice buyer first | [CPA Practice Advisor, 8 Jan 2025](https://www.cpapracticeadvisor.com/2025/01/08/truewind-accounting-ai-platform-raises-13-million-in-series-a-funding/154157/) | Claude (stored copy dated 4 Dec 2026) |
| Clickpad (YC W22) | "The AI employee for contractors. No software to learn. Just text." Already speaks to contractors by text | [YC company page](https://www.ycombinator.com/companies/clickpad) | Could not open today (site error); quote from the step 7 file; my Chrome check decides |
| HVAC supply houses' credit programs | Net terms for contractors that shift when bills fall due; terms vary by branch (Net 30 to Net 10th at Johnstone Supply). Could ease the cash gap at the source, with no bookkeeping at all | [Resolve, 27 Aug 2026](https://resolvepay.com/blog/johnstone-supply-payment-terms) | Claude |
| Anthropic's financial-services plugins (Month-End Closer, GL Reconciler) | *Added 7 December 2026 (step 14), at my request.* Open-source (Apache-2.0) Claude plugins and agents for funds and fund administrators, free to download (running them uses Claude, which costs usage): the Month-End Closer does accruals, roll-forwards and variance notes, and the GL Reconciler finds breaks and routes them for sign-off. Built for institutional finance, not small-business books, QuickBooks or cash flow. Could win the practice buyer if practices adapt them (P4). We may reuse its patterns ourselves under its licence (step 16) | [anthropics/financial-services on GitHub](https://github.com/anthropics/financial-services) | Claude (7 Dec 2026, read through a stored copy dated 20 Nov 2026) |

### Platforms we could piggyback on before competing with them

The systems these buyers already run. Claude opened each page on 5 December 2026 (22:42 UTC); terms to check again before step 17.

| Platform | Why it matters | API and marketplace |
| --- | --- | --- |
| QuickBooks Online | Where the owner's books live; its connector already works inside Claude | **Unverified:** [Intuit Developer: list on the app store](https://developer.intuit.com/app/developer/qbo/docs/list-on-the-app-store) shows "couldn't find the page" on 5 Dec 2026. Find Intuit's current app-listing page before step 17 |
| ServiceTitan | Where larger HVAC firms keep jobs and invoices. The Claude connectors found are third-party (Composio, Zapier, community code), not ServiceTitan's own | Application-based App Marketplace: certification, annual dues by tier, then a fee per active customer or a revenue share ([program guide](https://www.servicetitan.com/legal/app-marketplace-program-guide), stored copy dated 4 Dec 2026) |
| Housecall Pro | Where smaller trade pros keep jobs; sells its own bookkeeping, so it is both rival and channel | Public API, "available only to Pros on a MAX plan" ([API overview](https://help.housecallpro.com/en/articles/8505035-api-overview)); no public marketplace terms found |
| Claude (skills over MCP) | Lets our server ship skills and long-running tasks into the owner's Claude; public beta in Claude since 24 Nov 2026 | [Claude, 24 Nov 2026](https://claude.com/resources/articles/skills-over-mcp-tasks-and-more), opened by Claude |

### The case for each top rival (as their best salesperson would make it)

Three per buyer, so six, one more than the step's five, because both buyers are tested equally. Drafted by Claude.

**Owners**

1. **Claude plus QuickBooks.** "You already pay for Claude. Connect QuickBooks in two clicks and ask it what cash you'll have in 30 days, who owes you, and what to chase first. It drafts the reminders, you approve. No new vendor, no $300 a month, no stranger in your books, and it gets better every few months without you doing anything."
2. **Housecall Pro Accounting** (its price is unverified since 5 Dec 2026). "You run your jobs in Housecall Pro already. For about $300 a month our own vetted bookkeepers close your books where your invoices and payments already live: no exports, no second login, P&L and cash flow in the same app your techs use."
3. **QuickBooks Live.** "Intuit makes the software your books are in. A dedicated bookkeeper cleans up your file and closes every month inside QuickBooks, with the company that built it standing behind it. Your tax preparer already knows how to read it."

**Practices**

4. **Double.** "Over 4,000 firms close faster with us: AI categorizes, reconciles and drafts the accruals, and your staff only review. You keep the client, the relationship and the fee. You pay per client, with no seats."
5. **QuickBooks' own agents for accountants.** "It's already inside the file you open every day. No new tool, no data leaving QuickBooks, and Intuit keeps improving it at no extra cost."
6. **Offshore firms.** "A trained bookkeeper for about $2,500 a month, working overnight so the work is done when you arrive. Real people your clients can be told about, at a fraction of a US hire."

## 2. What their customers complain about

From public reviews and forums, grouped. No reviewer's name is copied. Each is one or a few public posts, so they show what can go wrong, not how often.

| Rival | Complaint group | Link | Date |
| --- | --- | --- | --- |
| QuickBooks' AI (inside the owner's file) | AI categorizes transactions wrongly; correcting one changes unrelated ones; no way to turn it off (moderator's answer) | [Intuit community](https://quickbooks.intuit.com/learn-support/en-us/other-questions/i-do-not-want-ai-categorizing-my-transactions-it-gets-most-wrong/00/1569766) | 10 Aug 2025 |
| Claude plus QuickBooks | Connection problems; Intuit's reply distinguishes its own plugin from a third-party connector. Few public reviews yet | [Intuit community](https://quickbooks.intuit.com/community/banking-83/do-you-experienced-any-problem-connecting-claude-to-your-quickbooks-account-170940) | 7 May 2026 |
| Housecall Pro bookkeeping | Years of bookkeeping records reported deleted and unrecoverable; duplicate and unexplained charges; months of support without a fix | [ComplaintsBoard](https://www.complaintsboard.com/housecall-pro-book-historical-book-keeping-tax-serves-customer-service-c2014448) | 10 Jun 2026 |
| QuickBooks Live | Could not book the setup call; bookkeeper didn't reply; cleanup introduced errors; wrong categories (for example owner distributions); bookkeepers wouldn't review prior years | [Intuit community](https://quickbooks.intuit.com/learn-support/en-us/other-questions/quickbooks-live-bookkeeping-is-terrible/01/1049888) | Mar 2022 to Sep 2024 |
| QuickBooks Live | **Unverified:** no accrual basis; mandatory cleanup fee; tax help sold separately (reviewer's listed cons). The page now redirects to a list page and was blocked on 5 Dec 2026 | [NerdWallet](https://www.nerdwallet.com/business/software/learn/quickbooks-live-bookkeeping) | Read before 5 Dec 2026; gone since |
| Double | Weak project-based reporting (matters for trades job costing); trial needs a real QuickBooks file. Rated 4.9 of 5 from 80 reviews. Not seen on the first page on 5 Dec 2026, so check before relying on them: cost per client hard to bear past about 50 clients; sync gaps with QuickBooks and Xero | [G2](https://www.g2.com/products/double-double/reviews) | Read 5 Dec 2026 |
| Offshore firms | Overnight handoffs and repeated explanations; uneven quality as staff change; fear clients won't sign the IRS Section 7216 consent; little control (sponsored article by an offshoring consultancy) | [VSCPA, 1 Jun 2026](https://www.vscpa.com/news/4dd79fa6-5999-4ad6-aa47-e03840339624:offshoring-is-broken-for-small-and-midsize-cpa-firms) | 1 Jun 2026 |
| Offshore firms | Culture and work-style mismatch, information gaps, data security across locations, vendor turnover; about 25% of 1,100+ firms in a 2023 AICPA survey offshored and 12% planned to | [Journal of Accountancy](https://www.journalofaccountancy.com/issues/2024/nov/offshoring-for-cpa-firms-the-hows-and-whys.html) | 1 Nov 2024 |

**What the complaints have in common (Claude's reading, not evidence):** people complain when nobody answers for a wrong number (deleted records, wrong categories nobody fixes, a bookkeeper who stops replying), not about price. That points at the unknown I picked to test first: would an owner trust a number no person checked?

## 3. Market size

Drafted by Claude on 5 December 2026 (21:55 UTC) from the sources linked; every assumption is marked, and each is followed by a sceptical investor's challenge. My guess before sizing was $1 million (NOTES.md, 20:47 UTC).

**Headline, the smallest number in this file: a serviceable obtainable market (SOM) of about $118,800 a year** (33 Florida and Arizona HVAC owners at $300 a month, a price with no working source since 5 Dec 2026, see A1), beside about $402,000 a year for practices that rests on a guess I can't source yet. *It is the smallest, but not yet proven: the 1% share is assumed, the count includes plumbers and counts sites, and the reach check below shows how many messages it needs. Steps 11 and 12 turn it into a measured number or cut it. (Claude, 22:42 UTC, after the Codex review.)*

### Buyer counts (Census County Business Patterns 2023, table CB2300CBP, read by Claude in Chrome on 5 December 2026)

| Group | Count | Source |
| --- | --- | --- |
| Plumbing, heating and air-conditioning contractors (NAICS 238220), 5 to 19 employees, Florida | 1,515 + 1,004 = 2,519 | [Census, Florida](https://data.census.gov/table/CBP2023.CB2300CBP?n=238220&g=040XX00US12) |
| Same, Arizona | 459 + 300 = 759 | [Census, Arizona](https://data.census.gov/table/CBP2023.CB2300CBP?n=238220&g=040XX00US04) |
| Same, United States | 20,587 + 13,148 = 33,735 | [Census, US](https://data.census.gov/table/CBP2023.CB2300CBP?q=238220&g=010XX00US), re-read by Claude in my Chrome on 6 December 2026, 12:57 UTC: 5 to 9 employees 20,587; 10 to 19 employees 13,148; all sizes 111,207. The link used on 5 December (`?n=238220`) showed "Data not available for this filter combination"; this one (`?q=238220`) shows the rows |
| Offices of CPAs (541211), fewer than 10 employees, US | 35,650 + 10,334 = 45,984 | [Census, 541211](https://data.census.gov/table/CBP2023.CB2300CBP?n=541211&g=010XX00US) |
| Other accounting services incl. bookkeeping (541219), fewer than 10 employees, US | 37,450 + 6,201 = 43,651 | [Census, 541219](https://data.census.gov/table/CBP2023.CB2300CBP?n=541219&g=010XX00US) |

Limits of these counts: they count establishments (sites), not companies, so a firm with two sites counts twice; 238220 mixes plumbers with HVAC firms and Census does not split them; the size band is 5 to 19, not 5 to 20; "fewer than 5" includes sites with no employees in the March pay period.

### Owners

| | Sum | Assumption | Challenge |
| --- | --- | --- | --- |
| Spend per owner | $300 a month, $3,600 a year | **A1.** What an owner would spend is what done-for-you trades bookkeeping costs today. **One working source since the 5 Dec 2026 link check:** Wishup, managed HVAC bookkeeping from $300 a month ([page](https://www.wishup.co/industry/professional-services/bookkeeping-services-for-hvac-businesses), opened in my Chrome at 23:27 UTC). Housecall Pro's $300 and QuickBooks Live's "from $300" are unverified (pages gone). Steph's Books says $1,000 to $4,000 for $1M to $10M contractors. I keep $300 as the planning price until step 12 (decision log, card at 23:23 UTC) | Those are prices sellers ask, not what owners pay. Some pay nothing (the owner at midnight); Steph's Books says firms with $1M to $10M revenue pay $1,000 to $4,000. And step 9's pain is only about $1,000 to $1,400 a year, less than $3,600 |
| TAM: US, NAICS 238220, 5 to 19 staff | 33,735 x $3,600 = **$121.4 million a year** (the US count was re-read with a working link on 6 December 2026; the price still rests on A1, unverified) | **A2.** All of them could buy | Includes plumbers; electricians (238210) not counted, so it could be bigger or smaller |
| SAM: Florida and Arizona | 3,278 x $3,600 = **$11.8 million a year** | **A3.** The beachhead is all we can serve in the next few years | Includes plumbers; we have no reach yet in either state |
| SOM: 1% of SAM in about 3 years | 33 x $3,600 = **$118,800 a year** (smallest) | **A4.** 1% is the low end; 3% (98 owners, $352,800) the high end | Step 7's kill rule expects 5 conversations from 200 messages; 33 paying owners needs many more messages than that. Even 1% is unproven |

### Practices

| | Sum | Assumption | Challenge |
| --- | --- | --- | --- |
| Spend per practice | $50 per client a month x 5 trades clients = $3,000 a year | **B1.** A practice pays per client, at Double's top tier (Scale, $50) | Double's own customers say per-client cost bites past 50 clients (section 2); a practice may pay $10, not $50 |
| TAM: US practices under 10 staff | 89,635 x $3,000 = **$268.9 million a year** | **B2.** All could buy | Many do no bookkeeping, only tax |
| SAM: those that don't offshore and have 5+ trades clients | 89,635 x 75% x 20% = 13,445 x $3,000 = **$40.3 million a year** | **B3.** 75% don't offshore (about 25% did in a 2023 AICPA survey of 1,100+ firms, [Journal of Accountancy](https://www.journalofaccountancy.com/issues/2024/nov/offshoring-for-cpa-firms-the-hows-and-whys.html)); **B4.** 20% have 5 or more trades clients: **a guess with no source** | The survey covers firms of all sizes; B4 could be 5% or 40%. This SAM can't be trusted until B4 has a source |
| SOM: 1% of SAM | 134 x $3,000 = **about $402,000 a year** | **B5.** Same 1% as owners | Rests on B4 |

**Reach check (Claude, 22:42 UTC, from step 7's own numbers):** step 7's keep-going bar is 5 agreed conversations from 200 messages. Even if every agreed conversation became a paying owner, 33 owners needs about 1,320 messages, 40% of the 3,278 Florida and Arizona sites. If 1 in 5 conversations paid (a guess, no source), it needs about 6,600 messages, twice the number of sites. So the SOM holds only if reply and buying rates beat step 7's bar; step 11 measures the first, step 12 the second.

**Who is in the count (eligibility):** NAICS 238220 mixes plumbers with HVAC firms and Census does not split them, and it counts sites, not companies. Neither share is sourced here, so no factor is applied; both make the real number smaller. Step 11 records, for every firm on the outreach list, whether it does HVAC and whether it has more than one site.

**Unverified, and the step that checks each:** A1, the $300 a month, now resting on one seller's page (Wishup) instead of three (step 12 asks owners what they pay today; step 13 prices it), the US shares in section 6 and the expansion row (the US count of 33,735 itself was re-read with a working Census link on 6 December 2026, in step 11), A4 (step 11's outreach numbers), B1 (step 12 practice interviews), B4 (step 11: count trades clients in the practices we reach).

## 4. Who decides

Drafted by Claude on 5 December 2026 from steps 7 to 9 and the rivals above. Inference, not evidence: step 12 asks "who signed the last bookkeeping or software bill, and who else had a say?"

| | HVAC owners | Practices |
| --- | --- | --- |
| Holds the budget | The owner (a firm of 5 to 20 staff rarely has a finance lead) | The practice owner or managing partner |
| Influences | Whoever does the books today: spouse, office manager or the owner at night (step 9 left "who finds the money" open); the field-service app's sales rep | Staff bookkeepers who would use it; the software vendors already in the stack (QuickBooks Online Accountant, Double) |
| Can block | The outside tax preparer or CPA, who may refuse books an AI prepared; the field-service app, if it limits API access | The practice's clients, who must agree before their data goes to a third party (offshore firms meet this as the IRS Section 7216 consent; firms that offshore report 85% to 90% of clients signing, [VSCPA, sponsored, 1 Jun 2026](https://www.vscpa.com/news/4dd79fa6-5999-4ad6-aa47-e03840339624:offshoring-is-broken-for-small-and-midsize-cpa-firms)) |

## 5. Three trends

Drafted by Claude on 5 December 2026; each link opened that day.

| Trend | Kind | For Ledger Desk | Why | Source |
| --- | --- | --- | --- | --- |
| The refrigerant change (EPA rules under the AIM Act, from 1 January 2025) made new HVAC equipment cost more: Carrier said its new base price was 10% higher and expected 15% to 20% over two years; Lennox said over 10% | Regulatory | **Tailwind** for the owner's pain: bigger supplier bills make the cash gap larger. Headwind if it slows installs | Step 9's gap is driven by supplier bills paid before customers pay | [ACHR News, 18 Nov 2024](https://achrnews.com/articles/163729-equipment-prices-keep-rising-as-r-410a-inventory-decreases) |
| AI moved inside the tools buyers already use: QuickBooks agents (1 Jul 2025), Claude for Small Business with the QuickBooks connector (13 May 2026), skills over MCP in Claude (24 Nov 2026) | Technological | **Headwind** for an AI-only offer: the rival we plan against is free to the owner. Tailwind for distribution: we can ship into Claude instead of asking owners to adopt a new app | Section 1, tier 2 | [Intuit](https://investors.intuit.com/news-events/press-releases/detail/1258/intuit-introduces-ground-breaking-virtual-team-of-ai-agents-to-fuel-growth-for-businesses); [Anthropic](https://www.anthropic.com/news/claude-for-small-business); [Claude](https://claude.com/resources/articles/skills-over-mcp-tasks-and-more) |
| Fewer new accountants: unique CPA exam candidates fell from 103,609 in 2010 to 74,175 in 2024, and accounting degrees fell 29% in a decade (AICPA 2025 Trends Report, as quoted by Intuit) | About the people we serve | **Tailwind** for practices: less capacity makes help worth paying for. Headwind if practices fill the gap offshore first (about 25% did by 2023) | Step 9's practice statement is about capacity | [Intuit, 24 Nov 2026](https://www.intuit.com/blog/innovative-thinking/accountant-shortage/) |

## 6. The road to scale

**My target and multiple** (my words and card choices, `NOTES.md`, 21:49 to 21:55 UTC): $30,000 a month in the first four to six months, $100,000 a month by year end, a valuation of $3 million to $10 million, at 2.6 times yearly revenue, "We are making AI worker so this is min valuation." The multiple is an **assumption**, not a benchmark: it moves with growth, margins, retention and the market of the day.

**Reference points for the multiple** (opened by Claude on 5 December 2026): accounting and tax practices sold at a median 1.02 times yearly revenue, 2021 to 2025 ([BizBuySell](https://www.bizbuysell.com/learning-center/valuation-benchmarks/accounting-cpa-tax-practice/)); private software deals under $5 million, median 2.6 times, 22 deals, 2015 to 2025; public software companies, median 4.6 times in August 2026 ([Aventis, published 31 Aug 2026](https://aventis-advisors.com/saas-valuation-multiples/); the 22-deal count not rechecked on 5 Dec).

### Working back (Claude's sums, at $300 a month per owner)

The $300 rests on A1 (one working source since the 5 December link check) and the US column on the 33,735 count, which is unverified (section 3).

| Target valuation | Yearly revenue at 2.6x | Monthly | Owners at $300 | Share of Florida and Arizona SAM (3,278) | Share of US (33,735) |
| --- | --- | --- | --- | --- | --- |
| $3 million | $3,000,000 / 2.6 = $1,153,846 | $96,154 | 321 | 9.8% | 1.0% |
| $10 million | $10,000,000 / 2.6 = $3,846,154 | $320,513 | 1,069 | 32.6% | 3.2% |
| My month-12 goal, $100,000 a month | $1,200,000 | $100,000 | 334 | 10.2% | 1.0% |

Valuation is the multiple times the yearly revenue at the time of valuing (monthly revenue times 12), not an average over the year. Owners rounded up.

**Against the SAM:** the $3 million end needs about 10% of every Florida and Arizona firm in the Census count within a year; section 3's assumed share is 1% in about three years. One market can't carry the target.

### Expansion path

My order (card, 5 December 2026, 21:57 UTC): first Florida and Arizona, then **the same buyer in the rest of the US**. The other two rows stay as later candidates in the order listed, not chosen yet.

| Candidate | Kind | Size, bottom-up | Source and limits |
| --- | --- | --- | --- |
| HVAC and plumbing firms with 5 to 19 staff in the rest of the US | Same buyer, new places | 33,735 - 3,278 = 30,457 firms x $3,600 = $109.6 million a year | Census 2023, section 3; plumbers included; unverified (US count and A1) |
| Practices with 5+ trades clients that don't offshore | Same job, new buyer | SAM $40.3 million a year (section 3) | Rests on B4, an unsourced 20% guess |
| A second job for the same owners (for example collections) | Same buyer, new job | Not sized | Needs its own research |

### My verdict

**A strong profitable company in a smaller market** (my choice on a card, 5 December 2026, 21:58 UTC). Why (my words, 21:59 UTC, spelling fixed only): "We have seen it's doable and profitable along with this the numbers and research support we can start with 10k USD target and expand."

**The opposite case, as a sceptical investor would put it** (Claude, 21:59 UTC, not softened):

1. "Seen" is too strong. Nothing here has been seen by a buyer: no owner or practice has been asked, nobody has paid, and every price in section 1 is what a rival asks, not what an owner pays.
2. "Profitable" is unproven. Step 9 puts the owner's pain at about $1,000 to $1,400 a year, less than $3,600 a year at $300 a month; and if, as I said in the interview, owners pay for the review, each close carries a person's time, which is a firm's cost, not software's.
3. It may be bigger than I think: at 2.6x, $3 million needs 1% of US firms, the same share section 3 assumes for the beachhead. Calling it "smaller" may stop me looking for the venture-scale path through practices.
4. Or it may be a reason to change market: if step 12 shows owners won't pay more than the pain costs, the beachhead fails before any expansion.

**What would change the verdict:** step 12's answers on what owners pay today and whether they'd trust a number no person checked; step 13's price test.

