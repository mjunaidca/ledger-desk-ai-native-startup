#!/bin/zsh
# Sets up the Neon DEV branch for step 20 (your picks A and B, 14 December 2026). Run it yourself:
#   zsh scripts/dev-setup.sh
# 1. Asks for the dev branch's DIRECT connection string (the owner's), without showing it.
# 2. Shows the host and database and waits for you to type dev.
# 3. Adds what is missing (sign-in's tables, the walls, the channel tables), each part in one transaction.
# 4. Makes two logins with passwords this script makes up and never shows: ledger_worker (the door's
#    records) and ledger_auth_login (sign-in).
# 5. Makes two Hyperdrive configs on your Cloudflare account with those logins, and prints their IDs.
#    The IDs are not secret: paste them to Claude.
# The passwords exist only in Neon and in Hyperdrive. Nothing is written to a file or your history.
# Never run it against production: step 26 sets that up.
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
read -rs "URL?Paste the DEV branch's direct connection string (it will not be shown), then press Enter: "
echo
if [[ -z "$URL" ]]; then echo "Nothing pasted. Nothing was run."; exit 1; fi
HOST=$(node -e 'const u=new URL(process.argv[1]);console.log(u.hostname)' "$URL")
DB=$(node -e 'const u=new URL(process.argv[1]);console.log(u.pathname.slice(1))' "$URL")
if [[ "$HOST" == *-pooler* ]]; then echo "That is the pooled address. Hyperdrive needs the direct one (no -pooler in the host). Nothing was run."; unset URL; exit 1; fi
# One Neon branch holds many databases, and the console shows whichever was opened last.
if [[ "$DB" != "ledger_desk" ]]; then echo "That is the database \"$DB\". Ledger Desk's staging uses \"ledger_desk\". Choose that database in Neon's Connect box and copy again. Nothing was run."; unset URL; exit 1; fi
echo "Host: $HOST"
echo "Database: $DB"
read -r "OK?Is this the DEV branch? Type dev to go on: "
if [[ "$OK" != "dev" ]]; then echo "Stopped. Nothing was run."; unset URL; exit 1; fi

WORKER_PW=$(openssl rand -base64 33 | tr -d '/+=\n' | cut -c1-40)
AUTH_PW=$(openssl rand -base64 33 | tr -d '/+=\n' | cut -c1-40)

npx esbuild scripts/dev-setup-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/dev-setup-run.mjs --log-level=warning || { unset URL WORKER_PW AUTH_PW; exit 1; }
OUT=$(SETUP_URL="$URL" SETUP_WORKER_PW="$WORKER_PW" SETUP_AUTH_PW="$AUTH_PW" node .wrangler/tmp/dev-setup-run.mjs 2>&1 | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g')
STATUS=$?
echo "$OUT" | grep -v '^MADE='
MADE=$(echo "$OUT" | grep '^MADE=' | cut -d= -f2)
unset URL
if [[ $STATUS -ne 0 || -z "$OUT" ]]; then echo "The set-up stopped. No Hyperdrive config was made."; unset WORKER_PW AUTH_PW; exit 1; fi

make_hd() {
  local name=$1 user=$2 pw=$3
  # Caching off: a removed member must be refused on the next request, and a cached read can be 60 s old.
  # In the JSON body because create has no caching flag. The passwords are letters and digits only.
  npx cf hyperdrive create --body "{\"name\":\"$name\",\"origin\":{\"scheme\":\"postgresql\",\"host\":\"$HOST\",\"port\":5432,\"database\":\"$DB\",\"user\":\"$user\",\"password\":\"$pw\"},\"caching\":{\"disabled\":true}}"
}
if [[ ",$MADE," == *",ledger_worker,"* ]]; then
  echo "Hyperdrive for the door's records (ledger_worker):"
  make_hd ledger-desk-dev-records ledger_worker "$WORKER_PW"
else
  echo "ledger_worker already existed, so its password is not known here: no Hyperdrive config made for it."
fi
if [[ ",$MADE," == *",ledger_auth_login,"* ]]; then
  echo "Hyperdrive for sign-in (ledger_auth_login):"
  make_hd ledger-desk-dev-auth ledger_auth_login "$AUTH_PW"
else
  echo "ledger_auth_login already existed, so its password is not known here: no Hyperdrive config made for it."
fi
unset WORKER_PW AUTH_PW
echo "Done. Paste the two IDs above to Claude (they are not secret)."
