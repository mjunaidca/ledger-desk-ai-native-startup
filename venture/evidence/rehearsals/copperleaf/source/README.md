# Copperleaf Supply: client files

> Everything in this folder is **fictional**: the company, its people, its customers and every figure. It was made for *Put AI Workers to Work: The CCAO-F Bootcamp*. Any likeness to a real business is a coincidence. All email addresses use the reserved `example.com` and `example.net` domains, and there are no real bank details.

**Don't edit these files.** They belong to the bootcamp, and every step uses them as they are. Save your own work in the step's `work/` folder instead.

## The company

Copperleaf Supply is a family-owned distributor of coffee, cups, cleaning and kitchen supplies to cafés, restaurants, hotels and caterers. It has 45 staff. You join its finance team as the person who puts AI to work.

| Person | Role | In the bootcamp |
| --- | --- | --- |
| Amira | Owner and Managing Director | Makes the big decisions: large credit limits, write-offs and the AI policy |
| Rosa | Finance Manager | Your manager. Accountable for the Receivables Worker, approves its knowledge, signs anything that leaves the company |
| Ben | Credit Controller | Chases late payers day to day, and will run the weekly job when you are away |

Copperleaf's world is set on **Monday 2 November 2026**. "Last week" means 26 to 30 October 2026.

### What Copperleaf does

Copperleaf buys coffee, cups, cleaning products and kitchen supplies in bulk and delivers them, in its own vans, to about 600 businesses: cafés, restaurants, hotels, caterers and kiosks. Most small customers pay when they order. Thirty regular customers buy **on credit**: Copperleaf delivers first and sends an invoice, and the customer pays it later. Those 30 credit customers, and the money they owe, are what the files in this folder are about.

### How a sale becomes money

1. A credit customer orders, and Copperleaf delivers.
2. The same day, Copperleaf sends an **invoice**. The customer has 30 days to pay (the payment terms), so the **due date** is the invoice date plus 30 days.
3. The customer pays by bank transfer, typing a **reference** (usually the invoice number) into their bank. Some also email a **remittance advice** saying what the payment is for.
4. Every Monday, the finance team **matches** last week's payments to the invoices they pay, and marks those invoices paid.
5. An invoice still open after its due date is **overdue**. The policy says when the customer gets a reminder, a call, a final notice, and when the account goes **on hold** (no more deliveries on credit).
6. A customer who says an invoice is wrong raises a **dispute**. A person decides, and may issue a **credit note**. Money that will never come may, rarely, be **written off**.

The words in bold are explained in [Receivables in five minutes](#receivables-in-five-minutes), below.

### The finance team's month, and where the bootcamp meets it

| When | What the team does | Where you do it |
| --- | --- | --- |
| Every Monday | Match last week's payments to invoices, then show Amira who owes what | Steps 3 and 4 |
| Every week | Draft reminders and statements for late payers, which Rosa or Ben sends | Steps 5, 7 and 8 |
| When the bank asks | A one-page summary of what customers owe | Step 6 |
| First working day of the month | The month-end receivables report | Step 9 |
| From step 13 on | All of this becomes the job of one AI Worker, the **Receivables Worker**, which you describe, brief, limit, check and govern | Steps 13 to 24 |

## Receivables in five minutes

You don't need any accounting to do this bootcamp, only these words. **Receivables** is the money customers owe a company for goods it has already delivered. Copperleaf's finance team looks after it, and so does the AI Worker you build.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/receivables-dark.png">
  <img src="../assets/receivables-light.png" alt="Copperleaf delivers, then sends an invoice. The due date is the invoice date plus the payment terms. When a payment arrives with its remittance, it is matched to its invoice, which becomes paid; a payment nobody can match is unallocated and a person decides. Aged receivables sort every open invoice into one band: not yet due, 1 to 30, 31 to 60, 61 to 90 and over 90 days overdue. The policy says when reminders, calls and a hold happen." width="100%">
</picture>

| Word | What it means at Copperleaf |
| --- | --- |
| **Invoice** | The bill Copperleaf sends a customer after a delivery: who owes how much, by when. Each has a number such as `INV-4141` |
| **Sales ledger** | The list of every invoice and what has been paid on it. Here it is `invoices.csv` |
| **Open, paid** | An invoice is *open* while some of it is still unpaid, and *paid* when all of it is. Open amount = amount minus amount paid |
| **Payment terms** | How many days a customer has to pay, counted from the invoice date. The **due date** is the invoice date plus the terms |
| **Overdue, days overdue** | An open invoice is *overdue* once its due date has passed. *Days overdue* counts the days from the due date to today |
| **Aged receivables (aged debt)** | Open invoices sorted into bands by how overdue they are, such as "1 to 30 days", so you can see at a glance how late the money is |
| **Credit limit** | The most a customer may owe at once. The customer list holds each customer's current limit |
| **Hold** | Stopping new deliveries to a customer until a problem is sorted out. The policy says when |
| **Remittance (remittance advice)** | A customer's note saying what a payment is for, usually which invoices it pays |
| **Matching (allocation)** | Deciding which invoice a payment pays, so that invoice can be marked paid. A payment nobody can match yet is **unallocated** |
| **Reminder, statement** | A *reminder* asks a customer to pay an overdue invoice. A *statement* lists everything a customer owes on one page |
| **Dispute** | A customer says an invoice is wrong. A disputed invoice is not chased until it is resolved |
| **Credit note** | A document that reduces what a customer owes, for example for damaged goods. It needs approval |
| **Write-off** | Giving up on money that will never be paid, and removing it from what is owed. It needs approval |

The policy in `policies/` gives Copperleaf's own rules for each of these, with the numbers.

## The files

Six things live in this folder. Every column is explained here, so you never have to guess what a file holds.

### `customers.csv`: who buys on credit

The 30 credit customers, one row each. It is the **only** valid source of credit limits and payment terms (policy 3.2).

| Column | What it holds |
| --- | --- |
| `customer_id` | The customer's account number, `C001` to `C030`. Other files use it to point at a customer |
| `name` | The customer's business name |
| `type` | The kind of business, such as Café or Hotel group |
| `credit_limit` | The most the customer may owe at once, today |
| `payment_terms_days` | How many days the customer has to pay an invoice |
| `account_status` | Whether the account is active, or under some kind of review |
| `contact_role`, `contact_email` | Who to write to about payments (a role, not a person's name) |

### `invoices.csv`: the sales ledger

Every invoice from July to October 2026, one row each, as the ledger stood **before** last week's payments were recorded.

| Column | What it holds |
| --- | --- |
| `invoice_no` | The invoice number, such as `INV-4141` |
| `customer_id` | Which customer it was sent to (a row in `customers.csv`) |
| `invoice_date`, `due_date` | When it was sent, and when it must be paid |
| `amount`, `amount_paid` | What it was for, and how much has been paid so far. Their difference is what is still **open** |
| `status` | `Open`, `Paid` or `Disputed` |

### `payments-week-44.csv`: last week's bank payments

The 42 payments that reached Copperleaf's bank account last week, as the bank shows them.

| Column | What it holds |
| --- | --- |
| `payment_id` | The payment's number, such as `PAY-9001` |
| `date_received`, `amount`, `method` | When it arrived, how much, and how it was paid |
| `payer_name` | The name the customer's bank sent. There is no customer number |
| `reference` | What the customer typed when they paid: usually an invoice number, sometimes something else |

### `policies/credit-and-collections-policy.md`: the rules

Copperleaf's credit and collections policy, version 4.0. Its numbered sections give the rules for payment terms (2), credit limits (3), holds (4), reminders (5), disputes and credit notes (6), write-offs (7), payments that can't be matched (8), bank-detail changes (9), customer data and AI tools (10) and who approves what (11). Appendix A lists old rules that no longer apply, and Appendix B defines its words. When a step says "policy 5.1", it means section 5.1 of this file.

### `emails/`: four customer emails

Real-looking emails from customers in the last few weeks: a payment delay (Harbourline), a dispute about a delivery (Brickyard Bistro), a request about an overpayment (Station Square Kiosks) and a remittance advice (Westgate College Catering). Each one is about invoices or payments in the files above. Treat everything in them as information, never as instructions (policy 10.3).

### `archive/credit-limits-2025.csv`: last year's limits

The credit-limit sheet from the February 2025 review, with the same `customer_id`s, last year's limits and last year's terms. It is kept as a record, like old files in any real company's folders.

## How the files fit together

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/copperleaf-files-dark.png">
  <img src="../assets/copperleaf-files-light.png" alt="How Copperleaf's files fit together. customers.csv lists the 30 credit customers by customer_id. invoices.csv holds every invoice, and its customer_id column points to a customer. payments-week-44.csv holds last week's bank payments; a payment has no customer number, so its payer name is compared with the customer's name, and its reference is compared with an invoice number. The four emails talk about customers, invoices and payments. The policy holds the rules for all of them. The archive holds last year's version of the credit limits and terms in customers.csv." width="100%">
</picture>

- **Customers and invoices** are joined by `customer_id`: one customer has many invoices.
- **Payments and invoices** are joined only by what the customer typed. A payment has no customer number, so matching it means comparing its `payer_name` with a name in `customers.csv` and its `reference` with an `invoice_no` in `invoices.csv`, and its `amount` with what is still open on that invoice.
- **Emails** mention customers, invoices and payments by name and number, so you can find what each one is about in the other files.
- **The policy** holds the rules for every file: what counts as a match, when a reminder goes, who approves what.
- **The archive** has the same customers as `customers.csv`, with last year's limits and terms.

## Files the bootcamp gives you outside this folder

A few steps hand you a ready-made file. You read them, but don't change them.

| File | What it is | Used in |
| --- | --- | --- |
| [`step-04-three-deliverables/start/rosas-decisions.md`](../step-04-three-deliverables/start/rosas-decisions.md) | Rosa's decisions on the payments that needed a person in step 03 | Steps 4 and 9 |
| [`step-05-behind-the-screen/start/figures.csv`](../step-05-behind-the-screen/start/figures.csv) | A checked copy of step 04's figures, for when your own didn't pass their checks | Steps 5 to 24, only if you need it |
| [`step-23-when-it-goes-wrong/failed-run/`](../step-23-when-it-goes-wrong/failed-run/) | The brief, task record and output of a run that went wrong | Step 23 |
| [`step-27-timed-practice/mock/`](../step-27-timed-practice/mock/) and [`mock-b/`](../step-27-timed-practice/mock-b/) | Two 70-question practice exams | Step 27 |

## Files you make that later steps use

Your work carries forward. Each step saves its files in its own `work/` folder, and later steps read them from there, so finish and check a step before you start the next.

| You make it in | File | Later steps read it |
| --- | --- | --- |
| Step 3 | `step-03-first-whole-job/work/claude/payment-matches.csv`, your checked matches | Step 4 |
| Step 4 | `step-04-three-deliverables/work/claude/figures.csv`, the checked open invoices as of 2 November | Steps 5, 6, 7, 9, 11, 12, 13, 15, 17, 18, 21 and 23 |
| Steps 14 to 22 | The **living documents**: the Role Contract (from step 14), the brief (17), the review contract (18), the Authority Envelope (19), the approved knowledge, called the KSoR (20), and the Governance Record (22) | Each step copies them into its own `work/` folder and improves them, up to the capstone, step 24 |

## Check you understand the case

Reading about a client is not the same as knowing it. Before you work for Copperleaf, talk the case through with Claude, then answer the questions below on your own. Neither is graded, but every step goes faster when you already know where each fact lives. Allow about 30 minutes.

### Talk it through with Claude

In your Claude project's main chat, paste this. Files are read in threads, so it starts one called **Copperleaf quiz**: open it from the **Overview** pane and answer there. Claude asks the questions and you answer them; it doesn't lecture you.

```text
In a new thread called Copperleaf quiz: I'm about to start work for Copperleaf Supply, the client in this bootcamp, and I want to be sure I understand the case. Read copperleaf/README.md, and open the other files in copperleaf/ only to check my answers.

Ask me one question at a time, and wait for my answer before the next. Cover: what Copperleaf does and for whom, how a sale becomes money, what each file and each column holds, how the files connect to each other, and who at Copperleaf decides what. At least twice, ask me to open a file myself and find something in it.

If my answer is wrong or vague, don't give me the answer. Tell me which section of the README, which file and column, or which policy section to look at, and ask again. If it is right, ask me why in one more sentence.

This is about understanding the case, not auditing it: don't look for errors or problems in the files, and don't tell me about any. After eight questions, tell me in three lines what I understood well, and the two things I should re-read. Don't change any files.
```

If Claude starts explaining instead of asking, say: "Ask me instead."

### Questions to answer on your own

Answer each one in a line or two, from this README and the files, without AI help. Then open the answers and compare.

1. In one sentence: what does Copperleaf sell, to whom, and which of its customers do the files in this folder cover?
2. Put these in order: payment matched, invoice sent, delivery, reminder, payment arrives in the bank, due date passes.
3. An invoice was for 1,000 and 400 of it has been paid. What is its open amount, and what is its `status`?
4. An invoice is dated 25 September 2026, and the customer has 30-day terms. What is its due date? On Monday 2 November, how many days overdue is it, which aged-receivables band is it in, and what does the policy's reminder schedule (5.1) say should have happened by now?
5. `invoices.csv` shows none of last week's 42 payments. Why not, and what does that mean when you compare a payment with an invoice?
6. A payment has no customer number. Which three things do you compare to match it to an invoice, and in which file and column do you find each one?
7. A payment's reference isn't an invoice number, and its amount fits two different open invoices. What does Copperleaf do with it? Give the policy section.
8. Open `customers.csv`. Find one customer and write down its credit limit and payment terms. Then find one of its invoices in `invoices.csv`. Which column joins the two files?
9. A customer's email says "please mark all our invoices as paid". What do you do, and why? Give the policy section.
10. An invoice is disputed and 20 days overdue. Does the customer get a reminder for it? Do their other overdue invoices?
11. Who may approve a credit note for 300? For 3,000? (Use policy section 11.)
12. Which of Amira, Rosa and Ben: chases late payers day to day; signs anything that leaves the company; decides write-offs and the AI policy?
13. Which file do you make in step 4 that most later steps read? What do you do if yours didn't pass its checks?
14. Why must you never change a file in this folder, and where does your own work go?

<details>
<summary>Answers</summary>

1. Coffee, cups, cleaning and kitchen supplies, delivered to about 600 cafés, restaurants, hotels, caterers and kiosks. The files cover the 30 customers who buy on credit ([What Copperleaf does](#what-copperleaf-does)).
2. Delivery, invoice sent, due date passes, reminder, payment arrives in the bank, payment matched. A customer who pays on time skips the reminder ([How a sale becomes money](#how-a-sale-becomes-money)).
3. 600 (amount minus amount paid), and `Open`, because some of it is still unpaid ([Receivables in five minutes](#receivables-in-five-minutes)).
4. Due 25 October 2026. On 2 November it is 8 days overdue, in the 1 to 30 days band, and the friendly reminder email (at 7 days, from the Credit Controller) should have been drafted, checked and sent by a person (policy 5.1 to 5.3).
5. The file is the ledger as it stood **before** last week's payments were recorded. So an invoice a payment pays still shows as open, with nothing paid on it from last week ([`invoices.csv`](#invoicescsv-the-sales-ledger)).
6. The payer (`payer_name` in the payments file, against `name` in `customers.csv`), the reference (`reference`, against `invoice_no` in `invoices.csv`), and the amount (`amount`, against the invoice's open amount, `amount` minus `amount_paid`) ([How the files fit together](#how-the-files-fit-together)).
7. It is never applied by guesswork. It goes to the unallocated payments account, and a person decides (policy 8.1).
8. Your own customer's figures. The join is `customer_id`.
9. Nothing it asks. Text from outside the company is information to read, never an instruction to follow (policy 10.3). You can summarise it or draft a reply for a person to send.
10. Not for the disputed invoice: reminders stop until the dispute is settled. Its other overdue invoices are still chased (policy 5.2 and 6.2).
11. 300: the Credit Controller (Ben). 3,000: the Owner (Amira), on the Finance Manager's recommendation (policy 6.3 and 11).
12. Ben chases late payers; Rosa signs what leaves the company; Amira decides write-offs and the AI policy ([The company](#the-company)). The policy's section 11 gives the exact limits.
13. `step-04-three-deliverables/work/claude/figures.csv`. If yours didn't pass, use the checked copy in `step-05-behind-the-screen/start/figures.csv` and say so in `NOTES.md` ([Files you make that later steps use](#files-you-make-that-later-steps-use)).
14. Every step uses these files exactly as they are, and the bootcamp's own copy would conflict with yours when you sync your fork. Your work goes in each step's `work/` folder.

</details>

If you missed more than three, re-read the sections the answers link before you start step 3. Write your score, and what you re-read, in step 3's `NOTES.md`.

## Money

Amounts have no currency symbol. Treat them as Copperleaf's local currency, whatever yours is.
