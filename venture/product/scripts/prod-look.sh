#!/bin/zsh
# A READ-ONLY look at the Neon PRODUCTION branch (step 26), before anything is set up there. Run it yourself:
#   zsh scripts/prod-look.sh               asks for the connection string, without showing it (your own terminal)
#   zsh scripts/prod-look.sh --clipboard   reads it from your clipboard and then empties the clipboard (works from
#                                          Claude Code's "!" line, which cannot answer a hidden question)
# 1. Takes the production branch's DIRECT connection string (the owner's). Refuses a pooled one, and refuses the dev
#    branch (the host in .dev.vars, or the dev branch's ID).
# 2. Lists the branch ID, its databases, each table with its row count, the roles, and what the set-up's markers
#    would say. It reads names and counts only, never a row's contents, in READ ONLY transactions.
# 3. Writes the same lines to venture/evidence/production/look-<date>.txt, with no connection string or host.
# Nothing is created, changed or deleted, and nothing is written to Neon or Cloudflare.
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
if [[ "$1" == "--clipboard" ]]; then
  URL=$(pbpaste | tr -d '\r' | sed -E -e 's/^[[:space:]]*psql[[:space:]]+//' -e "s/^[\"']//" -e "s/[\"'][[:space:]]*$//" -e 's/[[:space:]]+$//')
  # The string is not left in the clipboard.
  printf '' | pbcopy
else
  read -rs "URL?Paste the PRODUCTION branch's direct connection string (it will not be shown), then press Enter: "
  echo
fi
if [[ -z "$URL" || "$URL" != postgres* ]]; then echo "That is not a connection string. Nothing was run."; unset URL; exit 1; fi
HOST=$(node -e 'try{console.log(new URL(process.argv[1]).hostname)}catch{process.exit(1)}' "$URL") || { echo "That is not a connection string. Nothing was run."; unset URL; exit 1; }
if [[ "$HOST" == *-pooler* ]]; then echo "That is the pooled address. In Neon's Connect box turn Connection pooling off, then copy again. Nothing was run."; unset URL; exit 1; fi
# The dev branch's host is in .dev.vars (read here, never shown): the same host is staging's database, not production.
DEV_HOST=$(grep '^DATABASE_URL=' .dev.vars 2>/dev/null | head -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//' | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{console.log(new URL(s.trim()).hostname.replace("-pooler",""))}catch{}})')
if [[ -n "$DEV_HOST" && "$HOST" == "$DEV_HOST" ]]; then echo "That is the dev branch (staging's database), not production. Choose the production branch in Neon's Connect box. Nothing was run."; unset URL DEV_HOST; exit 1; fi
unset DEV_HOST
mkdir -p ../evidence/production
FILE="../evidence/production/look-$(date -u +%Y-%m-%d).txt"
LOOK_URL="$URL" node scripts/prod-look-run.mjs 2>&1 | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g' | sed -E "s#${HOST//./\\.}#[host removed]#g" | tee "$FILE"
STATUS=$?
unset URL HOST
echo
echo "Saved to venture/evidence/production/$(basename "$FILE"). Tell Claude it is there."
exit $STATUS

# Assumed by Claude:
# - The owner's direct connection string is in Neon's Connect box for the production branch (Connection pooling off).
# - Each Neon branch has its own compute host, so the same host as .dev.vars's means the dev branch.
