#!/bin/zsh
# Puts one secret from your clipboard into the git-ignored .prod-secrets.env, shows none of it, and empties the
# clipboard. The next production deploy (docs/deploy.md) uploads it. Works from Claude Code's "!" line:
#   zsh scripts/prod-add-secret.sh FIRM_OWNERS          clipboard: the emails that may open a firm, comma separated
#   zsh scripts/prod-add-secret.sh ANTHROPIC_API_KEY    clipboard: the key (starts sk-ant-)
# The same way step 20 added the key to staging (step-20 evidence, stage-08h, "Second deploy").
# Only these two names. A value already there is replaced. Prints counts only, never the value.
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
FILE=.prod-secrets.env
NAME="$1"
if [[ "$NAME" != "FIRM_OWNERS" && "$NAME" != "ANTHROPIC_API_KEY" ]]; then echo "Give FIRM_OWNERS or ANTHROPIC_API_KEY. Nothing was changed."; exit 1; fi
if ! git check-ignore -q "$FILE"; then echo "$FILE is not git-ignored. Nothing was changed."; exit 1; fi
VALUE=$(pbpaste | tr -d '\r\n' | sed -E -e 's/^[[:space:]]+//' -e 's/[[:space:]]+$//')
printf '' | pbcopy
if [[ -z "$VALUE" ]]; then echo "The clipboard is empty. Nothing was changed."; exit 1; fi
if [[ "$NAME" == "ANTHROPIC_API_KEY" && "$VALUE" != sk-ant-* ]]; then echo "That does not look like an Anthropic key (it should start sk-ant-). Nothing was changed."; unset VALUE; exit 1; fi
if [[ "$NAME" == "FIRM_OWNERS" ]]; then
  BAD=$(print -r -- "$VALUE" | tr ',' '\n' | sed -E 's/^[[:space:]]+|[[:space:]]+$//g' | grep -c -v -E '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')
  if [[ "$BAD" != "0" ]]; then echo "FIRM_OWNERS must be email addresses separated by commas; $BAD part(s) are not. Nothing was changed."; unset VALUE; exit 1; fi
fi
touch "$FILE" && chmod 600 "$FILE"
grep -v "^$NAME=" "$FILE" > "$FILE.tmp"; printf '%s=%s\n' "$NAME" "$VALUE" >> "$FILE.tmp"; mv "$FILE.tmp" "$FILE"; chmod 600 "$FILE"
if [[ "$NAME" == "FIRM_OWNERS" ]]; then
  N=$(print -r -- "$VALUE" | tr ',' '\n' | grep -c .)
  T=$(print -r -- "$VALUE" | tr ',' '\n' | grep -c '@example\.test')
  echo "Saved FIRM_OWNERS: $N email(s), $T of them made-up @example.test ones."
else
  echo "Saved ANTHROPIC_API_KEY (${#VALUE} characters, starts sk-ant-)."
fi
unset VALUE
echo "Names in $FILE now: $(cut -d= -f1 "$FILE" | tr '\n' ' ')"
echo "The clipboard is empty. Tell Claude: it redeploys production with your yes."
