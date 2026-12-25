#!/bin/bash
# Step 37: puts ONE Stripe test secret from your clipboard into the git-ignored venture/product/.staging-secrets.env,
# shows none of it, and empties the clipboard. The next staging deploy uploads it (venture/product/docs/deploy.md).
#   bash step-37-get-paid/evidence/webhook/stripe-staging-secret.sh STRIPE_SECRET_KEY       clipboard: the test key
#   bash step-37-get-paid/evidence/webhook/stripe-staging-secret.sh STRIPE_WEBHOOK_SECRET   clipboard: the signing secret
# Only these two names. A live key is refused. A value already there is replaced. Prints the name and a length only.
set -u
NAME="${1:-}"
cd "$(dirname "$0")/../../../venture/product" || { echo "venture/product was not found. Nothing was changed."; exit 1; }
FILE=.staging-secrets.env
case "$NAME" in
  STRIPE_SECRET_KEY) SHAPE='^(sk|rk)_test_[A-Za-z0-9_]+$'; WANT="a Stripe TEST key (it starts with sk_test_ or rk_test_)" ;;
  STRIPE_WEBHOOK_SECRET) SHAPE='^whsec_[A-Za-z0-9+/=_-]+$'; WANT="a Stripe signing secret (it starts with whsec_)" ;;
  *) echo "Give STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET. Nothing was changed."; exit 1 ;;
esac
if ! git check-ignore -q "$FILE"; then echo "$FILE is not git-ignored. Nothing was changed."; exit 1; fi
VALUE=$(pbpaste | tr -d '[:space:]')
printf '' | pbcopy
if [[ -z "$VALUE" ]]; then echo "The clipboard is empty. Nothing was changed."; exit 1; fi
if [[ ! "$VALUE" =~ $SHAPE ]]; then echo "The clipboard does not hold $WANT. Nothing was changed."; unset VALUE; exit 1; fi
umask 077
touch "$FILE" && chmod 600 "$FILE"
{ grep -v "^$NAME=" "$FILE"; printf '%s=%s\n' "$NAME" "$VALUE"; } > "$FILE.tmp" && mv "$FILE.tmp" "$FILE" && chmod 600 "$FILE" || { echo "Could not write $FILE."; unset VALUE; exit 1; }
echo "Saved $NAME (${#VALUE} characters, not shown)."
unset VALUE
echo "Names in $FILE now: $(cut -d= -f1 "$FILE" | tr '\n' ' ')"
echo "The clipboard is empty."

# Assumed by Claude:
# - A signing secret looks the same in Stripe's test and live modes, so this script cannot tell them apart.
#   The test key is checked, and the steps beside this file make the address in test mode only.
# - bash, pbpaste and pbcopy are on the Mac (they are part of macOS).
