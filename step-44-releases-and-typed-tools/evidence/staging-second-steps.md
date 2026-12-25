# The second showing on staging: the steps, in order

Written by Claude on 25 December 2026, before any of it ran. The first showing failed and stays in `staging/`. What is new is the first AI's instructions, which passed their test (`venture/product/evals/learning-value/PLAN-NAMES.md`). Everything is made up. Nothing here touches production.

All commands run from `venture/product` on the founder's Mac, on a clean checkout of the commit that holds this file, in `zsh`. Save every output in `../../step-44-releases-and-typed-tools/evidence/staging-second/`.

## What it costs

| Part | Claude expects | At most |
| --- | --- | --- |
| Release and database | Nothing for models | |
| One whole month on a separate firm | $0.03 (it was $0.0307 last time) | $1.00, that firm's own limit |
| The learning run | under $0.01 (it was $0.0023 last time) | $0.20, the limit set in step 3.3 |
| Later, the same on the founder's own firm | under $0.01 | $0.20 |
| **Together** | **about $0.05** | |

## 1. The release

```sh
npm run build:screens && git status --short
npm --prefix web run build
npm run typecheck && npm test && npm run check:architecture
zsh scripts/rehearse-parts.sh --dev
npx cf deploy --mode staging --dry-run
npx cf deploy --mode staging --secrets-file .staging-secrets.env
```

`git status --short` must show nothing. The rehearsal must find **no new database part**. If it names one, stop. Write down the new version. The way back is `ccedde68-509a-4b26-9cea-04ef23fcbd2d`, and nothing in the database has to be undone for it.

## 2. The usual checks

As in `docs/deploy.md`, section 4, on a fresh made-up firm that is not used below. Then the Worker's logs: no new errors.

## 3. The showing

1. A fresh made-up firm. Use "Made-up Lesson Firm 4", and write down its ID.

   ```sh
   LD_FIRM="Made-up Lesson Firm 4" node scripts/staging-test-firm.mjs
   ```

   Will its open month be in the first trial? A number under 5000 means yes. With 5000 or more, make Firm 5, and so on. This asks no model and changes nothing.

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
   LD_FIRM="Made-up Lesson Firm 4" node scripts/staging-lesson-show.mjs case ../../step-44-releases-and-typed-tools/evidence/staging-second
   ```

5. The learning run. Run the first command **once**.

   ```sh
   npx wrangler workflows trigger dream-staging '{"firmId":"<firm ID>","week":"2026-12-21"}' --id 'dream-<firm ID>-2026-12-21'
   npx cf workflows instances get --workflow-name dream-staging 'dream-<firm ID>-2026-12-21' --mode staging
   ```

6. The reviewer approves, makes the release and starts the trial. Then the open month is asked about.

   ```sh
   LD_FIRM="Made-up Lesson Firm 4" node scripts/staging-lesson-show.mjs approve ../../step-44-releases-and-typed-tools/evidence/staging-second
   LD_FIRM="Made-up Lesson Firm 4" LD_MONTH=2026-11 node scripts/staging-lesson-show.mjs see ../../step-44-releases-and-typed-tools/evidence/staging-second
   ```

7. Save the firm's records as last time (`firm-3-records.json`), and read the logs for these minutes. Leave the firm as it is.

## What counts as a pass

All of these, on the first learning run:

1. The gate passes the lesson about Sample Fuel Stop to 62100, with the judge's yes.
2. The made-up reviewer approves it, the release passes its check, and the trial starts.
3. The open month's fuel line comes back with "Suggestion from past months: the reviewer filed lines like this to 62100".

The lesson about Sample Supply Co to 51100 is reported, passed or refused, and decides nothing. The open month has no line about that supplier.

## If the judge refuses a lesson again

- **Only Sample Supply Co is refused:** go on. It is reported.
- **Sample Fuel Stop is refused, or isn't proposed:** the showing has failed again. Stop after step 5. Don't run it again on this or another firm, don't change the judge, and don't approve anything by hand. Send the records to step 44's thread. This can happen: in the test, the new instructions were ignored for part or all of 3 clients in 12. The next fix would then have to be in our code and not in the instructions.
- **The lesson passes but no suggestion shows:** send `what-needs-me.json` and the logs, and stop.

A command that fails before any model was asked is not a showing. Say so, and use a fresh firm.

## After a pass

The founder opens it on their own staging firm: `staging-steps.md`, section 6, with $0.20 as the limit in step 5.2 (the sixth number). That is a second real learning run, so the judge may refuse there too.

## Assumed by Claude

- The money already spent on the first staging release and showing is counted by step 43's thread. These figures are only this part.
- One learning run asks each AI once for each lesson, two lessons at most here. The judge holds $0.081 before each answer, so a limit of $0.20 is enough.
