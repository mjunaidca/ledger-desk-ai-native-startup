# Stage 8n: Telegram live on staging (14 December 2026)

The founder's phone, the staging bot and the made-up preparer (one client, madeup-hvac-4, December 2026). Times in UTC.

- `setup.txt`: every deploy and the connect call, secrets masked. Versions in order: 2a80c8be (connect 502, "Illegal invocation"), fa5dd4e3 (fetch fixed; connect hung from Karachi), 4194a6ee (US placement; connected: bot axaia_bot, pending 0, lastError null), 19980f5e (desk named), 0541bb1c (list_accounts), 30c4f160 (voice notes count as evidence; current).
- `storage-check.txt`: read-only check at 15:4x UTC. Each kept file's bytes in R2, its fingerprint against the record, the proposals, and the voice notes' saved words. Firm ID written as `<firm>`.
- Screenshots of the chat stay with the founder (they show the bot's handle and nothing else private); none are committed here.

| Message | Proposal | Evidence |
| --- | --- | --- |
| Photo, fuel caption | prop_144 (45.20, 51100 Fuel) | photo 83,883 bytes |
| Voice note + "sample supply" | prop_151 (30.00, new vendor) | ogg 47,299 bytes + words |
| Photo, bill caption | prop_157 (120.00, new vendor) | photo 62,987 bytes |
| PDF, bill caption | prop_162 (possible duplicate of 157) | PDF 543,409 bytes |
| Earlier voice note, refused before fix 5 | none | ogg 38,061 bytes + words |

Bugs found live and the tests that now guard them are listed in NOTES, "Build step 7".

## Assumed by Claude
- The screenshots are not committed because the founder sent them in chat, not to the repo; he can add them if a grader wants pictures.
- The earlier refused voice note stays in storage as evidence; nothing deletes it.
