#!/bin/zsh
# Step 37: puts the Stripe TEST key you just copied into the git-ignored .dev.vars, then empties the clipboard.
#   zsh scripts/stripe-test-key.sh
# The key is never shown. A live key is refused. A key already there is replaced.
cd "$(dirname "$0")/.." || exit 1
KEY=$(pbpaste | tr -d '[:space:]')
if [[ ! "$KEY" =~ '^(sk|rk)_test_[A-Za-z0-9_]+$' ]]; then echo "The clipboard does not hold a Stripe test key (it starts with sk_test_ or rk_test_). Nothing was saved."; unset KEY; exit 1; fi
git check-ignore -q .dev.vars || { echo ".dev.vars is not git-ignored here. Nothing was saved."; unset KEY; exit 1; }
umask 077
touch .dev.vars && chmod 600 .dev.vars
REST=$(grep -v '^STRIPE_SECRET_KEY=' .dev.vars)
{ [[ -n "$REST" ]] && print -r -- "$REST"; print -r -- "STRIPE_SECRET_KEY=$KEY"; } > .dev.vars || { echo "Could not write .dev.vars."; unset KEY REST; exit 1; }
unset REST
unset KEY
printf '' | pbcopy
echo "Saved in venture/product/.dev.vars. The clipboard is empty."

# Assumed by Claude: None.
