# The third showing on staging: the steps, in order

*It ran on 25 December 2026 and passed. The firm was Made-up Lesson Firm 11, because the numbers of 6 to 10 fell outside the trial: `staging-third/README.md`. The steps below are as they were written before it.*

Written by Claude on 25 December 2026, before any of it ran. The first two showings failed and stay in `staging/` and `staging-second/`. Everything is made up. Nothing here touches production.

**New since the second showing, both in this one release:**

1. When the AI names a supplier with one word, our code reads the whole name off the supplier's lines.
2. The privacy filter may take our own account code for a bank account without stopping the lesson. The gate now reads the sentence before the judge is asked, and a refusal says where and what kind.

All commands run from `venture/product` on the founder's Mac, in `zsh`, on a clean checkout of the commit that holds this file. Save every output in `../../step-44-releases-and-typed-tools/evidence/staging-third/`.

## What it costs

| Part | Claude expects | At most |
| --- | --- | --- |
| Release and database | Nothing for models | |
| The usual whole month on a separate firm | $0.036, as last time | $1.00, that firm's own limit |
| The learning run | $0.002, as the first two times | $0.20, the limit set in step 3.3 |
| Later, the same on the founder's own firm | $0.002 | $0.20 |
| **Together** | **about $0.04** | |

## 1. The release

```sh
npm ci
npm run build:screens && git status --short
npm --prefix web run build
npm run typecheck && npm test && npm run check:architecture
zsh scripts/backup-branch.sh --dev
zsh scripts/rehearse-parts.sh --dev
```

`git status --short` must show nothing. The rehearsal must find **exactly one new database part**, `src/learning/release-why.sql`. If it names another, or none, stop.

```sh
zsh scripts/dev-add-parts.sh
npx cf deploy --mode staging --dry-run
npx cf deploy --mode staging --secrets-file .staging-secrets.env
```

**The part goes in before the code**, because the new code writes to its column. The part only adds a column with an empty default, so the version running now keeps working on it. Write down the new version. The way back is `08feca08-ed2d-476f-8dd2-206be2cd5736`, and nothing in the database has to be undone for it.

## 2. The usual checks

As in `docs/deploy.md`, section 4, on a fresh made-up firm that is not used below. Then the Worker's logs: no new errors.

## 3. The showing

1. A fresh made-up firm. Use "Made-up Lesson Firm 6", and write down its ID.

   ```sh
   LD_FIRM="Made-up Lesson Firm 6" node scripts/staging-test-firm.mjs
   ```

   A number under 5000 means that its open month will be in the trial. With 5000 or more, make Firm 7, and so on. This asks no model and changes nothing.

   ```sh
   node -e 'const f=process.argv[1];console.log(parseInt(require("node:crypto").createHash("sha256").update(`${f}|1|close:${f}:mock_sample_2:2026-11`).digest("hex").slice(0,8),16)%10000)' <firm ID>
   ```

2. The three made-up months. It must say **WILL**.

   ```sh
   zsh scripts/staging-lesson.sh <firm ID>
   ```

3. This firm's test numbers, with $0.20 as its limit. The first line printed must say "the dev branch (staging's database)".

   ```sh
   OWNER_URL="$(grep '^DATABASE_URL=' .dev.vars | head -1 | cut -d= -f2- | tr -d '"')" zsh scripts/release.sh numbers <firm ID> 50 1 10 25 25 0.20 3
   ```

4. The reviewer's test cases, one for each supplier. Both must say PASS before going on.

   ```sh
   LD_FIRM="Made-up Lesson Firm 6" node scripts/staging-lesson-show.mjs case ../../step-44-releases-and-typed-tools/evidence/staging-third
   ```

5. The learning run. Run the first command **once**.

   ```sh
   npx wrangler workflows trigger dream-staging '{"firmId":"<firm ID>","week":"2026-12-21"}' --id 'dream-<firm ID>-2026-12-21'
   npx cf workflows instances get --workflow-name dream-staging 'dream-<firm ID>-2026-12-21' --mode staging
   ```

6. The reviewer approves, makes the release and starts the trial. Then the open month is asked about.

   ```sh
   LD_FIRM="Made-up Lesson Firm 6" node scripts/staging-lesson-show.mjs approve ../../step-44-releases-and-typed-tools/evidence/staging-third
   LD_FIRM="Made-up Lesson Firm 6" LD_MONTH=2026-11 node scripts/staging-lesson-show.mjs see ../../step-44-releases-and-typed-tools/evidence/staging-third
   ```

7. Save the firm's records as last time, with `hidden_why` from `lesson_gate_reports` and `release_checks`, and read the logs for these minutes. Leave the firm as it is.

## What counts as a pass

The same three marks as before, all of them, on the first learning run:

1. The gate passes the lesson about Sample Fuel Stop to 62100, with the judge's yes.
2. The made-up reviewer approves it, the release passes its check, and the trial starts.
3. The open month's fuel line comes back with "Suggestion from past months: the reviewer filed lines like this to 62100".

The lesson about Sample Supply Co to 51100 is reported, passed or refused, and decides nothing.

## If it stops again

| What | Then |
| --- | --- |
| The fuel lesson isn't proposed, or the judge refuses it | Stop. Don't run it again on this or another firm, and don't change the judge. Send the records to step 44's thread |
| The gate or the release says the privacy check found something | Send `hidden_why`. It says where and what kind. Don't loosen anything |
| The lesson passes but no suggestion shows | Send `what-needs-me.json` and the logs, and stop. One possible cause: the suggestion waits at most 5 seconds for the filter and the search |

A command that fails before any model was asked is not a showing. Say so, and use a fresh firm.

## After a pass

The founder opens it on their own staging firm: `staging-steps.md`, section 6, with $0.20 as the limit in step 5.2 (the sixth number). That is another real learning run, so the judge may refuse there too.

## What was tried here first, for free

The real filter, at the same pinned version, read the lesson's sentence, the reviewer's kind of line and the open month's line on Claude's machine. The changed check finds nothing in the sentence, and both lines keep "Sample Fuel Stop" whole. The real search numbers and the time limit were not tried here.

## Assumed by Claude

- The filter on staging is the same version with the same settings as the one read here (`privacy-filter/`, pinned).
- One learning run asks each AI once for each lesson, two lessons at most here.
