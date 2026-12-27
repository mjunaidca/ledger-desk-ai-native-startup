# SOC 2: where Ledger Desk stands

*Confirmed by the founder on 23 December 2026. The framework is the founder's pick. **This is preparation. It is not a SOC 2 report, not a certification and not a legal opinion.** Step 33's controls went into the live service later that day, with step 34's release; *(27 December 2026: the rows that still said "built, not live", and the ones on alerts and incidents, were brought up to date.)* Nobody outside Ledger Desk has examined us, and we must not tell a buyer that we "have" SOC 2 or are "compliant".*

## What SOC 2 is

- An outside CPA examines a company's description of its system and its controls, and writes a report that customers can ask to read ([AICPA](https://www.aicpa-cima.com/cpe-learning/publication/soc-2-reporting-on-an-examination-of-controls-at-a-service-organization-relevant-to-security-availability-processing-integrity-confidentiality-or-privacy)).
- **Type 1** looks at how the controls are designed on one day. **Type 2** looks at whether they worked over a period, typically six to twelve months ([A-LIGN, a company that performs these examinations](https://www.a-lign.com/articles/soc-2-type-1-or-type-2)).
- The security criteria (the "common criteria") are part of every examination; availability, processing integrity, confidentiality and privacy are optional (same page).
- **The criteria are being revised.** The AICPA put out proposed new ones for comment on [16 November 2026](https://www.aicpa-cima.com/resources/download/aicpa-exposure-drafts-proposed-2027-soc-2-trust-services-criteria-and-description-criteria). Check which version applies before paying anyone.

**Why this one (the founder, 23 December 2026):** "We need to earn firms' trust, and this ensures we safeguard customer data properly. Will help closing deals." One caution from Claude: SOC 2 gives a buyer an outsider's opinion on our controls. It does not ensure that data is safe.

**What was mapped:** Security (33 criteria) and Confidentiality (2), because a firm trusts us with its clients' books. Availability, processing integrity and privacy were left out.

**Limit of this map:** the AICPA's criteria text needs a free account and was not read. The short titles below follow [Open Security Architecture's own summaries](https://opensecurityarchitecture.org/frameworks/soc2-tsc). Compare them with the official text before showing this to an examiner.

## The map

**Met:** in the live service, or a document in use. **Built:** passes its tests, not live. **Part:** some of it. **Gap:** nothing we could show. Code paths are under `venture/product/`.

### How the company is run

| Criterion | About | Status | What we have, or what is missing |
| --- | --- | --- | --- |
| CC1.1 | Integrity and ethics | Part | Rules in `venture/AGENTS.md` (never invent evidence, never store customer data in Git). No signed code of conduct |
| CC1.2 | Independent oversight | Gap | One founder; nobody independent oversees the controls |
| CC1.3 | Structure and authority | Part | `venture/docs/founders.md` says who decides what |
| CC1.4 | Skilled people | Gap | No record of security training or checks |
| CC1.5 | Holding people to account | Part | The founder approves each change; no one reviews the founder |
| CC2.1 | Good information about controls | Part | Tests and the records in `docs/stores.md`; no regular report |
| CC2.2 | Telling our own people | Part | `AGENTS.md`, `docs/deploy.md` |
| CC2.3 | Telling outsiders | Part | `security-page.md` and `privacy-notice.md` are drafts, not published |
| CC3.1 | Clear objectives | Part | `venture/docs/security-review.md`, "What we protect" |
| CC3.2 | Finding risks | Part | `security-review.md`, section 1 (step 24); not repeated on a schedule |
| CC3.3 | Fraud | Part | The preparer can't approve: `src/dsor/door.ts:316` and `:350`. No written fraud review |
| CC3.4 | Risk from changes | Part | `docs/deploy.md`, the check before each release |
| CC4.1 | Checking that controls work | Part | Tests on every change: `.github/workflows/product-ci.yml`. No outside check |
| CC4.2 | Reporting weaknesses | Part | Gaps listed here and in `questionnaire.md`; no named date for each |
| CC5.1 | Controls that reduce risk | Part | Built from the step 24 review; not every risk has one |
| CC5.2 | Controls over technology | Part | `docs/platform-policy.md`, `npm run check:architecture` |
| CC5.3 | Policies carried out | Part | `docs/deploy.md`, `docs/retention.md`; no full policy set |

### Who can get in

| Criterion | About | Status | What we have, or what is missing |
| --- | --- | --- | --- |
| CC6.1 | Access to data | Part | Firm walls in the database: `src/dsor/records/schema.sql:220`. **A password alone signs a person in** (`src/auth/auth.ts:102`) |
| CC6.2 | Adding and removing people | Part | Invitation only: `src/auth/invite-only.ts`; who asked for a change is recorded, in the live service since 23 December 2026: `src/auth/passkey-guard.ts` |
| CC6.3 | Access by role, separated duties | Part | `src/auth/roles.ts:25`, `src/dsor/door.ts:316`, in use since before this step. The monthly access list is live; its first lists were made on 24 December 2026, for made-up firms: `src/controls/schema.sql:240` |
| CC6.4 | Physical access | Part | Servers belong to our suppliers (`subprocessors.md`). Nothing written about the founder's Mac, which holds backups |
| CC6.5 | Disposing of equipment | Gap | Nothing written for the founder's Mac |
| CC6.6 | Threats from outside | Part | Sign-in tries are limited: `src/auth/auth.ts:108`. No outside security test |
| CC6.7 | Data on the move | Part | Since 27 December 2026 the link to a person is tested and recorded ([record](../../evidence/production/release-2026-12-27-b/http-https.txt)). The link to the database is not |
| CC6.8 | Harmful software | Part | Uploaded files are never run: `src/approval/page.ts`. Files are not scanned |

### Running it day to day

| Criterion | About | Status | What we have, or what is missing |
| --- | --- | --- | --- |
| CC7.1 | Finding new weaknesses | Gap | No regular scan of the software we depend on |
| CC7.2 | Watching for odd behaviour | Part | Worker logs (`cloudflare.config.ts:66`); the activity log is live. An outside check asks both sites whether they work and fails when one doesn't (`.github/workflows/status-watch.yml`). It is set for every 15 minutes, but GitHub really ran it only four times on 27 December 2026, hours apart. **Nothing alerts us to odd behaviour** |
| CC7.3 | Judging events | Part | The runbook names five incidents, how each is seen and what to do first (`docs/runbook.md`). No rule for anything outside those five |
| CC7.4 | Responding to an incident | Part | A runbook, and our own rule to tell a firm within one hour after we have seen it. No contract holds the hour, and nobody stands in for the founder |
| CC7.5 | Recovering | Part | Rollback and restore steps in `docs/deploy.md`; the incident rehearsals were played by an AI, one of them with the founder making the decisions on paper; no second person has taken part (`docs/incident-drill.md`) |
| CC8.1 | Managing changes | Part | Tests, staging first, the founder approves: `docs/deploy.md`. One person both asks for and approves a change |
| CC9.1 | Business disruption | Gap | No plan if the founder can't work; no insurance recorded |
| CC9.2 | Suppliers | Part | `subprocessors.md`; Neon's terms not read, no yearly check |

### Confidential data

| Criterion | About | Status | What we have, or what is missing |
| --- | --- | --- | --- |
| C1.1 | Knowing and keeping it | Part | `docs/stores.md` lists the places we know of, with its own open gaps. The founder's own access is not logged |
| C1.2 | Getting rid of it | Part | Deletion when a firm leaves is live: `docs/deletion.md`. Clean-up by age is live; it ran on 24 and 25 December 2026 and found nothing old enough to delete: `src/controls/schema.sql:290` |

**Counted on 27 December 2026:** 35 criteria: 0 fully met, 30 in part, 5 gaps (CC1.2, CC1.4, CC6.5, CC7.1, CC9.1). On 23 December it was 28 in part and 7 gaps; CC7.3 and CC7.4 moved, because the runbook exists since then.

## What to fix, in order

The order is Claude's proposal. The founder ranks it by deals lost, in the procurement rehearsal.

| Order | Gap | Why here | Cost |
| --- | --- | --- | --- |
| 1 | Put the activity log, access list and clean-up live (CC6.2, CC6.3, CC7.2, C1.2) | **Done on 23 December 2026,** with step 34's release | Nothing more |
| 2 | An incident plan, with a time for telling firms (CC7.3, CC7.4) | **Written, and rehearsed by an AI.** Left: the hour in a contract, and a rehearsal with a second person | A person's half hour, and a lawyer |
| 3 | A second step at sign-in (CC6.1) | A stolen password is enough today. The founder's plan is email, later; email brings a new supplier | A feature |
| 4 | Test and record encryption in transit to the database (CC6.7; the link to a person was done on 27 December 2026) | Small | A test |
| 5 | Scan the software we depend on, and an alert when something looks wrong (CC7.1, CC7.2) | Turns logs into a warning | A CI job and an alert |
| 6 | Log the founder's own access (C1.1) | A careful buyer asks who watches us | A feature |
| 7 | Policies, equipment, a stand-in for the founder, insurance (CC1.4, CC6.5, CC9.1) | Needed before an examination, not before a first pilot | Writing, and money |
| 8 | An outside security test, then a CPA's Type 1, then Type 2 | Only when a firm we want asks for it | Not priced: no quote asked for |

CC1.2, independent oversight, stays a gap while there is one founder.

## Assumed by Claude

- Every status and the order of fixes are Claude's reading, not an examiner's. An examiner may mark some "Part" rows as gaps.
- (27 December 2026) Moving CC7.3 and CC7.4 from "Gap" to "Part" is Claude's reading. An examiner may not accept a rehearsal played by an AI.
- "Live" is read from the release records; the live service was not checked again today.
- Mapping Confidentiality as well as Security is Claude's choice; the founder picked SOC 2 without naming categories.
- That buyers will ask for SOC 2 is the founder's belief. None of our interviews mentions it.
- No CPA has read this. A qualified one confirms the scope before any money is spent.
