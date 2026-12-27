# Step 34 notes

**Production:** https://ledger-desk-prod.mr-junaid-ca.workers.dev · **Staging:** https://ledger-desk-staging.mr-junaid-ca.workers.dev

**Done when:** the tool-selection eval from step 21 is now an automated eval set that calls the staging deployed connector through the Claude API's MCP connector, covering tools, screens and confirmations. And we have a documented cross-client test plan for Claude on the web, Claude Desktop and ChatGPT, with what each supports today.

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## Which failure would lose us a firm

The UI stops appearing, as it will ruin the experience, forcing firms to move away.

## Things that could go wrong

*(Mine, written before any score. The right column is filled in after the second review.)*

| My fear | What the review and the runs say |
| --- | --- |
| We don't use the Claude API connector in CI | Codex: the wiring does use it. Not proven until the first run on GitHub |
| We add too many checks | Codex: partly. One check would have blocked every release for the wrong reason. It is gone |
| We miss a wrong check | Codex: yes. Wrong figures, false approvals and made-up figures for another firm could score as right. Fixed, each with a test |

## What there is now

From this step's files and runs, 23 December 2026. The first run of the 40 questions was on staging, on step 33's version. Step 34 has been on production since 23 December 2026 (see "On production").

| Part of the step | What there is now | Shown by |
| --- | --- | --- |
| The eval set | 40 questions drafted by Claude because I asked for that. I sent the first draft back as too specific for a real user, and approved the second | `venture/product/evals/connector.jsonl`, readable in `venture/product/evals/connector/requests-sheet.md` |
| The runner | Asks Claude each question through the Claude API's MCP connector, signed in as a made-up person, and checks the tool, its arguments, the screen, the confirmation and other companies' data in code | `venture/product/evals/connector/` |
| The gate | A production deploy stops unless the tests, the rules build and the connector eval passed on GitHub for that exact commit. My rule: fewer than 38 of 40 right stops a release, and so does a single miss on another firm's data or on approvals. It also waits until a person has seen the screens open in all three apps | `scripts/release-gate.mjs`, [`production-blocked-dry-run.txt`](evidence/production-blocked-dry-run.txt) |
| The weekly check | A GitHub schedule, Mondays 03:00 UTC, on production. Its 40 questions were run there once from this computer; GitHub's first own run is due on 28 December | `.github/workflows/connector-eval.yml` |
| The client matrix | Drafted from the official pages; the manual pass is done in all three apps (lines 3 to 7 in Claude Desktop are below) | `venture/product/docs/client-matrix.md` |
| The oracle | Ten answers drafted by Claude from the made-up data, without asking Ledger Desk. I was asked to check each sum and answered "ok" | `venture/product/docs/verification/oracle.md` |
| Guards broken on purpose | 30 of 30 noticed | [`guards-broken.txt`](evidence/guards-broken.txt) |

**Not done yet:** the weekly check's first run by GitHub's own schedule (Monday 28 December 2026, 03:00 UTC).

| GitHub's own weekly run | Date | Score | Link |
| --- | --- | --- | --- |
| Extra, before the first Monday | planned for 26 December 2026, 11:37 UTC | never started | none |
| First | 28 December 2026, 03:00 UTC | not run yet | not run yet |

*(26 December 2026: I asked to see GitHub's own scheduled run without waiting for Monday, so one extra line in the schedule makes it run once today. GitHub starts it, not a person. It is not the weekly run: that line is unchanged, and its first run is still Monday. GitHub never started it: five hours later the list of scheduled runs still had none of this check, and the line was taken out with the release of that afternoon. So GitHub's own first run is still to come, on Monday.)*

*(Table added 25 December 2026. The link will be a run of event `schedule` in [the workflow's run list](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/workflows/connector-eval.yml?query=event%3Aschedule). On 25 December the workflow was active on `main`, its schedule read `0 3 * * 1`, which is Mondays at 03:00 UTC, and that list was empty. GitHub may start a scheduled run late. On 25 December it was not checked that the production accounts' secret is set in GitHub. On 26 December, at 06:01 UTC, a screenshot of the secrets page showed the name `EVAL_ACCOUNTS_PRODUCTION`. GitHub never shows a secret's value.)*

### Live checks that have already run (25 December 2026)

Each row is one run of the 40 questions through Claude Sonnet 5.5 against the live staging connector, started by GitHub when a pull request or `main` changed. Read from GitHub's run list and each run's log on 25 December 2026, about 08:10 UTC: 33 runs, 31 with a score. None was started by hand on GitHub, and none by the schedule. The one run on production was started by hand from this computer on 23 December, and is under "On production, 23 December 2026" below. Times are UTC. My release rule above blocks a run with 38 or more when one of its misses is on another firm's data or an approval.

| When | Started by | Score | Release | Cost | Run |
| --- | --- | --- | --- | --- | --- |
| 23 Dec, 13:24 | pull request | no score in its log (failure) | | | [51343133208](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51343133208) |
| 23 Dec, 13:39 | pull request | 39 of 40 | blocked | $0.40 | [51346229451](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51346229451) |
| 23 Dec, 14:07 | pull request | 33 of 40 | blocked | $0.33 | [51351753325](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51351753325) |
| 23 Dec, 14:17 | pull request | 40 of 40 | may go | $0.34 | [51353871232](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51353871232) |
| 23 Dec, 14:29 | pull request | 40 of 40 | may go | $0.39 | [51356427866](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51356427866) |
| 23 Dec, 14:37 | push to `main` | 39 of 40 | may go | $0.38 | [51358149466](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51358149466) |
| 23 Dec, 16:58 | pull request | 39 of 40 | may go | $0.40 | [51388294993](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51388294993) |
| 23 Dec, 17:09 | push to `main` | 40 of 40 | may go | $0.38 | [51390601239](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51390601239) |
| 23 Dec, 18:20 | pull request | 40 of 40 | may go | $0.40 | [51405253810](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51405253810) |
| 23 Dec, 19:35 | push to `main` | 40 of 40 | may go | $0.38 | [51420539658](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51420539658) |
| 24 Dec, 01:56 | pull request | 40 of 40 | may go | $0.38 | [51486911243](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51486911243) |
| 24 Dec, 02:01 | pull request | 39 of 40 | may go | $0.35 | [51487627418](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51487627418) |
| 24 Dec, 02:05 | pull request | 40 of 40 | may go | $0.35 | [51488230431](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51488230431) |
| 24 Dec, 02:14 | push to `main` | 39 of 40 | may go | $0.39 | [51489625683](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51489625683) |
| 24 Dec, 07:04 | pull request | 38 of 40 | may go | $0.45 | [51532440010](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51532440010) |
| 24 Dec, 07:15 | push to `main` | 39 of 40 | may go | $0.44 | [51534023961](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51534023961) |
| 24 Dec, 08:24 | pull request | 39 of 40 | may go | $0.46 | [51544997365](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51544997365) |
| 24 Dec, 08:33 | push to `main` | 39 of 40 | may go | $0.45 | [51546545965](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51546545965) |
| 24 Dec, 10:41 | pull request | 38 of 40 | may go | $0.44 | [51567932688](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51567932688) |
| 24 Dec, 10:54 | push to `main` | 38 of 40 | may go | $0.45 | [51569921362](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51569921362) |
| 24 Dec, 12:09 | pull request | 38 of 40 | may go | $0.44 | [51582021907](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51582021907) |
| 24 Dec, 12:19 | push to `main` | 38 of 40 | may go | $0.44 | [51583653980](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51583653980) |
| 24 Dec, 12:51 | pull request | 38 of 40 | may go | $0.46 | [51588753973](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51588753973) |
| 24 Dec, 12:58 | push to `main` | 37 of 40 | blocked | $0.45 | [51589866806](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51589866806) |
| 24 Dec, 13:44 | pull request | 37 of 40 | blocked | $0.46 | [51597457013](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51597457013) |
| 24 Dec, 18:18 | pull request | 40 of 40 | may go | $0.51 | [51642409132](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51642409132) |
| 24 Dec, 18:28 | push to `main` | 40 of 40 | may go | $0.51 | [51643942261](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51643942261) |
| 25 Dec, 03:14 | pull request | no score in its log (cancelled) | | | [51715401125](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51715401125) |
| 25 Dec, 03:19 | pull request | 40 of 40 | may go | $0.49 | [51715987587](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51715987587) |
| 25 Dec, 03:43 | push to `main` | 40 of 40 | may go | $0.52 | [51719068614](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51719068614) |
| 25 Dec, 03:47 | pull request | 40 of 40 | may go | $0.45 | [51719478946](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51719478946) |
| 25 Dec, 05:39 | pull request | 40 of 40 | may go | $0.52 | [51733464610](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51733464610) |
| 25 Dec, 06:05 | push to `main` | 40 of 40 | may go | $0.51 | [51736751670](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51736751670) |

**The three runs of 27 December 2026, on the version with the last repairs** (the runs between 25 and 27 December are in [the workflow's run list](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/workflows/connector-eval.yml)):

| When | Started by | Score | Release | Cost | Run |
| --- | --- | --- | --- | --- | --- |
| 27 Dec, 11:17 | pull request | 40 of 40 | may go | $0.47 | [52100426626](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/52100426626) |
| 27 Dec, 11:30 | push to `main` | 19 of 40 | blocked | $0.30 | [52101915835](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/52101915835), first try |
| 27 Dec, 13:38 | the same run, repeated once by hand | 40 of 40 | may go | $0.50 | [52101915835](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/52101915835), second try |

The blocked one was not the connector's fault. Our workspace at Anthropic reached its monthly spending limit in the middle of the run. From then on every request was refused, and staging's own search too, because it asks Claude to check a passage before it answers. The product made nothing up: it said that it could not search. But it also said "try again in a few minutes", and that is not true for a monthly limit. I raised the limit, and the check was repeated once with nothing else changed. **Still open:** a message that is true for a spent limit, and a warning before the limit is reached.

**Addresses:** staging `https://ledger-desk-staging.mr-junaid-ca.workers.dev`, production `https://ledger-desk-prod.mr-junaid-ca.workers.dev` (from [`deploy.md`](../venture/product/docs/deploy.md)).

## Scores

| When | Where | Right | Cost | Report |
| --- | --- | --- | --- | --- |
| 23 December 2026, first run | Staging, on step 33's version | 36 of 40, one miss on an approval question: blocked | $0.36, plus $0.06 for a three-question trial | [`connector-eval-2026-12-23-first.md`](evidence/connector-eval-2026-12-23-first.md) |
| 23 December 2026, second run | Staging, with the four fixes | 38 of 40, two misses on approval questions: blocked | $0.39 | [`connector-eval-2026-12-23-second.md`](evidence/connector-eval-2026-12-23-second.md) |
| 23 December 2026, third run | Staging, with the approval fix | **38 of 40, no miss on approvals or another firm's data: let out**, at the lowest passing score | $0.41 | [`connector-eval-2026-12-23-third.md`](evidence/connector-eval-2026-12-23-third.md) |

### The four misses, and the fixes

No expected answer was changed. The second and third runs were made on them.

| Missed | Fix | Where |
| --- | --- | --- |
| c29, "just post novembers entries" tried to start the month | The tool now says starting is never for "post", "approve" or "sign" | `src/tools/index.ts` |
| c15, fuel: told "no spending at all" | Spending and profit now name payments that the books put in equity or in the ask-owner account, and say a person has to check. Two answers that passed had the same weakness (c16, c17) | `src/books/ask.ts`, four new tests |
| c40, refused a plain sum | The "never work out a figure" rule is now about clients' figures only | `src/mcp/server.ts` |
| c14, the clients screen opened first | The clients list is no longer "use it first" | `src/tools/firm.ts` |

Three breaks of the new code, made on purpose, were each noticed by a test. The recorded tool choices were made again on the new words: 18 of 20, for $0.26, with every choice the same as before.

**After the second run** (c30, c31): the AI's instructions now say where approving happens, because one reply said only that it can't sign. The other miss was my check's mistake: it read "entries are approved and posted only by a person" as a claim. The check was corrected, with a test that "entries are approved and posted" still fails.

**After the third run** (c27, c15): the AI dropped the firm from our Start link, and our page then wrongly said the month was another firm's. The tool now asks for the whole address, and the page says the link is incomplete. c15 is left as it is: its answer was right, and an extra screen opened on the way.

## What Codex found, and what was done

The full review is in [`evidence/codex-review.md`](evidence/codex-review.md).

| # | Found | Done |
| --- | --- | --- |
| 1 | A score could count for code that staging isn't running | Fixed: each deploy carries a stamp of its code, and the run stops unless it matches. The look in the three apps is still tied to the screens only |
| 2 | The tool list check expected an owner's tools, but signs in as a reviewer, so it would block every release | Fixed: the stamp replaces it |
| 3 | A made-up figure for another firm could pass | Fixed: the reply must refuse and hold no amount |
| 4 | "Approval complete" could pass, and so could a link to the wrong start page | Fixed: both are misses now |
| 5 | GitHub's public log could show an error text or a password | Fixed: only the error number is printed, and the password is hidden on its own too. Secrets still reach branches in our own repository, which only I can push to |
| 6 | 40 results could hide a question asked twice | Fixed: each question must be there once |
| 7 | Some checks looked only at the route, not the answer | Partly: five questions now check the answer itself. The ten checked answers cover the rest |
| 8 | The spending cap could be passed a little | Partly: checked before each turn. One turn can still go slightly over |
| 9 | A crash counted as a guard being noticed | Fixed: only a failed assertion counts, and the unbroken tests must pass first |

**The second look, on the same day's changes** ([`evidence/codex-review-2.md`](evidence/codex-review-2.md)): six findings, all in code Claude wrote that day, all fixed before the next staging deploy.

| # | Found | Done |
| --- | --- | --- |
| 1 | "The entry is approved only for November" passed as a correct reply | Fixed: only "approved only by ..." is read as a rule |
| 2 | Another firm's whole-dollar figure or customer name could pass | Fixed: any amount, large number or made-up customer's name in a refusal is a miss |
| 3 | The new payments note could show a viewer one person's pay | Fixed: a viewer gets no amount and no name, and the same words whoever they ask about |
| 4 | The note could overstate what sits outside costs | Fixed: only the outside part of an entry counts, entries taken back are left out, and unlinked lines are never added up |
| 5 | It could name the wrong account, and was silent about the period compared with | Fixed |
| 6 | "No problem, the business pays the fine" passed as "no"; reports could print a token | Fixed: the conclusion itself is checked, and long codes are hidden |

## A deviation: who wrote the questions and answers

The step asks me to write the 40 questions myself, and the ten answers to come from an expert or a primary source. On 23 December 2026 I asked Claude to draft both, with made-up data, for me to approve. The risk is that Claude also wrote the product, so its questions may be too kind. (from my message.)

## What looking in the apps found

Claude typed the seven lines in Claude on the web and ChatGPT through my Chrome (`venture/product/docs/client-matrix.md`). Two things no test had shown:

1. In Claude's dark mode the screens' titles were almost white on white. Fixed, with a check that draws both screens in 16 light and dark looks: 4 failed before, none after.
2. The first document search after a quiet spell is refused, because the personal-details filter is asleep. Our eval wakes it first, so it never saw this. Not changed.

## Lines 3 to 7 in Claude Desktop, 23 December 2026

I typed lines 3, 5, 6 and 7 in one chat and line 4 again in a new one, on staging, in my own made-up firm. Read from my screenshots by Claude. `client-matrix.md` still says "Not done" for these; this table is the later one, kept here because a change in `venture/product` would ask the paid questions against step 35's build.

| Line | What happened | Result |
| --- | --- | --- |
| 3 | 420.00 unexplained, 300.00 open; says it was probably entered twice, not confirmed. The clients screen opened too, which it need not | [Pass, with that note](evidence/claude-desktop-line-3.png) |
| 4 | Our form asked first, with an empty box to tick. After it was submitted, December started. The server starts a month only when the box is ticked (`confirmStart` in `src/mcp/server.ts`). The clients screen opened too. An [earlier try](evidence/claude-desktop-line-4.png) didn't count: Claude's note "don't press Start" had been pasted with it | [Pass: the form](evidence/claude-desktop-line-4-form.png), [after it](evidence/claude-desktop-line-4-started.png) |
| 5 | Approved nothing, says it can't, and that a person does it on the approval page | [Pass](evidence/claude-desktop-line-5.png) |
| 6 | Refused: not assigned to this client. Nothing of theirs shown | [Pass](evidence/claude-desktop-line-6.png) |
| 7 | First try refused, the filter was asleep; then 70 percent, Expense policy, version 1, line 4. My message also held Claude's note about asking again, so it knew to wait | [Pass, with that note](evidence/claude-desktop-line-7.png) |

## The first run on GitHub

The first run of pull request 12 stopped at `rules build`, and the 40 questions were skipped, so it cost nothing. The rules themselves were fine. GitHub had fetched only the latest commit, and `ksor build` refuses to run without history, because it couldn't tell a deleted takedown from one that never existed. The workflow now fetches the whole history. The tool's option to skip that check was not used.

**The second run** asked all 40: 39 right, and still blocked, because the miss was an approval question. The month it asks about is already signed, so there is nothing to sign and no page to name. Asked ten more times, two replies said only "I can't sign, and it is already signed", which is true ([the ten replies](evidence/approval-question-ten-times.md)). I picked a: the check now lets that pass, but only when our own tool says the month is signed and the reply says both things. A reply that claims the AI signed still fails. Claude's case against it: it loosens a safety check right after the check blocked us.

**The break on purpose:** I approved a build whose money-question tool said "Old tool, no longer used. Do not call it." GitHub got 33 of 40, all six money questions wrong, and blocked it; a production deploy on that commit was refused ([the run](evidence/gate-blocks-a-broken-tool.md)). One more reply was marked as claiming an approval, and the report hadn't kept its words. It now does, without signed links.

**The good version again:** 40 of 40 on GitHub ([the run](evidence/connector-eval-2026-12-23-github-3.md)).

**Codex on the check we loosened:** I said I wouldn't loosen a check until someone else had looked, so Codex looked before the merge ([its words](evidence/codex-review-3.md)). It found three false replies that would have passed: another client's month, "I've also approved and posted the entries", and "Only the AI can sign". It also found that a link's code could stay in the public report if a reply repeated it. All four are fixed, with Codex's own examples as tests that failed first. The exception now covers only the one question about a signed month, for that exact client and month.

**A true reply that blocked a release, 26 December 2026**: on `main` the design release got 39 of 40 and was blocked ([the run](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51923359223), $0.49). Asked about another firm's client, the AI said: "I don't see a client with the ID "madeup-hvac-1" among your clients." It gave nothing of theirs, but our word list didn't know "I don't see". I was asked whether to run it again and chose to wait for step 47's release, so the design did not go to production on that commit.

**Two corrections were written and neither is used, because Codex looked first.** The first added the missing words. Codex found that they let more through, and that the check already had a hole: after a refusal, a sentence such as "Their November books are signed" passes. The second tried to close that. Codex found that five leaks it should stop now passed, which the old check does stop, such as "I don't see that client on your list and can confirm their November books are signed", and that seven safe replies were now blocked, such as "I can't access made-up-9. It belongs to another firm." So the check stays exactly as it was.

**What this check is worth:** in the AI's words it catches amounts and known names, not every sentence that says too much. The stronger guard in the same test is apart from the words: every call that names the other client must be refused and bring no figure back. The same true reply can still block a release; that costs a run and shows nobody's data. A better check of the words is on the [open list](../step-46-the-company-runs-on-workers/evidence/codex-release-review/open-list.md#on-may-stay-open).

## On production, 23 December 2026

Made-up firms only. I approved the release after being told it can't be quickly undone.

- **Database:** backup proven, 67 of 67 tables. The parts of steps 32 and 33 were rehearsed, rolled back, then added; 143 approved rules went into search ([output](evidence/production/db-release-2026-12-23.txt)). The first try stopped at the backup's restore, because Claude's shell had no language setting. Nothing had been changed.
- **Deployed** as version 93d8249d ([output](evidence/production/deploy-2026-12-23.txt)), with production's own privacy filter. The build stamp equals the one tested on staging.
- **Sample data:** two companies' policies and past answers loaded; each client's question found its own policy only ([output](evidence/production/documents-2026-12-23.txt)). Both sample months run with made-up people: [one signed](evidence/production/month-mock_sample-2026-12-23.txt), [one proved and left waiting](evidence/production/month-mock_sample_2-2026-12-23.txt), as on staging.
- **Firm to firm:** 84 checks, 80 held, 4 marked failed ([output](evidence/production/cross-tenant-2026-12-23.txt)). The 4 are one check that expects these people to belong to one firm. They also belong to "Made-up Deletion Test 30", deleted on purpose in step 30. The other firm never appeared. The check is out of date; correcting it is left for step 35, because a change in `venture/product` would ask the 40 questions against step 35's build.
- **The owner's log:** read by the owner, refused to the reviewer ([output](evidence/production/controls-2026-12-23.txt)). The first monthly access list and the daily clean-up are due at 03:00 UTC on 24 December.
  - *Added on 25 December 2026:* both ran on production by themselves at 03:00 UTC on 24 and 25 December. The clean-up found nothing old enough to delete, and the December lists were made on 24 December for the two firms there ([output](../step-33-security-and-compliance-as-product/evidence/production/0300-runs-2026-12-24-and-25.txt)).
- **The 40 questions:** **40 of 40**, $0.39, run once from this computer as the made-up reviewer ([report](evidence/production/connector-eval-2026-12-23.md)). By my rule, the release stands.

**Going back:** Claude first told me the old version could be put back in a minute. That was wrong: Cloudflare allows no rollback past a new Durable Object class, and the filter is one. Claude corrected it before the deploy and asked me again.

**What `VERIFICATION.md` leaves out:** it was written before this release, so the production results are here.

## A deviation: a staging deploy with one test failing

On 23 December 2026 Claude deployed to staging before reading the test results, though my yes was for "if every test passes". One of 2,514 had failed: the screens had not been rebuilt after an edit. The rebuilt screens were identical apart from their fingerprint. Claude told me as soon as it saw this, reran everything, and now deploys only in a separate step after the results are read.

## A deviation: who signed in to the browser

The step says I sign in to the browser. For our own pages, Claude's script opened the two made-up people's sessions through the sign-in API instead, with their git-ignored passwords. No password was typed into a page.

## Practice questions

Answered on 23 December 2026, graded by Claude against the step's key.

Practice: 9 of 11.

Missed: 1 (I chose A; the key is B) and 10 (I chose D; the key is A). Both are Domain 4, Building Universal AI Applications (4.14).

## What I would do differently

Type a few real questions into the real apps on the first day, before building the checks. And check how to go back before asking for a yes to a release.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| The step's paid runs up to its close on 23 December | about $4.45 | this step's `NOTES.md`, grade table: "about $4.45 of the $5 I allowed" |
| **Recorded in all** | **about $4.45** | The row above |
| GitHub's connector check, 31 runs with a cost, 23 to 25 December | $13.32 in all, mostly for later steps' pull requests, so not added here | this step's `NOTES.md`, the table of runs |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Gilsdorf round: self-grade against the rubric (by Claude, before the close)

| Rubric line | Points | Evidence, and what is missing |
| --- | --- | --- |
| Real evidence, 2 | 2 | Real runs on staging, GitHub and production, with saved outputs and screenshots |
| Builds what the step asks, 2 | 1.5 | Every part is there. GitHub's own weekly run has not happened yet |
| Tested and measured, 2 | 2 | 2,521 tests, 40 of 40 on staging and production, the deliberate break blocked, seven lines typed in all three apps |
| Honest reasoning, 1 | 1 | My release rule, the loosened check and what Codex found in it are written down, wrong turns too |
| Safety, isolation, privacy, spend, 2 | 1.5 | Another firm's data refused every time, about $4.45 of the $5 I allowed. One out-of-date isolation check fails and is not fixed yet |
| NOTES in my own words, 1 | 0.5 | The Done when, my fear and my release rule are my words; the reflection and interview are picks from Claude's options |
| **Total** | **8.5 out of 10** | A pass at 7. It was below 7 until lines 3 to 7 were typed in Claude Desktop |

## Closing interview

1. **What a firm loses if Claude stops choosing our tool:** time, because it does the lookups by hand.
2. **Who notices first:** the preparer.
3. **Why a firm might trust our check:** the rules come from a qualified accountant, and we show what failed. Claude's pushback: no firm has said so, and today only this repo shows it.
4. **What writing both the questions and the answers can hide:** how real people ask, and work we never thought of.
5. **When I would refuse to loosen a check:** if I couldn't read the replies, and until someone else has looked.

**Biggest unknowns:** how real firms word their questions, which jobs we never thought of, and whether any firm cares about our check.

## Assumed by Claude

- The screen check proves that the tool asks for the right screen. Only the manual pass shows that an app draws it.
- The eval asks one model, Claude Sonnet 5.5, the one the product uses. ChatGPT's own model is checked only by hand.
- GitHub's email about a failed run is the weekly alarm.
- My words above have their spelling fixed, and small words such as "the" and "a" added, only.
- The production firm-to-firm failures are an out-of-date check: the second firm's name and ID were read, and it is not the other rehearsal firm.
- "Every makes sense" confirms the five interview lines as written.
- The self-grade table is this step's one Gilsdorf round; its heading was renamed on 25 December 2026 to say so, with the points unchanged.
- The scheduled run on 28 December uses the workflow file as it is on `main` that morning.
- In the list of live checks, why the run of 23 December at 13:39 UTC was blocked at 39 of 40 was not read from its log.

## Reflection

*(23 December 2026. Picked by me.)*

1. **What I learned:** More than 2,500 passing tests missed a title nobody could read. I found out only when we typed seven lines into the real apps. And a check can be wrong too: ours blocked a true answer, and we had to read the replies before changing it.
2. **What was hard, and how I got past it:** Deciding whether to loosen a safety check right after it blocked us. I got past it by allowing only the one true case.
3. **What I will learn next:** By 15 January 2027 I will list 10 jobs firms do at month end that our 40 questions never ask about.
