---
type: Policy
title: "Sales tax on materials and jobs"
description: "Record sales tax by the owner's accountant's standing written instruction for each type of contract, and never decide the tax treatment ourselves."
status: draft
sources:
  - { id: fl, resource: "https://www.floridarevenue.com/Forms_library/current/gt800007.pdf", title: "Florida Department of Revenue, GT-800007 (R. 08/22), Sales and Use Tax on Building Contractors (opened 5 Dec 2026)" }
  - { id: azm, resource: "https://azdor.gov/transaction-privilege-tax/contracting-guidelines/mrra-contracting", title: "Arizona Department of Revenue, MRRA Contracting (opened 5 Dec 2026)" }
  - { id: azf, resource: "https://azdor.gov/transaction-privilege-tax/contracting-guidelines/contracting-faqs", title: "Arizona Department of Revenue, Contracting FAQs (opened 5 Dec 2026)" }
  - { id: case, resource: "https://floridarevenue.com/TaxLaw/Documents/15A-019.pdf", title: "Florida Department of Revenue, Technical Assistance Advisement 15A-019, 23 November 2015, taxpayer not named (opened 5 Dec 2026)" }
ksor:
  audience: [public]
  owner: human:expert
---

**Rule.** Ledger Desk never decides which sales tax treatment applies to a job. The treatment turns on the state, the wording of the contract and sometimes the size of the project, so the owner's accountant decides it. The main route is a standing written instruction for each type of contract the business uses, with the types defined by the accountant on the setup sheet; a contract that fits no type gets an instruction of its own. Ledger Desk records by the instruction. Two things are recorded the same way whatever the instruction says. Sales tax paid to a supplier on materials is part of the cost of those materials, on the job if there is one. A tax line on a customer's invoice is always Sales Tax Payable, never income. Any other tax the contractor itself owes on what it bills is not worked out by Ledger Desk: the accountant gives the amount for each period in writing, and only then is it recorded, as a tax expense and a liability until it is paid. Where the contractor works as a subcontractor, the accountant's instruction covers that too. If a contract has no instruction, record it by those two fixed lines and open a question, needed before a filing (rule 0a). If a supplier charged no tax on materials, record the purchase and open a question, "no tax charged". Paying the sales tax return itself has no rule yet.

**Real case.** In November 2015 Florida's Department of Revenue answered a business that supplies and installs doors and frames. It described the business's contracts as "retail sale plus installation" contracts and told it to keep collecting sales tax from customers, unless a contract is structured as a lump-sum real property contract; in that case tax is not collected from the customer and the business pays it when it buys the materials (Technical Assistance Advisement 15A-019).[^case] The same business, two contract types, two treatments.

**Worked example (made-up numbers unless it says "from that case").** The accountant's standing instruction for this business's Florida installs says the contractor pays tax on materials and the customer's invoice carries no tax line. The contractor pays $3,000 plus tax for materials on one of those installs: the whole amount paid is job material cost. A repair invoice shows a tax line of $14: it goes to Sales Tax Payable. A new kind of contract in Arizona fits no type: its costs go to the job, any tax line on its invoice goes to Sales Tax Payable, and a question is open for the accountant.

**Why.** In Florida the treatment depends on the type of contract: on lump sum, cost plus, guaranteed price and time and materials contracts the contractor pays the tax to the supplier, while on retail sale plus installation contracts the contractor collects tax on the materials.[^fl] In Arizona it depends on the kind of work: contractors doing maintenance, repair, replacement or alteration pay retail tax on materials,[^azm] while other contracting carries a tax of its own on the contractor's receipts.[^azf] An earlier draft of this rule held a table of these cases written by AI. A review found it incomplete in ways that could produce a wrong tax treatment, so the table was removed: the cases belong to the accountant, by type of contract.

**When to stop and ask.** Always: which treatment applies is a state and local tax question for the owner's accountant (rule 11). A contract that fits no type and has no instruction. A job in a state the accountant has not covered. A customer who claims an exemption.

*Written by Claude on 5 December 2026 and reworked the same day from several AI reviews that the founder shared and the CA finalist's one-line round 2 comments. Sources are official pages and public posts opened that day; every case link was opened again and its summary checked. Not from the committed expert, and not checked by a qualified professional. Real cases are as reported, not verified, with names left out. The CA finalist's round 2 comment on the first draft was "CHANGE: Introduce state- and contract-specific tax policies."; the finalist has not seen this wording.*

[^fl]: Florida Department of Revenue, GT-800007 (R. 08/22), Sales and Use Tax on Building Contractors (opened 5 Dec 2026) https://www.floridarevenue.com/Forms_library/current/gt800007.pdf
[^azm]: Arizona Department of Revenue, MRRA Contracting (opened 5 Dec 2026) https://azdor.gov/transaction-privilege-tax/contracting-guidelines/mrra-contracting
[^azf]: Arizona Department of Revenue, Contracting FAQs (opened 5 Dec 2026) https://azdor.gov/transaction-privilege-tax/contracting-guidelines/contracting-faqs
[^case]: Florida Department of Revenue, Technical Assistance Advisement 15A-019, 23 November 2015, taxpayer not named (opened 5 Dec 2026) https://floridarevenue.com/TaxLaw/Documents/15A-019.pdf
