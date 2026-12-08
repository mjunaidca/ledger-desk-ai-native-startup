# Real runs behind the plumbing and electrical guide pages

Written by Claude on 8 December 2026 at 03:30 UTC. The jobs, customer names and company names are made up.

How they were run: in the founder's Chrome, on claude.ai, signed in to his paid account (it shows "Ultra"), with the model set to Sonnet 5.5 at medium effort for the runs and set back to Opus 5.5 afterwards. A Free account was not used, so these runs do not prove what a Free account returns.

## Run 1, plumbing, ordinary chat, about 03:26 UTC: not used

Prompt: the same as run 2.

The estimate was right (subtotal $2,700, pump shown as "price needed"), but the answer was shaped by the account's saved memory, which a new owner does not have. It began "I'll check how your Sunrise estimates are set up first" and "Read memory", and it added: "You wrote "Sunrise Plumbing", but your earlier estimates went out as Sunrise Heating & Air" and "I couldn't find your sunrise-estimates skill in this session, so I didn't use your old layout." This chat is still in the founder's history under the title "Miller job estimate". Runs 2 and 3 were made in incognito chats, which use no saved memory and are not kept in history.

## Run 2, plumbing, incognito chat, about 03:27 UTC: used on the page

Prompt, sent as one message:

> Make an estimate from my notes for Sunrise Plumbing. Don't make up any prices. miller job. fifty gallon gas water heater fourteen fifty. expansion tank one eighty-five. new gas flex line forty-five. two shutoff valves thirty-five each. drain pan sixty. haul away the old tank ninety. permit one ten. labor two guys, three hours each, one fifteen an hour. also a recirculation pump.

Answer, as the page's text was read back:

    Estimate: Sunrise Plumbing
    Customer: Miller
    Date: December 8, 2026

    Item | Qty | Unit Price | Amount
    50-gallon gas water heater | 1 | $1,450.00 | $1,450.00
    Expansion tank | 1 | $185.00 | $185.00
    New gas flex line | 1 | $45.00 | $45.00
    Shutoff valves | 2 | $35.00 | $70.00
    Drain pan | 1 | $60.00 | $60.00
    Haul away old tank | 1 | $90.00 | $90.00
    Permit | 1 | $110.00 | $110.00
    Labor (2 technicians x 3 hrs = 6 hrs) | 6 hrs | $115.00/hr | $690.00
    Recirculation pump | 1 | Price needed | TBD

    Subtotal, excluding recirculation pump: $2,700.00
    Total: $2,700.00 + recirculation pump

    Things to confirm before sending:
    Recirculation pump: Your notes gave no price, so I left it blank rather than guess. Send me the pump price, and any extra labor for installing it, and I'll finish the total.
    Labor rate: I read $115/hr as per person, so 6 total labor hours. If $115 is the combined crew rate, labor would be $345 and the subtotal $2,355.
    Tax: None is included, since your notes didn't mention it.

    I can't save or send files in this conversation, so the estimate is above for you to copy.

Checked by hand: 1,450 + 185 + 45 + 70 + 60 + 90 + 110 + 690 = 2,700.

## Run 3, electrical, incognito chat, about 03:28 UTC: used on the page

Prompt, sent as one message:

> Make an estimate from my notes for Sunrise Electric. Don't make up any prices. cooper job. two hundred amp panel nine fifty. main breaker one sixty. ten new breakers eighteen each. ground rod and wire one forty. new meter base three twenty. patch the drywall one fifty. permit one seventy-five. labor two guys, five hours each, one ten an hour. also an ev charger outlet in the garage.

Answer, as the page's text was read back:

    Estimate for Sunrise Electric
    Customer/Job: Cooper
    Date: December 8, 2026

    Item | Qty | Unit price | Amount
    200 amp panel | 1 | $950.00 | $950.00
    Main breaker | 1 | $160.00 | $160.00
    New breakers | 10 | $18.00 | $180.00
    Ground rod and wire | 1 | $140.00 | $140.00
    New meter base | 1 | $320.00 | $320.00
    Drywall patch | 1 | $150.00 | $150.00
    Permit | 1 | $175.00 | $175.00
    Labor (2 workers × 5 hrs = 10 hrs) | 10 hrs | $110.00/hr | $1,100.00
    EV charger outlet in garage | 1 | Price needed | TBD

    Subtotal (excluding EV charger outlet): $3,175.00

    Materials: $1,750.00 (panel, main breaker, breakers, ground rod and wire, meter base)
    Drywall patch and permit: $325.00
    Labor: $1,100.00

    Notes
    The EV charger outlet had no price in your notes, so I left it as TBD and kept it out of the total. Send me the price (and whether it includes extra labor or materials) and I'll add it.
    I read "one ten an hour" as $110/hr per worker, so 2 workers × 5 hours each is 10 billable hours. If $110 is a combined crew rate, the labor line would be $550 instead.
    No tax, markup, or deposit terms are included, since none were in your notes.

Checked by hand: 950 + 160 + 180 + 140 + 320 + 150 + 175 + 1,100 = 3,175.

## What the pages show and leave out

Each page shows the table, the subtotal line and the two notes about the unpriced item and the labor rate, word for word. It leaves out the customer and date lines, the tax note, the electrical answer's three-line breakdown, the plumbing answer's "Total" line, and the line about saving files, which only an incognito chat gives. The page says "From a real answer", not "the whole answer".
