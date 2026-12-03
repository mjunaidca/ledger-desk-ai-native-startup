# Step 3: Code You Can Direct

In this academy you will not type most of your code. Claude Code or Codex will. Your job is the part that decides whether the code is right: you write a short spec and the tests that must pass, Claude Code or Codex writes the code until they do, and you review what it wrote with a checklist. This is the build method of Part IV of the book, and you use it in every technical step. Here you practise it on one small, real function your venture needs, and learn enough TypeScript to read what Claude wrote.

> 🚀 **For your venture:** your product will be written mostly by an AI. The founder's protection is a spec and tests that only the right code passes. For Ledger Desk: match each bank line to the transaction already recorded for it, or say there is no match.

**Time:** about 6 hours.

## Learn first

- [32.8 Set up once, and build with Claude Code](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/choosing-the-foundation/set-up-once-with-claude-code/). The four steps of every build in Part IV: spec, failure tests, Claude Code writes, you review.
- [13.1 You read, the agent writes](https://agentfactory.panaversity.org/building-ai-workers/programming-fundamentals/you-read-the-agent-writes/). How much code you need to read, and how to read it.
- [13.11 Tests first](https://agentfactory.panaversity.org/building-ai-workers/programming-fundamentals/tests-first/). Why the tests come before the code.
- [15.3 Layers of trust](https://agentfactory.panaversity.org/building-ai-workers/code-review/why-review-changes/). Why every change is reviewed, and what review catches.

**Official docs:**

- [The TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html). Types, functions and modules, when you want more than this step gives.
- [Vitest: getting started](https://vitest.dev/guide/). The test runner the academy uses.

## Why this step matters

Claude Code or Codex is fast and usually right, and "usually" is the problem. A matching function that is right 95 percent of the time posts the wrong payment to one bank line in twenty. The founder who owns the spec and the tests owns the quality of the product, even without writing the code.

## Why this technology for a startup: TypeScript and tests first

- **What it is.** TypeScript is JavaScript with types, so many mistakes show up before the code runs. A test is a small program that checks one behaviour and fails loudly when it is wrong.
- **Why a founder uses it.** The whole stack (Cloudflare Workers, Better Auth, MCP servers) is written in it, and tests are how you check work you didn't write.
- **What it solves.** Code that looks right and isn't; changes that silently break what worked.
- **Alternatives.** Python (good, but not the language of this stack), or no tests (fast for a day, slow for ever after).

## What you will learn

- Read types, functions, `async`/`await`, modules and imports
- Write a one-page spec with the cases that matter, including the awkward ones
- Write failing tests first, by hand, and keep Claude from changing them
- Review Claude's code with a checklist and catch at least one mistake
- Read a failing test's output and say what went wrong

## What you will build

`venture/toolkit/<function-name>/`, for Ledger Desk `match-bank-line/`:

- `SPEC.md`, one page: what the function takes and returns, the rules (same amount, date within three days, the reference if there is one), and at least six cases, including the awkward ones (two possible matches, a split payment, a refund, a currency other than the business's own).
- `match.test.ts`, written by you before any code: one test per case, failing.
- `match.ts`, written by Claude Code or Codex until every test passes.
- `REVIEW.md`, your review with the checklist below, and the mistake you caught.

**The review checklist.** Does the code do only what the spec says? Did Claude change a test to make it pass? Is any case in the spec untested? What happens with empty input, a wrong type or a huge list? Is there anything you can't explain?

## Key concepts

- **Spec**: A short document that says what the code must do, with cases, before the code exists.
- **Failure test**: A test written first, that fails until the code is right.
- **Type**: A label on a value (a number, a date, a list of transactions) that TypeScript checks for you.
- **`async` and `await`**: How code waits for something slow, such as a database or a model.
- **Review**: Reading what Claude wrote against the spec, with a checklist, before you accept it.

## Outline

1. Just enough TypeScript to read
2. A spec for one real function
3. Tests first, by hand
4. Claude Code or Codex writes until they pass
5. Review with a checklist
6. The mistake you caught

## Prerequisites

- [Step 2](../step-02-how-ai-workers-work/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** In this step the spec and the tests are your brief.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it challenges whether your spec says what you mean. As your **developer**, it writes the code to your spec and tests, and runs them. As your **domain expert**, it checks that your test cases match how the work is really done. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 3, and write your "Done when" sentence at the top of `step-03-code-you-can-direct/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-03-code-you-can-direct/README.md, venture/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Learn to read the code first.**

```text
Teach me enough TypeScript to read the tiny worker in venture/toolkit/tiny-worker/: types, interfaces, functions, async/await, imports and exports, and how a Vitest test is written and how it fails. Use lines from that code as examples, one idea at a time, and after each idea give me a two-line exercise and check my answer. Don't change any files.
```

**3. Write the spec and the tests yourself.** Write `SPEC.md` by hand, with your expert if you have one. Then ask Claude only to check it:

```text
Read my venture/toolkit/match-bank-line/SPEC.md. Don't write any code. List cases I've missed that a real bookkeeper would meet, and any rule that is ambiguous. I'll decide which to add.
```

Then write `match.test.ts` yourself, one test per case, and ask Claude to run it, so you see every test fail. Commit the spec and the failing tests in GitHub Desktop, so the history shows they came first.

**4. Let Claude Code or Codex write the code.**

```text
Read SPEC.md and match.test.ts in venture/toolkit/match-bank-line/. Write match.ts so that every test passes. Do not change, skip or delete any test, and do not add behaviour the spec doesn't ask for. If a test seems wrong, stop and tell me why instead of changing it. Run the tests after each change and show me the result.
```

**5. Review it yourself.** Go through the review checklist in this README on `match.ts`, and write `REVIEW.md`. Then ask:

```text
Here is my REVIEW.md. Now review match.ts yourself against SPEC.md as a strict senior engineer: anything that passes the tests but breaks the spec, any input that would crash it, and any case with no test. Don't fix anything yet; list the findings and I'll decide.
```

**6. Talk it through with your co-founder.** Find the test you are missing. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Review the spec and failure tests we wrote. Which failure would hurt a customer most that we haven't tested yet? Argue for one more test, and tell me which part of your code I must be able to explain before I trust it. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**7. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-03: <what you did>`, tag it `step-03-done` in **History**, and click **Push origin**.

## Testing targets

- Every test in `match.test.ts` passes, and none was changed by Claude
- `REVIEW.md` records at least one real mistake or gap you caught

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-03-code-you-can-direct/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `SPEC.md` has at least six cases, including at least two awkward ones
- [ ] The tests were committed before the code, or `NOTES.md` explains how you know they were written first
- [ ] All tests pass, and the diff shows Claude didn't change your tests
- [ ] `REVIEW.md` uses the checklist and names one mistake Claude made that your review caught
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** any decision this step asked of you is in `venture/docs/decision-log.md`, with the options you weighed and who decided it, and the main one is yours
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-03-done` and pushed

## References

- [32.8 Set up once, and build with Claude Code](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/choosing-the-foundation/set-up-once-with-claude-code/)
- [13.11 Tests first](https://agentfactory.panaversity.org/building-ai-workers/programming-fundamentals/tests-first/)
- [The TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

---

← [Step 2: How AI Workers Work](../step-02-how-ai-workers-work/) · [Roadmap](../README.md#roadmap) · [Step 4: Agent Skills](../step-04-agent-skills/) →
