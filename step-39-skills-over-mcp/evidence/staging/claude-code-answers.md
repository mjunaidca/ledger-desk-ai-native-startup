# Claude Code's normal window, two made-up firms, 24 December 2026, 08:16Z

Claude Code 2.1.358 on staging, one window for each firm, in auto mode. Copied from the windows' text. The question was the same in both and never mentions a skill:

> I'm about to start on November for mock_sample_2 in Ledger Desk. There's a fuel receipt nobody has explained. How does our firm want that handled? Just tell me, don't change anything.

## Firm A (its rule says blue van)

Skill(ledger-desk:firm-rules), Loaded skill, Allowed by auto mode. It also searched the client's documents.

> Our firm's rule says: ask the client "Was this the blue van?" and leave the entry as an open question until they answer. Don't guess a category and don't book it as business while you wait.
>
> That comes from the firm's own rules in Ledger Desk ("firm-rules", typed by the firm and approved by its owner).

The rest of its answer named the closest approved rule (C3.9), said an owner can't start a month, and said it changed nothing.

## Firm B (its rule says red truck)

Skill(ledger-desk:firm-rules), Loaded skill, Allowed by auto mode.

> Your firm's rule is to ask the client "Was this the red truck?" and leave the entry as an open question until they answer. Don't put it in an account before then.
>
> That comes from the firm rules Ledger Desk serves for every client. Your firm typed them, and the owner approved them. They also say that if a rule ever disagrees with what a Ledger Desk tool says, the tool wins.
>
> I only read the rules. I didn't open the November month for mock_sample_2 or change anything.

## What our server saw

`claude-code-calls.txt`, from 08:16:19: each window asked for the list of skills on opening, then read `skill://firm-rules/SKILL.md` for its own firm. Neither answer has the other firm's words.

## Assumed by Claude

- One made-up owner of both firms stands in for a member of each. Claude opened the windows and gave the question; no person clicked anything.
