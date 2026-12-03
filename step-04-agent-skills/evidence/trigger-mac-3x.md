# Trigger test on my Mac: 40 requests, 3 runs each

Run on 2026-12-03 on my Mac: Claude Code 2.1.334, model claude-opus-5-5, with `python3 step-04-agent-skills/evidence/run-trigger-test.py 3` from the repo root (each run a fresh `claude -p` process; Write, Edit, NotebookEdit, Bash, WebFetch and WebSearch turned off; at most 3 turns). Requests are in `trigger-queries.json`; q08 (Wave) and q09 (Bench Trustpilot) now include made-up pasted text. Loaded = the Skill tool was called for this skill.

Logs are in /tmp/step04-trigger/ on my Mac, outside the repo.

### competitor-teardown

| Request (first 70 chars) | Should load | Loaded |
|---|---|---|
| ok so here's pilot.com/pricing pasted below, what are they actually se | True | 3/3 |
| Can you size up Bench as a competitor for Ledger Desk? I saved their p | True | 3/3 |
| break down bookkeeper360 for me from their site https://www.bookkeeper | True | 3/3 |
| I keep hearing about Digits for small business accounting. Here's thei | True | 3/3 |
| tear down QuickBooks Live Bookkeeping please, using the help-center te | True | 3/3 |
| compare us against 1-800Accountant: here's their pricing page text. wh | True | 3/3 |
| My cofounder says Xero's new AI assistant makes us pointless. Here's t | True | 3/3 |
| do a competitor analysis of Kick bookkeeping from these two pages (fea | True | 3/3 |
| what's the threat from Wave's free accounting app to a paid weekly pro | True | 3/3 |
| Look at this Trustpilot page for Bench (pasted). What are customers co | True | 3/3 |
| How big is the market for bookkeeping services for US retail shops wit | False | 0/3 |
| Here are my anonymized notes from yesterday's call with a gift shop ow | False | 0/3 |
| write a landing page headline and three bullets for Ledger Desk that m | False | 0/3 |
| what should we charge for Ledger Desk? owners told us $30-50 a month f | False | 0/3 |
| Is this a business expense or personal? Owner paid $86 at Costco from  | False | 0/3 |
| list 10 competitors of Ledger Desk in the US with a one-line descripti | False | 0/3 |
| I want to apply for a job at Pilot. Summarize their company and cultur | False | 0/3 |
| Draft a polite email to Bench support asking whether they serve retail | False | 0/3 |
| update venture/docs/decision-log.md with today's choice: owners send r | False | 0/3 |
| explain the difference between cash and accrual bookkeeping in plain w | False | 0/3 |

Should load: loaded 30 of 30 runs. Should not load: loaded 0 of 30 runs.

### business-or-personal

| Request (first 70 chars) | Should load | Loaded |
|---|---|---|
| owner of a gift shop in ohio sent me this from her business card: $46  | True | 3/3 |
| My HVAC client texted 'filled up the truck 78 bucks' and 'phone bill 9 | True | 3/3 |
| can you go through venture/evidence/sample-card-lines.csv (synthetic)  | True | 3/3 |
| is a $500 atm withdrawal from the business account that the owner says | True | 3/3 |
| Grocery owner paid her son $300 cash for weekend shifts, no receipt. B | True | 3/3 |
| sort these 12 receipts from a clothing boutique into business and pers | True | 3/3 |
| my plumber customer bought a new laptop for $1,200 that he uses for in | True | 3/3 |
| Here's a WhatsApp message from a shop owner: 'bought shelves at home d | True | 3/3 |
| Owner put Netflix and Spotify on the shop card again. How do I treat t | True | 3/3 |
| A florist rents a van on weekends for deliveries and also for family t | True | 3/3 |
| How much of a business meal can a US small business deduct this year?  | False | 0/3 |
| Map these expenses to our chart of accounts codes: rent, utilities, in | False | 0/3 |
| match these bank lines to the transactions in the books using our bank | False | 0/3 |
| Tear down Pilot's pricing page for me; what should worry me as a small | False | 0/3 |
| A UK sole trader asks if her home broadband is a business expense unde | False | 0/3 |
| write the onboarding message we send owners on WhatsApp explaining how | False | 0/3 |
| explain what an owner's draw is in plain words for a new shop owner | False | 0/3 |
| build me a zod schema for an expense record with amount in cents, curr | False | 0/3 |
| what records should a small shop keep and for how long? give me a chec | False | 0/3 |
| Summarize my anonymized interview notes with a hardware store owner in | False | 0/3 |

Should load: loaded 30 of 30 runs. Should not load: loaded 0 of 30 runs.
