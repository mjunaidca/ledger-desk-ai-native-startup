#!/bin/zsh
# Step 46: marks our own firm on PRODUCTION as "not a customer" and names it as ours, in one go. Only the founder runs this,
# in the Mac's Terminal, after copying production's owner connection string from Neon. It must run from venture/product.
#   zsh ../../step-46-the-company-runs-on-workers/evidence/name-our-firm-on-production.sh
# It finds the firm by its exact name, shows it, and writes nothing until the founder types: ours
setopt PIPE_FAIL
NAME="${LD_OUR_FIRM:-Ledger Desk, our own company}"
stop() { unset OWNER_URL; echo "$1"; exit 1; }
[[ -f scripts/founder-marks.sh && -f scripts/name-our-firm.mjs ]] || stop "Run this from venture/product. Nothing was written."
export OWNER_URL=$(pbpaste | tr -d '\r' | sed -E -e 's/^[[:space:]]*psql[[:space:]]+//' -e "s/^[\"']//" -e "s/[\"'][[:space:]]*$//" -e 's/[[:space:]]+$//')
# The string is not left in the clipboard.
printf '' | pbcopy
[[ "$OWNER_URL" == postgres* ]] || stop "The clipboard holds no connection string. Copy it from Neon and run this again. Nothing was written."
LIST=$(zsh scripts/founder-marks.sh list) || stop "The firms could not be read. Nothing was written."
[[ "$LIST" == *", production."* ]] || stop "This is not production's database. Nothing was written."
# A line is: the ID, two spaces, the name, and its marks. Only the exact name counts, and it must be there once.
FOUND=$(print -r -- "$LIST" | awk -v name="$NAME" '{ i = index($0, "  "); if (!i) next; rest = substr($0, i + 2); sub(/(  \[[^]]*\])+$/, "", rest); if (rest == name) print substr($0, 1, i - 1) }')
unset LIST
[[ -n "$FOUND" ]] || stop "There is no firm named \"$NAME\". Nothing was written."
[[ "$FOUND" != *$'\n'* ]] || stop "More than one firm has that name. Nothing was written."
echo "Production: $NAME, $FOUND"
read -r "SAID?Is this our own company, and not a customer? Type ours, then press Enter: "
[[ "$SAID" == "ours" ]] || stop "Nothing was written."
zsh scripts/founder-marks.sh rehearsal "$FOUND" || stop "The mark may be missing, and the firm was not named. Run this again."
unset OWNER_URL
node scripts/name-our-firm.mjs production "$FOUND" || exit 1
echo "Done. Send this line back: our firm is $FOUND"

# Assumed by Claude: the founder named the firm exactly as in production-steps.md, or puts another name in LD_OUR_FIRM.
