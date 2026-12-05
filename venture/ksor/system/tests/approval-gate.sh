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
#
# Usage (from venture/ksor):  bash system/tests/approval-gate.sh
#         break the guard:    bash system/tests/approval-gate.sh --break
# --break adds human:founder to the approvers in the temporary copy only, to
# show test 3 failing when the guard is gone. The real policy is never touched.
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

echo "$pass passed, $fail failed"
[ "$fail" -eq 0 ]
