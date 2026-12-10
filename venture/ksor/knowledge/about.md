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
heating and air conditioning contractors with 5 to 20 staff who use QuickBooks
Online Plus or Advanced. Since 10 December 2026 it holds Ledger Desk Rulebook v1
(`venture/docs/rulebook/LedgerDesk_Rulebook_v1.md`, SHA-256 7b9bb08f…612c02),
written and approved by Ledger Desk's committed expert, a qualified chartered
accountant, as reported by the founder; the expert's messages are kept outside
Git. The rulebook is split into one document per section (`rules/lr-*.md`), each
with its text unchanged and a link to its place in the rulebook. The script that
split it is `venture/docs/rulebook/split_to_ksor.py`.

The rules are US GAAP, accrual basis, with no US tax positions: every tax
question goes to the owner's own accountant (rule 0.4). The rules written before
the rulebook (5 December 2026) were removed from the working record on 10 December 2026; they
stay unchanged in Git history under the `step-08-done` tag (commit b4f4b70).

## How a rule reaches the worker

1. Claude or Codex may write or split a document into `rules/`, marked
   `status: draft`. A draft never reaches any machine surface.
2. The expert approves it, and the founder records that approval under the
   expert's role, `human:expert`, with
   `system/tools/record-expert-approval.sh` (one rule) or
   `system/tools/record-expert-approval-rulebook.sh` (the rulebook as a whole,
   which first checks that every document still matches the rulebook file).
   `ksor build` refuses an approval from the founder's ordinary role, from
   Claude or from Codex (`system/tests/approval-gate.sh`).
3. A change to a rule follows the rulebook's own rule 0.7: Ledger Desk proposes,
   the rulebook approver approves, and the change gets a new version.

Names of the people behind each role are kept outside Git.

This page is a draft written by Claude and owned by the founder; it describes
the record and is not a rule.
