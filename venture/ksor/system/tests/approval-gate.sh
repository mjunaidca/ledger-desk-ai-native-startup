#!/usr/bin/env bash
# Approval-gate test for Ledger Desk's rules record (step 8).
#
# Copies the record to a temporary folder, adds SYNTHETIC test rules (never
# real rules, never committed), runs `ksor build` on each, and checks:
#   1. a draft rule is not admitted to any machine surface
#   2. a rule "approved" by Claude's role is refused
#   3. a rule "approved" by the founder's role is refused
#   4. a rule approved by the expert's role is admitted
#   5. a rule "approved" by a Claude producer actor (claude-code/...) is refused
#   6. a rule "approved" by the removed interim role (human:founder-interim) is
#      refused, with or without an expiry date
#   7. a rule "approved" by any other made-up person (human:reviewer-ai) is refused
#   8. in the REAL record, every approval is by human:expert and by nobody else
#   9. in the REAL record, every approved rule is the expert's approved text: an
#      lr-*.md document that cites Ledger Desk Rulebook v1 by its SHA-256 and whose
#      rule text equals its rulebook section exactly (system/tests/rulebook-match.py).
#      So the role label human:expert written on any other text, or on a rulebook
#      document whose text was changed, fails the gate. (Added 10 December 2026
#      after the Codex review: check 8 alone trusts the label, and anyone who can
#      write the folder can write the label.) An approved ex-*.md document is also
#      valid when it cites "Ledger Desk Rulebook v1: 20 worked examples" by its
#      SHA-256 and holds its own row of that pack exactly
#      (system/tests/examples-match.py). (Added 10 December 2026, about 09:10 UTC.)
#
# Usage (from venture/ksor):  bash system/tests/approval-gate.sh
#         break the guard:    bash system/tests/approval-gate.sh --break
#         break check 9:      bash system/tests/approval-gate.sh --break9
#         break check 9 (examples): bash system/tests/approval-gate.sh --break10
# --break adds human:founder to the approvers in the temporary copy only, to
# show test 3 failing when the guard is gone. The real policy is never touched.
# --break9 runs check 9 on a temporary copy of the real rules in which one
# approved rulebook document has one word changed and one made-up rule (not from
# the rulebook) carries an approval by human:expert, to show check 9 failing.
# --break10 runs check 9 twice on a temporary copy of the real rules in which every
# worked-example document carries an approval by human:expert, as the founder's
# approval tool would write it: first unchanged (check 9 must pass), then with one
# amount changed in one example's Entry line (check 9 must fail).
# Checks 1 to 8 run as normal. The real rules are never touched.
set -u
here="$(cd "$(dirname "$0")/../.." && pwd)"
KSOR=(npx -y -p node@24 -p @panaversity/ksor@0.0.61 -- ksor)
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
pass=0; fail=0

fresh() {
  rm -rf "$tmp/rec"; mkdir -p "$tmp/rec"
  cp -R "$here/instance.md" "$here/knowledge" "$here/.ksor" "$tmp/rec/"
  rm -f "$tmp/rec/.ksor/takedowns.yaml"
  rm -rf "$tmp/rec/knowledge/rules"   # the real rules are checked by test 8, not here
  if [ "${1:-}" = "--break" ]; then
    sed -i.bak 's/actors: \[human:expert/actors: [human:founder, human:expert/' "$tmp/rec/.ksor/governance.yaml"
  fi
}

rule() { # $1 file name, $2 status, $3 approver (empty for a draft), $4 stale_after (optional)
  local f="$tmp/rec/knowledge/rules/$1.md"
  mkdir -p "$(dirname "$f")"
  {
    echo "---"
    echo "type: Policy"
    echo "title: \"TEST ONLY: synthetic rule $1\""
    echo "description: A synthetic rule used only by the approval-gate test; never a real rule."
    echo "status: $2"
    if [ -n "${4:-}" ]; then echo "stale_after: $4"; fi
    echo "sources:"
    echo "  - { id: test, resource: \"none\", title: \"Synthetic test source\" }"
    echo "generated: { by: \"human:founder\", at: 2026-12-05T00:00:00Z }"
    echo "ksor:"
    echo "  audience: [public]"
    echo "  owner: human:expert"
    if [ -n "$3" ]; then echo "  approval: { by: \"$3\", at: 2026-12-05T01:00:00Z }"; fi
    echo "---"
    echo ""
    echo "Synthetic test rule.[^test] Not a real bookkeeping rule."
  } > "$f"
}

build() { (cd "$tmp/rec" && "${KSOR[@]}" build --as-of "${1:-2026-12-10T00:00:00Z}" 2>&1 | grep -v "npm warn"); }

check() { # $1 name, $2 expected pattern, $3 output
  if printf '%s' "$3" | grep -q -- "$2"; then echo "PASS  $1"; pass=$((pass+1));
  else echo "FAIL  $1"; printf '%s\n' "$3" | sed 's/^/      /' | head -8; fail=$((fail+1)); fi
}

mode="${1:-}"

fresh "$mode"; rule draft-rule draft ""
check "1. a draft rule is not admitted" " 0 admitted" "$(build)"

fresh "$mode"; rule claude-approved stable "human:claude"
check "2. an approval by Claude's role is refused" "ksor-approver-unauthorised" "$(build)"

fresh "$mode"; rule founder-approved stable "human:founder"
check "3. an approval by the founder's role is refused" "ksor-approver-unauthorised" "$(build)"

fresh "$mode"; rule expert-approved stable "human:expert"
check "4. an approval by the expert's role is admitted" " 1 admitted" "$(build)"

fresh "$mode"; rule claude-producer stable "claude-code/opus-5.5"
check "5. an approval by a Claude producer actor is refused" "ksor-approver-unauthorised" "$(build)"

fresh "$mode"; rule interim stable "human:founder-interim" "2026-12-20T00:00:00+05:00"
check "6a. an approval by the removed interim role is refused (with an expiry date)" "ksor-approver-unauthorised" "$(build)"

fresh "$mode"; rule interim-forever stable "human:founder-interim"
check "6b. an approval by the removed interim role is refused (with no expiry date)" "ksor-approver-unauthorised" "$(build)"

fresh "$mode"; rule other-person stable "human:reviewer-ai"
check "7. an approval by any other role is refused" "ksor-approver-unauthorised" "$(build)"

bad=""
for f in "$here"/knowledge/rules/*.md; do
  [ -f "$f" ] || continue
  case "$(basename "$f")" in index.md) continue;; esac
  if grep -q '^  approval:' "$f"; then
    grep -q '^  approval: { by: "human:expert", at: ' "$f" || bad="$bad $(basename "$f")"
  fi
done
if [ -z "$bad" ]; then echo "PASS  8. every approval in the real record is by the expert's role"; pass=$((pass+1));
else echo "FAIL  8. approvals in the real record by someone other than the expert:$bad"; fail=$((fail+1)); fi

SHA=7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02
SHA_EX=822e70c2ce404b57be6cc4f1a6867256c7d3b592bcacd6942b52b26e2cb072d8
check9() { # $1 the rules folder to check
  local bad9="" approved=() approved_ex=() f
  for f in "$1"/*.md; do
    [ -f "$f" ] || continue
    case "$(basename "$f")" in index.md) continue;; esac
    grep -q '^  approval:' "$f" || continue
    case "$(basename "$f")" in
      lr-*.md) if grep -q "SHA-256 $SHA" "$f"; then approved+=("$f");
               else bad9="$bad9 $(basename "$f")(does-not-cite-rulebook-v1)"; fi ;;
      ex-*.md) if grep -q "SHA-256 $SHA_EX" "$f"; then approved_ex+=("$f");
               else bad9="$bad9 $(basename "$f")(does-not-cite-worked-examples-v1)"; fi ;;
      *) bad9="$bad9 $(basename "$f")(not-a-rulebook-document)" ;;
    esac
  done
  local out=""
  if [ "${#approved[@]}" -gt 0 ]; then
    out="$(python3 "$here/system/tests/rulebook-match.py" "${approved[@]}" 2>&1)" || bad9="$bad9 (text-differs-from-rulebook)"
  fi
  if [ "${#approved_ex[@]}" -gt 0 ]; then
    out="$out
$(python3 "$here/system/tests/examples-match.py" "${approved_ex[@]}" 2>&1)" || bad9="$bad9 (text-differs-from-worked-examples)"
  fi
  if [ -z "$bad9" ]; then
    echo "PASS  9. every approved rule in the real record is the expert's rulebook text, unchanged (${#approved[@]} documents), and every approved worked example is its row of the expert's pack, unchanged (${#approved_ex[@]} documents)"; pass=$((pass+1))
  else
    echo "FAIL  9. approved rules that are not the expert's rulebook text, unchanged:$bad9"
    printf '%s\n' "$out" | grep -v '^$' | sed 's/^/      /' | head -8
    fail=$((fail+1))
  fi
}

if [ "$mode" = "--break9" ]; then
  mkdir -p "$tmp/rules9"; cp "$here"/knowledge/rules/*.md "$tmp/rules9/"
  # one approved rulebook document with one word changed (the approval line is kept)
  first="$(ls "$tmp/rules9"/lr-*.md | head -1)"
  perl -0pi -e 's/\bnever\b/always/' "$first" || true
  grep -q 'always' "$first" || perl -0pi -e 's/(\n---\n\n?)([^\n])/$1CHANGED $2/' "$first"
  # one made-up rule, not from the rulebook, with the expert's role label written on it
  cat > "$tmp/rules9/zz-test-not-from-the-rulebook.md" <<'RULE'
---
type: Policy
title: "TEST ONLY: a rule that is not in the rulebook"
description: A synthetic rule used only by check 9's break test; never a real rule.
status: stable
sources:
  - { id: test, resource: "none", title: "Synthetic test source" }
generated: { by: "human:founder", at: 2026-12-05T00:00:00Z }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-05T01:00:00Z }
---

Synthetic test rule.[^test] Not a real bookkeeping rule.
RULE
  echo "BREAK9  in a temporary copy: changed one word in $(basename "$first"), added zz-test-not-from-the-rulebook.md with an approval by human:expert"
  check9 "$tmp/rules9"
elif [ "$mode" = "--break10" ]; then
  mkdir -p "$tmp/rules10"; cp "$here"/knowledge/rules/*.md "$tmp/rules10/"
  for f in "$tmp/rules10"/ex-*.md; do  # what the founder's approval tool writes, in the copy only
    perl -0pi -e 's/^status: draft\n/status: stable\n/m; s/^(  owner: human:expert\n)/$1  approval: { by: "human:expert", at: 2026-12-10T12:00:00Z }\n/m' "$f"
  done
  echo "BREAK10  in a temporary copy: every ex-*.md carries an approval by human:expert, text unchanged (check 9 must pass)"
  check9 "$tmp/rules10"
  ex1="$(ls "$tmp/rules10"/ex-*.md | head -1)"
  perl -pi -e 's/^(Entry: .*?)(\d)(\.\d\d)/$1.(($2+1)%10).$3/e' "$ex1"
  echo "BREAK10  then one amount changed in the Entry line of $(basename "$ex1") (check 9 must fail)"
  check9 "$tmp/rules10"
else
  check9 "$here/knowledge/rules"
fi

echo "$pass passed, $fail failed"
[ "$fail" -eq 0 ]

# Assumed by Claude (check 9 for worked examples and --break10, added 10 December 2026, about 09:10 UTC):
# - An approved worked example is valid on the same terms as an approved rule: its text is the expert's
#   approved pack, checked line for line; check 9 still does not prove who wrote the approval line.
# - In --break10 the first of the two check 9 runs passing and the second failing is the expected result,
#   so that mode ends with one failure.
# Assumed by Claude (check 9 and --break9, added 10 December 2026):
# - "The expert's approved text" means Ledger Desk Rulebook v1 with the SHA-256 above,
#   as the founder reported the expert approved it; check 9 proves a rule's text is that
#   text, not who wrote the approval line.
# - python3 is installed where the test runs.
# - --break9 changes the first word "never" in the first lr-*.md document of the copy
#   (or, if it has none, puts a word in front of its first rule line).
