# Gap analysis: what three larger buyers will ask for

*Step 47, 24 December 2026. Drafted by Claude, confirmed by the founder, 26 December 2026.*

**Where this comes from, plainly.** We have had **no conversation with a larger prospect**, so nothing below comes from one. It comes from public rules and one public buyer's own supplier requirements, all opened on 24 December 2026, and from what the product does today. The three accounts are kinds of buyer, not firms we know. In the five talks we did have ([synthesis](../../evidence/interviews/synthesis-1.md)), nobody mentioned single sign-on, SOC 2 or procurement.

## The three accounts

| | A. Growing practice | B. Regional CPA firm | C. Trades group |
| --- | --- | --- | --- |
| Segment | US bookkeeping and accounting practice | US firm with tax, audit and client accounting | One owner of several US heating and plumbing companies |
| Size (assumed) | About 40 client files, 8 to 12 staff | 100 to 200 staff | 8 to 12 companies, a controller and an IT supplier |
| Who decides | A partner, alone | Partner, IT lead, risk or legal | Controller, IT supplier, finance director |
| Likely sticking point | Setup, support, our small size | Security review and contract | One view across companies, sign-in, QuickBooks |

## What is asked, and by whom

| Source | What it says | Who it touches |
| --- | --- | --- |
| [FTC Safeguards Rule, 16 CFR 314.4](https://www.law.cornell.edu/cfr/text/16/314.4) | Choose service providers able to keep safeguards, bind them by contract and reassess them (f). Multi-factor sign-in for anyone reaching an information system (c)(5). Encryption held and in transit (c)(3). A log of what authorised users do (c)(8). A written incident plan (h) | A and B when they prepare taxes: the [FTC names tax preparation firms](https://www.ftc.gov/business-guidance/resources/ftc-safeguards-rule-what-your-business-needs-know). Below 5,000 consumers, [some parts don't apply](https://www.law.cornell.edu/cfr/text/16/314.6), (h) among them; (c) and (f) still do |
| [IRS Publication 4557](https://www.irs.gov/pub/irs-pdf/p4557.pdf) (Rev. 6-2024), page 13 | The same list for tax professionals: multi-factor sign-in, providers bound by contract | A and B |
| [CPA Practice Advisor, 27 February 2025](https://www.cpapracticeadvisor.com/2025/02/27/5-security-questions-cpa-firms-should-ask-tax-automation-vendors/156676/) | Five questions for a software supplier. It says suppliers handling client data "must be SOC 2-compliant". An article's advice, not a rule | A and B |
| [Georgetown University's requirements for online software](https://security.georgetown.edu/it-vendor-security/saas-guidelines/) | SAML sign-in, accounts and groups managed by the buyer's systems, a status page, notice of outages and incidents, defined support levels, an exit route, an outside audit of disaster recovery on request | A public example of a formal buyer. Closest to B |

### Two later signs, neither from a larger buyer (added by Claude, 27 December 2026)

- **A rule against AI can come before every item below.** One person at a local accounting firm said: "AI no, not on client data. Policy hai" ("there is a policy") ([INT-07](../../evidence/interviews/INT-07.md)). None of the 18 rows asks about it. Ask it first: "Does a rule in your firm stop AI from touching client data, and who can allow an exception?"
- **A rival already answers rows 7 and 4b.** Basis, which sells month-end agents to accounting firms, names SOC 1 and SOC 2 Type II reports and says that every action is logged ([its page](https://www.getbasis.ai/), read 27 December 2026). A buyer that compares us with it will see the gap at once.

## What we have, and what is missing

**Have:** in the code and tested. **Part:** some of it. **Gap:** we would have to say no. **"Not released"** means it is not in the live service.

| # | They ask | A | B | C | Today | Where |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | One customer kept from another | must | must | must | **Have** | [Questionnaire, 1](../security/questionnaire.md) |
| 2 | Nothing posted without a person | must | must | must | **Have** | [Questionnaire, 13](../security/questionnaire.md) |
| 3 | Single sign-on | nice | must | must | **Have, live since 26 December.** OpenID Connect and SAML, one provider and one email domain a firm. Tried with Keycloak that we ran ourselves ([record](../../../step-47-enterprise-ready/evidence/real-provider/README.md)), never with a firm's own provider | [`sso.ts`](../../product/src/auth/sso.ts), [tests](../../product/test/native/sso.node.ts) |
| 4 | Multi-factor sign-in for everyone | must | must | must | **Part.** With single sign-on the firm's own provider can require it. The owner can then switch passwords off for everyone who has come in through it; owners, clients, people of two firms and members who haven't used it yet keep theirs, and the owner sees who. Without single sign-on, a password alone still signs a person in. Live since 26 December | [Questionnaire, 3](../security/questionnaire.md) |
| 4a | Encryption held and in transit | must | must | must | **Part.** Our suppliers say so for what is held; what travels between a person and our service is tested since 27 December 2026; the link to the database is not | [Questionnaire, 9 and 10](../security/questionnaire.md) |
| 4b | A log of what people do | must | must | nice | **Part.** Built for the firm's people. Our own founder's access is **not** logged, and failed sign-ins aren't | [Questionnaire, 4 and 6](../security/questionnaire.md) |
| 5 | Leavers lose access by themselves | – | must | nice | **Gap.** A leaver can't sign in again through the provider, but an open session lasts up to seven days and a password they have here still works unless the owner switched passwords off and they had come in through the firm, until the owner removes them | [Roles](../product/roles-and-permissions.md) |
| 6 | A contract a lawyer has read: liability, confidentiality, data protection | must | must | must | **Gap.** Pilot terms and a privacy notice are drafts; no lawyer has read them | [Pilot terms](../pilot-terms.md) |
| 7 | A SOC 2 report | nice | must | nice | **Gap.** Mapped by ourselves: 0 of 35 fully met, 30 in part, 5 gaps *(27 December 2026; it was 7 gaps before the runbook was counted)* | [Framework review](../security/framework-review.md) |
| 7a | An outside security test | nice | must | nice | **Gap.** Our own review and a second AI's only | [Questionnaire, 17](../security/questionnaire.md) |
| 8 | Incident plan and how fast we tell them | must | must | must | **Part.** A runbook and one drill played by an AI. Our own rule is to tell a firm within one hour after we have seen a breach. How fast we see it is not promised, and no hours are agreed in a contract | [Support playbook](support-playbook.md) |
| 9 | Service levels with a remedy | nice | must | nice | **Part.** What the measurements allow, which is little | [Service levels](service-levels.md) |
| 10 | A named support contact, in their hours | must | must | must | **Part.** One founder, a contact form, and no second person | [Support playbook](support-playbook.md) |
| 11 | Documentation for their team | must | must | must | **Have** (draft) | [Documentation](../product/README.md) |
| 12 | Try it safely first | must | nice | nice | **Have, switched off on the live service.** A sandbox replaced each night | [Demo](demo.md) |
| 13 | All their data back when they leave | must | must | must | **Gap.** By hand; no export button | [Data and deletion](../product/data-and-deletion.md) |
| 14 | Speed at their size | must | must | nice | **Gap.** The status board took 1.3 to 2.0 seconds for three clients on staging on 26 December (6 before); the same version is live, not timed there. For twenty or forty clients nobody has measured it | Measure before any firm with more than eight clients |
| 15 | QuickBooks connection | must | must | must | **Gap.** Books come in as a package of files, one month for a new client | Step 45 |
| 16 | One view across several companies | – | – | must | **Part.** A dashboard across one firm's clients. No separate rights by company group | [Connector](../product/connector-and-plugin.md) |
| 17 | Insurance, references, a business that will last | nice | must | must | **Gap.** None recorded; no customer yet | |
| 18 | Which country data is kept in | nice | must | nice | **Gap.** Not settled, so not promised | [Questionnaire, 21](../security/questionnaire.md) |

"Must", "nice" and the scores are Claude's reading of the sources above. No buyer gave them.

## What blocks a sale, in order

The order depends on which account comes first, and **the founder chose A, the growing practice, as the direction** on 25 December 2026 ([decision log](../decision-log.md)). This part holds for all three:

| Order | Gap | Why it blocks all three | What it takes |
| --- | --- | --- | --- |
| 1 | 6, a contract | Nobody can sign, and the Safeguards Rule asks A and B for contract terms | A lawyer |
| 2 | 15, their books | Without a connection each month is typed or packaged by hand | Step 45 |
| 3 | 4, a password alone signs in | Two public sources ask for multi-factor for everyone | Built for a firm with single sign-on: its owner can switch passwords off. For any other firm: a second step |
| 4 | 8 and 10, incident hours and a second person | One person can't be the whole support desk | A person, and a promise |
| 5 | 13, data back | The exit route is asked for before signing | An export button |

Then, by account:

- **A first:** 14 (speed at 40 clients), then the setup documents.
- **B first:** 7 and 7a (SOC 2 and an outside test, months and a cost we have not priced), 4b, 5 (leavers), 17, 18, then 9.
- **C first:** 16 (company groups), then 3 tried with their own provider.

## Unverified

| Belief | Checked in |
| --- | --- |
| Larger accounting firms ask a supplier our size for SOC 2 before a first contract | Step 48, by asking three |
| Any of the three wants Ledger Desk at all | Steps 41 and 48 |
| The sizes in the first table | The first real talk with each |
| That a trades group buys centrally | Step 48 |

## Assumed by Claude

- Three accounts from the two buyers in `problem.md`, plus the README's own example (a forty-client firm wanting sign-on).
- The Cornell copy of the Safeguards Rule is current; the government's own site refused our reader.
- (27 December 2026) Rows 4a and 7 follow the questionnaire and the framework review as they stood that day.
- AICPA's ethics rule on outside providers may also apply to A and B. Its current text was not opened, so it is not used here.
