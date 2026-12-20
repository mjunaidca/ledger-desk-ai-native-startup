#!/bin/zsh
# Production's database steps for a release, in docs/deploy.md's order, from ONE copy of the owner's connection string:
#   zsh scripts/prod-release-db.sh --clipboard --confirm=production
# Reads the first postgres:// address in the clipboard (plain, Neon's psql line or its .env line), empties the clipboard,
# then runs, stopping at the first failure:
#   1. the backup, proven by restoring it locally (scripts/backup-branch-run.mjs; the dump goes to ~/ledger-desk-backups/)
#   2. every missing part tried in one transaction and rolled back (scripts/rehearse-parts-run.ts)
#   3. the missing parts added, each in one transaction (scripts/prod-setup-run.ts with no passwords: a login that is
#      missing is reported, not made, and no Hyperdrive config is made; use scripts/prod-setup.sh for that)
# Each run checks Neon's own branch ID is production's before it does anything. Names and counts only are printed.
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
if [[ "$1" != "--clipboard" || "$2" != "--confirm=production" ]]; then echo "Say --clipboard --confirm=production. Nothing was run."; exit 1; fi
URL=$(pbpaste | tr -d '\r' | grep -oE "postgres(ql)?://[^[:space:]\"']+" | head -1)
printf '' | pbcopy
if [[ "$URL" != postgres* ]]; then echo "No connection string found in the clipboard. Nothing was run."; unset URL; exit 1; fi
HOST=$(node -e 'try{console.log(new URL(process.argv[1]).hostname)}catch{process.exit(1)}' "$URL") || { echo "That is not a connection string. Nothing was run."; unset URL; exit 1; }
DB=$(node -e 'console.log(new URL(process.argv[1]).pathname.slice(1))' "$URL")
if [[ "$HOST" == *-pooler* ]]; then echo "That is the pooled address: turn Connection pooling off in Neon's Connect box and copy again. Nothing was run."; unset URL; exit 1; fi
if [[ "$DB" != "ledger_desk" ]]; then echo "That is the database \"$DB\", not ledger_desk. Nothing was run."; unset URL; exit 1; fi
clean() { grep -v -i "ssl mode\|sslmode\|libpq\|pg-connection-string\|trace-warnings\|^To prepare for this change\|^$" | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g'; }

echo "== 1. Backup, proven by restoring it"
SRC_URL="$URL" EXPECT=production node scripts/backup-branch-run.mjs 2>&1 | clean
if [[ $? -ne 0 ]]; then echo "Stopped after the backup. Nothing was tried or added."; unset URL; exit 1; fi

echo "== 2. Every missing part tried in one transaction, then rolled back"
npx esbuild scripts/rehearse-parts-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/rehearse-parts-run.mjs --log-level=warning || { unset URL; exit 1; }
SETUP_URL="$URL" EXPECT=production node .wrangler/tmp/rehearse-parts-run.mjs 2>&1 | clean
if [[ $? -ne 0 ]]; then echo "Stopped after the rehearsal. Nothing was added."; unset URL; exit 1; fi

echo "== 3. The missing parts added"
npx esbuild scripts/prod-setup-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/prod-setup-run.mjs --log-level=warning || { unset URL; exit 1; }
SETUP_URL="$URL" node .wrangler/tmp/prod-setup-run.mjs 2>&1 | clean | grep -v '^MADE='
STATUS=$?
unset URL HOST DB
[[ $STATUS -eq 0 ]] && echo "Done: backed up, rehearsed, added." || echo "The adding stopped. Each part is one transaction, so a part that failed left nothing."
exit $STATUS
