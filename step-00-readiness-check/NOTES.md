# Step 00: Readiness Check — Notes

Done when: I have read and discussed with my co-founder Claude the AI-native Founder's Playbook. I understand what it means to build an AI-native firm as solo founder with ChatGPT and Claude as my cofounders. I understand what it means and requires from consistent efforts to human interactions throughout. I have performed all checks and documented my toolkit tests.

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## Founder checks

### A. Time for real people

- **Hours for this academy:** about 110 hours a week (full time) in the first month, then about a third of that, roughly 35 hours a week, for the rest of the academy.
- **Customers:** small US shops, served remotely from Pakistan (PKT is 10 hours ahead of US Eastern, 13 ahead of US Pacific).
- **Hours in customers' working day:** I work until about 4am PKT, which covers the whole US Eastern business day (9am to 5pm ET is 7pm to 3am PKT) and the West Coast morning.
- **Call window kept each week:** both, about 6 to 7pm PKT (before East Coast shops open) and about 2 to 4am PKT (after they close).
- **If few people reply:** keep working on the next steps with the best evidence so far while I keep reaching out to more people.
- **How I reach people:** first contact by email, LinkedIn or a contact form; texts only to people who agreed to them; interviews on a live call, not by text.

### B. Accounts and money

- **Accounts:** a computer I can install software on, a Claude plan with Claude Code (about 200 USD a month, paid already), and a GitHub account with this fork.
- **Monthly budget for the company:** up to 100 USD a month, on top of my Claude plan (model calls, cloud, domain and other costs).
- **Spending limits:** set below this budget in steps 2 (model provider) and 5 (Cloudflare and Neon), before anything can spend.

### C. My venture

**Ledger Desk** (the academy's default venture), for small US shops and retailers.

Ledger Desk keeps the books and closes them every month for small US shops and retailers, with an AI Worker doing the work and a qualified accountant reviewing it. Owners don't hire a firm: they get it as a managed service inside the AI apps they already use, such as ChatGPT and Claude.

- **Biggest open risk:** trust. Whoever is behind the connector still sees the shop's books, bank lines and receipts, so owners must trust the company and its accountant, not only the AI app. Step 7 tests this.

### D. My partner or committed expert

- **My role:** both builder and expert. I have passed two levels of chartered accountancy and, before tech, studied closely how local shops work.
- **Solo or pair:** solo for now.
- **Open question for step 8:** I am not fully qualified, and my shop knowledge is from local (not US) shops. Do I need a qualified accountant to review and sign what US customers rely on, and must they be US-qualified?

## Toolkit tests

### 1. Direct Claude Code or Codex from a spec and failure tests

Not taken: after failing test 2 I chose to stop testing and do the whole toolkit (3 December 2026).

### 2. Read a short TypeScript file

Claude wrote a module that totals bank lines by month (`parseLine`, `parseCsv`, `monthOf`, `totalByMonth`, `monthlyTotalsFrom`). My answers, written without help:

- First we define a type or custom interface (`BankLine`).
- `parseLine` takes a string and returns this custom type or null.
- `parseCsv` takes a CSV and returns an array of BankLine.
- `monthOf` finds the month and returns it from the date.
- `totalByMonth`: input `[{ date: string; description: string; amount: number }, ...]`, output `{["Nov", 90.8]}`.
- `monthlyTotalsFrom`: takes a file name and returns its total column total amount.
- Waits: `await load()`.
- Could go wrong: if the CSV structure is changed, or the amount is in USD we calculate it as it is.

**Checked by Claude (3 December 2026). Result: not passed, do step 3.** Right: the first four functions, the input of `totalByMonth`, and the `await` line. Wrong: `totalByMonth` returns a Map keyed by `"2026-11"` (the first 7 characters of the date), not `"Nov"`; `monthlyTotalsFrom` takes a function that loads the CSV text later (not a file name) and returns a promise of the per-month totals, not one total. Concrete failures with a real US bank export: US dates like `11/28/2026` give the wrong month key; an amount like `"1,200.00"` or `$1,200` is split on the comma or becomes NaN and the line is silently dropped; a comma in a description shifts the columns.

### 3. Branch, commit and push in GitHub Desktop

Taken through this step's own commit: passes if my fork on GitHub shows the `step-00: readiness check` commit and the `step-00-done` tag, made by me in GitHub Desktop, not by Claude.

**Checked on the fork (25 December 2026):** the tag `step-00-done` is there, on commit 88cf0ae (3 December 2026). The commit's message reads "complete 00 readiness pass through and add Notes.md", not `step-00: readiness check`. The fork can't show who made the commit and the tag; the rule that denies Claude commits, tags and pushes was set and tested one step later ([step 1 NOTES](../step-01-your-founder-workspace/NOTES.md)).

### 4. Deploy a Worker that reads a Neon table

Not taken: after failing test 2 I chose to stop testing and do the whole toolkit (3 December 2026).

### 5. Explain an agent loop, a tool and an MCP server

My answers, written without help:

1. **A model call:** This is the LLM or AI model we call with all the context, which includes our request and all tools and it tells the next step which is an action or response.
2. **A token:** This is the currency of LLMs, as they convert text/images to tokens and then predict the next token
3. **A tool:** This is an action an agent can ask you to take from the listed available actions you tell to agent
4. **An agent loop:** This is a loop where we set a goal or tasks and agent keeps working deciding the best next step as which tool to use until the task is met or we meet a hard condition to pause.
5. **An MCP server:** An MCP server ships a set of tools and can include prompts/resources as well. It is an open standard adopted by all AI labs and shipped in agent SDKs. Now it has matured and ships extensions for app, tasks, events etc.
6. **An AI Worker:** An AI Agent running 24/7 and has defined job responsibilities and a governance framework for operating within the defined set of boundaries and limitations

**Checked against** book lessons 21.1 and 17.1 (3 December 2026). **Result: pass.** Corrections to remember: the model never runs a tool or talks to the MCP server itself; the AI app (host) or my code does, and the model only asks. MCP is widely adopted, not adopted by "all" labs. An AI Worker also keeps its work durable (it survives restarts and waits for people to approve).

### 6. Write an Agent Skill that Claude picks at the right time

Not taken: after failing test 2 I chose to stop testing and do the whole toolkit (3 December 2026).

### 7. Build a golden set and price a model call

Not taken: after failing test 2 I chose to stop testing and do the whole toolkit (3 December 2026).

**I start at step:** 1. I do the whole Founder's Toolkit (steps 1 to 6); I can move faster through step 2 because I passed test 5.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Calls to AI models and other paid services | Not recorded | Nothing in this step's files gives a figure |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Assumed by Claude

- 25 December 2026: the line under toolkit test 3 comes from reading the fork's tags that day; nothing else in this file was changed.
- Tests 1, 4, 6 and 7 are still shown as "Not taken", as written on 3 December 2026; [the learn-next tracker](../venture/docs/learn-next-tracker.md) lists a retake of tests 1, 2 and 4 as "Not done yet".

## Reflection

- **What I learned:** My thought before was to build and then reach out; now I came out of my comfort zone to actually take the reins and reach out.
- **What was hard, and how I got past it:** What was hard was accepting I need to reach out during the bootcamp. I'll handle it by focusing on the US market and putting my energy there.
- **What I will learn next on my own:** Before step 8, I'll learn how to do AI-native outreach, and I'll know I have learned to do it effectively when I have 3 out of 20 US shop owners sharing they are ready.
