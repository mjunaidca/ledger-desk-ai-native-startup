#!/bin/zsh
# Makes the two random secrets the step 20 staging Worker needs, in a git-ignored file, without showing them:
#   BETTER_AUTH_SECRET  signs sign-in sessions (changing it signs everyone out)
#   LINK_SECRET         signs approval links (changing it voids every open link)
# Run it yourself, or let Claude run it on your Mac:  zsh scripts/staging-secrets.sh
# The file is read by the deploy (`npx cf deploy --mode staging --secrets-file .staging-secrets.env`).
# A value already in the file is kept, never replaced. The Anthropic key is NOT made here: you add it
# from your clipboard with the one line in this step's NOTES, after the first deploy.
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
FILE=.staging-secrets.env
if ! git check-ignore -q "$FILE"; then echo "$FILE is not git-ignored. Nothing was written."; exit 1; fi
umask 077
touch "$FILE"
chmod 600 "$FILE"
for NAME in BETTER_AUTH_SECRET LINK_SECRET; do
  if grep -q "^$NAME=" "$FILE"; then
    echo "$NAME: already in $FILE, kept."
  else
    VALUE=$(openssl rand -base64 48 | tr -d '/+=\n' | cut -c1-48)
    if [[ ${#VALUE} -lt 32 ]]; then echo "Could not make $NAME. Nothing more was written."; exit 1; fi
    printf '%s=%s\n' "$NAME" "$VALUE" >> "$FILE"
    unset VALUE
    echo "$NAME: made (48 characters), written to $FILE, not shown."
  fi
done
echo "Names in $FILE now:"
cut -d= -f1 "$FILE" | sed 's/^/  /'

# Assumed by Claude:
# - 48 random letters and digits are enough for both (the app refuses fewer than 32).
# - Cloudflare keeps a secret on later versions once a deploy has uploaded it, so the file is needed only when a value changes.
