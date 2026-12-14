# Step 20: bootcamp feedback

| Date | What happened (logged by Claude) | What I learned |
| --- | --- | --- |
| 13 Dec 2026 | Before any sign-in existed, the step 18 tool `sign_workpaper` let a reviewer's chat sign, and a test expected it. Fixed test first: the door now signs only through the reviewer's own signed link (stage 1). The README's step 2 starts with cross-tenant tests. This gap was about the AI acting *as* the right person, which no tenant test would catch. | |
| 14 Dec 2026 | Better Auth 1.7.30's docs describe a passkey step-up that only exists in the 1.8 beta, so the approval page builds its own (stage 5). Also, I misread three of your short answers as decisions; they were your Done when blanks. Logged rows are now marked withdrawn and re-asked, not deleted. | |
| 14 Dec 2026 | The first live months on staging found three things no recorded test could: the note to Claude never named the client or month, a question counted as work done, and the signing page asked the reviewer to sign without showing what was signed. Each was fixed test first and seen working in the next live month. | |
| 14 Dec 2026 | Telegram went live only after six fixes the stand-in tests could not see: Cloudflare refused our fetch as a method, Telegram could not be reached from the Karachi location, the worker did not know the client, could not see the chart, refused a voice note, and asked the founder for account codes. An independent review then found the chat's client and month were told to the model but not enforced; fixed and broken on purpose. All tests passed on his Mac. | "The tests passed but live use broke in six places, so next time I will set up live tests completed by Claude before calling it ready for human review." (my words, 16:15 UTC, typo fixes only) |

## Assumed by Claude

- This row belongs here rather than in step 19's feedback, because it was found and fixed in step 20.
- The Telegram row is drafted from this thread and the live screenshots; the founder fills "what I learned".
