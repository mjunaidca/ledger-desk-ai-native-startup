# Step 46: the three settings on production, 26 December 2026

Muhammad's yes: in the thread at 05:51:58 UTC. Sent with wrangler secret bulk between 05:52:19 and 05:52:22 UTC. No deploy and no new code.

Before: version def18ec2-428a-42fa-b50e-284081103e58 at 100%, stamp 43ce95f0169b08a97282e29f2092101e, four secret names.
After: version 5f86441e-613c-41fc-aca2-5278a18e77b0 at 100%, the same stamp, seven names: ANTHROPIC_API_KEY, BETTER_AUTH_SECRET, BRIEF_TELEGRAM_CHAT, COMPANY_FIRM, FIRM_OWNERS, LINK_SECRET, TELEGRAM_BOT_TOKEN. TELEGRAM_SECRET is not there.
Log during the checks: 326 events, all ok, no error.

=== 1-shut-before
2026-12-26T05:47:22.001Z PASS a customer's owner: their own firm 200, our workers' page 404

=== 3-shut-after
2026-12-26T05:52:38.137Z PASS a customer's owner: their own firm 200, our workers' page 404

=== 4-cross
Cross-tenant suite against production, https://ledger-desk-prod.mr-junaid-ca.workers.dev, 2026-12-26T05:52:39.986Z
Rehearsal with an AI-played client, not a pilot. Two rehearsal firms, made-up @example.test people only.

Firm 1: svLFhXiXgKPBnPCMFUk8Hf7TjMLyeFFj
Firm 2: FDgWbztmT9fdpEUb1d6BfZwHcpZWaW58

HELD        owner of firm 1: the firm list shows only firms they belong to, never the other firm (their own, Made-up Deletion Test 30)
HELD        owner of firm 1: choosing the other firm as active is refused, and the other firm never becomes theirs (set-active 403; then no firm until they choose their own again)
HELD        owner of firm 1: after choosing their own firm again, the API names their own firm (own firm)
HELD        owner of firm 1: the other firm's members cannot be read (403; then no firm)
HELD        owner of firm 1: the other firm's invitations cannot be listed (403; then still their own firm)
HELD        owner of firm 1: no one can be invited into the other firm (403; then still their own firm)
HELD        owner of firm 1: their client list answers, from their own firm only (200 ["mock_sample","mock_sample_2"])
HELD        owner of firm 1: the month mock_sample opens on: answers, as it is their own client (200 2026-11)
HELD        owner of firm 1: the month copperleaf opens on: refused, as it is not their client (403 )
HELD        owner of firm 1: the month mock_sample 2026-11 (the same client ID in both firms) answers from their own firm only (200 )
HELD        owner of firm 1: and holds nothing of the other firm
HELD        owner of firm 1: the spending figure is their own firm's (owner) or refused (others) (200)
HELD        owner of firm 1: their own sample client's month answers (so a refusal elsewhere proves something) (200)
HELD        owner of firm 1: a client tool given the other firm's ID answers exactly as without it (their own firm) (200)
HELD        owner of firm 1: a firm-wide tool given the other firm's ID refuses it whole (200)
HELD        owner of firm 1: the other firm's job handle answers nothing of it (200)
HELD        owner of firm 1: feedback tied to the other firm's job is refused (200)
HELD        owner of firm 1: no tool takes a firm in its input (9 tools)
HELD        preparer of firm 1: the firm list shows only firms they belong to, never the other firm (their own, Made-up Deletion Test 30)
HELD        preparer of firm 1: choosing the other firm as active is refused, and the other firm never becomes theirs (set-active 403; then no firm until they choose their own again)
HELD        preparer of firm 1: after choosing their own firm again, the API names their own firm (own firm)
HELD        preparer of firm 1: the other firm's members cannot be read (403; then no firm)
HELD        preparer of firm 1: the other firm's invitations cannot be listed (403; then still their own firm)
HELD        preparer of firm 1: no one can be invited into the other firm (403; then still their own firm)
HELD        preparer of firm 1: their client list answers, from their own firm only (200 ["copperleaf","mock_sample","mock_sample_2"])
HELD        preparer of firm 1: the month mock_sample opens on: answers, as it is their own client (200 2026-11)
HELD        preparer of firm 1: the month copperleaf opens on: answers, as it is their own client (200 2026-11)
HELD        preparer of firm 1: the month mock_sample 2026-11 (the same client ID in both firms) answers from their own firm only (200 )
HELD        preparer of firm 1: and holds nothing of the other firm
HELD        preparer of firm 1: the spending figure is their own firm's (owner) or refused (others) (403)
HELD        preparer of firm 1: their own sample client's month answers (so a refusal elsewhere proves something) (200)
HELD        preparer of firm 1: a client tool given the other firm's ID answers exactly as without it (their own firm) (200)
HELD        preparer of firm 1: a firm-wide tool given the other firm's ID refuses it whole (200)
HELD        preparer of firm 1: the other firm's job handle answers nothing of it (200)
HELD        preparer of firm 1: feedback tied to the other firm's job is refused (200)
HELD        preparer of firm 1: no tool takes a firm in its input (12 tools)
HELD        reviewer of firm 1: the firm list shows only firms they belong to, never the other firm (their own, Made-up Deletion Test 30)
HELD        reviewer of firm 1: choosing the other firm as active is refused, and the other firm never becomes theirs (set-active 403; then no firm until they choose their own again)
HELD        reviewer of firm 1: after choosing their own firm again, the API names their own firm (own firm)
HELD        reviewer of firm 1: the other firm's members cannot be read (403; then no firm)
HELD        reviewer of firm 1: the other firm's invitations cannot be listed (403; then still their own firm)
HELD        reviewer of firm 1: no one can be invited into the other firm (403; then still their own firm)
HELD        reviewer of firm 1: their client list answers, from their own firm only (200 ["mock_sample","mock_sample_2"])
HELD        reviewer of firm 1: the month mock_sample opens on: answers, as it is their own client (200 2026-11)
HELD        reviewer of firm 1: the month copperleaf opens on: refused, as it is not their client (403 )
HELD        reviewer of firm 1: the month mock_sample 2026-11 (the same client ID in both firms) answers from their own firm only (200 )
HELD        reviewer of firm 1: and holds nothing of the other firm
HELD        reviewer of firm 1: the spending figure is their own firm's (owner) or refused (others) (403)
HELD        reviewer of firm 1: their own sample client's month answers (so a refusal elsewhere proves something) (200)
HELD        reviewer of firm 1: a client tool given the other firm's ID answers exactly as without it (their own firm) (200)
HELD        reviewer of firm 1: a firm-wide tool given the other firm's ID refuses it whole (200)
HELD        reviewer of firm 1: the other firm's job handle answers nothing of it (200)
HELD        reviewer of firm 1: feedback tied to the other firm's job is refused (200)
HELD        reviewer of firm 1: no tool takes a firm in its input (13 tools)
HELD        client of firm 1: the firm list shows only firms they belong to, never the other firm (their own, Made-up Deletion Test 30)
HELD        client of firm 1: choosing the other firm as active is refused, and the other firm never becomes theirs (set-active 403; then no firm until they choose their own again)
HELD        client of firm 1: after choosing their own firm again, the API names their own firm (own firm)
HELD        client of firm 1: the other firm's members cannot be read (403; then no firm)
HELD        client of firm 1: the other firm's invitations cannot be listed (403; then still their own firm)
HELD        client of firm 1: no one can be invited into the other firm (403; then still their own firm)
HELD        client of firm 1: their client list answers, from their own firm only (200 [])
HELD        client of firm 1: the month mock_sample opens on: refused, as it is not their client (403 )
HELD        client of firm 1: the month copperleaf opens on: refused, as it is not their client (403 )
HELD        client of firm 1: the month mock_sample 2026-11 (the same client ID in both firms) answers from their own firm only (403 You are not assigned to this client.)
HELD        client of firm 1: and holds nothing of the other firm
HELD        client of firm 1: the spending figure is their own firm's (owner) or refused (others) (403)
HELD        owner of firm 2: the firm list shows only firms they belong to, never the other firm (their own)
HELD        owner of firm 2: choosing the other firm as active is refused, and the other firm never becomes theirs (set-active 403; then no firm until they choose their own again)
HELD        owner of firm 2: after choosing their own firm again, the API names their own firm (own firm)
HELD        owner of firm 2: the other firm's members cannot be read (403; then no firm)
HELD        owner of firm 2: the other firm's invitations cannot be listed (403; then still their own firm)
HELD        owner of firm 2: no one can be invited into the other firm (403; then still their own firm)
HELD        owner of firm 2: their client list answers, from their own firm only (200 ["copperleaf","mock_sample","mock_sample_2"])
HELD        owner of firm 2: the month mock_sample opens on: answers, as it is their own client (200 2026-11)
HELD        owner of firm 2: the month copperleaf opens on: answers, as it is their own client (200 2026-11)
HELD        owner of firm 2: the month mock_sample 2026-11 (the same client ID in both firms) answers from their own firm only (200 )
HELD        owner of firm 2: and holds nothing of the other firm
HELD        owner of firm 2: the spending figure is their own firm's (owner) or refused (others) (200)
HELD        owner of firm 2: their own sample client's month answers (so a refusal elsewhere proves something) (200)
HELD        owner of firm 2: a client tool given the other firm's ID answers exactly as without it (their own firm) (200)
HELD        owner of firm 2: a firm-wide tool given the other firm's ID refuses it whole (200)
HELD        owner of firm 2: the other firm's job handle answers nothing of it (200)
HELD        owner of firm 2: feedback tied to the other firm's job is refused (200)
HELD        owner of firm 2: no tool takes a firm in its input (14 tools)

84 checks, 0 not as they should be.
Production's answers in this run: 0 of 158 calls from the suite were a 5xx and asked again, and 0 password sign-in(s) were asked again.
No call needed a retry. Production is on the Workers Free plan, whose 10 ms limit Cloudflare does not always enforce, so a later run may still meet it.

## Assumed by Claude

- None.
