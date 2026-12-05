---
type: Document
title: About this record
description: What Ledger Desk's rules record holds, who approves a rule, and how a rule reaches the worker.
status: draft
ksor:
  audience: [public]
  owner: human:founder
---

This record holds the bookkeeping rules Ledger Desk's AI Worker follows for US
heating, plumbing and electrical contractors with 5 to 20 staff. Each rule is
one decision, with a real anonymized case, a worked example and its source.
As of 5 December 2026 every rule here was drafted by Claude from official
sources and public posts, then reworked the same day from several AI reviews and
a CA finalist's one-line comments. Later that day the committed expert approved
15 of them (0a, 0b, 1, 5, 9 to 18 and 20) by a typed yes, after reviewing with
an AI assistant; seven are still drafts. None is in the expert's own words,
and the note under each rule was written before that approval. Rules 0a and 0b define the words and
the setup sheet every other rule uses, and "Situations no rule covers yet"
lists the known gaps. The rules hold bookkeeping only: questions of federal or
state tax go to the owner's own accountant (rules 7 and 11).

The committed expert, a CA finalist, approves bookkeeping rules only (the
founder's decision of 5 December 2026, in the decision log). A rule the expert
marks "not mine" because it touches US federal or state tax stays a draft and
reaches no machine surface until a US-qualified accountant (a CPA or an
enrolled agent) approves it. None has been found yet. Ledger Desk keeps no
client's books under a rule that is still a draft: books that need such a rule
are not taken on yet (it has no clients as of this date).

## How a rule reaches the worker

1. Claude or Codex may write a draft in `rules/`, marked `status: draft`, from
   official sources or from the founder's notes of a session with the expert.
   A draft never reaches any machine surface.
2. The expert reads the draft, corrects it and approves it in writing, and the
   approval is recorded under the expert's role, `human:expert`. `ksor build`
   refuses an approval from the founder's ordinary role, from Claude or from
   Codex.
3. Nobody else can approve a rule. For a few hours on 5 December 2026 the
   founder could also approve one under a separate interim role; the founder
   removed that role the same day, after an independent review showed the
   policy could not make such an approval expire. No rule is approved under it.
4. Before any pilot client relies on a rule, a qualified accountant checks it
   and is recorded as `verified` by `human:qualified-reviewer`.

Names of the people behind each role are kept outside Git.

This page is a draft written by Claude and owned by the founder; it describes
the record and is not a rule.
