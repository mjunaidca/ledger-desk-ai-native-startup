**Step 42 scores [score removed] on the working tree.** The duplicate fault message also triggers §9’s automatic-fail rule for replayable messages. I changed nothing and ran no tests.

### Findings, highest severity first

1. **High — Monday’s fault message can send twice.** `venture/product/src/brief/run.ts:42–47` sends directly when the database read fails, bypassing the weekly send claim in `brief.ts:101–113`. Two invocations during the same Monday outage each send a Telegram message. The regular brief uses the claim.

2. **High — Scheduled failures can mask each other or skip jobs.** `venture/product/src/index.ts:33–47` lets a brief rejection replace an earlier billing, controls or check rejection. If deletion’s connection close rejects (`src/deletion/run.ts:24`), controls, billing and the brief never start. `test/month/check.test.ts:210–215` expects the brief error when billing is also misconfigured, so it accepts the lost billing error.

3. **High — The staging helper can select someone else’s chat.** `venture/product/scripts/staging-brief-chat.mjs:18–26` verifies that exactly one private chat is linked, then assumes it belongs to the founder. If the sole link belongs to another tester, that tester receives the brief. The branch check and ignored file protect the environment and local file. Recipient ownership remains unverified.

4. **Medium — Missing settings and source failures can leave the founder in silence.** `venture/product/src/brief/run.ts:32–47` quietly returns `off` for a missing token or chat. A missing `BRIEF_FROM` labels production figures as made-up. A source failure suppresses the entire brief and sends a notice only on Monday, contrary to `venture/docs/operations/spec-weekly-brief.md:12–13`. `test/native/weekly-brief.node.ts:212–235` explicitly accepts those fallback behaviors.

5. **Medium — The Launch gate overstates three sources.** `venture/docs/launch-gate.md:15` says 117 owners were reached. `funnel.md:15,40` establishes first messages and leaves stranger inbox delivery unknown. At `launch-gate.md:28–30`, 100 firms is an extrapolation (`load-report.md:78`), the restore checked table and row counts plus fingerprints for one sample month across nine tables (`restore-drill.md:40–41`), and the staging drill used a screen and simulated answers alongside the runbook (`incident-drill.md:18`). Continuing into Scale for learning fits the evidence. The Launch exit remains unmet, and “nothing works” at the January 30 checkpoint gives the founder no observable trigger.

6. **Low — One approval account conflicts with the review record.** `venture/docs/operations/bug-triage.md:52` says the founder confirmed both edits after seeing them. `step-42-the-founder-operating-system/evidence/codex-review/what-we-did.md:13` says confirmation was pending. The quoted approval needs a source that establishes its timing. The other reviewed materials disclose Claude’s wording. I found no substantiated invention or backdating.

### §9 score and what would move it

- **Real evidence [score removed].**
- **Builds what the step asks [score removed].** Complete the brief spec’s founder-written acceptance criterion and scope exception before putting a feature through the template.
- **Tested and measured [score removed].** Show both failures surviving one scheduled invocation, later jobs running after deletion fails, and visible configuration and source failures.
- **Honest reasoning [score removed].** Make the January trigger measurable and record the founder’s first pick before the AI rebuttal, as the checklist requires.
- **Safety, isolation, privacy and spend [score removed].** Make fault notices replay-safe and verify recipient ownership.
- **NOTES.md [score removed].** Add evidenced Gilsdorf grades, both deployment URLs and the founder’s own account of what they would do differently.

Files read: 33 unique, 2 referenced from memory.