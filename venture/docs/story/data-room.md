# Data room: index

*Step 50, 24 December 2026. Drafted by Claude. It lists what an investor or a larger buyer would ask for. Nothing has been shared with anyone.*

**Links about the founder:** this page, the memo and the [portfolio](portfolio.md) link to the live site and to the founder's own public pages. The founder said yes to them on 26 December 2026.

**This repository is public.** Anything marked "Public" can be read by anyone once it is pushed. Real contracts, names and customer records never go in it.

**Who may see it:** *Public* means anyone. *On request* means the founder sends it after a conversation. *Agreement first* means after a signed confidentiality agreement. "(draft)" means the founder has not approved the file yet.

## 1. Decisions and gates

| Document | Where | Who may see it | State |
| --- | --- | --- | --- |
| Idea gate | [idea-gate.md](../idea-gate.md) | Public | Pivot to accounting firms, 11 December |
| MVP gate | [pmf-verdict.md](../pmf-verdict.md) | Public | Interim: adjust and keep testing |
| Launch gate | [launch-gate.md](../launch-gate.md) | Public | Go on to Scale, with growth not met, 24 December |
| Decision log | [decision-log.md](../decision-log.md) | Public | Current |

## 2. Customers and demand

| Document | Where | Who may see it | State |
| --- | --- | --- | --- |
| Interview notes, anonymized | [Synthesis](../../evidence/interviews/synthesis-1.md) | Public | 5 talks |
| Outreach results | [funnel.md](../funnel.md) | Public | 132 firms sent a first message, 0 replies. Whether they read it is not known |
| Measures and targets | [metrics.md](../metrics.md) | Public | Targets set, every result is 0 |
| Signed pilots, letters of intent, contracts | None exist | Agreement first; originals outside Git | Not done yet |
| Case study | [case-study.md](case-study.md) | Public | Not done yet: no client |
| Contact names behind the notes | Outside Git, with the founder | Nobody | Never shared |

## 3. Money

| Document | Where | Who may see it | State |
| --- | --- | --- | --- |
| Prices | [pricing.md](../pricing.md) | Public | Nobody has paid them |
| Contribution, estimated | [unit-economics.md](../unit-economics.md) | Public | Estimates. AI cost is measured on made-up books |
| Contribution statement for a real client | None exists | Agreement first | Not done yet |
| Financial model | [plan.md](../finance/plan.md), [output](../finance/model-output.md) | Public (the founder's decision, 26 December 2026) | (draft) On assumptions, 0 customers. Run again on 26 December with the founder's own figures |
| Raise or bootstrap | [raising.md](../finance/raising.md) | Public (the founder's decision, 26 December 2026) | (draft) |
| Provider bills and bank records | Outside Git, with the founder | Agreement first | Totals are in unit economics |
| Tax and accounts | None exist | Agreement first | No company formed yet |

## 4. Product and technology

| Document | Where | Who may see it | State |
| --- | --- | --- | --- |
| Live product | [Ledger Desk](https://ledger-desk-prod.mr-junaid-ca.workers.dev/) | Public | Made-up client only |
| Architecture | [architecture.md](../../product/docs/architecture.md) | Public | Current on main |
| Release evidence | [VERIFICATION.md](../../product/docs/VERIFICATION.md) | Public | Current on main |
| Load test and restore drill | [Load](../../product/docs/load-report.md), [restore](../../product/docs/restore-drill.md) | Public | Done. The restore was repeated from a nearly two-day-old snapshot on 25 December |
| Rules the worker follows | [Index](../../ksor/knowledge/index.md) | Public | Approved, as reported by the founder |
| The accountant's approval messages | Outside Git, with the founder | On request, with the accountant's permission | Permission not asked yet |
| Code | [venture/product/](../../product/) | Public | |

## 5. Security and privacy

| Document | Where | Who may see it | State |
| --- | --- | --- | --- |
| Security page | [security-page.md](../security/security-page.md) | Public | Not published on the site |
| Buyer's questionnaire | [questionnaire.md](../security/questionnaire.md) | Public | 24 answers, gaps marked |
| Own review against SOC 2 | [framework-review.md](../security/framework-review.md) | Public | Our own review, not an audit |
| Companies that handle data | [subprocessors.md](../security/subprocessors.md) | Public | |
| Firm-to-firm tests | [24 December run](../../evidence/production/cross-tenant-2026-12-24.txt) | Public | On production, before steps 43 to 51 |
| Deletion | [deletion.md](../../product/docs/deletion.md) | Public | |
| Outside security test, SOC 2 report | None exist | Agreement first | Not done yet |
| Gaps a larger firm would find | [gap-analysis.md](../enterprise/gap-analysis.md) | Public | (draft) |

## 6. Legal

| Document | Where | Who may see it | State |
| --- | --- | --- | --- |
| Terms, pilot terms, privacy notice | [Terms](../terms.md), [pilot](../pilot-terms.md), [privacy](../privacy-notice.md) | Public | Not read by a lawyer |
| Contract of success, order form | [Contract](../contract-of-success.md), [order form](../order-form.md) | Public | Blank templates |
| Company registration, ownership | None exist | Agreement first | No company formed yet |
| Agreement with the accountant on who owns the rules | None found in the repository | Agreement first | Ask a lawyer |

## 7. People

| Document | Where | Who may see it | State |
| --- | --- | --- | --- |
| Founder | [founder-bio.md](../../founder-bio.md) | Public | Revised 26 December 2026 for accounting firms |
| Roles and decisions | [founders.md](../founders.md) | Public | Roles only |

## What a reader would ask for and not find

- A signed customer, a real client's contribution statement, or a reference
- A registered company
- A lawyer's review of anything
- An outside security test
- Money for a lawyer, a company or a first firm: the plan covers a year of running bills and nothing else

## Before sharing anything outside Git

1. Send a copy, never access to the original folder.
2. Remove names, account numbers and contact details, then have a second person or AI look for what was missed.
3. Write down who received what and when, in a list kept outside Git.

## Assumed by Claude

- The founder keeps the accountant's messages, contact names and bills outside Git, as the step notes say. Claude has not seen that folder.
- Files stay "Public" where they already are on main, because the repository is public.
