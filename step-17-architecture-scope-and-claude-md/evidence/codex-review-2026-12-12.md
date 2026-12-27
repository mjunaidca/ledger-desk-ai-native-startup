## Grade: [score removed] — Fail

Step 17 requires 7/10 to pass. The submission has a reviewable architecture and a documented scope refusal. The expert check, pilot request, current-design verification and submission close are incomplete. I graded the working tree and saved evidence. I made no file changes, ran no product tests and excluded the practice answer key.

| Rubric line | Score | Reason |
|---|---:|---|
| Real evidence | [score removed] | Anonymized interviews, prototype observations and saved technical experiments are traceable, but the current slice has no expert-reviewed cases, sent pilot request or recorded sandbox run. |
| Builds what the step asks | [score removed] | The main documents and session files exist, but the founder-authored spec, permission evidence and submission close are missing. |
| Tested and measured | [score removed] | The expert check is outstanding, the saved checker run covers version 2, and the saved product baseline records 23 passes and one failure. |
| Honest reasoning | [score removed] | The decision log attributes choices and discloses weak evidence and the spreadsheet reversal, but the founder asked the AI to propose slices first and expanded scope on role-play alone. |
| Safety, isolation, privacy and spend | [score removed] | The design specifies synthetic data, exact approval, replay protection and two isolation walls, but the current safeguards, privacy scan and spending limit lack verification. |
| NOTES | [score removed] | The notes record work, choices and deviations, but the end-of-step grades, founder’s deviation paragraph and three reflection answers are missing. |

## Testing targets

| Target | Result | Evidence |
|---|---|---|
| At least eight failure cases checked by the expert | **Partly met** | The spec lists 13 cases and the expert sheet covers all 13. The sheet is unsent and every answer is blank. |
| One feature refused by the evidence rule and logged with a reason | **Met** | Financial statements were refused after failing three of four tests. The scope and decision log record the reasons and what would change the decision. See `scope.md:53–62` and `decision-log.md:484`. |

These are the two targets in `README.md:152–155`. The three-addition scope defence is a separate build instruction. It was **partly met**. One answer had unattributed wording and different evidence criteria, one led to a scope expansion, and one gave the refusal without explaining the interview evidence. See `NOTES.md:110–138`.

## Submission checklist

| README line | Item | Result | Evidence |
|---:|---|---|---|
| 277 | Fork synced with the academy | **Partly met** | Local `HEAD` contains the cached `upstream/main` tip from 10 December. The current remote fork was unverified, and local `main` is 29 commits ahead of the cached `origin/main`. |
| 278 | Work committed with step notes | **Not met** | The notes and several deliverables are untracked, and other Step 17 files have uncommitted changes. |
| 279 | No committed secrets, personal details or customer data | **Partly met** | The reviewed materials use roles and synthetic examples. There is no final scan result or committed Step 17 snapshot to verify. |
| 280 | Architecture decisions and reasons in `CLAUDE.md` | **Met** | `CLAUDE.md` imports the product `AGENTS.md`, which contains the decisions and reasons. The instruction conflicts below still need correction. |
| 281 | Four layers, six-layer mapping, two faces, shared core and timing labels | **Partly met** | Both mappings and the common core are present, but several parts marked slice point to steps outside the declared MVP window. |
| 282 | Three records, including rules, case file, door checks and adapters | **Met** | The architecture names all three and describes their contents, operations, controls, slice adapters and later alternatives. |
| 283 | Scope, exclusions and evidence rule | **Met** | All three are present, with more than five exclusions and an explicit spreadsheet exception. |
| 284 | Feature refused and logged with a reason | **Met** | The financial-statements refusal is recorded in both the scope and decision log. |
| 285 | Eight or more failure cases written before product code | **Met** | There are 13 written cases and no evidence that the version 3 worker was implemented first. The prior Step 16 code predates this design. The separate requirement to write the spec by hand with the expert remains unmet. |
| 286 | Data inventory and written permission or pending requests | **Partly met** | The inventory and draft request exist. The request register is empty, and no request was sent. |
| 287 | Done when, work record, evidenced end-of-step grades and what to do differently | **Partly met** | The opening and work record exist. The notes explicitly leave the grades and founder’s deviation paragraph open. |
| 288 | Practice score, missed domains and independent attempt | **Partly met** | The notes record a score of 10/11 and the missed domain. The denominator differs from the checklist’s ten, and the file does not establish that the learner attempted the questions independently before seeing the key. |
| 289 | Founder’s main decision, alternatives, attribution and timing | **Partly met** | The decision and alternatives are logged. The founder says they asked the AI to propose the candidates and advise which to pick first. |
| 290 | Three reflection lines in the founder’s words | **Not met** | All three prompts are blank. |
| 291 | `step-17-done` tag and push | **Not met** | The tag is absent locally and the submitted changes are still in the working tree. |

The session template and log both exist. The latest log entry leaves out later spreadsheet decisions and gives no completed scan result.

## Contradictions and inconsistent instructions

| Files and lines | Conflict |
|---|---|
| `architecture.md:68`, `scope.md:20` and `spec.md:12` vs. `data-permission.md:20` | The first three describe written permission as the point at which synthetic-only use ends. The permission file also requires the Step 30 deletion path to be built and tested before taking any real data. |
| `product/AGENTS.md:27,80` vs. `data-permission.md:9–14,20,24` | The agent instructions ban real data anywhere. The pilot policy describes authorized copies in Neon and R2 and staff identity records in Neon. The ban needs an explicit development scope. |
| `data-permission.md:9,24,38` and `decision-log.md:485` | The inventory and outward-facing request promise deletion within 30 days. The same file and decision log say the founder chose retention while a customer and left the 30-day deadline open. |
| `data-permission.md:9,24,42` vs. `architecture.md:149` | The request says copies are visible only to assigned firm staff. The inventory and architecture allow invited support access, and the permission file places the logged support feature in Step 47. |
| `data-permission.md:24,26` vs. `architecture.md:61–63,281` | The draft request makes client agreement a condition. The surrounding policy and architecture leave whether that condition applies unresolved. |
| `product/AGENTS.md:7,37`, `spec.md:7`, `architecture.md:38,68,110,137,202` and `NOTES.md:5` vs. `scope.md:16`, `architecture.md:201,268`, `spec.md:61` and `decision-log.md:486–487` | Several main descriptions still define the slice or door as QuickBooks-only. The later decision adds spreadsheet books, an export handoff and signing against a reviewer-confirmed file. The decision log expressly supersedes its earlier tests-only decision at line 479. |
| `sessions/log.md:11,13,15` vs. `spec.md:61`, `expert-check-failure-cases.md:21–37` and `decision-log.md:486–487` | The latest session entry describes 12 cases and six questions and omits both spreadsheet decisions. The final files have 13 cases and seven questions. |
| `architecture.md:144`, `spec.md:34` and `expert-check-failure-cases.md:14,25` vs. `lr-0-03-roles.md:17,23` | The design assigns the job to the firm’s reviewer and bars someone from approving their own correction. The current rule names the reviewer under S08 and bars the month’s reviewer from preparing **any** entry that month. The expert sheet recognizes the role question, but the spec presents the role as settled. |
| `architecture.md:191` vs. `spec.md:26,49,55` | Architecture requires observed or confirmed figures **and** zero open exceptions before signing. The spec’s signing tool lists only the figure-origin criterion, with separate blocks for specific cases. |
| `architecture.md:91` vs. `architecture.md:95,105,116,119,121` | “Slice” is defined as Steps 18–24, yet slice rows cite Steps 25, 30, 34, 35 and 39. The table needs to say which capability ships by Step 24 and which work comes afterward. |
| `product/AGENTS.md:35,38,73–74` vs. `spec.md:19,28` and `architecture.md:96–97,146` | One instruction forbids tenant IDs from input and derives the firm only from a signed-in session. The spec accepts a client ID, and the design also uses signed links and scheduled service calls. Those entry points need an explicit, consistent source of authority. |
| `product/AGENTS.md:28,64,81` vs. `NOTES.md:45` and `sessions/log.md:25` | The written completion rule requires `npm test` to pass. The saved baseline and the notes record a failing test. |
| `NOTES.md:106–108,138` vs. `README.md:152–155,288` | The notes report an eleven-question score where the checklist says ten, and call the three-addition defence a testing target where the README lists two different targets. |
| `NOTES.md:116–121` vs. `scope.md:40–47` and `decision-log.md:483` | The pasted defence uses a service-first premise and a ranking trigger. The adopted feature rule requires recent unsolicited problems, permissioned data, approved rules and fit with the core. The notes flag the discrepancy and retain the pasted answer. |
| `NOTES.md:20,38,130` vs. `NOTES.md:149,151,154` | The assumptions section still carries older statements about missing tags, unseen interview notes and the placeholder slice. The dated entries above supersede them, and the later files cite the interview records. |
| `sessions/log.md:3,18,31` and `product/AGENTS.md:82,93` | The log says newest first but places the later 10 December session below the earlier one. The agent file gives both GitHub Desktop and the terminal as the founder’s commit method. |

The QuickBooks-only choice followed by spreadsheet support is a recorded reversal. The issue is that the reversal was propagated to some current sections and missed in others.

## Claims without adequate repository support

| Claim | What the repository supports |
|---|---|
| The firm wants or will pay for the full twelve-balance slice, and spreadsheet support improves local reach. `NOTES.md:67–80,124–130`, `scope.md:49–51`, `decision-log.md:479,486` | Interviews describe existing work. They do not establish recent pain, willingness to pay, ledger mix or the value of spreadsheet support. The spreadsheet prompt came from role-play. |
| The twelve selected reconciliations are the right starting set, and a spreadsheet export can support all twelve and be signed after confirmation. `architecture.md:164,177,205`, `spec.md:71`, expert sheet `31,37` | The rulebook supports the reconciliation list. There is no expert reply on the selection or spreadsheet mapping and no saved parity run. |
| Rulebook approval covers the proposed firm reviewer, batch eligibility, limit, sample or extra workpaper fields. `architecture.md:144,161–167,193`, `spec.md:32–39,57,72–74` | Rulebook approval records support the existing rules. The new choices are proposals or open questions. The claim in `spec.md:3` that the founder chose every decision is also too broad given the AI choices disclosed at `spec.md:69–75`. |
| “61 of 143” rule documents mention QuickBooks. `architecture.md:157`, expert sheet `37` | The current folder has 143 `lr-` documents. A literal case-insensitive search found “QuickBooks” in one document. The historical count needs its saved query and corpus, especially if it counted “QBO.” |
| The version 3 boundary check reran at 9/9 after the rewrite, and the baseline failure occurred on every commit since Step 16. `sessions/log.md:12`, `NOTES.md:45` | Saved output supports a restored nine-test checker pass on the earlier design and one baseline run at 23/24. The later rerun and every-commit history are reported without corresponding saved output. |
| The database guards prevent version 3 isolation or posting failures, and repeated or timed-out QuickBooks calls cannot post twice. `architecture.md:85,211–232`, `product/AGENTS.md:38,45,48` | The Postgres experiments support the earlier one-wall design. There is no saved proof for the second wall, exact approval matching, figure labels, the external adapter, the Neon driver or the real auth tables. A local intent and fresh read alone do not establish safe external replay. |
| QuickBooks exposes all required reads and writes, the host connector exposes enough for the draft skill, and the documented production approval path applies. `architecture.md:199,207,277–291`, `product/AGENTS.md:57,91` | These are design assumptions or open questions. There is no operation-by-operation API check, host skill run or production approval artifact in the reviewed evidence. |
| The launch feature list, geography, beta metrics and competitor conclusions are verified. `NOTES.md:49–57,99,146` | The notes cite external announcements and label the vendor metrics as claims. I found no saved launch source in the repository. The notes also flag the cheap request-portal assertion and loan-miscoding example at line 121 as unsupported. |
| Eighty owners were reached, zero replied, and none of the listed additions was requested by a buyer. `NOTES.md:40,86,145,149` | A sent count does not prove delivery or reach. The notes attribute zero replies to a separate thread and acknowledge incomplete interview evidence for the broad buyer claim. |
| The 30-day deletion promise, provider terms, client consent and logged support access are ready for the pilot. `data-permission.md:9–26,38–42` | The file provides a draft policy. There is no sent request, reply, tested deletion record, provider-terms review, consent determination or support-access verification. |
| The final privacy and secret scan ran, a spend limit was set, and the practice attempt was independent. `sessions/log.md:16,29,41`, `product/AGENTS.md:64–69`, `NOTES.md:104–108` | The log gives scan instructions with no result. The agent file requires permission before paid evals but gives no enforceable limit. The notes record a practice result without documenting when the key was opened. |

## Five fixes, in priority order

1. **Have the founder rewrite the spec with the expert and record the dated review.** Resolve all 13 cases, especially reviewer authority and month-wide segregation, batch eligibility, wrong-category sampling, and which spreadsheet reconciliations can be signed.
2. **Make the version 3 data and authority rules consistent across the documents.** Cover QuickBooks and spreadsheet exports, scheduled identity, signed-link approval, signing with open exceptions, and every gate for taking real data. Settle the customer-facing retention and access terms, then record a redacted sent request or reply.
3. **Replace the old test summary with evidence for the current design.** Resolve the failing baseline and save synthetic or sandbox results for two-wall isolation, exact approval matching, duplicate and uncertain external writes, and spreadsheet parity for the reconciliations the expert approves. Record the final scan and spending limit.
4. **Apply the evidence rule to the spreadsheet expansion and the paid outcome.** Record what firms actually use, what recent problem they experienced, and what would keep spreadsheets in or return them to tests-only. Write the scope defence in the founder’s own words using those records.
5. **Close the submission.** Complete the evidenced grades, deviation paragraph and reflection, reconcile the practice count, verify fork sync, then commit, tag and push.

Files read: 190 unique, 0 referenced from memory. The count includes the rule files scanned for the document-count claim.