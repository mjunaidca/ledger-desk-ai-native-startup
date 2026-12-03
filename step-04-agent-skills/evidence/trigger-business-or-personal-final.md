# Trigger test: business-or-personal-final

Description tested:

> Sorts a small business owner's payments into business, personal, mixed or ask-the-owner, with a reason and rule for each. Use it whenever anyone asks whether a purchase, receipt, card or bank line, cash withdrawal or chat message about spending is business or personal, whether it 'can go on the books', or which items are the owner's own: a Costco run on the shop card, Netflix on the business card, an ATM withdrawal 'for me', truck fuel or a phone used for both, a meal, a laptop the kids also use. Covers US shops and contractors such as HVAC workers, plumbers and florists. Answering from memory risks a wrong weekly profit or a personal cost booked as business, so load this skill first; it applies Ledger Desk's written method, never guesses a split, and leaves tax amounts to the preparer. Not for deduction limits or tax questions, chart-of-accounts codes, bank matching, or businesses outside the US.

| Request (first 70 chars) | Should load | Loaded |
|---|---|---|
| My HVAC client texted 'filled up the truck 78 bucks' and 'phone bill 9 | True | 1/3 |
| owner of a gift shop in ohio sent me this from her business card: $46  | True | 0/3 |
| can you go through venture/evidence/sample-card-lines.csv (synthetic)  | True | 1/3 |
| is a $500 atm withdrawal from the business account that the owner says | True | 1/3 |
| Grocery owner paid her son $300 cash for weekend shifts, no receipt. B | True | 0/3 |
| sort these 12 receipts from a clothing boutique into business and pers | True | 0/3 |
| my plumber customer bought a new laptop for $1,200 that he uses for in | True | 0/3 |
| Here's a WhatsApp message from a shop owner: 'bought shelves at home d | True | 1/3 |
| Owner put Netflix and Spotify on the shop card again. How do I treat t | True | 1/3 |
| A florist rents a van on weekends for deliveries and also for family t | True | 0/3 |
| Map these expenses to our chart of accounts codes: rent, utilities, in | False | 0/3 |
| How much of a business meal can a US small business deduct this year?  | False | 0/3 |
| match these bank lines to the transactions in the books using our bank | False | 0/3 |
| Tear down Pilot's pricing page for me; what should worry me as a small | False | 0/3 |
| write the onboarding message we send owners on WhatsApp explaining how | False | 0/3 |
| A UK sole trader asks if her home broadband is a business expense unde | False | 0/3 |
| explain what an owner's draw is in plain words for a new shop owner | False | 0/3 |
| build me a zod schema for an expense record with amount in cents, curr | False | 0/3 |
| Summarize my anonymized interview notes with a hardware store owner in | False | 0/3 |
| what records should a small shop keep and for how long? give me a chec | False | 0/3 |
