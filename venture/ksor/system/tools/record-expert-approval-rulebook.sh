#!/usr/bin/env bash
# Record the committed expert's approval of every rule document split from
# Ledger Desk Rulebook v1 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02).
#
# Run it YOURSELF, and only when you hold the expert's own yes to Rulebook v1 as a whole,
# kept outside Git. Claude and Codex never run this: an approval is a person's act, and
# this one is the expert's, entered by the founder on the expert's behalf. It records each
# approval under the role human:expert. Typing the words below is the founder's statement
# that the expert said yes; it does not prove it.
#
# It touches only drafts whose source is Rulebook v1 with that SHA-256, and first checks
# that each document's rule text still equals its own section of the rulebook file in
# venture/docs/rulebook/ exactly (system/tests/rulebook-match.py).
#
# Usage (from venture/ksor):
#   bash system/tools/record-expert-approval-rulebook.sh
set -euo pipefail
SHA=7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02
BOOK=../docs/rulebook/LedgerDesk_Rulebook_v1.md
[ -f "$BOOK" ] || { echo "Rulebook file not found: $BOOK"; exit 1; }
have="$(shasum -a 256 "$BOOK" 2>/dev/null | cut -d' ' -f1 || sha256sum "$BOOK" | cut -d' ' -f1)"
[ "$have" = "$SHA" ] || { echo "The rulebook file has changed (SHA-256 $have). Not recorded."; exit 1; }
files=()
for f in knowledge/rules/lr-*.md; do
  grep -q "^status: draft$" "$f" && grep -q "SHA-256 $SHA" "$f" && files+=("$f")
done
[ "${#files[@]}" -gt 0 ] || { echo "No draft rulebook documents to record."; exit 1; }
# each document's rule text must equal its own rulebook section exactly: every line,
# in order, nothing added, dropped, moved or borrowed from another section
# (system/tests/rulebook-match.py, read-only; changed 10 December 2026 after the
# Codex review found that the old per-line "appears anywhere in the book" check
# let deleted, reordered or transplanted lines through)
if ! python3 system/tests/rulebook-match.py "${files[@]}"; then
  echo "Some documents no longer match their rulebook section exactly. Not recorded."
  exit 1
fi
echo "${#files[@]} rule documents from Ledger Desk Rulebook v1 are drafts, and their text equals their rulebook sections exactly."
echo "Do you hold the expert's own yes to Rulebook v1 as a whole, kept outside Git?"
read -r -p "Type EXPERT APPROVED RULEBOOK V1 to record all of them: " answer
[ "$answer" = "EXPERT APPROVED RULEBOOK V1" ] || { echo "Not recorded."; exit 1; }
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

# Assumed by Claude (change of 10 December 2026, exact-match check):
# - python3 is installed where the founder runs this tool (it is on macOS with the
#   command line tools); without it the tool stops and records nothing.
# - Claude changed only the text check; the prompt, the typed phrase and what is
#   written on approval are unchanged. Claude did not run this tool.
