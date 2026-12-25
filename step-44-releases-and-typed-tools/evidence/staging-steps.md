# Step 44 on staging: the steps, in order

Staging runs step 43's `848c92c` (the same files as main at `47d497d`) with both of its database parts (version `147eb6f4-71c7-48c0-9371-5300d8f93610`, as the release from the Mac reported on 25 December 2026). These steps add only step 44. That version is the way back.

**What happened:** the release went out on 25 December 2026 and works. The lesson was not shown: the gate refused both proposals. See `staging/README.md`.

Written by Claude on 25 December 2026, before any of it ran on staging. Only step 5.4 was corrected afterwards. Nothing here touches production. Every firm and person is made up. All commands run from `venture/product` on the founder's Mac, on the exact commit being released.

## 1. Before anything changes

```sh
npm run build:screens
npm --prefix web run build
npm run typecheck && npm test && npm run check:architecture
zsh scripts/backup-branch.sh --dev
zsh scripts/rehearse-parts.sh --dev
```

`git status --short` must be empty after `build:screens`. If `src/mcp/screens.generated.ts` changed, stop: the commit was made without it. A fresh checkout has no `web/dist` folder, and the dry run fails until the second command has made it.

## 2. The database parts

```sh
zsh scripts/dev-add-parts.sh
```

It must add exactly one part, `releases.sql`. Step 43's two are already there. If the rehearsal in step 1 names any other part, stop. The part only adds, so the version running now keeps working on it.

## 3. The release

```sh
npx cf deploy --mode staging --dry-run
npx cf deploy --mode staging --secrets-file .staging-secrets.env
```

Write down the new version and the one before it. From here **no firm on staging learns anything until it has its own numbers**. That is meant.

**Not in this release:** the counting tool. It is built in a later commit and switched off there. It goes on only after its comparison, in a release of its own. Until then the AI proposes lessons without it, as it does today.

## 4. The usual checks

```sh
LD_FIRM="Made-up Lesson Firm 1" node scripts/staging-test-firm.mjs
```

Then the checks in `docs/deploy.md`, section 4, on a different made-up firm. **Don't open `mock_sample_2` in this one before step 5 is finished.** A month keeps the lessons it had when it was first opened.

## 5. One approved lesson, seen as a suggestion

The three finished months are made up. A script writes them for the second sample client only, on staging's database only. Nobody's approval is written by a script: the made-up reviewer signs in and uses a passkey, in a real browser.

1. Three made-up months, and one made-up line in the open month to show the suggestion on:

   ```sh
   zsh scripts/staging-lesson.sh <firm ID>
   ```

   It says whether the open month **WILL** be in the trial. If it says **will NOT**, start again at step 4 with "Made-up Lesson Firm 2". This happens about half the time.

2. This firm's own test numbers. They are not the founder's numbers for real firms. They are for this one made-up firm. The connection string is read from `.dev.vars` and never shown, and the first line printed must say "the dev branch (staging's database)":

   ```sh
   OWNER_URL="$(grep '^DATABASE_URL=' .dev.vars | head -1 | cut -d= -f2- | tr -d '"')" zsh scripts/release.sh numbers <firm ID> 50 1 10 25 25 1 3
   ```

3. The reviewer's own test cases, one for each of the two suppliers:

   ```sh
   LD_FIRM="Made-up Lesson Firm 1" node scripts/staging-lesson-show.mjs case ../evidence/step-44/staging
   ```

4. The week's learning run, now instead of at 03:00. `<Monday>` is this week's Monday, such as 2026-12-21. The Workflow refuses any other instance ID, so it must be exactly this one. Run the first command once. **It asks the two real models. It should cost about one cent, and the firm's own limit is $1.00.**

   ```sh
   npx wrangler workflows trigger dream-staging '{"firmId":"<firm ID>","week":"<Monday>"}' --id 'dream-<firm ID>-<Monday>'
   npx cf workflows instances get --workflow-name dream-staging 'dream-<firm ID>-<Monday>' --mode staging
   ```

5. The reviewer approves the lesson, puts it in a release and starts the trial, with a passkey for the approval and for the trial:

   ```sh
   LD_FIRM="Made-up Lesson Firm 1" node scripts/staging-lesson-show.mjs approve ../evidence/step-44/staging
   ```

6. The open month is asked about. The fuel line must come back with "Suggestion from past months: the reviewer filed lines like this to 62100":

   ```sh
   LD_FIRM="Made-up Lesson Firm 1" LD_MONTH=2026-11 node scripts/staging-lesson-show.mjs see ../evidence/step-44/staging
   ```

7. Read the Worker's logs for these minutes: no new errors.

## 6. The founder sees it on their own screen

Only after the showing above has passed. The founder's "Done when" asks for it. A made-up reviewer's passkey exists only in the script's browser, so the founder can't open that firm. This part uses the founder's own staging firm instead. They are its owner and reviewer, so the approval is really theirs. The months stay made up.

*(Changed on 25 December 2026: the founder's own staging firm falls outside the first trial. They join a made-up firm as its reviewer instead: `venture/product/scripts/staging-try-out.mjs` makes it, invites them and gives it the second sample client. The approval is still theirs. The steps are in `try-out-steps.md`.)*

**Claude, before asking the founder for anything:**

1. Is this firm's open month in the first trial? This reads and writes nothing. A number under 5000 means yes. With 5000 or more, use another firm that the founder makes on staging, with the second sample client added.

   ```sh
   node -e 'const f=process.argv[1];console.log(parseInt(require("node:crypto").createHash("sha256").update(`${f}|1|close:${f}:mock_sample_2:2026-11`).digest("hex").slice(0,8),16)%10000)' <the founder's staging firm ID>
   ```

2. Steps 5.1, 5.2 (with 0.20 in place of the 1 before the last number) and 5.4 on that firm. `staging-lesson.sh` refuses, and changes nothing, if `mock_sample_2`'s month was already opened there. Between 5.2 and 5.4 the founder does the first step below. The learning run costs about one cent.

**The founder, about five minutes, on `https://ledger-desk-staging.mr-junaid-ca.workers.dev`:**

1. Sign in, press "What the worker learned", and under `mock_sample_2` open "Add a test case". Supplier: `sample fuel stop`. Bank line: `SAMPLE FUEL STOP 0412 van`. Account: `62100`. Then tell Claude, who starts the learning run.
2. Load the page again. The lesson about sample fuel stop and 62100 waits there. Read it, then press "Approve this lesson", "Put the approved lessons in a release and check it", and "Try release 1 on some months".
3. In Claude, ask the Staging Ledger Desk connector: "What needs me for mock_sample_2 in 2026-11?"

**What they should see:** the Sample Fuel Stop line for 41.30, with "Suggestion from past months: the reviewer filed lines like this to 62100". Nothing is filed until they answer.

## What counts as a pass, written before the second showing

**The steps are in `staging-second-steps.md`.** The first showing failed and stays in `staging/`. A second one runs only after the new instructions pass their own test (`names-test-steps.md`), on a fresh made-up firm and after a new release. It goes in `staging-second/`.

**Pass** needs all of these:

1. The gate passes the lesson about Sample Fuel Stop to 62100, with the judge's yes, on the first learning run.
2. The made-up reviewer approves it, the release passes its check, and the trial starts.
3. The open month's fuel line comes back with "Suggestion from past months: the reviewer filed lines like this to 62100".

The lesson about Sample Supply Co to 51100 is reported beside it, passed or refused, and decides nothing: the open month has no line about that supplier to show it on. If the fuel lesson is refused again, the showing has failed again, and nobody runs it a third time without finding out why.

## If something goes wrong

| What | Then |
| --- | --- |
| The AI proposes no fuel lesson, or the gate refuses it | Keep the result as it is. Don't run it again for a better one. Send it to the step 44 thread |
| The lesson is approved but no suggestion shows | Send `what-needs-me.json` and the logs. The likely cause is the privacy filter hiding "Sample Fuel Stop" or still waking up |
| The release itself misbehaves | Deploy the version from before. The database parts can stay |

## What this shows, and what it doesn't

It shows the path works on the live service: proposal, test, approval, release, suggestion. The months, the reviewer and the supplier are made up, so it says nothing about whether real firms find it useful.

## Assumed by Claude

- The path was rehearsed on a throwaway database with a written AI answer (`test/learning/staging-lesson.node.ts`). `staging-lesson-show.mjs` has not run yet: it needs the live pages.
- One cent: one dream and one or two checks at the average prices of step 43's paid run ($0.0018 and $0.0016 each), rounded up.
- The Workflow commands and their options were read from the project's own `cf` (`--help`, 25 December 2026). They were not run against staging then. `cf workflows instances create` turned out to send the parameters as text, which stops the run, so step 5.4 now uses the `wrangler` command that worked.
- The founder's staging firm has had no release yet, so the next one is number 1. The page and the connector's answer were read in the code, and nobody has walked through section 6 yet.
