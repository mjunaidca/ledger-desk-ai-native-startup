#!/usr/bin/env bash
# Record the committed expert's approval of one rule (step 8).
#
# Run it YOURSELF, and only when you hold the expert's own written yes for THIS rule
# as it reads now (a message kept outside Git). Claude and Codex never run this: an
# approval is a person's act, and this one is the expert's, entered by the founder on
# the expert's behalf. It records the approval under the role human:expert. Typing the
# words below is the founder's statement that the expert said yes; it does not prove it.
# (The interim role this tool used to replace was removed on 5 December 2026.)
#
# Usage (from venture/ksor):
#   bash system/tools/record-expert-approval.sh knowledge/rules/lr-c1-03-customer-deposit-received.md
set -euo pipefail
f="${1:?give the rule file, for example knowledge/rules/lr-c1-03-customer-deposit-received.md}"
[ -f "$f" ] || { echo "No such file: $f"; exit 1; }
case "$f" in knowledge/rules/*.md) ;; *) echo "Only rules in knowledge/rules/ can be approved here."; exit 1;; esac
if grep -q '^  approval: { by: "human:expert"' "$f"; then echo "Already approved by the expert: $f"; exit 1; fi
title="$(grep -m1 '^title:' "$f" | sed 's/^title: //')"
echo "Rule: $title"
echo "Do you hold the expert's own written yes for this rule as it reads now, kept outside Git?"
read -r -p "Type EXPERT SAID YES to record it: " answer
[ "$answer" = "EXPERT SAID YES" ] || { echo "Not recorded."; exit 1; }
now="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
if grep -q '^status: draft$' "$f"; then
  NOW="$now" perl -0pi -e '
    s/^status: draft\n/status: stable\n/m;
    s/^(type: Policy\n)/$1generated: { by: "claude-code\/fable-5.2", at: 2026-12-05T10:52:18Z }\n/m;
    s/^(  owner: human:expert\n)/$1  approval: { by: "human:expert", at: $ENV{NOW} }\n/m;
  ' "$f"
else
  NOW="$now" perl -0pi -e '
    s/^stale_after: .*\n//m;
    s/^  approval: \{ by: "human:founder-interim", at: [^}]* \}\n/  approval: { by: "human:expert", at: $ENV{NOW} }\n/m;
  ' "$f"
fi
grep -q '^  approval: { by: "human:expert"' "$f" || { echo "Could not record the approval; the file was not in the expected shape: $f"; exit 1; }
echo "Recorded the expert's approval at $now: $f"
echo "Now run: npx -y -p node@24 -p @panaversity/ksor@0.0.61 -- ksor build"
