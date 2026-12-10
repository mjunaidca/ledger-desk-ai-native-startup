#!/usr/bin/env bash
# Record the committed expert's approval of every worked-example document split from
# "Ledger Desk Rulebook v1: 20 worked examples" (venture/docs/rulebook/worked-examples-v1.md,
# SHA-256 822e70c2ce404b57be6cc4f1a6867256c7d3b592bcacd6942b52b26e2cb072d8).
#
# Run it YOURSELF, and only when you hold the expert's own yes to the 20 worked examples,
# kept outside Git. Claude and Codex never run this: an approval is a person's act, and
# this one is the expert's, entered by the founder on the expert's behalf. It records each
# approval under the role human:expert. Typing the words below is the founder's statement
# that the expert said yes; it does not prove it.
#
# It touches only ex-*.md drafts that cite the pack with that SHA-256, and first checks that
# each document's Rule, Event, Entry and Check lines still equal its own row of the pack
# exactly (system/tests/examples-match.py).
#
# Usage (from venture/ksor):
#   bash system/tools/record-expert-approval-examples.sh
set -euo pipefail
SHA=822e70c2ce404b57be6cc4f1a6867256c7d3b592bcacd6942b52b26e2cb072d8
PACK=../docs/rulebook/worked-examples-v1.md
[ -f "$PACK" ] || { echo "Worked examples file not found: $PACK"; exit 1; }
have="$(shasum -a 256 "$PACK" 2>/dev/null | cut -d' ' -f1 || sha256sum "$PACK" | cut -d' ' -f1)"
[ "$have" = "$SHA" ] || { echo "The worked examples file has changed (SHA-256 $have). Not recorded."; exit 1; }
files=()
for f in knowledge/rules/ex-*.md; do
  [ -f "$f" ] || continue
  grep -q "^status: draft$" "$f" && grep -q "SHA-256 $SHA" "$f" && files+=("$f")
done
[ "${#files[@]}" -gt 0 ] || { echo "No draft worked-example documents to record."; exit 1; }
# each document's text must equal its own row of the pack exactly
if ! python3 system/tests/examples-match.py "${files[@]}"; then
  echo "Some documents no longer match their row of the worked examples exactly. Not recorded."
  exit 1
fi
echo "${#files[@]} worked-example documents are drafts, and their text equals their rows of the pack exactly."
echo "Do you hold the expert's own yes to the 20 worked examples, kept outside Git?"
read -r -p "Type EXPERT APPROVED WORKED EXAMPLES V1 to record all of them: " answer
[ "$answer" = "EXPERT APPROVED WORKED EXAMPLES V1" ] || { echo "Not recorded."; exit 1; }
now="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
for f in "${files[@]}"; do
  NOW="$now" perl -0pi -e '
    s/^status: draft\n/status: stable\n/m;
    s/^(  owner: human:expert\n)/$1  approval: { by: "human:expert", at: $ENV{NOW} }\n/m;
  ' "$f"
  grep -q '^  approval: { by: "human:expert"' "$f" || { echo "Could not record: $f"; exit 1; }
done
echo "Recorded the expert's approval at $now on ${#files[@]} documents."
echo "Now run: npx -y -p node@24 -p @panaversity/ksor@0.0.61 -- ksor build"

# Assumed by Claude (10 December 2026, written from record-expert-approval-rulebook.sh; Claude did not run it):
# - python3 is installed where the founder runs this tool; without it the tool stops and records nothing.
# - The prompt, the typed phrase pattern and what is written on approval follow the rulebook tool, so the
#   approval gate test (check 9) treats both kinds of document the same way.
