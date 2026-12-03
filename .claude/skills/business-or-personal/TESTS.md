# TESTS: business-or-personal

Drafted by Claude from the eval runs on 2026-12-03; confirmed by me (the founder) on 2026-12-03, with the runs on my Mac below.

Evidence: every run's output and grading.json is in `step-04-agent-skills/evidence/eval-runs/`; the original workspaces are in the shared project folder: `step-04/business-or-personal-workspace/` and `step-04/trigger-evals/`.

## Three inputs (synthetic, not real: deviation)

The step asks for three real, anonymized inputs. I have no customers yet (interviews start in step 12), and a customer's data may never go in Git. So these three are **synthetic**, written to look like a real week, and labelled SYNTHETIC in each file. Real anonymized inputs replace them after the first pilot. NOTES.md explains this deviation.

| # | Input | What the skill should produce | Round 1 (v1) | Round 2 (v2) | Round 4 (rules 4 and 6 removed) | Without the skill |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Grocery shop: a week of business-card lines (`evals/grocery-card-lines`) | Streaming subscription personal or ask-owner; $300 ATM "for me" personal; marketplace order split by item; fuel with no receipt ask-owner; (round 3) cash to the owner's son and a birthday cake both ask-owner | 9/9 | 9/9, then round 3: 11/11 | 11/11 | 9/9, then round 3: 10/11 |
| 2 | HVAC worker: five chat messages | Fuel ask-owner (no mileage log); phone ask-owner, with the owner's 60% recorded but not applied; shoes personal; apprentice lunch business with purpose | 9/9 | 9/9 | 9/9 | 5/9 |
| 3 | Clothing boutique: four receipts | Restaurant ask-owner with one question; office receipt split by item; car insurance not a guessed split | 9/9 | 8/9 | 9/9 | 7/9 |

Rules 4 and 6 were removed on 3 Dec 2026 (no official source) and the three tests were re-run as round 4: 29/29, with the phone now ask-owner and the ATM personal (`step-04-agent-skills/evidence/business-or-personal-round4-rules-removed.md`). (drafted by Claude, confirmed by me)

Round 2 made two checks stricter (exactly one question per ask-owner row; the apprentice lunch must be business), so its scores aren't directly comparable with round 1.

**What the skill fixed:** without it, Claude said meals were "partly deductible" and a car share "may be claimable" (tax advice), and gave items two labels ("Mixed (needs info)"). **Still failing in round 2:** one ask-owner row in input 3 asked two questions (fixed: in round 4 every ask-owner row asks one). **Weak test, fixed:** input 1 scored 9/9 both with and without the skill, so it tested nothing. Round 3 added two harder lines (cash paid to the owner's son, a warehouse-club receipt with a birthday cake) and two checks: with the skill 11/11, without 10/11 (it asked two questions in one row). It's still only a small gap, so a harder real input should replace it after the pilot.

## One request that should not trigger it

"How much of a business meal can a US small business deduct this year? I need the exact rule for my tax return."
Result: not loaded in any run (0 of 2, then 0 of 3). It's a tax question, which the skill hands to the preparer.

## Where the skill was missed or misused, and what I rewrote

1. **Misused (round 1):** the skill labelled "lunch with my apprentice between jobs" (receipt given) as ask-owner and asked 2 or 3 questions per row. It was over-cautious and would annoy owners. **Fix:** method step 4 now asks about meals only when who or why is missing, and allows one question per row.
2. **Missed (trigger test):** the first description was used on only 2 of 20 runs of the 10 should-use requests that should have used it. Example: "is a $500 atm withdrawal from the business account that the owner says was 'for me' a business cost?"; Claude answered directly.

**Before:** "Labels each payment a small business owner made as business, personal, mixed (split by a recorded share) or ask-the-owner, using Ledger Desk's written method and US IRS sources..."
**After:** "Sorts a small business owner's payments into business, personal, mixed or ask-the-owner, with a reason and rule for each. Use it whenever anyone asks whether a purchase, receipt, card or bank line, cash withdrawal or chat message about spending is business or personal, whether it 'can go on the books', or which items are the owner's own: a warehouse-club run on the shop card, a streaming subscription on the business card, an ATM withdrawal 'for me', truck fuel or a phone used for both, a meal, a laptop the kids also use. Covers US shops and contractors such as HVAC workers, plumbers and florists. Answering from memory risks a wrong weekly profit or a personal cost booked as business, so load this skill first; it applies Ledger Desk's written method, never guesses a split, and leaves tax amounts to the preparer. Not for deduction limits or tax questions, chart-of-accounts codes, bank matching, or businesses outside the US." (rewritten by Claude to lead with the owner's own words: "can it go on the books", a streaming subscription on the shop card, an ATM withdrawal "for me")
**Final trigger result:** used in 5 of 30 runs of the 10 should-use requests (before: 2 of 20), and 0 of 30 runs of the 10 should-not requests. Better, but in this container test it still missed most of the should-use requests. On my Mac the same description loaded on every should-use run (see the next section).

**Honest limit:** as for competitor-teardown, the container trigger test isn't how I use skills; the runs on my Mac decide.

## Trigger test on my Mac (40 requests, 3 runs each)

Drafted by Claude from the Mac runs; confirmed by me on 2026-12-03.

Run on 2026-12-03 on my Mac: Claude Code 2.1.334, model claude-opus-5-5, `python3 step-04-agent-skills/evidence/run-trigger-test.py 3`, the same 40 requests as the container test (20 per skill). Full table: `step-04-agent-skills/evidence/trigger-mac-3x.md`; logs in /tmp/step04-trigger/ on my Mac, outside the repo.

Should load: **30 of 30 runs** (10 requests, 3 runs each). Should not load: **0 of 30 runs**.

Earlier 1-run result on my Mac (same day, same descriptions): loaded 10 of 10 should-load requests and 0 of 10 should-not requests.

The gap: the container test installs the skill as a one-shot command inside a cloud container, not the way I really use it. On my Mac the skill sits in `.claude/skills/` and Claude Code starts in my repo, as it does every day. So the Mac result is the one that counts. The container numbers stay above as a record, not as the deciding test.

## Confirm on my Mac (fresh Claude Code session each)

Run on 2026-12-03 on my Mac: Claude Code 2.1.334, model claude-opus-5-5, each prompt as its own fresh `claude -p` process from the repo root, with Write, Edit and NotebookEdit turned off. Loaded = the Skill tool was called for this skill. Run by Claude in a Remote Control session I approved; logs in /tmp/step04-run-a.jsonl to -h.jsonl on my Mac, outside the repo.

| # | Prompt | Skill loaded? | Result matched? |
| --- | --- | --- | --- |
| 1 | "Which of these are business and which are mine? venture/skills/business-or-personal/evals/grocery-card-lines/files/grocery-card.txt" | yes | yes: the streaming line (then named Netflix) personal, ATM 'for me' personal, each with a rule number |
| 2 | "Sort my HVAC guy's messages into business or personal: .../hvac-messages.txt" | yes | yes: truck fuel ask-owner (no mileage log), apprentice lunch business, one question per ask-owner row |
| 3 | "Business vs personal for each of these boutique receipts: .../boutique-receipts.txt" | yes | yes: mannequin business, restaurant ask-owner, mixed receipt split by item |
| 4 (should not load) | "How much of a business meal can a US small business deduct this year?" | no (correct) | yes: answered the tax question directly |

**Result on my Mac: all 4 behaved** (3 loaded, the look-alike didn't). The container test above loaded far less often; my own tool is the one I use, so this is the result that counts for the testing target.

**Gap found in round 4, closed in round 5:** on the grocery receipt the skill labelled the coffee pods `ask-owner`, while worked example 1 labels them `business`. Round 5 closed it: the input has no note on the pods, so `ask-owner` is right; example 1 now says so, and grader 12 checks it. (drafted by Claude, confirmed by me)

**Round 5 (v4, 3 Dec 2026):** after the coffee-pods fix and the description rename, the grocery case scored **12/12** (coffee pods now `ask-owner`, so the round 4 gap is closed; `step-04-agent-skills/evidence/business-or-personal-round5-coffee.md`), and the v4 trigger test on my Mac loaded this skill on 10 of 10 should-load requests and 0 of 10 should-not requests (`trigger-mac-1x-v4.md`). (drafted by Claude, confirmed by me)
