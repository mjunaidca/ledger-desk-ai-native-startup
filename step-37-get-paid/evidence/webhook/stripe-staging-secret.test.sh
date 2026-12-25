#!/bin/bash
# Tests stripe-staging-secret.sh in a throwaway folder with a stand-in clipboard. No real secret is used:
# every value is put together here at run time.
#   bash step-37-get-paid/evidence/webhook/stripe-staging-secret.test.sh
# An optional first argument is another copy of the script to test (used to break a guard on purpose).
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
SCRIPT="${1:-$HERE/stripe-staging-secret.sh}"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$T/repo/step-37-get-paid/evidence/webhook" "$T/repo/venture/product" "$T/bin"
cp "$SCRIPT" "$T/repo/step-37-get-paid/evidence/webhook/stripe-staging-secret.sh"
( cd "$T/repo" && git init -q . && echo ".staging-secrets.env" > venture/product/.gitignore )
printf '#!/bin/bash\ncat "%s/clip" 2>/dev/null\n' "$T" > "$T/bin/pbpaste"
printf '#!/bin/bash\ncat > "%s/clip"\n' "$T" > "$T/bin/pbcopy"
chmod +x "$T/bin/pbpaste" "$T/bin/pbcopy"
RUN="$T/repo/step-37-get-paid/evidence/webhook/stripe-staging-secret.sh"
FILE="$T/repo/venture/product/.staging-secrets.env"
TESTKEY="sk_""test_""$(printf 'a%.0s' 1 2 3 4 5 6 7 8 9 10 11 12)"
LIVEKEY="sk_""live_""$(printf 'b%.0s' 1 2 3 4 5 6 7 8 9 10 11 12)"
HOOK="whsec""_""$(printf 'c%.0s' 1 2 3 4 5 6 7 8 9 10 11 12)"
FAILED=0
check() { if eval "$2"; then echo "ok    $1"; else echo "FAIL  $1"; FAILED=1; fi; }
go() { printf '%s' "$2" > "$T/clip"; OUT=$(PATH="$T/bin:$PATH" bash "$RUN" "$1" 2>&1); CODE=$?; }

go STRIPE_SECRET_KEY "$LIVEKEY"
check "a live key is refused"                       '[[ $CODE -ne 0 ]] && ! grep -q live "$FILE" 2>/dev/null'
check "the clipboard is emptied after a refusal"    '[[ ! -s "$T/clip" ]]'
go STRIPE_WEBHOOK_SECRET "$TESTKEY"
check "a key is refused as the signing secret"      '[[ $CODE -ne 0 ]] && ! grep -q "^STRIPE_WEBHOOK_SECRET=" "$FILE" 2>/dev/null'
go ANTHROPIC_API_KEY "$TESTKEY"
check "another name is refused"                     '[[ $CODE -ne 0 ]] && [[ ! -s "$FILE" ]]'
go STRIPE_SECRET_KEY ""
check "an empty clipboard is refused"               '[[ $CODE -ne 0 ]]'
echo "KEEP=1" > "$FILE"
go STRIPE_SECRET_KEY "  $TESTKEY
"
check "a test key is saved, spaces trimmed"         '[[ $CODE -eq 0 ]] && grep -qx "STRIPE_SECRET_KEY=$TESTKEY" "$FILE"'
check "the value is never printed"                  '! grep -q "$TESTKEY" <<<"$OUT"'
check "other lines in the file are kept"            'grep -qx "KEEP=1" "$FILE"'
check "the clipboard is emptied after a save"       '[[ ! -s "$T/clip" ]]'
check "only you can read the file"                  '[[ "$(stat -c %a "$FILE" 2>/dev/null || stat -f %Lp "$FILE")" == "600" ]]'
go STRIPE_WEBHOOK_SECRET "$HOOK"
check "the signing secret is saved"                 '[[ $CODE -eq 0 ]] && grep -qx "STRIPE_WEBHOOK_SECRET=$HOOK" "$FILE"'
go STRIPE_SECRET_KEY "${TESTKEY}z"
check "a second save replaces the first"            '[[ "$(grep -c "^STRIPE_SECRET_KEY=" "$FILE")" == "1" ]] && grep -qx "STRIPE_SECRET_KEY=${TESTKEY}z" "$FILE"'
echo "" > "$T/repo/venture/product/.gitignore"
go STRIPE_SECRET_KEY "$TESTKEY"
check "nothing is written when the file is not git-ignored" '[[ $CODE -ne 0 ]] && ! grep -qx "STRIPE_SECRET_KEY=$TESTKEY" "$FILE"'
[[ $FAILED -eq 0 ]] && echo "All passed." || { echo "Some failed."; exit 1; }

# Assumed by Claude: None.
