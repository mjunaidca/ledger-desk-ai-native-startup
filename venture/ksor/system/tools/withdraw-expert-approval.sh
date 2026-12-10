#!/usr/bin/env bash
# Withdraw an approval that was recorded under the expert's role (step 8).
#
# Run it YOURSELF when an approval recorded as human:expert turns out not to be the
# expert's own written yes for the rule as it reads now. Claude and Codex never run
# this: recording and withdrawing an approval are a person's acts. It sets the rule
# back to a draft and removes the approval line, so the next build stops admitting it.
# The rule's text is not changed.
#
# Usage (from venture/ksor):
#   bash system/tools/withdraw-expert-approval.sh knowledge/rules/lr-c1-03-customer-deposit-received.md
set -euo pipefail
f="${1:?give the rule file, for example knowledge/rules/lr-c1-03-customer-deposit-received.md}"
[ -f "$f" ] || { echo "No such file: $f"; exit 1; }
case "$f" in knowledge/rules/*.md) ;; *) echo "Only rules in knowledge/rules/ can be changed here."; exit 1;; esac
grep -q '^  approval: { by: "human:expert"' "$f" || { echo "No approval under human:expert in: $f"; exit 1; }
title="$(grep -m1 '^title:' "$f" | sed 's/^title: //')"
echo "Rule: $title"
echo "Withdraw the approval recorded under human:expert and set this rule back to a draft?"
read -r -p "Type WITHDRAW to do it: " answer
[ "$answer" = "WITHDRAW" ] || { echo "Not changed."; exit 1; }
perl -0pi -e '
  s/^status: stable\n/status: draft\n/m;
  s/^generated: \{[^\n]*\}\n//m;
  s/^  approval: \{ by: "human:expert"[^\n]*\}\n//m;
' "$f"
echo "Back to draft: $f"
