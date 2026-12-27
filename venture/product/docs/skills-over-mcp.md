# Skills over MCP (step 39): the plan

> Drafted by Claude on 24 December 2026. The three decisions below have my yes; I have not confirmed the rest of the page.

## The problem in plain words

When someone at a firm works in Claude or ChatGPT, that AI can call our tools, but it doesn't know our way of preparing a month. It may ask in the wrong order, call a month finished too early, or miss a rule the firm has for one client. A skill is a short written method that the AI app fetches from our connector when a job needs it.

A skill is not secret. Whoever is allowed to load it can read all of it and keep a copy.

## Fixed, whatever I choose

| Rule | Why |
| --- | --- |
| A firm's skill is listed and served only to that firm, found from the sign-in and never from the request | One firm's rules must never reach another |
| A client's own rules make a skill for **that client**, given only to people assigned to it | Staff are already walled to their clients. One skill for the whole firm would leak a client's rules to colleagues who may not see that client |
| Every answer is marked private | A shared cache could hand one firm's answer to another |
| Only an approved version is served; an approval covers the exact files and ends when one changes | The step asks for it, and AI apps check files by fingerprint too |
| Our expert approves the shared skill. The firm's owner approves the firm's skills. A firm's approvals, and refusals by role or because the text changed, are in its owner's log. The shared skill's approval is a line in `venture/skills/shared.json`, in Git | The step asks for it. No AI's approval and no founder's own approval counts for the shared one. Since 27 December 2026 the founder's report that the expert approved it does, and the line says that it is a report (`venture/docs/founders.md`) |
| Each line that states a bookkeeping rule names its rule number | Rules live in our rulebook (KSoR). When a rule changes, we can find the skills it touches |
| The firm's owner decides who may connect an AI app, checked at sign-in and on every call | Like a removed member, a changed rule must count at once |
| No skill grants permission to do anything | The tools and the door check every call as before, whether or not a skill was loaded |

## What we found (24 December 2026)

- **The standard works in our setup with no new package.** The Skills extension is in `@modelcontextprotocol/server` 2.4.0, which we already have. Five small tests in our own runtime show it: `test/skills/standard-extension.test.ts`.
- **One privacy setting covers everything.** The package marks all skill answers either private or public. The shared skill could be public, but then a firm's would be too, so all are private.
- **AI apps support it unevenly, and two official lists disagree.** The [support matrix](https://modelcontextprotocol.io/extensions/client-matrix) shows ChatGPT as partial and leaves Claude blank. The extension's own [list of implementations](https://github.com/modelcontextprotocol/ext-skills/blob/main/docs/implementations.md) says Claude and Claude Code are in beta. Only trying it will tell (instruction 5).
- **Our rulebook can already be read by anyone.** Its page on GitHub opened without signing in today. That matters when I weigh what a skill would give away.
- **None of my three step 4 and later skills can be served as it is.** `business-or-personal` was written for shop owners, and its rules were approved by me, not by our expert. `competitor-teardown` and `interview-debrief` are about running our own company.
- **Two meanings of "owner".** In this step the owner is the accounting firm's owner. In the rulebook it is the client's business owner, who sets some of the client's settings, and the reviewer records them (0.5.2, 0.5.3). So a firm's owner may approve that a client's skill is served, but that approval must not change a setting.
- **What we hold for a client today:** the chart of accounts, the firm's approval limit and the client's rulebook settings. Rules in the client's own words ("fuel is always the van") have no home of their own yet. The nearest is the client's policy document in search (step 32).

## What the shared skill carries

| | What a firm's AI gets | What stays only in our worker |
| --- | --- | --- |
| A | The order of work, what never to do, and rule numbers | The wording of every rule |
| B | A, plus the wording of the rules met every month (evidence, open questions, reconciliations) | The rest of the rulebook |
| C | The whole method, every approved rule in full | Nothing of the method; only the tools, checks and records |

The draft skill in `venture/skills/ledger-desk-month-close/` is written at A's size because A is inside B and C.

**Decided on 24 December 2026: A.** I asked for Claude's picks before making mine, and answered "yes". So this is Claude's suggestion that I accepted, not my own first pick. My reason (drafted by Claude, confirmed by me): A firm's AI needs the right order and clear limits more than our full rulebook, and a short page is easier for the expert to check and for us to keep correct.

**Claude's argument against it:** a firm's AI that sees only "[A4.1]" can't tell its user why, so it may guess at the rule's meaning in confident words. B would fix that for the rules met every month. And A protects little, because the rulebook can already be read on GitHub.

**What would change it:** in the live tries, the AI gives a wrong reason for a rule, or people keep asking what a number means.

## Also decided on 24 December 2026 (Claude's suggestions, which I accepted with "yes")

- A client's own rules are typed by the firm on a page, and the firm's owner approves the exact words.
- Until the firm's owner chooses, every member may connect an AI app, as before. The owner can limit it by role.

## Also open

What to do for an AI app that can't load skills. The book suggests a tool that returns the method. That adds a tool, so it would make the tool-choice recording out of date.

## How a new version reaches firms

1. Someone writes a new version. It is a draft, and nobody is served it.
2. The person who approves that kind of skill reads the exact files and approves their fingerprint.
3. From the next request, firms get the new version. Until then they get the last approved one.
4. The AI app sees that the fingerprints changed and may ask its user to agree again, so changes go out together, not one by one.

## What the build touches (built 24 December 2026 with step 38 in, and on staging that day; on production since 25 December)

| Place | Change |
| --- | --- |
| `src/skills/` | New: reading, approving and serving skills |
| A new SQL file, last in `PARTS` | Skill versions, approvals and the connect rule, behind the firm wall and the client wall |
| `src/mcp/server.ts` | One line to attach the extension, and one optional reader on the connection |
| `src/auth/auth.ts`, `src/auth/connector.ts` | The connect rule, at sign-in and on every call |
| `src/controls/` (the owner's activity log, step 33) | A line for each approval of a skill and each change of the connect rule, so there is one audit log, not two |
| `docs/stores.md`, `src/deletion/plan.ts`, the cross-tenant suite | The new tables |

**Tools and server instructions:** no tool is added or reworded and the instructions stay as they are, so step 38's tool-choice recording stays good. The point under "Also open" is the one thing that could change that.

## Assumed by Claude

- "Company" in this step is the accounting firm, as everywhere in the product.
- Approving one version by the fingerprint of its files is how the shared skill's approval is kept too; the expert types the approval, or the founder reports it and the line says so (changed on 27 December 2026).
- 27 December 2026: version 1 of the guide is approved in the repo. It reaches firms with the first release that holds this change, and that release waits for [the try on staging](../../../step-39-skills-over-mcp/evidence/staging/try-the-guide.md).
- The Skills extension was read through its pages on 24 December 2026. It is in beta, so names may change.
