# Load report: ten times the pilot

Written by Claude from two runs on **staging** on 23 December 2026, with made-up firms. Production was not loaded. Raw results: [`evidence/load/`](../../../step-35-production-ready/evidence/load/).

**In one line:** the first thing to break was the check that hides personal details. It refused people instead of letting anything through. After one change everything held.

## What was run

The planned pilot is one client and one month ([`pilot-terms.md`](../../docs/pilot-terms.md)), so ten times it is ten client months: five made-up firms with two clients each.

1. One question after the check had been quiet for more than ten minutes.
2. All ten months started at the same moment.
3. While they ran, ten questions at the same moment, then 39 more, five at a time.
4. A hundred page reads at the same moment, half of them naming another firm in the address.

Every answer was searched for another firm's ID and for a word only another firm had used. Cost and cap were agreed first: about $1.08 likely, $5.00 at the very most.

## Results

| | Run 1, before the fix | Run 2, after it |
| --- | --- | --- |
| First question after a quiet spell | Refused once; an answer after 40 seconds | **Answered at the first try, in 42 seconds** |
| Ten months started together | 10 of 10, all started within 1.8 seconds | 10 of 10, within 2.2 seconds |
| From start to waiting for a person | Middle 36 seconds, slowest 61 | Middle 28 seconds, slowest 54 |
| Ten questions at the same moment | **6 of 10**; four refused | **10 of 10**; middle 18 seconds, slowest 31 |
| 39 questions, five at a time | **38 of 39**; one refused | **39 of 39**; middle 12 seconds, slowest 18 |
| A hundred reads at once | 100 of 100; slowest 1.7 seconds | 100 of 100; slowest 1.7 seconds |
| Another firm's data | None seen | None seen |
| Cost of the AI | $0.35 | $0.42 |

An earlier start of run 1 stopped at the third firm: our own sign-in limit refused the test's sign-ins, which all come from one place. Nothing had started and nothing was spent. The test now signs in more slowly. **This is a real limit too:** several people of one office signing in within the same few seconds could meet it.

## What broke first, and the fix

**What:** the check reads one text at a time, about two seconds each. Ten questions at once make a line of about twenty seconds. We gave up on each after 15, so the last four were refused. Nobody's words went on unchecked, and nothing was spent on them.

**The fix:** a question now waits up to 40 seconds for its turn (`src/privacy/filter.ts`). The same change covers a sleeping check, which takes about 40 seconds to wake. Its tests failed first ([output](../../../step-35-production-ready/evidence/failing-first-in-line.txt)).

**What we did not do:** run more checks side by side, or keep one awake all month (about $28, `privacy-filter-eval.md`). Waiting costs nothing, and there is no real firm yet.

**Messages from a phone still wait 15 seconds.** Their work runs after our answer to the phone company, and [Cloudflare stops such work after 30 seconds](https://developers.cloudflare.com/workers/runtime-apis/context/#waituntil) (read 23 December 2026). A longer wait could end in silence.

## What breaks next

By the sums, not tried: about 18 questions at the same moment would again be more than the check can take in 40 seconds, and the rest would be refused. That is the moment to pay for a second check. The status page's health check counts what a customer feels, and the log line `privacy_filter_failed` names this cause.

## What we found an hour later: the status page itself

At 23:00 in Karachi on the same day staging's status page said "not answering properly" while sign-in and every page we tried answered normally. The health check asked about one firm after another. The load test and the drill had left more made-up firms behind, 32 in all, and the check no longer finished within the page's 20 seconds. **So the first thing that more firms break is our own alarm, and it breaks loudly: it cries wolf.** The check now looks at four firms side by side. Its tests failed first ([output](../../../step-35-production-ready/evidence/failing-first-many-firms.txt)). This came after the tag `step-35-done`, so it is committed and released with step 38 (the founder agreed on 24 December).

**Proof on staging:** the fix went there at 01:07 in Karachi on 24 December (version `885abbc1`), with the same 32 firms.

| | Before the fix | After the fix |
| --- | --- | --- |
| The page says | "not answering properly" | "working" |
| A fresh answer took | 20.2 seconds, the page's limit | 6.9 and 6.4 seconds |
| The outside check, run by hand | failed | passed |

The cause was worked out from the 20 seconds, the 32 firms and the normal pages, not from a trace; the change in the table fits it. At this speed about 100 firms would reach the limit again, so the check needs another look well before that, at about 60.

**The same page without the fix, a second time.** Step 37 then went on staging without this fix. At 06:55 on 24 December the page said "not answering properly" again, after 20.1 seconds. So the page went from down to working with the fix, and back to down without it.

**The outside check runs on its schedule, but its mail has not been seen.** GitHub started no scheduled run in the first four hours after the merge, for a reason we don't know. A run started by hand at 02:08 on 24 December [passed](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51438434587). We then turned the workflow off and on again, and the first scheduled run came at 06:33 and [passed](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51483488132). That is one run in more than four hours, not one every 15 minutes, so a stuck month could wait hours for its mail. No failed scheduled run has happened yet, so no mail has been seen.

## One job, followed

One month of run 1, from its number, with `zsh scripts/trace.sh <number>` ([whole trace](../../../step-35-production-ready/evidence/load/trace-one-month.txt)): the books read and proved in 1.3 seconds, the AI's part 14.8 seconds with three model calls, then the approval and the signature opened, 20 seconds in all. Each line carries the same number.

## What this does not prove

- Made-up clients are small. A real month may hold many times the entries.
- Ten months is not a hundred. Nothing above says what happens there.
- The runs were minutes long. A slow leak over days would not show.
- The phone channels and photos were not loaded.

## Assumed by Claude

- "About 100 firms" is 32 firms times 20 seconds divided by 6.4, as if the time grows evenly with the firms; not measured.
- Turning the workflow off and on may have started the schedule; it could also have started by itself.
- A person would rather wait half a minute than be told to ask again.
- "About 18" is 40 seconds divided by the 2.1 seconds measured for one short text in step 32. A longer text takes longer.
