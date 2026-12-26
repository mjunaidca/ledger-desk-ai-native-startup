// Breaks the story on purpose, one way at a time. Run from the repository root:
//   node step-50-the-company-story/evidence/break-story.mjs
// The first seven are the changes Codex made in memory on 24 December 2026, which the older check let through.
// Assumed by Claude: None.
import { breakChecks } from "./break-checks.mjs";

const story = "venture/docs/story", memo = `${story}/memo.md`, step34 = "step-34-every-client-every-release";
breakChecks("step-50-the-company-story/evidence/check-story.mjs", [
  ["the $37 price becomes $370", memo, "$37 above", "$370 above", 'says "370"'],
  ["an old bill comes back", memo, "($134.55,", "($234.55,", "from before the model was run again"],
  ["the prices link to another file", memo, "[Pricing](../pricing.md)", "[Pricing](../funnel.md)", "does not link to"],
  ["the isolation result is turned round", memo, "another's data: 0 went wrong", "another's data: 84 went wrong", 'says "84"'],
  ["one rehearsal found 2 of 3", "venture/evidence/pilots/week-01.md", /(second sample client, November 2026 \| )3 of 3/, "second sample client, November 2026 | 2 of 3", 'says "2 of 3"'],
  ["an ordinary phone number", `${story}/portfolio.md`, "## What is missing", `## What is missing\n\nCall ${["555", "010", "0199"].join("-")}`, "a phone number"],
  ["the case study is gone", `${story}/case-study.md`, "", null, "is missing"],
  ["a figure changes in the source only", "venture/docs/finance/fleet-and-price.md", "| $17.55 | 70.2% |", "| $17.65 | 70.2% |", 'says "17.65"'],
  ["a new figure with no source", memo, "**Nobody replied.**", "**Nobody replied.** Our reviewers save 40% of their time.", '"40%" has no source'],
  ["somebody replied after all", "venture/docs/funnel.md", "| Replied | 0 | 0% | 0 |", "| Replied | 0 | 0% | 1 |", 'says "somebody"'],
  ["the money is said to cover a first firm's month", memo, "It does not cover the month a first firm starts", "It does cover the month a first firm starts", "found 0 times"],
  ["the plan stops covering the running bills", "venture/docs/finance/plan.md", "| $280.56 | Yes, with", "| $280.56 | No, with", "found 0 times"],
  ["the money available grows", memo, "The founder can commit $500 for the year", "The founder can commit $700 for the year", 'says "700"'],
  ["our worker is said to beat plain Claude", memo, "5 right, against 20 for plain Claude", "20 right, against 5 for plain Claude", 'says "20"'],
  ["the unclear test becomes a win for our rules", memo, "29 right with our rules, 30 without them", "30 right with our rules, 29 without them", 'says "30"'],
  ["the raise waits for four firms, not three", memo, "until three firms have each paid", "until four firms have each paid", 'says "four"'],
  ["checking is said to be the slowest part in one firm", memo, "slowest part in none of the three firms", "slowest part in one of the three firms", 'says "one"'],
  ["the break-even changes in the source only", "venture/docs/finance/fleet-and-price.md", "| $2,219.88 | 103 |", "| $2,219.88 | 104 |", 'says "104"'],
  ["a staging run is quoted as production's", memo, "production/connector-eval-2026-12-23.md", "connector-eval-2026-12-23-third.md", "does not link to"],
  ["the source file is gone", `${step34}/evidence/production/connector-eval-2026-12-23.md`, "", null, "does not exist"],
  ["a link to a heading that isn't there", `${story}/case-study.md`, "memo.md#the-team", "memo.md#the-reviewer", "no such heading"],
  ["a link that does not open", memo, "](../pmf-verdict.md)", "](../pmf-verdicts.md)", "link does not open"],
  ["an email address", memo, "## The ask", `## The ask ${["someone", "example.test"].join("@")}`, "an email address"],
  ["no list of assumptions", `${story}/next.md`, "## Assumed by Claude", "## Notes", "no list of assumptions"],
  ["the data room counts other firms", `${story}/data-room.md`, "132 firms sent", "150 firms sent", 'says "150"'],
  ["December's bill grows", `${story}/next.md`, "[$18.87]", "[$81.87]", 'says "81.87"'],
]);
