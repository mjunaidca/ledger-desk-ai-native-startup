#!/bin/zsh
# Tries every missing database part inside one transaction and rolls it back (docs/deploy.md, section 2, step 2).
#   zsh scripts/rehearse-parts.sh --dev                               staging's database: the owner string from .dev.vars
#   zsh scripts/rehearse-parts.sh --clipboard --confirm=production   production: the owner string from your clipboard,
#                                                                     which is then emptied (for Claude Code's "!" line)
# It checks Neon's own branch ID first. Nothing it runs is kept.
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
if [[ "$1" == "--dev" ]]; then
  EXPECT=dev
  URL=$(grep '^DATABASE_URL=' .dev.vars 2>/dev/null | head -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//')
elif [[ "$1" == "--clipboard" && "$2" == "--confirm=production" ]]; then
  EXPECT=production
  # The first postgres:// or postgresql:// address in what was copied: the plain string, Neon's psql line or its .env line.
  URL=$(pbpaste | tr -d '\r' | grep -oE "postgres(ql)?://[^[:space:]\"']+" | head -1)
  printf '' | pbcopy
else
  echo "Say --dev, or --clipboard --confirm=production. Nothing was run."; exit 1
fi
if [[ "$URL" != postgres* ]]; then echo "No owner connection string found. Nothing was run."; unset URL; exit 1; fi
npx esbuild scripts/rehearse-parts-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/rehearse-parts-run.mjs --log-level=warning || { unset URL; exit 1; }
SETUP_URL="$URL" EXPECT="$EXPECT" node .wrangler/tmp/rehearse-parts-run.mjs 2>&1 | grep -v -i "ssl mode\|sslmode\|libpq\|pg-connection-string\|trace-warnings\|^To prepare for this change\|^$" | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g'
STATUS=$?
unset URL
exit $STATUS
