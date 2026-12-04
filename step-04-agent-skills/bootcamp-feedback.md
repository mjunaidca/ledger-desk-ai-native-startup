# Step 4: bootcamp feedback

Claude logs what happened; Muhammad fills "What I noticed or learned".

| Date | What happened | What I noticed or learned | Suggestion for the bootcamp |
| --- | --- | --- | --- |
| 2026-12-03 | Step 4 planned in parallel with step 3; no repo files touched until step 3 was committed and tagged. | | |
| 2026-12-03 | `.claude/settings.json` denies `Edit(.claude/**)`, but the step asks for skills in `.claude/skills/`. Muhammad chose to narrow the rule. | | The step could warn that a strict settings file from step 1 blocks the copy into `.claude/skills/`. |
| 2026-12-03 | Founder skill: competitor-teardown chosen over interview-debrief, because no real interviews exist before step 12 and the tests need real inputs. | | The step could say that interview-debrief can't be tested on real inputs this early. |
| 2026-12-03 | Searched skills.sh and Anthropic's finance plugins before writing. Nothing covers "business or personal"; the closest community skill cites no sources. Read, not used. | | |
| 2026-12-03 | Used skill-creator's eval loop: each skill run with and without it on 3 inputs, graded, revised, run again. competitor-teardown 88% then 100% with the skill (34%, 52% without); business-or-personal 100% then 96% with (82%, 78% without). | | The step could name skill-creator's with/without comparison as the way to "test a skill", not only "did it load". |
| 2026-12-03 | A run without the skill gave a better strategic point than the skill ("read-only depends on someone keeping the books"), which led to a decision-log entry. | | |
| 2026-12-03 | Trigger tests: both descriptions loaded on only a few of the requests that should have used them, even after a 4-round description loop. | | The step's "fix the description" can look easy; it could warn that triggering is noisy and to test in the learner's own tool. |
| 2026-12-03 | business-or-personal needs three real inputs, but there are no customers before step 12; used labelled synthetic inputs. | | The step could say what to use before interviews exist. |
| 2026-12-03 | The founder answered "anyone" to "who keeps the books current?"; pushed back, and he chose "owner sends by chat daily" on a card. | | |
| 2026-12-03 | The 8 trigger runs on the Mac: all behaved (6 loaded, 2 look-alikes didn't), against 3/30 and 5/30 in the container test. In two runs Claude tried to save the teardown with `cat >` in Bash after Write was turned off; only the permission check stopped it. | | The step could say to test triggering in the learner's own tool, and that blocking Write doesn't block Bash writes. |
| 2026-12-03 | Later the same day: the full Mac trigger test (40 requests, 3 runs each) loaded both skills on 30 of 30 should-use runs and 0 of 30 should-not runs. The founder removed rules 4 and 6 (no official source); the re-run passed 29 of 29 checks. | | The container trigger test measured the test setup, not the skill: always confirm triggering in the tool the founder actually uses. |
| 2026-12-03 | v4 re-test after the coffee-pods fix and renaming "Netflix" and "Trustpilot": grocery 12/12, trigger test 20/20 should-load and 0/20 should-not. Renaming "Netflix" to "Streaming subscription" moved that line from personal to ask-owner. The founder asked Claude to act as the bookkeeper; Claude saved it as a labelled AI role-play, because recording it as a meeting with a bookkeeper would be made-up evidence. A second pass found a phone number the first redaction of the saved pricing pages missed. | | The step could say that an AI "expert" review is a draft and can't stand in for the real professional, and that a redaction should be checked by scanning, not trusted. |
| 2026-12-04 | Practice questions after the tag: 10/10, no guesses (all Domain 4, 4.2). | | |
