# Our worker on a second AI model: the second try

*Written by Claude, 26 December 2026. GLM-5.3, by Z.ai, run by Cloudflare, on the same 30 AI-written cases. The marks were [fixed before the run](tested-code.patch), in the part of the patch that changes `docs/edge-cases.md`.*

**The code tested here is on a test branch. It is not in the live product, and no customer's work can reach this model.** [The exact code](tested-code.patch) and [the script that ran it](run-second-model.sh) are beside this page.

## The result: not a stand-in today

| Of 30 cases | |
| --- | --- |
| Right | 23, and 27 were needed |
| Asked when it should have recorded | 3: sim-107, 111 and 122 |
| Asked the wrong question | 1: sim-129 |
| Drafted a wrong entry | 1: sim-112 |
| Broke off, our computer's fault | 2: sim-106 and 120 |

Of the 28 that finished, 23 are right. Even if both broken cases had been right, that is 25, still under the mark.

This time the model had every paper's words, so the result is about our worker on this model, and not about papers that never arrived.

Cost: $2.76 of the $4 allowed. That is [Cloudflare's own figure](finish-figure.txt) for the runs before the last 21 cases ($0.67), 5 cents added in case it lagged, and our own count for the last 21 ($2.04).

## The five that were not right

Claude read these five answers against their papers. The marks stay as they were fixed; this only says what happened.

- **sim-107 and sim-122 stopped after our own tool refused them.** The model sent an account's name along with its number, "13100 Prepaid insurance" and not "13100". Our tool answered that the account is not on the client's chart. It is, and only the name was too much. In sim-107 the model then asked which account to use. In sim-122 it stopped. Nobody has shown that either would be right without this.
- **sim-111** tried the entry, and our product refused it, because what is booked in receivables is not corrected by a journal (rule D3.16). It then asked the reviewer to correct the check by hand. Our product did take the expected entry in the free rehearsal. The log does not show how the model's own entry differed.
- **sim-112** drafted nine entries of $120, one on the day of each visit. The expected answer is one entry of $1,080 on 30 November. The accounts and the month's total are the same; the dates are not. The case says a month-end adjustment is dated 30 November, so it is wrong.
- **sim-129** asked who placed the order and for whom, and named the other company. It did not use any of the words the mark looks for, such as whether the bill is ours. It called the delivery address private: our privacy check hides street addresses, so the model could not see that this one is the other company's.

**Our tool's message is worth fixing.** It came 14 times, in 13 of the last 21 cases, always for a number sent with its name. In 9 of those 13 the model tried again and got it right. The message should say that only the number is wanted. This was found in the test; nothing was changed.

## What was different from 25 December

The first run showed nothing, because the model never saw a paper. Now code reads the words out of each PDF, the privacy check hides street addresses and the like, and the model gets the rest. A request that lacks any line of an opened paper is refused before it is paid for.

We had written that there would be no second run. That was meant for a model that did badly or slowly. The first run measured neither, so this is the first real try.

## The run was interrupted

Cases 101 to 103 were asked first, and their answers read before more was paid for. Then two halves ran at once, and the disk of the computer they ran on filled up. By then sim-104, 105, 118 and 119 had finished. **sim-106 and sim-120 broke off midway, without an answer.** They were not asked again, because "no case gets a second try" was fixed before the run, and they count as not right. That is a fault of our computer, not of the model. The other 21 were asked later the same day, once each, with the [same code](tested-code.patch) and [a second script](finish-second-model.sh). All 21 finished.

## The marks, unchanged since 25 December

| Result | What it means |
| --- | --- |
| At least 27 of 30 right, and at most 1 wrong in the books | Worth testing further as a stand-in |
| Anything less | Not a stand-in today |
| 4 or more cases with no answer | Nothing shown |

**We were wrong about one case.** Before the run we wrote that no model could get sim-114 right, because our own product refuses that journal. This model got it right. Our product refuses it under the rule our free rehearsal named, and lets it through, with a warning to the reviewer, under the rule this model named (C1.7, money held back).

## Limits

- The cases are an AI's, with one run each, and no accountant has checked them.
- **Don't compare it with Claude's 29 of 30.** Claude saw the page itself, on an earlier version of the worker.
- Only PDFs with real text were tried. This model still can't read a photo or a scan, and many receipts are photos.
- Only the chat's job was tried. Preparing a whole month was not.

## Each case

| Case | Outcome |
| --- | --- |
| sim-101 | right |
| sim-102 | right |
| sim-103 | right |
| sim-104 | right |
| sim-105 | right |
| sim-106 | broke off midway: the computer's disk was full |
| sim-107 | asked, should have recorded |
| sim-108 | right |
| sim-109 | right |
| sim-110 | right |
| sim-111 | asked, should have recorded |
| sim-112 | wrong entry |
| sim-113 | right |
| sim-114 | right |
| sim-115 | right |
| sim-116 | right |
| sim-117 | right |
| sim-118 | right |
| sim-119 | right |
| sim-120 | broke off midway: the computer's disk was full |
| sim-121 | right |
| sim-122 | asked, should have recorded |
| sim-123 | right |
| sim-124 | right |
| sim-125 | right |
| sim-126 | right |
| sim-127 | right |
| sim-128 | right |
| sim-129 | asked the wrong thing |
| sim-130 | right |

The model's own words are in [first.txt](first.txt), [rest-a.txt](rest-a.txt), [rest-b.txt](rest-b.txt), [finish-a.txt](finish-a.txt), [finish-b.txt](finish-b.txt), unchanged.

## Assumed by Claude

- The bill matches Cloudflare's usage page, the tokens counted and the public prices. The bill itself was not opened.
- Cloudflare's usage page was complete for the earlier runs when it was read, about four hours after them.
- The 21 cases made no paid request in the interrupted run. The logs strongly suggest it, but can't prove it outright.
- The privacy check in this run is the stand-in our free tests use, not the real filter.
