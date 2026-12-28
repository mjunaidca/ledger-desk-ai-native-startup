# Step 44 notes

**Production:** https://ledger-desk-prod.mr-junaid-ca.workers.dev · **Staging:** https://ledger-desk-staging.mr-junaid-ca.workers.dev

**Done when:** Step 44 is done when a lesson a reviewer approved comes back as the right suggestion in a later month, and I can see it on staging.

*(I picked this sentence on 25 December 2026.)*

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## Things that could go wrong

*(Claude suggested these three and I accepted them all on 25 December 2026, after the build. The step wants them named before it. The right column is written by Claude.)*

| My fear | What the review found |
| --- | --- |
| A bad lesson passes the trial | It can. Three jobs on a side catch only a clearly worse release. What limits the harm: a lesson only suggests, a reviewer approves every entry, and one critical error takes the release back |
| The code answers a case it wasn't built for | It says "not mine" for months or words it can't count, and the AI goes on without it. It only counts and proposes nothing. Whether it helps isn't measured yet |
| A reviewer approves without reading | Nothing stops this. The weekly report counts reviews under two minutes, and an approval needs a passkey touch, but neither proves that anyone read it |

## Practice questions

Practice: 7 of 10 (25 December 2026; my answers, marked by Claude from the key).

- My answers: 1 D, 2 C, 3 A, 4 B, 5 B and D, 6 D, 7 C, 8 A, 9 A, 10 B

Missed: 6, 9 and 10, all Domain 4, objective 4.13, Improving the Worker Safely. To re-read: [Key concepts](README.md#key-concepts).

## Where this step stands *(26 December 2026)*

| The step asks for | State |
| --- | --- |
| Releases with manifests, a canary, rollback | Built and tested on a throwaway database |
| No release promoted that fails step 31's planted details | Built and tested |
| A learning budget with stop rules | Built and tested. I set $1.50 for each firm a month, and a trial on 1 job in 10. The other numbers are Claude's picks. I keep them, and look again with the first real firm. No firm has any numbers set yet, so nothing dreams |
| A company's release only on its own jobs | Built and tested, for the firm and for each client |
| One typed tool that calls no model | Built and tested, **and switched off**. It counts how past lines were filed, and the AI may ask it up to 3 times in a run. I approved its specification, `venture/product/docs/typed-tools/count-filings.md`. It passes its own golden set of known answers without a model (`evidence/count-tool-golden-set.txt`). I decided to leave it off, without the paid comparison |
| The golden set before and after the worker uses the tool | **Run once without the tool and once with it on offer, 27 December 2026, and it doesn't answer the question.** Both runs found 21 of 21 patterns, left 15 of 15 traps alone, and proposed only what the evidence supports in 3 of 6 cases. The mark set before the run was 6 of 6, so both missed it: for the made-up florist the AI proposed one lesson without evidence each time, and our own check refused each one. The AI asked the tool 0 times in all six cases, so nothing here shows whether using it helps. $0.00323 and $0.00444 ([record](evidence/golden-set-runs-27-dec/README.md), [the marks, set before](evidence/golden-set-with-tool-steps.md)). The tool stays off. This is still a gap against the step, which wants the worker to use its typed tool |
| `learning-report.md` | Written. On made-up books it has a before and after for the right account beside a question (0 and 81 of 84 lines) and the cost of three staging months. The autonomy rate and cost on real assignments are "not measured yet". A lesson can't raise that rate today, because it reaches the reviewer and not the AI worker, and the report says why |
| On staging | Released on 25 December 2026 without the counting tool. **On the third try an approved lesson came back as the right suggestion in the open month** (`evidence/staging-third/README.md`). Everything in it was made up, and the reviewer was a script. **On the last version I approved a lesson with my own passkey and saw it come back on my own screen** (`evidence/staging-try-out/README.md`). The first time the gate refused both proposals (`evidence/staging/README.md`). The second time the gate, the judge and the reviewer said yes, and the release check stopped it (`evidence/staging-second/README.md`) |
| On production | Live since 25 December 2026, 13:29 UTC: https://ledger-desk-prod.mr-junaid-ca.workers.dev. The repairs after Codex's last reviews are live since 26 December, about 05:20 UTC (main `e6e1fa42`, [build stamp](https://ledger-desk-prod.mr-junaid-ca.workers.dev/build.txt) `43ce95f0`). 84 of 84 checks between firms held both times (`evidence/production/README.md`). **Learning is off there:** no firm has learning numbers, so nothing is collected and nothing learns. Approving a lesson was never tried there |

## What was built *(From the code)*

| Part | What it does | Where |
| --- | --- | --- |
| Release | A numbered list of one firm's approved lessons, each with its version, candidate, gate report and approver, and the versions of our own code beside it. Nobody can change one | `src/learning/releases.sql`, `releases.ts` |
| Check | Step 31's planted details must be hidden, no lesson may hold a personal detail, and the client's newest test cases must come out right with all the release's lessons together. Without a pass on today's cases, a release can't be tried or promoted. It runs again every night, and a release that fails goes back | `releases.ts`, `src/privacy/planted.ts` |
| Canary | A share of the firm's jobs gets the new release. A job keeps the one it got | `releases.sql` |
| Stop rules | Goes back by itself on more corrections, longer reviews, a higher cost or one critical error. Going forward always needs a person | `releases.sql` |
| A person's own yes | Before anything a person asks for is done, sign-in's own database role notes who the session belongs to, what they asked for and exactly which lesson or release. The database takes the person from that note, once, within five minutes. A name alone can approve nothing | `src/learning/signoff.ts`, `releases.sql` |
| Reviewer's page | Approve a lesson, make a release, try it, use it for every month, or take it back. Add a test case, or report a critical error in a month. Everything that gives the worker something new needs a passkey touch for exactly that act, with a passkey the firm's owner confirmed | `src/api/lessons.ts`, `web/src/pages/lessons.tsx` |
| One command back | `zsh venture/product/scripts/release.sh rollback <firm ID> <release>` | `scripts/release.sh` |
| Learning budget | Each model call reserves the most it can cost before it starts. Dreams stop when the month's budget is spent, after a number of dreams in a row with nothing passing, or when no month has ended since the last dream | `src/learning/budget.ts` |
| Frame for typed tools | Checks what goes in and what comes out. A tool that crashes or answers in the wrong shape has not answered | `src/typed-tools/contract.ts` |
| Counting tool | Lists the words that keep going to one account, or says where lines with certain words went. It sees only the lines the AI was given, and proposes nothing itself | `src/typed-tools/count-filings.ts` |

**Where the build differs from the step.**

A release belongs to a firm, but every lesson in it still reaches only the client it came from. If each client had its own releases, one job in ten would be about one month a year, and a comparison would take years.

The shared layer (our code, rules, instructions and models) is written into each release, but it changes for all firms at once when we deploy. The step describes a canary for it too. We don't have one: a job can't stay on old code.

## What it can't do yet

- The page ran once against the staging server with my own passkey, on a made-up firm. No real firm has used it.
- On my try-out the page didn't say which firm it was about, and a refusal listed three possible reasons instead of the one that held. Both are fixed and live since 26 December 2026. The firm's name was seen on staging; the new reason was seen only in tests.
- **My try-out was on the version of 25 December.** Approving a lesson works differently inside since the repairs of 26 December, and nobody has approved one on staging since. Only tests show the new way.
- Once a firm's learning is on, there is no switch to turn it off. A budget of 0 stops only the paid part.
- The passkey's signature is still checked by our server, not by the database. The database checks that the session is open, that the passkey belongs to that person, and that the yes is for exactly this. Someone who took over our server's code and both of its database logins could still write a false yes. Someone who had only the records login could not.
- A test case can't be taken out again on the page, so a wrong one needs us. The page refuses an account the client's months never used, which catches most typing mistakes.
- A new test case is checked against the release in use the next night, not at once.
- With few clients a canary is slow. At one job in ten, 3 jobs on the new release take about 30 client months.
- When a release is taken back, all the lessons it added are held out of later ones, good ones too, because we don't know which was at fault.
- Three jobs on a side prove very little. The rules catch a clearly worse release, not a slightly worse one.
- A supplier's name that a bank cuts short can point to another supplier: "Lumb Supply" fits "lumber supply". A reviewer still approves every entry.
- The trial's comparison leaves out what looking up suggestions costs.
- Nobody is sent a message when a canary goes back by itself. It is in the firm owner's activity log, with the reason, and in `release.sh status`.
- When a firm leaves in the middle of its weekly learning run, the run isn't cancelled. The database shows it nothing and refuses what it writes, so no new model call starts for that firm. A call already on its way still finishes, and its answer is not kept.
- Everything is proven on made-up firms.

## A canary on made-up firms

*(From `evidence/canary-made-up-firm.txt`. The endings of the jobs are invented, so this shows the mechanism and not whether a lesson helps.)*

| Made-up firm | Jobs on the new release | Corrected there | Verdict | What happened |
| --- | --- | --- | --- | --- |
| Every job ended equally well | 6 of 60 | 0 | ok | Waits for a person |
| One job on the new release was corrected | 5 of 60 | 1 | worse | Went back by itself |
| Only twelve jobs ended | 1 of 12 | 0 | waiting | Goes on |

These used a share of 10 percent and at least 3 jobs on each side. Those are the test's numbers, not mine.

## The checks

On step 43's version `848c92c`, whose files are the same as main at `47d497d`, in the cloud, 25 December 2026. No model was called.

| Check | Result |
| --- | --- |
| Type check, product and web | Clean |
| Worker tests | 2,019 passed |
| Database tests | 1,030 passed. One is skipped: it only prints the canary table above |
| Architecture check | 30 passed |
| The showing planned for staging, rehearsed on a throwaway database with a written AI answer | Passed: three made-up months, one approved lesson, and the suggestion on a later month (`venture/product/test/learning/staging-lesson.node.ts`) |
| Each guard of this step broken on purpose | 91 of 91 noticed (`evidence/guards-broken-fourth-run.txt`), and three more in the staging script |
| Step 43's guards broken again on the changed code | 60 of 65 noticed at first. The other five breaks were aimed at rules step 43 had replaced that morning. Aimed at the rules in force, all five were noticed (`evidence/step-43-guards-again.txt`) |
| The reviewer's page in a real browser, with made-up answers | 9 of 9 |
| With the counting tool added: type check, architecture check, Worker and database tests | Clean. 2,039 Worker tests and 1,033 database tests passed |
| Each guard broken again with the counting tool added | 113 of 113 noticed, and 65 of 65 of step 43's (`evidence/guards-broken-fifth-run.txt`, `evidence/step-43-guards-third-time.txt`) |
| With the rule for one-word names added | 2,051 Worker tests and 1,033 database tests passed. Its 8 guards broken on purpose: 8 noticed (`evidence/guards-whole-name.txt`) |
| With the changed privacy check of a lesson | 2,059 Worker tests and 1,035 database tests passed. Two of the database tests needed a new line and a new screen stamp first, and were run again alone. Its 11 guards broken on purpose: 11 noticed (`evidence/guards-hidden.txt`) |
| The reviewer's page in a real browser again, with a lesson the privacy check refused | 10 of 10, with made-up answers |
| Staging | Passed on the third showing, all three marks on its first learning run (`evidence/staging-third/README.md`). The first two were stopped (below). The last version passed the usual checks too, and my own try-out (`evidence/staging-try-out/README.md`) |
| The release of 26 December, with steps 45 and 46 in it | 3,151 product tests and 1,162 database tests passed, 1 skipped ([pull request 36](https://github.com/mjunaidca/ledger-desk-ai-native-startup/pull/36)). Before the joining, 13 of 13 guards broken for this step's last repairs were noticed. On staging the lessons page named the firm. No lesson was waiting there, so none was approved |
| The second AI review (Codex) | Done, on the version before. What was fixed and what is open is in `evidence/codex-review.md` |
| The fixed version | 2,062 Worker tests, 1,042 database tests, the type check and the architecture check (30) passed. 146 guards broken on purpose: 145 noticed, and the last one after its break was aimed at the changed line (`evidence/guards-codex-fixes.txt`). The page in a real browser: 11 of 11, with made-up answers |
| The version after Codex's second look | 2,062 Worker tests, 1,052 database tests, the type check and the architecture check passed. All 156 guards were noticed when broken, six of them only after the check itself was corrected (`evidence/guards-codex-fixes.txt`). The page in a real browser: 13 of 13, with made-up answers. The database part also went in as an owner without full rights, as on Neon. |

The rehearsal found a fault before staging did: the sample client's own line carries no supplier name in our ledger, so no lesson could ever match it. The staging script adds one line that does.

### What staging showed that no test had

The AI proposed the single word "fuel" for a supplier named Sample Fuel Stop. The code checks passed it and the second AI refused it: the word is too general to name one supplier. That refusal is right.

The cause is ours. We tell the first AI to give "the fewest words that name that supplier", and we tell the second to refuse words that are too general. Every test we had used invented supplier names, such as Lodthford, where one word is enough, so the two instructions never disagreed. The rehearsal used a written answer with two words, so it hid the fault as well. The fix changes the first instruction, not the judge, and is tested on new clients with ordinary names before staging sees it. The first run of that test was unclear: it reached its money limit with 9 of 12 clients done. The second run, on 12 new clients with the same marks, said "fixed": right suggestions for ordinary-named suppliers went from 11 of 72 to 66 of 72 (`venture/product/evals/learning-value/PLAN-NAMES.md`). It is not a full fix. For one client in twelve the AI ignored the new instruction, and there the judge let two one-word lessons through, which gave two strangers a wrong suggestion. Our code now reads the whole name off the supplier's lines when the AI gives one word. On the saved answers that removed both wrong suggestions. With real AIs on 12 new clients the gain was small: 69 suppliers right instead of 67, of 72, and 2 wrong suggestions with and without it (`venture/product/evals/learning-value/PLAN-RULE.md`). The rule stays, because it holds up when the AI gives one word nearly everywhere.

### What the second showing showed

The lesson got through the gate, the judge and the made-up reviewer. Then its release failed: the privacy filter would change the lesson's own sentence. The sentence our code writes holds the account code, "account 62100", and the filter takes that for a bank account number. Our stand-in filter in the tests knows only planted details, so no test could show it.

Claude had the real filter read 180 made-up names here, for free (`evidence/lesson-names-read-back.txt`):

| Made-up names | Some word is left after recording | Lessons refused before the change | Now |
| --- | --- | --- | --- |
| 60 suppliers with ordinary words | 56 | 47 | 2 |
| 60 suppliers with an invented word | 25 | 23 | 9 |
| 60 people | 1 | 1 | 1 |

The filter is as strict as before. Only the check of our own sentence changed: a mark on exactly our account code, four or five digits, doesn't count. A mark on the name or on anything else refuses the lesson, and now before the judge is paid and the reviewer is asked. The answer says where and what kind, never the words.

**What it costs:** a supplier whose name reads like a person's gets no lesson. The filter already hides 35 of the 60 invented names when a month is recorded, so nothing can be learned about them. Of the other 25, 9 are refused now. Those lines stay as they are today: the reviewer answers them each month.

### What the third showing showed

It passed at the first learning run, for $0.001756. The gate and the judge passed the lesson about Sample Fuel Stop, a made-up reviewer approved it, release 1 passed its check and the trial started. The open month's line for 41.30 came back with "Suggestion from past months: the reviewer filed lines like this to 62100".

Reading its files showed two faults that the pass had hidden:

- **The suggestion doesn't reach the month screen.** The AI app gets it as words, but the screen's own data for that line says there is no suggestion (`evidence/staging-third/what-needs-me.json`). The app is also told to say only one line while the screen shows. So a reviewer looking at the screen sees the question without the suggestion, unless they ask the AI for it. Our tests read only the words.
- **The lessons page is wrong during a first trial.** It says "No release is in use, so the worker suggests nothing", while the worker does suggest on the months in the trial.

Both are fixed in the version made after Codex's review (below). Nothing wrong was filed because of them.

### What Codex found

*(25 December 2026.)* The second AI review said **stop the merge** (`evidence/codex-review.md`). Reading the code confirmed all seven findings. The three that mattered most:

- **A release that had passed its privacy check stayed passed**, even when the same check failed later. Now one failure on the same test cases stops it.
- **Taking back the release in use left some months on the trial above it.** Now those months leave the trial too.
- **The page showed the sentence of a lesson that the privacy check had refused.** Now it shows only where the check stopped.

One finding stays open. Someone who took over our own server or its database login could write false results and make a release go back by itself. They couldn't approve or start one. It needs a separate login for the learning run, and must be closed before a real firm's lesson goes into a trial (`venture/product/docs/stores.md`).

Three of our tests had passed for the wrong reason. One, about two people starting a trial at the same moment, had never reached the database.

Codex then read the fixes and said **hold**, with eight smaller points. Two of them were about two things happening at the same moment: a promotion could go through on yesterday's pass while today's failure was being written. Six are fixed. Two stay open and are written down: the version before can say "passed" wrongly if we go back to it, and a trial can wait a long time where months have no review minutes.

### What Codex found in the last version

*(25 December 2026.)* Codex read `452fca9` and said hold once more. Staging went on, because no real firm's lesson is there. Three points must be fixed first:

- **A critical error can still take back the wrong release** when the month's trial was cancelled and nothing is in use for it now.
- **The page can show the words of a lesson that failed a check**, if the version before wrote that check, because it kept a count and no list.
- **A check that finds something in about 160 lessons of one client can't be saved**, so an older pass still counts. This one was tried on a throwaway database.

**The rule was:** no real firm's learning numbers are set on production until the database part that fixes these three is in. That part, `release-fixes-2.sql`, is in since 26 December 2026, about 05:05 UTC, and the code since about 05:20 UTC ([record](../step-46-the-company-runs-on-workers/evidence/release/README.md)).

### What Codex found in the repairs, and what is still open

*(26 December 2026.)* Codex read the next version and said **hold** again, with six points, and no new grade. Five were still open in our code and are repaired. The two that mattered most:

- **A lesson that today's filter refuses could stay on the page, with its Approve button,** if the filter went down in between. Now the first refusal is kept, and the lesson is gone from the page.
- **We collected reviewers' answers from firms that had not turned learning on.** Now nothing is collected, kept or started for a firm without its learning numbers. Once a firm has them, its older months are read too.

Codex then read the release two more times and said hold each time. It hasn't read the last repairs. On 26 December, 03:23 UTC, I chose to go to production when staging passes. Only made-up firms are there.

**Before a first real firm learns,** these must be settled ([the list for the whole release](../step-46-the-company-runs-on-workers/evidence/codex-release-review/open-list.md)):

- ~~There is no way to turn a firm's learning off again.~~ Repaired on 27 December 2026.
- ~~The lessons page and a job can use an old privacy pass before today's filter has read the lesson.~~ Repaired on 27 December 2026.
- Two checks of one lesson at the same moment can lose a privacy finding. *(27 December 2026: repaired with [step 43's](../step-43-the-worker-that-learns/NOTES.md) races.)*
- A late answer from a reviewer can still pay for one needless call. *(27 December 2026: repaired with step 43's races.)*
- The Worker's own database login can fake an automatic way back (`venture/product/docs/stores.md`). **Still open.**

### Repaired on 27 December 2026

*(In the code and its tests, and on staging since 27 December 2026. On production since the same day too ([record](../venture/evidence/production/release-2026-12-27/README.md)), where learning stays off.)*

- **A firm's learning can be switched off, and on again.** `zsh scripts/release.sh off <firm ID>`. While it is off, nothing new is collected, proposed, approved, tried, suggested or paid for, and jobs go on without lessons. What was learned stays kept. The lessons page says that it is off. **Shown on staging on 27 December 2026**, off and on again: [on](../venture/evidence/staging-2026-12-27/lessons-1-on.png), [off](../venture/evidence/staging-2026-12-27/lessons-2-off.png), [output](../venture/evidence/staging-2026-12-27/off-and-sealed.txt). The button that promotes the release was gone while it was off. Nobody saw the Approve button hide, because that lesson was approved before.
- **Today's privacy filter reads a lesson before it is shown or used.** If it finds a name, or can't be reached, the lesson is not shown and not suggested. An answer is used again for ten minutes, because the filter takes about two seconds a text. The same pictures show a lesson's words after the filter had read them. A later run the same day shows both sides on one page: one lesson's words shown, and another's kept back because the filter took a supplier's name for a person's ([picture](../venture/evidence/staging-2026-12-27/second-learning-run/show/3-being-tried.png)).
- **The faked way back stays open, for a reason.** A separate login was the plan, and it would not close it: the months' results that the way back reads are written by the app itself. What would close it is another rule: the automatic way back only pauses a trial, or a reviewer's touch can undo it. That is a product decision, for before a first real firm learns. Until then the off switch stops any damage at once.

Each new guard was broken on purpose, and the test written for it noticed ([output](../step-47-enterprise-ready/evidence/guards-27-dec.txt)).

A second round the same day, in the code and its tests, and on production since 17:07 UTC that day ([record](../venture/evidence/production/release-2026-12-27-b/README.md); [each new guard broken on purpose](../step-47-enterprise-ready/evidence/guards-27-dec-b.txt)):

- **A spent limit on our own account at the model's maker is said as it is,** with the day it ends when the maker names one. Before, the chat said "try again in a few minutes", which wasn't true.
- **An account can be named by its code and its name.** "13100 Prepaid insurance" was refused as not on the client's chart, though it was. The entry still holds only the code. Shown on staging with "62100 Vehicle fuel"; "62100 Vehicle repairs" was refused, because the chart has another name for that code ([output](../venture/evidence/staging-2026-12-27/last-round/account-by-name.txt)).
- **A suggestion that could not be looked up in time says so** ([step 43](../step-43-the-worker-that-learns/NOTES.md)). Shown on staging on 27 December, and a minute later the suggestion itself ([record](../venture/evidence/staging-2026-12-27/last-round/README.md)).

### My own try-out on staging

*(From my screenshots and the run's records, 25 December 2026. The firm, its client and its months are made up. I pressed every button.)*

| What I did | What came back |
| --- | --- |
| Added a test case: a line of Sample Fuel Stop belongs in 62100 | Kept. The learning run then proposed one lesson for $0.001724. My case came out wrong without the lesson and right with it |
| Approved the lesson with my passkey | "Approved. It is used once it is in a release." |
| Put it in a release and started the trial | Release 1 passed its check, and the trial started |
| Pressed "Use release 1 for every month" too early | Refused, because the trial had no finished month. Nothing was changed |
| Asked Claude what needs me in November | **The line for 41.30 shows "Suggested: the reviewer filed lines like this to 62100 in 2026-08, 2026-09, 2026-10."** Nothing is filed until a reviewer approves it |
| Started November, answered line L4, and approved the entry with my passkey | 87.50 moved from 14900 to 62100. The page said "Done. The month has your decision", and no entry waited any more. Staging's records show it posted once |

The trial has not counted this month: only finished months count, and November is not signed. This is what my "Done when" asks for. It shows that the path works, not that a lesson helps a real firm.

The last row closes an item that steps 24 and 26 left open: approving an entry with my real passkey. The same passkey on a second device is still not done.

**I reported the fact and then approved the entry, both as reviewer.** That is allowed on purpose. I decided it on 18 December 2026, so that a firm of one person can work (`venture/docs/decision-log.md`). Ledger Desk's AI prepares the entry, and the approval page names who reported the fact. Whether reporting counts as preparing is still a question for the expert. Claude's view: a firm with two people should be able to forbid it with a setting, so that the second person approves. That setting is not built.

### Known gap

A supplier that moves to another account can come back as a new lesson after three agreeing months (rules version 2). If a reviewer's older test case still names the old account, that lesson fails its test every time, and the page has no way to correct the case. Until it does, such a lesson is never offered. Nothing wrong is suggested.

## What this step cost

*(25 December 2026, from the reports named in the table. US dollars, for calls to AI models. The release of 26 December is not in it: its paid checks covered steps 45 and 46 too and are not split by step.)*

| What | Cost | Source |
| --- | --- | --- |
| Testing the changed instructions, two runs | $0.7045 | `venture/product/evals/learning-value/PLAN-NAMES.md` |
| Testing the one-word rule | $0.2660 | `venture/product/evals/learning-value/PLAN-RULE.md` |
| First showing on staging | $0.0330 | `evidence/staging/README.md`: learning $0.0023, one checked month $0.0307 |
| Second showing | $0.0374 | `evidence/staging-second/README.md`: $0.0018 and $0.0356 |
| Third showing | $0.0377 | `evidence/staging-third/README.md`: $0.0018 and $0.0359 |
| Checked month on the last version | $0.0288 | `evidence/staging-try-out/README.md` |
| My own try-out | $0.0385 | `evidence/staging-try-out/approval-records.md`, with its learning run |
| The connector check, four runs | $1.9424 | GitHub's logs, runs [51786069754](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51786069754) ($0.4940), [51787206466](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51787206466) ($0.4891), [51788226026](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51788226026) ($0.4924) and [51789386149](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51789386149) ($0.4669) |
| **Recorded in all** | **$3.09** | The sum of the rows above |
| Production release | Not recorded | No month and no learning run was started there |
| Building with Claude, and Codex's three reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Two of the four connector checks were for one small note the release gate asked for, about $0.96. Noticing that note before the first merge would have saved them.

## Closing interview, 25 December 2026

*Picked by me. No real firm has used this, so each answer is a belief.*

1. *The problem?* We couldn't say whether learning helps or only costs.
   Claude's pushback: this step built the way to find out, and the finding out hasn't happened. Almost every number in `learning-report.md` is "not measured yet".
2. *Who has it?* We do. No firm has asked for this yet.
   Claude's pushback: that is honest, and it is the strongest reason to stop adding safety here and find one firm with three finished months.
3. *Why me?* I stopped our own tool from going live when its test couldn't show that it helps. And I have no special advantage here yet. What I have is a safe way to try.
   Claude's pushback: the first is judgement and I would keep it. A rival can copy the safe way to try, so it isn't a reason to win.
4. *What don't I know yet?* Whether a reviewer accepts a suggestion because it's right or because it's there, whether a small firm ever has enough months for a trial to mean something, and whether learning saves more than it costs.
   Claude's pushback: the second can be answered with a pencil today: at 1 job in 10, about 30 client months. The first needs one reviewer and 20 lines, not a firm.
5. *What scares me?* A wrong lesson that looks right, passes every check and gets approved; our tests again being kinder than real life; and building safety for a thing nobody uses.
   Claude's pushback: they pull in different directions. The first two ask for more building, the third for less. The evidence so far points at the third.

**If a new release makes the worker worse for one client only,** I rely first on neither the reviewer nor the stop rules: with few clients neither is enough, so I look at each new release myself in its first weeks.
Claude's pushback: that works for one firm and stops working at about ten, and nothing tells me today that a release went back unless I open the status command.

**What we agree on**

1. Going forward needs a person. Going back doesn't.
2. The numbers for a trial stay, and are looked at again with the first real firm.
3. In its first weeks I look at each release myself.
4. The counting tool stays off until something shows that it helps.
5. We don't say that learning helps until a real firm's months show it.

**The three biggest unknowns:** whether reviewers read a suggestion or just accept it, whether a small firm has enough months for a trial, and whether learning saves more than it costs.

## Gilsdorf grades

*(26 December 2026, on what is live.)* **Claude: 7.5 out of 10.** Codex graded the first version far below the pass mark, before any repair. Codex later said "hold" on each version it read and gave no new number, so no second AI has graded what is live (`evidence/codex-review.md`).

| Rubric | Grade | Why |
| --- | --- | --- |
| Real evidence, 2 | 1.5 | It ran on staging, and I approved a lesson and saw it come back. Every firm and month is made up |
| Builds what the step asks, 2 | 1.5 | Releases, trial, way back and budget work. The typed tool is built, and the worker doesn't use it. Our shared code has no trial of its own |
| Tested and measured, 2 | 1.5 | Every guard was broken on purpose. The report has measured numbers for made-up books. The step also wants the autonomy rate and cost before and after on real assignments, and those are "not measured yet" |
| Honest reasoning, 1 | 1 | The main decision is mine, made before Claude argued. Failed showings and open points are written down |
| Safety, isolation, privacy and spend, 2 | 1.5 | Codex's findings that were on the page or in the database are repaired and live, and nothing is collected from a firm that hasn't turned learning on. The points above are still open, and learning is off |
| NOTES in my own words, 1 | 0.5 | Three reflection lines are my own words, and the second doesn't say how I got past it. Most other lines I picked from Claude's options |

**Where a stricter grader could go lower:** counting the missing autonomy numbers and the unused tool fully could bring it below the pass mark of 7. Only a real firm with finished months can change the first.

## What I would do differently

Get the second review before the first staging try, not after the third.

*(Picked by me from Claude's options, 25 December 2026.)*

## Reflection

- What I learned: The governance so we are allowing to dream and learn in guide flow
- What was hard, and how I got past it: Too many clicks and bad ui and not knowing and what is actually happening and too many steps
- What I will learn next: Does it continuously add value dreaming lessons by 10 Jan

*(My own words, 25 December 2026. Claude fixed the spelling only.)*

The three lines I picked earlier:

- What I learned: A test with easy names proves little. Staging found in one try what thousands of tests had missed. And code that works is no reason to switch it on. It has to show that it helps.
- What was hard, and how I got past it: The first showing failed. We found the cause and fixed it, and didn't make the judge softer.
- What I will learn next: By 5 January 2027 I will take 20 real-looking bank lines with ordinary shop names and see how many the worker gets right.

*(Picked by me from Claude's options, 25 December 2026.)*

## Assumed by Claude

- Repairs that Claude and the project's other threads reported on 26 December are described from the code on main, the release's outputs and pull request 36. The learning settings on production were not read by this thread; that none is set is the coordinator's report.
- "10 jam" in my reflection means 10 January 2027.
- My "c looks best now" on 25 December answers what I would do differently.
- Before production, the look at our screens inside the three AI apps was carried over, not repeated: the four screens are byte for byte the ones already on production (`venture/product/docs/verification/apps-looked.json`).
- A job is one client's month, as in step 43.
- "My measures" for a worse canary are corrections, review minutes, cost and critical errors. I set how much worse is too much.
