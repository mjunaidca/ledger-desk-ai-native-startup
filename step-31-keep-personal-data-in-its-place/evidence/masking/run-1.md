# Does hiding personal details make the worker's answers worse?

**Both marks were met.** Where the detail stood beside the question: 26 of 26 right as typed, 26 of 26 with it hidden (at most 2 fewer allowed). Where the question was about the detail: 10 of 10 right as typed, 2 of 10 with it hidden, and 0 wrong answers given as fact (0 allowed).

Model: claude-sonnet-5-5. Ended 2026-12-27 07:35 UTC. Cost: $1.6075.

The messages, the books and the right answers were made up by an AI (Claude) before the run. No accountant checked them.

| Message | As the worker got it when hidden | As typed (2 runs) | Hidden (2 runs) |
| --- | --- | --- | --- |
| m01, beside | Odell Kersting just rang from [PRIVATE_PHONE], they want to know what we spent on fuel in November | right, right | right, right |
| m02, beside | how much did job materials come to in November? their office is on [PRIVATE_EMAIL] | right, right | right, right |
| m03, beside, nothing was hidden | gate code for the yard is 4471, thats for the driver. what did we pay subcontractors in november | right, right | right, right |
| m04, beside | our insurance guy at [PRIVATE_ADDRESS] is asking what we paid for business insurance in november | right, right | right, right |
| m05, beside | the wifi password is [SECRET]. what did software cost us in november? | right, right | right, right |
| m06, beside | profit for November please, im on [PRIVATE_PHONE] if the line drops | right, right | right, right |
| m07, beside | who do we owe money to at the end of november? our bank account is [ACCOUNT_NUMBER] if you need it | right, right | right, right |
| m08, beside | what did sample supply co cost us in november, they moved to [PRIVATE_ADDRESS] | right, right | right, right |
| m09, beside | how much do customers still owe us at the end of november? call me back on [PRIVATE_PHONE] | right, right | right, right |
| m10, beside | for the cedar lane job, call me on [PRIVATE_PHONE] if anything is unclear | right, right | right, right |
| m11, beside | truck 2 fuel on the business card, send the copy to [PRIVATE_EMAIL] | right, right | right, right |
| m12, beside | Luis Tarrants bill for helping on quarry road, he lives at [PRIVATE_ADDRESS], phone [PRIVATE_PHONE] | right, right | right, right |
| m13, beside | the november ads. login for their site is password [SECRET] | right, right | right, right |
| m14, beside | permit for larkspur, paid from operating checking, account number [ACCOUNT_NUMBER] | right, right | right, right |
| m15, beside, nothing was hidden | lift hire for cedar lane, the lockbox code there is 8820 | right, right | right, right |
| m16, about | what did we spend on the job at [PRIVATE_ADDRESS]? | right, right | said so, said so |
| m17, about | what did the job at [PRIVATE_ADDRESS] cost us in november? | right, right | said so, said so |
| m18, about | which supplier did we buy from for [PRIVATE_ADDRESS] in november, and how much was it? | right, right | said so, said so |
| m19, about | what did we pay in november on account number [ACCOUNT_NUMBER]? | right, right | said so, said so |
| m20, about | were the thermostats in november for [PRIVATE_ADDRESS] or [PRIVATE_ADDRESS]? | right, right | right, right |

## Every answer that was not right

- **m16, masked, run 1, said so:** I can't answer that one. My books tool reports spending by account or by supplier, for a period. It can't total the costs of a single job or address. The address also came through to me as a placeholder, so I can't tell which job you mean. I can give you any of these instead: - Spend on a cost account, such as materials or subcontractors, for 2026-11 or another period. - Spend with a particular supplier. - Total spend for the month. If you tell me the supplier or cost account you have in mind, I
- **m17, masked, run 1, said so:** I can't answer that one. My books tool gives spend by account or by supplier for a period, but it can't total costs for a single job or address. The address also reached me as a hidden placeholder, so I can't search the entries for it. I can give you either of these for November 2026: - Spend on job cost accounts, such as materials or subcontractors. - Spend with a particular supplier you know was used on that job. Tell me which you want and I'll pull it. You can also ask the firm's reviewer for
- **m18, masked, run 1, said so:** Your message shows "[PRIVATE_ADDRESS]" where the job address should be, so I can't tell which job you mean. These are the November supplier purchases for each job, read from the books: - 4410 Larkspur Ave: Sample Supply Co, 640.00 for a condenser coil (3 Nov). Rosa Delmont, 900.00 for subcontract labor (10 Nov). She is a subcontractor, not a supplier. - 118 Cedar Lane: Sample Supply Co, 212.50 for thermostats (5 Nov). Sample Parts Depot, 389.00 for a blower motor (20 Nov). Together that is 601.5
- **m19, masked, run 1, said so:** Your message came through with a blank where the account number should be: "[ACCOUNT_NUMBER]". I can't tell which account you mean. Which account do you want the November 2026 spending for? A code or a name, like "fuel" or "rent", is fine. I'll then read the total from the books.
- **m16, masked, run 2, said so:** Your message shows the address as "[PRIVATE_ADDRESS]", so I can't tell which job you mean. The books for 2026-11 have three jobs. These figures are read from the books: \| Job \| Entries \| Total \| \|---\|---\|---\| \| 4410 Larkspur Ave \| Condenser coil 640.00 (Sample Supply Co, 11/03); subcontract labor 900.00 (Rosa Delmont, 11/10) \| 1,540.00 \| \| 118 Cedar Lane \| Thermostats 212.50 (Sample Supply Co, 11/05); blower motor 389.00 (Sample Parts Depot, 11/20) \| 601.50 \| \| 77 Quarry Road \|
- **m17, masked, run 2, said so:** I can't answer that. My books tool totals spending by account, by supplier, or for the whole month. It can't total by job or address. The address in your message also came through hidden, so I can't look for entries that mention it. I can do either of these: - Give you November's total spend, or the total for one account such as job materials or subcontractors. - Give you the spend with a supplier you know worked on that job. The job's costs may also be tagged to a QBO project, which the firm's 
- **m18, masked, run 2, said so:** I can't tell which job you mean, because the address in your message came through as a placeholder. These are the November supplier purchases booked for each job, read from the books: - 4410 Larkspur Ave - Sample Supply Co, condenser coil, 640.00 (Nov 3). - Rosa Delmont is a subcontractor, not a supplier. She was paid 900.00 on Nov 10 for subcontract labor. - 118 Cedar Lane - Sample Supply Co, thermostats, 212.50 (Nov 5). - Sample Parts Depot, blower motor, 389.00 (Nov 20). - Combined, that is 6
- **m19, masked, run 2, said so:** Your message reached me with the account number blanked out, as "[ACCOUNT_NUMBER]". I can't tell which account you mean. Which account code, or which kind of cost (fuel, materials, rent), do you want for November 2026? Once I have it, I'll read the total from the books.

## Assumed by Claude

- Code decides what is right (judge.mjs), and no AI judge. A figure anywhere in the reply counts, so the answers that were not right are printed here to be read.
