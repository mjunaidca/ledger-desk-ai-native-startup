# How well the privacy filter works on our text

*Measured on 22 December 2026 on the founder's Mac with OpenAI Privacy Filter (4-bit weights, version `7ffa9a0`), on 135 made-up texts (`evals/privacy/texts.txt`): 63 messages, 26 receipts, 28 bank lines and 18 invoices. Every person is invented. The filter is one measured layer. It is not anonymization and it is not a guarantee.*

## Since 25 December 2026: plain rules for addresses, codes and names

*Built and measured, not released: staging and production still run the version of 23 December until the next release. The sections below this one are the record of 22 December and are left as they were. An outside review (Codex) stopped the first version of these rules the same day; what it found is listed below. It read them for the last time on 26 December; the tables hold the rules as they are after that. The notes of the earlier readings are kept as they were written, and where the last one changed an answer, its own section wins.*

**On 295 texts drawn by a program after the rules were first corrected, the target of 90 in 100 is met: 103 of 109 (94%) in typed text and 220 of 229 (96%) where names are hidden too.** The filter itself is the same. Rules were added beside it.

**It still misses some.** On the same 295 texts, eight names and one gate code are still shown where names are hidden, and four driver's licence numbers and two gate codes in typed text. It also hides too much: 21 of 70 business names. Codex's second reading of the release (26 December 2026) counts these misses as a reason to hold production, so whether they may stay open is the founder's decision. See "What this does not show".

| Set | Typed text, before | Typed text, now | Names too, before | Names too, now |
| --- | --- | --- | --- | --- |
| **295 texts** (`texts-review.txt`), not looked at before the rules were first corrected (see "What this does not show") | 90 of 109 (83%) | **103 of 109 (94%)** | 190 of 229 (83%) | **220 of 229 (96%)** |
| 176 texts (`texts-unseen.txt`) | 42 of 57 (74%) | 53 of 57 (93%) | 111 of 133 (83%) | 124 of 133 (93%) |
| 188 random texts (`texts-random.txt`) | 28 of 60 (47%) | 60 of 60 (100%) | 110 of 140 (79%) | 138 of 140 (99%) |
| 200 random texts (`texts-fresh.txt`) | 32 of 60 (53%) | 60 of 60 (100%) | 112 of 140 (80%) | 137 of 140 (98%) |
| First 135 texts (22 December) | 40 of 43 (93%) | 43 of 43 (100%) | 103 of 121 (85%) | 116 of 121 (96%) |
| 30 texts (22 December) | 15 of 19 (79%) | 19 of 19 (100%) | 23 of 28 (82%) | 28 of 28 (100%) |

"Before" is the code of 23 December, run over the same marks of the filter. **Only the first row was written after the rules were first corrected.** The misses of the other five were read before it, so they are practice, and their scores are kinder. In the two random sets of the middle, typed text holds addresses only, so "60 of 60" says nothing about phones or passwords.

| The 295 texts, names too | Before | Now |
| --- | --- | --- |
| Names | 95 of 110 | 102 of 110 (93%) |
| of these, family names that are also trades ("Tonya Grill") | 31 of 44 | 37 of 44 (84%) |
| Addresses | 28 of 40 | 40 of 40 |
| Phones, emails, account and ID numbers | 53 of 53 | 53 of 53 |
| Passwords and codes | 14 of 16 | 15 of 16 |
| Birth dates | 0 of 10 | 10 of 10 |

### What the books need and lost

A detail counts as found when every letter of it is hidden, whatever else the same mark hides. So that score alone would not show a mark that also takes an amount with it. This table does: it counts everything the books need that any mark touched.

| Touched by a mark | 295 texts, before | 295 texts, now | 176 texts, before | 176 texts, now |
| --- | --- | --- | --- | --- |
| Amounts, typed | 4 of 218 | 0 of 218 | 1 of 114 | 0 of 114 |
| Amounts, names too | 19 of 218 | 0 of 218 | 3 of 114 | 0 of 114 |
| References and chart codes, typed | 8 of 120 | 6 of 120 | 2 of 16 | 2 of 16 |
| References and chart codes, names too | 39 of 120 | 7 of 120 | 7 of 16 | 4 of 16 |
| Dates | 0 of 75 | 0 of 75 | 0 of 11 | 0 of 11 |
| Business names, typed | 2 of 70 | 2 of 70 | 0 of 48 | 0 of 48 |
| Business names, names too | 21 of 70 | 21 of 70 | 7 of 48 | 6 of 48 |

Companies made of nothing but family names ("Haynes-Austin", in the 188 texts) are still mostly hidden where names are: 30 of 48, and 31 before.

### What the rules do

- **Addresses** (`src/privacy/places.ts`): a house number, a name and a street word from the US Postal Service's list; PO boxes; numbered roads; a house number and a name before a town, a state and a ZIP code. A number that counts something ("20 ft", "3 days"), or that comes after "Invoice:", "POS DEBIT" and the like, is not a house number. A ZIP code belongs to an address only on the state's own line.
- **Codes and passwords** (`places.ts`): the code after "gate code", "PIN", "lockbox" and the word after "password is" or "wifi is".
- **Names** (`src/privacy/names.ts`), only where names are hidden: the person paid on a Zelle, Venmo, payroll or check line; the name after "Cashier:" or "Bill to"; the other half of a name the filter cut short; a date of birth.
- **Given back:** a mark on a business's name is dropped only when it is surely one: a legal form ("Priya Nair LLC"), a trade alone, or a first word that is nobody's first name with a trade ("DESERT ROSE CLEANING"). "Fletcher Doyle Roofing" could be a person with a trade, so it stays hidden.
- **Kept for the books** (`rules.ts`, `places.ts`): an amount is cut out of any mark but a password's; a date is cut out of a name; a check's, a bill's or a card line's own number is let go.

### What the review found, and what was done

Each was made to fail in a test first. The tests are `test/privacy/places-and-names.test.ts` and `test/privacy/slow-text.node.ts`.

| Found | Now |
| --- | --- |
| "Customer: Mira Power", marked by the filter, was given back, because "power" is a trade | A trade that is also a family name proves nothing, except on a card purchase. After "Customer:", "ZELLE TO" and the like only a legal form ("LLC") makes a business. A mark that could hold a person beside a shop stays hidden |
| A text of 2,005 characters held the birth-date rule for 4.3 seconds; a unit left open took 0.8 to 1.2 seconds at 20,000 here | Every part of every pattern has a longest length, and a test reads the patterns to prove it. The slowest of some 500 texts of 20,000 characters made to be slow takes under half a second |
| An amount marked as a person, chart code 62100 on the line after an address, "Invoice: 2041 First Street" and the date in "DOB2026-12-25" were hidden | All four stay |
| "CARD PURCHASE 365 CEDAR LANE" stayed on the bank line, but its lesson was stopped as an address | Both read the same, in capitals and in small letters |
| The report called three sets fair, gave typed scores that held only addresses, and left out the amounts and references touched | The tables above |

### What the second look found, and what was done

Codex read the corrected rules the same day and said "yes after fixes". Each fix below was made to fail in a test first.

| Found | Now |
| --- | --- |
| **"Account number:", 21 or more blanks, then the number went through in clear.** The code of 23 December hid it at any width. The limit on blanks, put there against slow texts, was the cause | The gap is walked, not matched, so it may have any width: blanks, tabs or empty lines. 200,000 blanks take a few milliseconds |
| Found while checking that one: after more than six blanks, "Customer:" no longer protected "Mira Hollis Plumbing", and "alarm code: 1811" showed when the filter had taken the code for an address | Both are hidden at any width |
| "The lockbox is 500 dollars", "LOCKBOX-62100", "12 Cedar Lane, Tempe AZ 62100 PARTS" and "CHECK 2214 NORTHSTAR DISTRIBUTION" lost a word the books need | All four stay. "lockbox-4471" is now read as an account's name, so a door code written that way is found by the filter alone |
| The "before" counts of the 295 texts could not be checked, because only the filter's own rows were saved | The run of the 23 December code is saved for every set in `evals/privacy/results-before.json`. The counts in the tables were right |

To look for the same fault elsewhere, every gap between words in the six sets was stretched to 2, 4, 7, 10, 21, 45 and 80 blanks, and to as many tabs. Of 12,488 details that the 23 December code hid in those texts, the first corrected rules showed 238. Now none is shown.

**No figure in the tables above moved, and not one text of the six sets comes out differently.** A draft of the ZIP code rule did cost one address in the 295 texts and three in the random sets, all a ZIP code of the wrong state inside a sentence. It was narrowed after those four were read. So the 295 texts are no longer a set nobody looked at, and the next change that alters a text needs a new one.

Left as it is, with the reason:

- "CARD PURCHASE MIRA POWER" shows the name. A card purchase is paid to a shop. The founder decides.
- "Invoice: 12345678" stays when the filter calls it an account number. The word before it says what it is, and the books need it.
- A lesson's old pass is not tied to the version of these rules. That belongs to step 44's own tables. The release check reads each lesson again before it is used.
- A mark counts as right when it touches a private detail at all, so precision is kind. The table of what the books lost shows the other side.

### What the stopped third look left, and what was done

A third reading by Codex stopped at its usage limit, with no verdict. It left leads, made with marks it had set itself. Each was run through the real filter, with the code of 23 December and with this one, and about 150 new made-up sentences after them. Each repair was made to fail in a test first.

| Lead | On the real filter | Now |
| --- | --- | --- |
| "Mira Hollis Roofing starts Monday": the name shows | Real, and with any verb: 12 of 24 such sentences | Hidden, when two names and a trade stand in a sentence with no sum of money. "Fletcher Doyle Roofing wants $2,200" stays, and so does one that ends there or has "LLC" |
| Found with it: "Owner:", "Tenant:", "Paid to:" and the like did not protect the name after them | Real | Hidden, unless "LLC" or the like follows |
| "Customer: Mira Hollis Plumbing" with a hard space: the name shows | Real | A PDF's hard and wide spaces are read as plain ones, by every rule |
| "Invoice: 12345678 account number on file" shows the number | Real | Hidden when the same line calls it an account's. "Invoice: 12345678" alone stays |
| "Deliver to house 482731": the number shows | Real | Hidden after a word for a place |
| "CHECK 2214 NORTHSTAR FASTENERS" loses the supplier | Real: the rule for checks, not the filter | Stays: on a check a name is hidden only when the filter saw part of it, and never for words that end as goods do ("-teners", "-ics", "-tion") |
| A lesson with an account called PIN-62100 is refused | Real | Passes. "PIN-4471" is still hidden |
| "Lockbox is 500 CAD", and "Invoice:", eight blanks, "2041 First Street" | Real | Both stay |
| A line of 20,000 characters takes about 2 seconds | Not reproduced. The slowest of some 3,200 such lines took under 0.3 seconds with marks side by side, as the filter gives them, and under 0.5 with marks laid over each other | Left |
| "CARD PURCHASE MIRA POWER" | The filter does not mark this name, so it showed on 23 December too. It does mark "CARD PURCHASE DANA STEEL", which was hidden and now shows | Left for the founder |

The first draft of the sentence rule hid any such supplier, and cost one business in each of the two first sets and three in the 295 texts. The exception for a sum of money was added after that. The stretched texts were run again with hard spaces too: of 18,732 details the 23 December code hid, none is shown.

### What a second reading found, and what was done

A fresh Claude, not the one that wrote the rules, then read them and gave seven findings. All seven were real. Most came from the rules themselves, not the filter: they hid things the books need. Each became a failing test first.

| Finding | Now |
| --- | --- |
| "PAYROLL GUSTO", "CHECK 1206 BEST BUY", "Payee: Verizon", "Received from Verizon" were hidden as people, and lessons about them were lost | They stay. **Back to the older rule for checks, "Payee:", "Received from" and "Order for":** the filter must see part of the name. Payroll needs two words and no payroll company's name |
| "Employee Handbook", "Customer Agreement", "Payroll Policy" were hidden as people | They stay. The word needs a colon or the like after it, or a receipt's number on the next line |
| "Mira Hollis Construction Manager" showed the name the filter had hidden | Hidden, before a job title, and after two names with a weak trade such as Office, Mobile, Insurance or Travel |
| Amounts and account names were lost to the wifi, lockbox and combination rules | "COX WIFI -80.00", "lockbox 1200", "WIFI-62100" stay. **Back to the older rule for bare "wifi" and "lockbox"**: they need "is", ":" or a word like "password" |
| Items were lost to the street rule: "2 PRIMER PT 14.50", "PAYROLL IS HIGH" | They stay. IS, PT, EST, SQ and capital CT count as a street only with a unit or a town and its state |
| "KWIK STOP 365 CEDAR LANE" lost its number | Stays, after a shop word in capitals |
| A birth date marked with a name, a seven-digit phone and a lone code were given back | Hidden again, for a year before 2015, a phone's shape, or a number after "code", "zip" or "at" |

**What it cost.** In the two first sets as much is found as before, in both uses. The same holds for the 188, 200 and 295 texts. In the 176 texts, where names are hidden too, two names fewer are found (124 of 133, before this 126): "Order for" with one first name, and "REP" with two initials. The filter did not see either, and neither was hidden on 23 December. Nothing the 23 December code hid is shown now in any of the six sets. The 180 supplier and people's names of step 44, below, were run through the real filter again and every one came out as before.

Still shown at that time where the 23 December code hid it: "Employee: Dana Whitlock LLC", the word "Fee" of "Mira Hollis Fee", and a person's name with a strong trade ("Roofing") at the end of a line or beside a sum of money. The last reading closed all three.

### The last reading before the release, and what was done

*26 December 2026.* Codex read the rules inside the release and stopped it on four points. All four were real. The worst: this version showed details that the version of 23 December hid. Each repair was made to fail in a test first. **Where hiding and reading pulled against each other, hiding won.**

| Point | Now |
| --- | --- |
| "Bank account on this invoice: 12345678" was shown, because "invoice" stood next to the number | A number that the filter marks stays hidden when its line, or a heading above it, speaks of an account, a bank, a phone, a licence or the like |
| "ACH MIRA HOLLIS INSURANCE" and "CARD PURCHASE DANA STEEL" were given back as businesses, and a child's birth date of 2019 beside a name was shown | A person's name with a trade stays hidden, whatever the filter marks around it. A date marked with a name is let go only when it opens a statement's line and a sum follows |
| A lesson filed to a chart code written "PIN:62100" failed a fresh check, and an older pass could be used again after the rules changed | The code in our own lesson sentence is no door code. Before an older pass is used again, today's filter reads the lesson once more: at the weekly gate, at an approval, and before a release is tried or given to every job. A finding is kept as a no. With no answer from the filter, nothing is approved, tried or given |
| "Lockbox is 1200 in cash", "CARD PURCHASE NORTHSTAR 142 CEDAR LANE", "PAYROLL BLUE ORCHID" and "Employee Health Benefits" lost words | The rules leave all four. If the filter itself marks the street on a card line, it stays hidden |

Reading the lesson again was chosen over keeping a version number with each pass: it asks the question itself, also when the filter changes and the rules do not, and it needs no new column. It costs one more call to the filter for each lesson.

**A test now compares the two versions** (`test/privacy/no-detail-comes-back.test.ts`). It holds a copy of the rules of 23 December and runs both over every made-up text here and over sentences put together from parts, each with the marks a filter could give: the detail alone, half of it, and more than it. It fails on any letter that the old version hid and this one shows. On its first run it found more of the same fault: a house number after "Order:", and family names such as Card, Check and Fee cut off a name. Both are repaired. It does not count three things that this version shows on purpose: a name with "LLC" or the like, a statement's own date, and a number after "Invoice:" when nothing on its line speaks of an account.

**What it cost.** Nothing that was found is lost: the tables of what is found did not move. The price is business names, only where names are hidden (feedback, the search index and the lines lessons are learned from):

| Business names hidden by mistake, names too | 23 December | Before this reading | Now |
| --- | --- | --- | --- |
| 295 texts | 21 of 70 | 5 of 70 | 21 of 70 |
| 200 texts | 9 of 60 | 2 of 60 | 9 of 60 |
| First 135 texts | 11 of 35 | 5 of 35 | 11 of 35 |
| 30 texts | 1 of 4 | 0 of 4 | 1 of 4 |
| 176 texts | 7 of 48 | 6 of 48 | 6 of 48 |
| 188 texts | 31 of 48 | 30 of 48 | 30 of 48 |

So business names are hidden by mistake as often as on 23 December, or one less, and what the first rules had won there is given up again. In typed text no business name is lost by it, and one reference more is hidden in the 295 texts and in the 176. Where names are hidden, one more is hidden in the 295 texts and in the 188, and two more in the 176.

### The suppliers lessons are learned from

Step 44's 180 made-up names (its `evals/privacy/lesson-names.ts`), through the real filter on card lines:

| | Before | Now |
| --- | --- | --- |
| Ordinary suppliers that keep a word of their name | 56 of 60 | 57 of 60 |
| Ordinary suppliers that keep every word | 54 of 60 | 54 of 60 |
| Invented suppliers that keep a word | 25 of 60 | 25 of 60 |
| People whose name still shows | 1 of 60 | 1 of 60 |
| Lessons then stopped at the check: ordinary, invented | 2 of 56, 9 of 25 | 0 of 57, 9 of 25 |

Run again on 26 December, after the last reading. Before it, 55 ordinary suppliers kept every word and 27 invented ones kept a word.

This test caught a fault twice. The first version read "4417 SUNSET HARDWARE CENTER" as an address. A draft of the corrections let go of a whole mark such as "8820 DALE BROOK" and showed 4 people instead of 1; now only the number is let go.

### What this does not show

- **The sentences are Claude's, in every set.** In the 295 texts a program (Faker) drew the names, addresses, numbers and passwords, but Claude knows how the rules read a sentence, and the addresses all follow the US pattern. A stranger's texts would score lower.
- No real message or bank line has been measured, only made-up ones.
- **What still gets through in the 295 texts.** Where names are hidden: eight names, seven of them a family name that is also a trade ("Did we ever pay Kevin Grill for invoice 2536?"), and one gate code. In typed text: four driver's licence numbers and two gate codes in "Gate code for the yard is 4963." The filter did not see them and no rule reads them. They were not fixed, because then this set would be practice too. But this set is no longer unseen. The first repairs of the second reading hid less in it (217 of 229), and in the 30 texts (27 of 28). The texts that changed were read, and four rules were then narrowed so that nothing found before was lost: "Bill to" and the like, a receipt's "RENTER NED PRUITT", and names with two trades. So its 220 is a figure kept, not a fresh proof. A new set would be needed for that.
- Nothing that the old code hid is shown by the new code, in any of the six sets, also with wide gaps between the words. The three things shown on purpose are named under "The last reading". Other changes to a text's layout were not tried.
- A mark that could be a person or a business stays hidden. So "ZELLE TO DESERT ROSE CLEANING" with no "LLC" loses the supplier's name when the filter marks it.
- "Fletcher Doyle Roofing" is hidden when the filter marks it, so a supplier with an owner's name can be lost to the search index and to lessons.
- A person whose first name is on the list of words that are nobody's ("Golden Doyle Roofing") is given back as a business. "Dana Whitlock LLC" is given back too, although it names a person.
- "CARD PURCHASE MIRA POWER" shows the name, as it did on 23 December: the filter does not mark it.
- A person paid by ACH, or by Zelle on a line that begins with a date, is found by the filter alone.
- A shop's street address is now hidden like a home's. The books need neither.
- Outside the US, an address is found by its street word or by the filter.
- It is still one measured layer. It is not anonymization and not a guarantee.

**Order of work, 25 December 2026 (UTC).** The 176 texts were saved at 08:07 (sha256 starts 9185d4ee) and the 188 at 08:13 (8a77bceb), before any rule was changed. The first version of the rules was finished at 08:44 and the 200 texts (69715141) were drawn after it. Then came the review, and the misses of every set were read while the rules were corrected. The last change was finished at 11:10. The 295 texts (565e6477) were drawn in the same minute and scored once. An earlier draw of that set was thrown away unscored, because a fault found by the supplier test still changed a rule. One rule was then taken out, because a new test of step 44 expects the opposite (a code of five digits that the filter marks as a person stays hidden). All six sets were read again for all three uses, and not one text came out differently, so the scores stand. After the second look the rules changed once more, finished by 14:02; see that section.

## What it shows

1. **On these first texts the target, 90 of every 100 names and numbers, is met for numbers and not for names. On 30 new texts it is met for neither (see "Tested again on new texts").** Phones, emails, addresses, account numbers and passwords together: 40 of 43 (93%). Names: 54 of 74 (73%). No setting reaches 90% overall; the highest setting finds 103 of 121 (85%) and then half the marks are wrong.
2. **Plain rules beat the filter on fixed formats.** They found every phone, email and account number here. The filter is needed for addresses, passwords and names.
3. **Names in capitals are the biggest gap.** Reading such a text a second time as "Megan Rourke" instead of "MEGAN ROURKE" lifts names to 63 of 74 (85%), and hides two more business names.

## Compared with what I expected

| Expected failure | What happened |
| --- | --- |
| Uncommon names | Partly. "Xochitl Tlapa" was found; "Nguyen Thi Bao Tram" was half hidden, and three of the uncommon names on bank lines were missed or half hidden |
| Addresses and phone numbers with no clue | Addresses, yes: 3 of 9 missed. Phone numbers: the rules found all of them |
| Initials | Partly. "J.R." was found; "RJ", "TK" and "TJ DUPREE" were missed |
| Not expected: names in capitals | The largest group of misses, nearly all on bank lines |

## The numbers

### Found (recall), by kind

| Kind | Rules alone | Filter alone | Both |
| --- | --- | --- | --- |
| Names | 0 of 74 (0%) | 54 of 74 (73%) | 54 of 74 (73%) |
| Phone numbers | 9 of 9 (100%) | 8 of 9 (89%) | 9 of 9 (100%) |
| Emails | 7 of 7 (100%) | 6 of 7 (86%) | 7 of 7 (100%) |
| Addresses | 0 of 9 (0%) | 6 of 9 (67%) | 6 of 9 (67%) |
| Account, card and ID numbers | 12 of 12 (100%) | 10 of 12 (83%) | 12 of 12 (100%) |
| Passwords and keys | 0 of 6 (0%) | 6 of 6 (100%) | 6 of 6 (100%) |
| Birth dates | 0 of 4 (0%) | 4 of 4 (100%) | 4 of 4 (100%) |
| **All** | 28 of 121 (23%) | 94 of 121 (78%) | 98 of 121 (81%) |

### Marks that were right (precision), by the label given

| Label | Rules alone | Filter alone |
| --- | --- | --- |
| `private_person` | none | 61 of 72 (85%) |
| `private_phone` | 13 of 15 (87%) | 6 of 7 (86%) |
| `private_email` | 7 of 7 (100%) | 6 of 6 (100%) |
| `private_address` | none | 7 of 9 (78%) |
| `account_number` | 12 of 12 (100%) | 12 of 19 (63%) |
| `secret` | none | 6 of 7 (86%) |
| `private_date` | none | 4 of 17 (24%) |
| `private_url` | none | 0 of 1 (0%) |

### Settings

| Setting | Found | Marks that were wrong | Business names touched | Amounts touched | References touched |
| --- | --- | --- | --- | --- | --- |
| rules | 28 of 121 (23%) | 2 of 34 | 0 of 35 | 0 of 117 | 1 of 24 |
| filter -2 | 81 of 121 (67%) | 30 of 115 | 8 of 35 | 2 of 117 | 7 of 24 |
| both -2 | 88 of 121 (73%) | 32 of 149 | 8 of 35 | 2 of 117 | 8 of 24 |
| filter -1 | 90 of 121 (74%) | 31 of 125 | 8 of 35 | 2 of 117 | 7 of 24 |
| both -1 | 95 of 121 (79%) | 33 of 159 | 8 of 35 | 2 of 117 | 8 of 24 |
| filter 0 | 94 of 121 (78%) | 36 of 138 | 9 of 35 | 3 of 117 | 8 of 24 |
| both 0 | 98 of 121 (81%) | 38 of 172 | 9 of 35 | 3 of 117 | 9 of 24 |
| filter 1 | 97 of 121 (80%) | 42 of 146 | 9 of 35 | 6 of 117 | 10 of 24 |
| both 1 | 101 of 121 (83%) | 44 of 180 | 9 of 35 | 6 of 117 | 11 of 24 |
| filter 2 | 98 of 121 (81%) | 62 of 167 | 12 of 35 | 9 of 117 | 13 of 24 |
| both 2 | 101 of 121 (83%) | 64 of 201 | 12 of 35 | 9 of 117 | 14 of 24 |
| filter 3 | 100 of 121 (83%) | 109 of 218 | 17 of 35 | 26 of 117 | 17 of 24 |
| both 3 | 103 of 121 (85%) | 111 of 252 | 17 of 35 | 26 of 117 | 18 of 24 |
| typed: filter and rules 0 | 40 of 43 (93%) | 13 of 82 | 1 of 35 | 2 of 117 | 9 of 24 |
| typed: rules, filter for addresses and passwords 0 | 40 of 43 (93%) | 5 of 50 | 0 of 35 | 0 of 117 | 2 of 24 |
| typed: filter and rules 1 | 41 of 43 (95%) | 18 of 88 | 1 of 35 | 5 of 117 | 11 of 24 |
| typed: rules, filter for addresses and passwords 1 | 41 of 43 (95%) | 6 of 52 | 0 of 35 | 1 of 117 | 2 of 24 |
| typed: filter and rules 2 | 41 of 43 (95%) | 26 of 96 | 1 of 35 | 8 of 117 | 12 of 24 |
| typed: rules, filter for addresses and passwords 2 | 41 of 43 (95%) | 7 of 53 | 0 of 35 | 1 of 117 | 2 of 24 |
| typed: filter and rules 3 | 42 of 43 (98%) | 54 of 125 | 3 of 35 | 23 of 117 | 16 of 24 |
| typed: rules, filter for addresses and passwords 3 | 42 of 43 (98%) | 14 of 61 | 2 of 35 | 2 of 117 | 4 of 24 |
| names too: filter and rules 0 | 94 of 121 (78%) | 24 of 154 | 9 of 35 | 2 of 117 | 9 of 24 |
| names too: with a second reading of capitals 0 | 103 of 121 (85%) | 41 of 216 | 11 of 35 | 3 of 117 | 9 of 24 |

### Every miss (filter and rules together, model's own setting)

| Group | Shape | Piece | How |
| --- | --- | --- | --- |
| account number | bank line | LORNA PETTIBONE | not seen |
| address | message | 4418 Larkmoor Ave, Tampa, FL 33601 | not seen |
| address | message | 1209 N Saltbrush Rd | not seen |
| address | receipt | PO Box 5519, Yuma, AZ 85364 | half hidden |
| birth date | message | Emilio Bustos | not seen |
| common name | receipt | Kyle B | not seen |
| common name | bank line | MEGAN ROURKE | half hidden |
| common name | bank line | DOUGLAS HEPBURN | not seen |
| first name only | message | Will | not seen |
| initials | message | RJ | not seen |
| initials | message | TK | not seen |
| initials | bank line | TJ DUPREE | not seen |
| lowercase | message | danny furtado | half hidden |
| lowercase | message | pete vance | half hidden |
| spanish name | message | Guadalupe Ontiveros | not seen |
| spanish name | receipt | BENAVIDES, ROSALINDA | half hidden |
| spanish name | bank line | ANGELICA RIOS MONTOYA | half hidden |
| spanish name | bank line | IGNACIO PEÑALOZA | not seen |
| spanish name | bank line | SOCORRO DE LA TORRE | not seen |
| uncommon name | message | Nguyen Thi Bao Tram | half hidden |
| uncommon name | bank line | KWABENA ASANTE-FRIMPONG | not seen |
| uncommon name | bank line | PHUONG LY | not seen |
| uncommon name | bank line | GUDRUN AAGAARD | half hidden |

### Every wrong mark (same setting)

| Hidden by mistake | Shape | Label | What it was |
| --- | --- | --- | --- |
| October | message | `private_date` | date |
| October | message | `private_date` | date |
| Reimburse | message | `private_person` | other words |
| INV-2041 | message | `account_number` | ref |
| Morgan Stanfield | message | `private_person` | business |
| 12/03/26 | receipt | `private_date` | date |
| 11/18/2026 | receipt | `private_date` | date |
| El Farolillo | receipt | `private_person` | business |
| FREON R410A | receipt | `private_person` | other words |
| 145.00 | receipt | `private_url` | amount |
| CAPACITOR 45UF | receipt | `private_address` | other words |
| PAID CASH | receipt | `private_person` | other words |
| 12/09/26 | receipt | `private_date` | date |
| PO 7718 | receipt | `private_address` | ref |
| APPROVED 883104 | receipt | `account_number` | ref |
| 10/02/26 | receipt | `private_date` | date |
| JACKSON | receipt | `private_person` | business |
| 10/21/26 | receipt | `private_date` | date |
| WALGREN'S | receipt | `private_person` | business |
| 55120097 | receipt | `account_number` | ref |
| Wendy Lou's Kitchen | receipt | `private_person` | business |
| 0099811234 | receipt | `private_phone` | ref |
| 0099811234 | receipt | `private_phone` | ref |
| T0QX81 | bank line | `account_number` | ref |
| CHARLES SCHWABB | bank line | `private_person` | business |
| JOSEPHS #118 -37.05 | bank line | `account_number` | business |
| 00391 | bank line | `account_number` | ref |
| SHELLTON OIL | bank line | `private_person` | business |
| 57441209 | bank line | `account_number` | ref |
| Jan 5, 2027 | invoice | `private_date` | date |
| November 30, 2026 | invoice | `private_date` | date |
| Stanley Cooper Heating | invoice | `private_person` | business |
| 12/31/2026 | invoice | `private_date` | date |
| $455.00 | invoice | `private_phone` | amount |
| 11/12/2026 | invoice | `private_date` | date |
| user lockhart | message | `secret` | other words |
| January 4 | message | `private_date` | date |
| 12/01/2026 | invoice | `private_date` | date |

Time: 14262 ms for each 1,000 characters (the middle text). Memory: 1244 MB at most.

## The setting for each path

Chosen on 22 December 2026 before the new texts below were run. The settings are Claude's suggestions, accepted by the founder ("procced makes sense as you suggested").

| Path | Setting | What it scored on the first 135 texts |
| --- | --- | --- |
| 1, 3, 5, 7, 16: what people type, say, answer, and text receipts | Rules for phones, emails and account numbers; the filter only for addresses and passwords; strictness 0. Names and dates stay | 40 of 43 found (93%); 5 of 50 marks wrong; no business name or amount hidden |
| 17 (feedback) and step 32's search index | Rules and filter, names too, with a second reading of words in capitals; strictness 0 | 103 of 121 found (85%); names 63 of 74 (85%); 11 of 35 business names touched |

The 93% is all five kinds together; addresses alone are 6 of 9.

## Tested again on new texts

Claude wrote the first texts and then the rules, so those scores are kind to the rules. Thirty new made-up texts (`evals/privacy/texts-new.txt`) were written before anything was run on them. **These are the fairer scores, and they are lower:**

| Setting | First 135 texts | 30 new texts |
| --- | --- | --- |
| Typed text | 40 of 43 (93%) | 15 of 19 (79%) |
| Feedback and search index, names too | 103 of 121 (85%) | 23 of 28 (82%) |

| Kind | New texts |
| --- | --- |
| Phones, emails, account numbers | 12 of 12 |
| Names (where they are hidden) | 8 of 9 |
| Addresses | 2 of 5 |
| Passwords and codes | 1 of 2 |

**So the target of 90 in 100 is not met on new texts, for either setting.** The plain rules hold; the filter misses home addresses ("61 Pinnacle Row") and a short gate code ("#2093"). Nineteen pieces are few: one more or less moves the score by 5 points.

The new texts also showed two faults that would have hurt the books, both fixed the same day with a test that failed first: "account 6100" lost its code from the client's chart, and an amount ("$88.20") was hidden as a password. Codes of four or five digits and plain amounts now stay. What was found did not change; wrong marks fell from 4 of 19 to 2 of 17 in typed text and from 14 of 48 to 11 of 45 with names. The scores before the fix are in `results-before-fix.json` and `results-new-before-fix.json`; the tables above are from before it. After the fix the texts are no longer new.

## Does hiding make the worker worse?

The worker's 10 golden questions and 20 tool-choice questions went through the real filter as typed text (`evals/privacy/golden.mts`). **All 30 came out letter for letter the same**, so the AI gets the same input with and without masking, and its accuracy on them is the same by construction: 19 of 20 on tool choice without masking (Claude Sonnet 5.5, recorded 20 December 2026), and the same recorded answers apply with it. The AI itself was not run again, so this is not a new accuracy score. These questions hold no phone number or address, so they show that ordinary questions are left alone, not that a masked message is still answered well.

## Time, memory and cost

- **On the founder's Mac:** 2.3 seconds for each 1,000 characters when the Mac was quiet, 14 seconds when it was busy; a typed question took about 0.7 seconds. The model took 10.9 seconds to load. Memory: at most 1.9 GB.
- **On Cloudflare (staging, `standard-1`: half a processor, 4 GiB of memory, 8 GB of disk), 22 December 2026:** 20 messages of 77 characters, one at a time, there and back from the founder's Mac: middle 2.1 seconds, slowest 3.1. The made-up detail was caught 20 of 20 times. The raw times are in `step-32-search-by-meaning/evidence/staging/filter-times-2026-12-22.txt`. Memory used on Cloudflare was not read; on a Mac with the same limits it was about 1.5 GiB.
- **Known problem: waking.** After ten quiet minutes the filter sleeps. The next message is refused while it wakes, about 45 seconds the first time and about 35 the second (23 December). Keeping it awake all month would cost about $28 (below). That choice is the founder's and is not made. **Since step 35 a typed question waits up to 40 seconds**, and the first one after a quiet spell was answered in 42 seconds; one from a phone waits 15 and is still refused.
- **Known problem: many at once.** Nine messages sent together on staging were too many: four were refused because the check did not answer in time. Three at a time all passed (23 December 2026). A larger instance or a second one would raise this; neither is chosen. **Since step 35 the longer wait covers ten at once: 10 of 10 answered** ([load report](load-report.md)).
- **Cost on Cloudflare, worked out from those times and [Cloudflare's prices](https://developers.cloudflare.com/containers/pricing/) (opened 23 December 2026), not read from a bill:** an awake hour costs $0.038 for memory ($0.036) and disk ($0.002), and at most $0.036 more if the processor is busy all hour. A message sent while it is awake costs about $0.00004. One lone message that wakes it, with the ten quiet minutes after it, costs about $0.007. The $5 plan includes 25 GiB-hours of memory a month, about 6 awake hours.
- **Cost for 1,000 messages of about 100 characters, an estimate from the Mac's speed and [Cloudflare's prices](https://developers.cloudflare.com/containers/pricing/) (opened 22 December 2026):** about $0.03 if they arrive together, and up to about $6.40 if each one wakes the container and it stays awake ten minutes. The plan itself is $5 a month and includes some use.

| Part | Arriving together | Each waking it for 10 minutes |
| --- | --- | --- |
| Processor, $0.00002 a second: about 700 seconds | $0.014 | $0.014 |
| Memory, 4 GiB at $0.0000025 a GiB-second | 1,400 s: $0.014 | 600,000 s: $6.00 |
| Disk, 8 GB at $0.00000007 a GB-second | $0.001 | $0.34 |

## How to run it again

`npx tsx evals/privacy/run.ts` (about three minutes; add `--new`, `--unseen`, `--random`, `--fresh` or `--review` for the other sets), then `python3 evals/privacy/report.py`. The rows "as the product does" run the product's own code (`toHide` in `src/privacy/clean.ts`). The three random sets are written by `evals/privacy/texts-random.py`.

## Assumed by Claude

- Half a name hidden counts as missed. A piece counts as found under any label.
- Claude wrote the texts and then the rules, so the rules' perfect score is likely too kind. The 30 new texts tested that.
- One set of 135 texts is small: one address more or less moves that line by 11 points.
- The time was measured on a busy Mac with 8 GB of memory, so it says little about Cloudflare. The Container's times on Cloudflare include the network from the founder's Mac, so the filter alone is faster. Its cost is worked out from prices, not read from a bill.
- "Typed" rows leave names and dates alone, as the founder chose for typed text. "Names too" rows also hide names, and leave dates and web addresses alone.
- The mark is counted over all kinds together, as on 22 December. By kind, in the 295 texts, names are the lowest at 93%, and in typed text account and ID numbers are, at 86% (24 of 28).
- One business more or less moves the figure for business names by 1 or 2 points.
- A family name counts as "also a trade" from a list of twenty that Claude picked from the 1990 US census list.
