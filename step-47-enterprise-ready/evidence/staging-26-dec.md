# Step 47 on staging, 26 December 2026

*Written by Claude from the report of the thread that works on the Mac. Made-up firms and people only.*

| What | Result |
| --- | --- |
| Commit and build stamp | `509ebea2`, `8e43d8c773f02bded243d662dd737d44`; the stamp served by staging is the same |
| Version | `0e501586-c9d8-4c70-beca-6cd8a909649a`, since about 09:06 UTC. Way back: `ea5b67a8-d88f-4cb7-9ce5-d6b53839fcd7` |
| Backup before the database parts | Proven: 110 of 110 tables |
| Rehearsal | Found exactly this step's three parts. Then they were added |
| Sign-in with a password, and with a passkey | Both work. The passkey was a browser's virtual one |
| "Sign in with your firm" with an unknown email | Refused, as it should |
| The owner's form for the firm's own sign-in | Opens. Nothing was saved |
| Asking about passwords without being signed in | 401 |
| The sandbox before it was turned on | 404 |
| Eight pages, at desk and phone width | All answered 200 |
| The log, 09:07 to 09:23 UTC | 636 events, no exception and no answer of 500 or more |
| The status board | [1.6 to 1.8 seconds for three clients](status-board-staging.md) |
| The sandbox's renewal | [Passed at 09:51 UTC](sandbox-renewal-staging.md), at an extra scheduled time and with yesterday's date set by hand |

**One thing did not pass as it was:** the script that makes a test firm (`scripts/staging-test-firm.mjs`) still looked for invitations on the home page, where they were before the new design. The Mac ran a corrected scratch copy, which passed. The script is corrected after that; the corrected file itself has not been run on staging.

**Not checked:** a real identity provider, so also not the passwords switch in use; a real passkey; and Claude or ChatGPT themselves.

## Assumed by Claude

- None
