#!/bin/zsh
# Step 32: puts our expert's approved rules into the search index of one database. Run it yourself, after `ksor build`:
#   zsh scripts/publish-knowledge.sh
# 1. Asks for that database's DIRECT connection string (the owner's), without showing it.
# 2. Shows the host and waits for you to type publish.
# 3. Sends the rules' own words to the embeddings model on your Cloudflare account (well under a cent), then replaces the
#    whole index in one transaction: a rule the build no longer admits is gone, and a failure changes nothing.
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
read -rs "URL?Paste the database's direct connection string (it will not be shown), then press Enter: "
echo
if [[ -z "$URL" ]]; then echo "Nothing pasted. Nothing was run."; exit 1; fi
echo "Host: $(node -e 'console.log(new URL(process.argv[1]).hostname)' "$URL")"
read -r "OK?Publish the approved rules to this database? Type publish to go on: "
if [[ "$OK" != "publish" ]]; then echo "Stopped. Nothing was run."; unset URL; exit 1; fi
npx esbuild scripts/publish-knowledge-run.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/publish-knowledge-run.mjs --log-level=warning || { unset URL; exit 1; }
PUBLISH_URL="$URL" node .wrangler/tmp/publish-knowledge-run.mjs 2>&1 | sed -E 's#postgres(ql)?://[^[:space:]"]+#[connection string removed]#g'
STATUS=$?
unset URL
[[ $STATUS -eq 0 ]] || echo "It stopped. The index is as it was."
exit $STATUS
