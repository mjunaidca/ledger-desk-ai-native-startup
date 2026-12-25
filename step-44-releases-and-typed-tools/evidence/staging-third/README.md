# The third showing on staging: passed

25 December 2026, 08:24 to 10:14 UTC. Written by Claude. Commit `a090679ab90c5f7db2acdfa2f9dc4638b560b2c5`. Everything is made up. Production was not touched.

- **Release:** version `c3efee1f-4b59-4d21-a874-170149429c7e`. Before it: `08feca08-ed2d-476f-8dd2-206be2cd5736`. One new database part, `release-why.sql`, rehearsed and then added before the code. The backup was restored locally and matched, 109 tables of 109. 3,094 tests passed on the Mac before it (2,059 and 1,035; 1 skipped).
- **Usual checks** on Made-up Test Firm 46: the whole month passed, $0.0359; other clients, 44 of 44.
- **Firm:** Made-up Lesson Firm 11 (`CQNFgYBhtENZYDiJV31NcU5TJcfi5MVi`, number 4983). Firms 6 to 10 had numbers of 5000 or more, so they were not used (`firms.txt`).
- **Learning run, once:** $0.001756.

The three marks, all on the first learning run:

1. **Passed.** The gate passed the lesson about Sample Fuel Stop to 62100, with the judge's yes.
2. **Passed.** The made-up reviewer approved it, release 1 passed its check (6 of 6 planted details hidden, `unclean: 0`), and the trial started.
3. **Passed.** The open month's fuel line came back with "Suggestion from past months: the reviewer filed lines like this to 62100 in 2026-08, 2026-09, 2026-10. It is only a suggestion, and nothing is filed until a reviewer approves it." (`what-needs-me.json`)

No lesson about Sample Supply Co reached the gate; the first AI's other proposal was refused before it.

What went wrong on the way, none of it in the release:

- The first try at the usual checks failed at sign-in, because Claude had not copied the made-up people's saved sign-ins into the new folder.
- The Mac lost its connection at about 08:51 UTC, just after Firm 46 was made (`checks-firm-before-the-connection-dropped.txt`). The month had not started, and nothing was spent. It ran after 09:44 UTC.
- During that, `staging-e2e.mjs` printed "all passed" although it never got past the sign-in page. It ended with an error code, but the words are wrong.

Seen on the page (`3-being-tried.png`): while a trial runs, it says "No release is in use, so the worker suggests nothing. Release 1 is being tried." The worker does suggest, on the months in the trial.

## Assumed by Claude

- The made-up months, reviewer and supplier say nothing about how a real firm's lines would behave.
- The lessons' search numbers (their embedding) are left out of the records, because nobody can read them. This Mac's folder names are replaced in four files.
