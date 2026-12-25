# The version after Codex's review on staging, and the founder's try-out: the steps, in order

Written by Claude on 25 December 2026, before any of it ran. Staging only, made-up data only. All commands run from `venture/product` on the founder's Mac, in `zsh`, on a clean checkout of the commit that holds this file. Save every output in `../../step-44-releases-and-typed-tools/evidence/staging-try-out/`.

**New since the version on staging:** the fixes in `codex-review.md`, the suggestion on the month screen, and the right words on the lessons page during a first trial.

**What it costs for models:** the usual whole month on a separate made-up firm, about $0.04 (its limit is $1.00), and one learning run, about $0.002 (its limit is $0.20).

## 1. The release

```sh
npm ci
npm run build:screens && git status --short
npm --prefix web run build
npm run typecheck && npm test && npm run check:architecture
zsh scripts/backup-branch.sh --dev
zsh scripts/rehearse-parts.sh --dev
```

`git status --short` must show nothing. The rehearsal must find **exactly one new database part**, `src/learning/release-fixes.sql`. If it names another, or none, stop.

```sh
zsh scripts/dev-add-parts.sh
npx cf deploy --mode staging --dry-run
npx cf deploy --mode staging --secrets-file .staging-secrets.env
```

**The part goes in before the code**, and the code right after it. The way back is deploying the version from before (`c3efee1f`). Nothing in the database has to be undone, but going back isn't free of effects:

- **Its page can say a release passed after a later check failed.** The database still refuses to try or promote that release. The same holds in the minutes between the part and the new code. So press nothing on the lessons page in either case.
- **It shows the words of refused and untested lessons again**, and holds less money back for each learning call.

In short: go back if the new version is broken, and then leave releases alone until it is fixed.
 Write down the new version, and compare `/build.txt` on staging with the stamp in the handover.

## 2. The usual checks

As in `docs/deploy.md`, section 4, on a fresh made-up firm that is not used below. Then the Worker's logs: no new errors.

## 3. After the founder has written "joined"

The firm is **Made-up Try-out Firm 102952**. Its number is 2218, so its open month falls in the first trial.

1. Confirm the founder and add the second sample client. The founder's address is read from the variable, and is never saved or printed.

   ```sh
   LD_FIRM="Made-up Try-out Firm 102952" LD_FOUNDER=<address> node scripts/staging-try-out.mjs finish
   ```

2. The three made-up months. It must say **WILL**.

   ```sh
   zsh scripts/staging-lesson.sh <firm ID>
   ```

3. This firm's test numbers. The first line printed must say "the dev branch (staging's database)".

   ```sh
   OWNER_URL="$(grep '^DATABASE_URL=' .dev.vars | head -1 | cut -d= -f2- | tr -d '"')" zsh scripts/release.sh numbers <firm ID> 50 1 10 25 25 0.20 3
   ```

**Nobody opens `mock_sample_2` in this firm before the trial has started.** A month keeps the release it got when it began.

## 4. The founder's clicks, about five minutes

On `https://ledger-desk-staging.mr-junaid-ca.workers.dev`, in that firm:

1. Press "What the worker learned". Under `mock_sample_2` open "Add a test case". Supplier `sample fuel stop`, bank line `SAMPLE FUEL STOP 0412 van`, account `62100`. Then say so.
2. Claude has the learning run started, **once**, and waits for it to end:

   ```sh
   npx wrangler workflows trigger dream-staging '{"firmId":"<firm ID>","week":"2026-12-21"}' --id 'dream-<firm ID>-2026-12-21'
   npx cf workflows instances get --workflow-name dream-staging 'dream-<firm ID>-2026-12-21' --mode staging
   ```

3. Load the page again and read the lesson about sample fuel stop and 62100. Press "Approve this lesson", "Put the approved lessons in a release and check it", and "Try release 1 on some months".
4. In Claude, disconnect and connect the staging connector again, choosing that firm. Then ask: "What needs me for mock_sample_2 in 2026-11?"

## What counts as a pass

1. The founder's own approval, with their own passkey, is what puts the lesson in the release.
2. The Sample Fuel Stop line for 41.30 shows "Suggested: the reviewer filed lines like this to 62100" **on the month screen**.
3. Nothing is filed until the founder answers.

If the judge or a check refuses the lesson, stop, keep the result and send the records to step 44's thread. Don't run it again for a better one.

## Assumed by Claude

- One hold of the learning budget fits under $0.20: at most about $0.09 for the judge at Sonnet's price, and less than a cent for the proposer.
- The founder's invitation, made on the version before, still works on this one.
- `finish` has not run on staging before.
