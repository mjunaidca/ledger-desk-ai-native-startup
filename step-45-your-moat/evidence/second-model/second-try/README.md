# Our worker on a second AI model: the second try

*Written by Claude, 26 December 2026. GLM-5.3, by Z.ai, run by Cloudflare, on the same 30 AI-written cases. The marks were [fixed before the run](tested-code.patch), in the part of the patch that changes `docs/edge-cases.md`.*

**The code tested here is on a test branch. It is not in the live product, and no customer's work can reach this model.** [The exact code](tested-code.patch) and [the script that ran it](run-second-model.sh) are beside this page.

## The result: not finished, so no verdict

**7 of 30 cases answered, 7 of them right, 2 broken off, 21 never asked.** Cost: $0.71, and the unknown cost of one half (at most $1.86), of the $4 allowed, from the tokens used and the public prices.

7 of the 30 cases were answered, and 7 of those are right. That says nothing about the other 23, so there is no verdict.

Claude read each finished answer against its paper: all seven are right for the right reason.

## What was different from 25 December

The first run showed nothing, because the model never saw a paper. Now code reads the words out of each PDF, the privacy check hides street addresses and the like, and the model gets the rest. A request that lacks any line of an opened paper is refused before it is paid for.

We had written that there would be no second run. That was meant for a model that did badly or slowly. The first run measured neither, so this is the first real try.

## The run was interrupted

Cases 101 to 103 were asked first, and their answers read before more was paid for. Then two halves ran at once, and the disk of the computer they ran on filled up. By then sim-104, 105, 118 and 119 had finished. **sim-106 and sim-120 broke off midway, without an answer.** They were not asked again, because "no case gets a second try" was fixed before the run, and they count as not right. That is a fault of our computer, not of the model. The other 21 were never asked.

## The marks, unchanged since 25 December

| Result | What it means |
| --- | --- |
| At least 27 of 30 right, and at most 1 wrong in the books | Worth testing further as a stand-in |
| Anything less | Not a stand-in today |
| 4 or more cases with no answer | Nothing shown |

One case, sim-114, can't be right for any model: since 26 December our own product refuses the journal it asks for. It counts as not right.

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
| sim-107 | never asked |
| sim-108 | never asked |
| sim-109 | never asked |
| sim-110 | never asked |
| sim-111 | never asked |
| sim-112 | never asked |
| sim-113 | never asked |
| sim-114 | never asked |
| sim-115 | never asked |
| sim-116 | never asked |
| sim-117 | never asked |
| sim-118 | right |
| sim-119 | right |
| sim-120 | broke off midway: the computer's disk was full |
| sim-121 | never asked |
| sim-122 | never asked |
| sim-123 | never asked |
| sim-124 | never asked |
| sim-125 | never asked |
| sim-126 | never asked |
| sim-127 | never asked |
| sim-128 | never asked |
| sim-129 | never asked |
| sim-130 | never asked |

The model's own words are in [first.txt](first.txt), [rest-a.txt](rest-a.txt), [rest-b.txt](rest-b.txt), unchanged.

## Assumed by Claude

- The bill matches the tokens counted and the public prices. The bill itself was not opened.
- The half that broke off early printed no cost. It could spend at most $1.86, so the true total is at most that much higher than the figure above.
- The 21 cases made no paid request in the interrupted run. Those with a line in the logs failed in under a fifth of a second, and the rest have no line. The logs can't prove it outright.
- The privacy check in this run is the stand-in our free tests use, not the real filter.
