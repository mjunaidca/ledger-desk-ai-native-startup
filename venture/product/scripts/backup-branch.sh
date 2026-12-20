#!/bin/zsh
# Backs up a Neon branch and proves the backup by restoring it into a throwaway local PostgreSQL 17 (docs/deploy.md,
# section 2, step 1). The dump is kept in ~/ledger-desk-backups/, outside the repo; nothing else is kept.
#   zsh scripts/backup-branch.sh --dev                                staging's database: the owner string from .dev.vars
#   zsh scripts/backup-branch.sh --clipboard --confirm=production    production: the owner string from your clipboard,
#                                                                     which is then emptied (for Claude Code's "!" line)
# It checks Neon's own branch ID first and refuses the wrong branch. It prints names and counts only.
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
SRC_URL="$URL" EXPECT="$EXPECT" node scripts/backup-branch-run.mjs 2>&1 | grep -v -i "ssl mode\|sslmode\|libpq\|pg-connection-string\|trace-warnings\|^To prepare for this change\|^$" | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g'
STATUS=$?
unset URL
exit $STATUS
