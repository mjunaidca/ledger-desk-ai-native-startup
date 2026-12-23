#!/bin/zsh
# Step 35: deploys the status page (status/), a Worker of its own. Only with the founder's go-ahead, and only after the
# product's own release: the page calls the product's Health entrypoint.
#   zsh scripts/deploy-status.sh staging --dry-run
#   zsh scripts/deploy-status.sh staging
# To tell customers something, add a line to status/notices.json first ({"at": "<UTC time>", "text": "..."}), then run this.
cd "$(dirname "$0")/../status" || exit 1
[[ "$1" == staging || "$1" == production ]] || { echo "Say staging or production. Nothing was deployed."; exit 1; }
node -e 'const n=JSON.parse(require("fs").readFileSync("notices.json","utf8"));if(!Array.isArray(n)||n.some((x)=>!/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?Z$/.test(x.at)||typeof x.text!=="string"||!x.text))process.exit(1)' || { echo "status/notices.json is not a list of {\"at\", \"text\"}. Nothing was deployed."; exit 1; }
[[ -e node_modules ]] || ln -s ../node_modules node_modules
MODE="$1"; shift
npx cf deploy --mode "$MODE" "$@"

# Assumed by Claude:
# - The link to the product's node_modules saves installing the same tools twice. It is not in Git.
