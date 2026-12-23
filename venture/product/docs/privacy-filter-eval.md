# How well the privacy filter works on our text

*Measured on 22 December 2026 on the founder's Mac with OpenAI Privacy Filter (4-bit weights, version `7ffa9a0`), on 135 made-up texts (`evals/privacy/texts.txt`): 63 messages, 26 receipts, 28 bank lines and 18 invoices. Every person is invented. The filter is one measured layer. It is not anonymization and it is not a guarantee.*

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

`node evals/privacy/run.ts` (about three minutes; add `--new` for the second set), then `python3 evals/privacy/report.py`.

## Assumed by Claude

- Half a name hidden counts as missed. A piece counts as found under any label.
- Claude wrote the texts and then the rules, so the rules' perfect score is likely too kind. The 30 new texts tested that.
- One set of 135 texts is small: one address more or less moves that line by 11 points.
- The time was measured on a busy Mac with 8 GB of memory, so it says little about Cloudflare. The Container's times on Cloudflare include the network from the founder's Mac, so the filter alone is faster. Its cost is worked out from prices, not read from a bill.
- "Typed" rows leave names and dates alone, as the founder chose for typed text. "Names too" rows also hide names, and leave dates and web addresses alone.
