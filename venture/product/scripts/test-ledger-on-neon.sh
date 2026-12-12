#!/bin/zsh
# Runs our own ledger's tests against a Neon branch. Run it yourself, in your own terminal:
#   zsh scripts/test-ledger-on-neon.sh [file to save the output in]
# It asks for the branch's direct connection string without showing it, keeps it out of your
# shell history and out of every file, and strips anything that looks like one from the output.
# Use the dev branch, never production. The run makes its own databases and drops them.
cd "$(dirname "$0")/.." || exit 1
read -rs "URL?Paste the dev branch's direct connection string (it will not be shown), then press Enter: "
echo
if [[ -z "$URL" ]]; then echo "Nothing pasted. Nothing was run."; exit 1; fi
LEDGER_TEST_DATABASE_URL="$URL" npm run test:ledger 2>&1 | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g' | tee "${1:-/dev/null}"
unset URL
