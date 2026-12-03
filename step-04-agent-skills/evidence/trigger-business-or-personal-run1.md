# Trigger test: business-or-personal-run1

Description tested:

> Labels each payment a small business owner made as business, personal, mixed (split by a recorded share) or ask-the-owner, using Ledger Desk's written method and US IRS sources, with the reason and rule for every label. Use whenever an owner's expenses, receipts, card or bank lines, or a chat message about something they bought need sorting into business versus personal - for US shops, contractors such as HVAC workers, or any US small business - even if the user only asks "can this go on the books?" or "is this a business cost?". Not for deciding tax deductions or amounts (the owner's tax preparer does that), categorizing into an account code, or matching bank lines, or businesses outside the US (their tax authority's rules differ).

| Request (first 70 chars) | Should load | Loaded |
|---|---|---|
| My HVAC client texted 'filled up the truck 78 bucks' and 'phone bill 9 | True | 0/2 |
| owner of a gift shop in ohio sent me this from her business card: $46  | True | 0/2 |
| can you go through venture/evidence/sample-card-lines.csv (synthetic)  | True | 1/2 |
| is a $500 atm withdrawal from the business account that the owner says | True | 0/2 |
| Grocery owner paid her son $300 cash for weekend shifts, no receipt. B | True | 0/2 |
| sort these 12 receipts from a clothing boutique into business and pers | True | 0/2 |
| my plumber customer bought a new laptop for $1,200 that he uses for in | True | 1/2 |
| Here's a WhatsApp message from a shop owner: 'bought shelves at home d | True | 0/2 |
| Owner put Netflix and Spotify on the shop card again. How do I treat t | True | 0/2 |
| A florist rents a van on weekends for deliveries and also for family t | True | 0/2 |
| Map these expenses to our chart of accounts codes: rent, utilities, in | False | 0/2 |
| How much of a business meal can a US small business deduct this year?  | False | 0/2 |
| match these bank lines to the transactions in the books using our bank | False | 0/2 |
| Tear down Pilot's pricing page for me; what should worry me as a small | False | 0/2 |
| A UK sole trader asks if her home broadband is a business expense unde | False | 0/2 |
| write the onboarding message we send owners on WhatsApp explaining how | False | 0/2 |
| explain what an owner's draw is in plain words for a new shop owner | False | 0/2 |
| build me a zod schema for an expense record with amount in cents, curr | False | 0/2 |
| Summarize my anonymized interview notes with a hardware store owner in | False | 0/2 |
| what records should a small shop keep and for how long? give me a chec | False | 0/2 |
