#!/bin/zsh
# Step 46: marks our own firm on PRODUCTION as "not a customer" and names it as ours, in one go. Only the founder runs this,
# in the Mac's Terminal, after copying production's owner connection string from Neon. It must run from venture/product.
#   zsh ../../step-46-the-company-runs-on-workers/evidence/name-our-firm-on-production.sh <firm ID>
# The ID is the one that the founder's own browser showed when they made the firm. A name proves nothing, because anybody may
# open a firm and call it what they like. The name is only compared: when it differs, nothing is written.
# It shows the firm and writes nothing until the founder types: ours
setopt PIPE_FAIL
FIRM="$1"
NAME="${LD_OUR_FIRM:-Ledger Desk, our own company}"
stop() { unset OWNER_URL; echo "$1"; exit 1; }
[[ "$FIRM" =~ "^[A-Za-z0-9_-]{1,64}$" ]] || stop "Give the firm's ID from the browser. Nothing was written."
[[ -f scripts/founder-marks.sh && -f scripts/name-our-firm.mjs ]] || stop "Run this from venture/product. Nothing was written."
export OWNER_URL=$(pbpaste | tr -d '\r' | sed -E -e 's/^[[:space:]]*psql[[:space:]]+//' -e "s/^[\"']//" -e "s/[\"'][[:space:]]*$//" -e 's/[[:space:]]+$//')
# The string is not left in the clipboard.
printf '' | pbcopy
[[ "$OWNER_URL" == postgres* ]] || stop "The clipboard holds no connection string. Copy it from Neon and run this again. Nothing was written."
LIST=$(zsh scripts/founder-marks.sh list) || stop "The firms could not be read. Nothing was written."
# Only the first line says which database it is; a firm's name further down could say anything.
[[ "${LIST%%$'\n'*}" == "Branch: br-"*", production." ]] || stop "This is not production's database. Nothing was written."
# A line is: the ID, two spaces, the name, and its marks. The ID must be there once.
FOUND=$(print -r -- "$LIST" | awk -v id="$FIRM" 'index($0, id "  ") == 1')
unset LIST
[[ -n "$FOUND" ]] || stop "Production has no firm with that ID. Nothing was written."
[[ "$FOUND" != *$'\n'* ]] || stop "That ID is in the list more than once. Nothing was written."
# The rest of the line, without the marks that founder-marks.sh adds.
SHOWN=$(print -r -- "${FOUND#"$FIRM  "}" | sed -E 's/(  \[(student or friend|rehearsal)\])+$//')
[[ "$SHOWN" == "$NAME" ]] || { print -r -- "The firm with that ID is called: $SHOWN"; stop "That is not the name of our own firm. Nothing was written."; }
print -r -- "Production, the firm's ID and name: $FOUND"
echo "The ID must be the one that your browser showed when you made the firm."
read -r "SAID?Is this our own company, and not a customer? Type ours, then press Enter: "
[[ "$SAID" == "ours" ]] || stop "Nothing was written."
zsh scripts/founder-marks.sh rehearsal "$FIRM" || stop "The mark may be missing, and the firm was not named. Run this again."
unset OWNER_URL
node scripts/name-our-firm.mjs production "$FIRM" || exit 1
echo "Done. Send this line back: our firm is $FIRM"

# Assumed by Claude: the founder read the ID in their own browser, signed in as themselves.
