#!/bin/zsh
# Step 34: puts the connector eval's three keys in this repository's GitHub secrets. The founder runs it; nothing is shown.
#   zsh scripts/github-eval-keys.sh
# Each made-up reviewer's password goes alone: no other account and no passkey leaves this computer.
set -eu
REPO=mjunaidca/ledger-desk-ai-native-startup
cd "$(git worktree list --porcelain | sed -n '1s/^worktree //p')/venture/product"   # where the git-ignored files are
only() { node -e 'const [f, e] = process.argv.slice(1); const p = JSON.parse(require("fs").readFileSync(f, "utf8"))[e]?.password; if (!p) { console.error(`${e} has no password in ${f}. Nothing was sent.`); process.exit(1); } process.stdout.write(JSON.stringify({ [e]: { password: p } }));' "$1" "$2"; }
key="$(sed -n 's/^ANTHROPIC_API_KEY=//p' .dev.vars | tr -d '"')"
[ -n "$key" ] || { echo "No ANTHROPIC_API_KEY in .dev.vars. Nothing was sent."; exit 1; }
staging="$(only .staging-test-accounts.json ld-test-reviewer@example.test)"
production="$(only .prod-test-accounts.json ld-rehearsal-firm1-reviewer@example.test)"
if [ "${1:-}" = "--check" ]; then echo "All three are here. Nothing was sent."; exit 0; fi
printf %s "$key" | gh secret set ANTHROPIC_API_KEY --repo "$REPO"
printf %s "$staging" | gh secret set EVAL_ACCOUNTS_STAGING --repo "$REPO"
printf %s "$production" | gh secret set EVAL_ACCOUNTS_PRODUCTION --repo "$REPO"
gh secret list --repo "$REPO"
# Assumed by Claude: gh is signed in as the repository's owner, and reads a secret from its input when no value is given.
