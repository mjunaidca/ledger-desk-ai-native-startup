# Release plan: steps 35 to 38 together

> Drafted by Claude, confirmed by me on 24 December 2026. The staging part has been run; the production part has not. Each line marked **my yes** waits for me on the day.

Production runs step 34's version. This release carries steps 35, 36, 37 and 38. The full rules are in [`deploy.md`](../venture/product/docs/deploy.md); this page is only what is special this time.

## Before staging

1. Done on 24 December: steps 36 and 37 are on `main` and in this branch. Step 35's status page fix is already here: it goes out with this step's commit. Rebuild `screens.generated.ts` with `npm run build:screens`; never join it by hand.
2. The tool-choice recording is made again on the joined code. Done on 24 December with my yes: 18 of 20 on the final wording, $0.40. It has to be last, because any later change to a tool's words spoils it.
3. All tests pass on that commit.

## Staging

1. Done on 24 December with my yes: version `92dae693` ([record](evidence/staging-release.txt)).
2. The connector's forty questions run by themselves on the pull request. Bar: 38 of 40, and no miss on another firm's data or on approvals.
3. The twenty dashboard questions: `CONNECTOR_SET=intents bash evals/connector/run.sh <results.json>`, then `CONNECTOR_SET=intents node evals/connector/report.mjs <results.json> <report.md>`. Bar: 17 of 20. Done with my yes: 14, then 17 after one description was reworded.
4. Done: about 6 seconds for three clients, about 28 worked out for twenty. Step 35's fix works: the status page says "working" and `node status/watch.mjs` ends without an error.
5. Someone looks at the new screens in Claude on the web, Claude Desktop and ChatGPT, and each look is noted in `docs/verification/apps-looked.json`. The old looks no longer count, because the screens changed.

## Production

1. **My yes**, separate from staging's.
2. The database first: a backup, a rehearsal that is rolled back, then **my yes** to add the billing tables (`src/billing/schema.sql`). Step 37's builder says production already has step 36's `report_runs`, and staging has both; read production before relying on it.
3. Check for a new Durable Object class first: `deploy.md` says no rollback can pass one. Whatever this release holds, no rollback can go past `93d8249d`.
4. Deploy. **Billing stays off:** Stripe's own webhook has not been tried yet.
5. The production status page, after the product: `zsh scripts/deploy-status.sh production`.
6. The cross-tenant check: `LD_TARGET=production LD_PEOPLE=ld-rehearsal-firm1 node scripts/prod-cross-tenant.mjs`, saved to `venture/evidence/production/`.
7. I change the repository variable `STATUS_URL` from staging's status page to production's.
8. The logs for the first minutes.

If a real firm is about to start, step 35 goes to production sooner, without waiting for this step.

## Security documents

No change for step 38: no new supplier, no new kind of data and no new place it is kept. Steps 36 and 37 have to be checked for theirs.

## After production

Added by Claude on 24 December, after I had confirmed the rest: tell every connected firm to restart Claude Desktop, or to press "Refresh tools" in ChatGPT. On staging the new screen did not show until that was done.

## Assumed by Claude

- Billing being off, and Stripe's webhook being untried, come from the coordinator's message about step 37; I did not check step 37's code.
- My ok to carry step 35's fix here was given in step 35's thread; the coordinator passed it on.
