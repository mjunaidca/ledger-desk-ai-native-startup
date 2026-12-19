#!/bin/zsh
# Sets up the Neon PRODUCTION branch for step 26. Run it yourself, only after docs/deploy.md step 1 passed:
#   zsh scripts/prod-setup.sh               asks for the connection string, without showing it (your own terminal)
#   zsh scripts/prod-setup.sh --clipboard --confirm=production
#                                           reads it from your clipboard, then empties the clipboard (Claude Code's "!" line,
#                                           which cannot answer a question, so you type the confirmation in the command)
# 1. Takes production's DIRECT connection string (the owner's, database ledger_desk). Refuses a pooled one and the dev
#    branch, then checks Neon's own branch ID against production's (br-wandering-bar-awncvvrr, from the look).
# 2. Waits for you to type production.
# 3. Adds every part that is missing, each in one transaction (src/db/dev-setup.ts), then two logins with passwords
#    this script makes up and never shows: ledger_worker (the door's records) and ledger_auth_login (sign-in).
# 4. Makes two Hyperdrive configs on your Cloudflare account with those logins, caching off, and prints their IDs.
#    The IDs are not secret: paste them to Claude, who puts them in cloudflare.config.ts.
# The passwords exist only in Neon and in Hyperdrive. Nothing is written to a file or your history.
# Running it again changes nothing that is there; a login that exists keeps its password and gets no new config.
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
CONFIRM=""
for a in "$@"; do [[ "$a" == --confirm=* ]] && CONFIRM="${a#--confirm=}"; done
if [[ "$1" == "--clipboard" ]]; then
  URL=$(pbpaste | tr -d '\r' | sed -E -e 's/^[[:space:]]*psql[[:space:]]+//' -e "s/^[\"']//" -e "s/[\"'][[:space:]]*$//" -e 's/[[:space:]]+$//')
  printf '' | pbcopy
else
  read -rs "URL?Paste the PRODUCTION branch's direct connection string (it will not be shown), then press Enter: "
  echo
fi
if [[ -z "$URL" || "$URL" != postgres* ]]; then echo "That is not a connection string. Nothing was run."; unset URL; exit 1; fi
HOST=$(node -e 'try{console.log(new URL(process.argv[1]).hostname)}catch{process.exit(1)}' "$URL") || { echo "That is not a connection string. Nothing was run."; unset URL; exit 1; }
DB=$(node -e 'console.log(new URL(process.argv[1]).pathname.slice(1))' "$URL")
if [[ "$HOST" == *-pooler* ]]; then echo "That is the pooled address. Hyperdrive needs the direct one: turn Connection pooling off in Neon's Connect box. Nothing was run."; unset URL; exit 1; fi
if [[ "$DB" != "ledger_desk" ]]; then echo "That is the database \"$DB\". Production uses \"ledger_desk\": choose it in Neon's Connect box and copy again. Nothing was run."; unset URL; exit 1; fi
DEV_HOST=$(grep '^DATABASE_URL=' .dev.vars 2>/dev/null | head -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//' | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{console.log(new URL(s.trim()).hostname.replace("-pooler",""))}catch{}})')
if [[ -n "$DEV_HOST" && "$HOST" == "$DEV_HOST" ]]; then echo "That is the dev branch (staging's database), not production. Nothing was run."; unset URL DEV_HOST; exit 1; fi
unset DEV_HOST
echo "Database: $DB, on the branch whose ID the next step checks (production's is br-wandering-bar-awncvvrr)."
if [[ -n "$CONFIRM" ]]; then OK="$CONFIRM"; else read -r "OK?This changes PRODUCTION. Type production to go on: "; fi
if [[ "$OK" != "production" ]]; then echo "Stopped. Nothing was run."; unset URL; exit 1; fi

WORKER_PW=$(openssl rand -base64 33 | tr -d '/+=\n' | cut -c1-40)
AUTH_PW=$(openssl rand -base64 33 | tr -d '/+=\n' | cut -c1-40)

npx esbuild scripts/prod-setup-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/prod-setup-run.mjs --log-level=warning || { unset URL WORKER_PW AUTH_PW; exit 1; }
OUT=$(SETUP_URL="$URL" SETUP_WORKER_PW="$WORKER_PW" SETUP_AUTH_PW="$AUTH_PW" node .wrangler/tmp/prod-setup-run.mjs 2>&1 | grep -v -i "ssl mode\|sslmode\|libpq\|pg-connection-string\|trace-warnings\|^$" | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g')
STATUS=$?
echo "$OUT" | grep -v '^MADE='
MADE=$(echo "$OUT" | grep '^MADE=' | cut -d= -f2)
unset URL
if [[ $STATUS -ne 0 || "$OUT" != *"Production branch"* ]]; then echo "The set-up stopped. No Hyperdrive config was made."; unset WORKER_PW AUTH_PW; exit 1; fi

make_hd() {
  local name=$1 user=$2 pw=$3
  # Caching off, as staging: a removed member must be refused on the next request.
  npx cf hyperdrive create --body "{\"name\":\"$name\",\"origin\":{\"scheme\":\"postgresql\",\"host\":\"$HOST\",\"port\":5432,\"database\":\"$DB\",\"user\":\"$user\",\"password\":\"$pw\"},\"caching\":{\"disabled\":true}}" | grep -v -i password
}
if [[ ",$MADE," == *",ledger_worker,"* ]]; then
  echo "Hyperdrive for the door's records (ledger_worker):"
  make_hd ledger-desk-prod-records ledger_worker "$WORKER_PW"
else
  echo "ledger_worker already existed, so its password is not known here: no Hyperdrive config made for it."
fi
if [[ ",$MADE," == *",ledger_auth_login,"* ]]; then
  echo "Hyperdrive for sign-in (ledger_auth_login):"
  make_hd ledger-desk-prod-auth ledger_auth_login "$AUTH_PW"
else
  echo "ledger_auth_login already existed, so its password is not known here: no Hyperdrive config made for it."
fi
unset WORKER_PW AUTH_PW HOST
echo "Done. Paste the two Hyperdrive IDs above to Claude (they are not secret)."

# Assumed by Claude:
# - Neon reports a branch's ID in the setting neon.branch_id (the look read it on 19 December 2026).
# - ledger_app already exists on production (made by step 18's runs on 12 December); every part creates a role only if missing.
