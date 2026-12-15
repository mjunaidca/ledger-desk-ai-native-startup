#!/bin/zsh
# Puts the connection string in your clipboard into the git-ignored .dev.vars as DATABASE_URL, and shows none of it.
#   zsh scripts/dev-url-from-clipboard.sh
# Use it after resetting a database password. It refuses anything that is not the dev branch's "ledger_desk"
# database as ledger_desk_owner, and changes nothing then.
cd "$(dirname "$0")/.." || exit 1
git check-ignore -q .dev.vars || { echo ".dev.vars is not ignored by Git. Nothing was changed."; exit 1; }
pbpaste | node -e '
const fs = require("node:fs");
const url = fs.readFileSync(0, "utf8").trim().replace(/^psql\s+/, "").replace(/^["\x27]|["\x27]$/g, "");
const stop = (why) => { console.log(why + " Nothing was changed."); process.exit(1); };
let u;
try { u = new URL(url); } catch { stop("The clipboard does not hold a connection string."); }
if (!/^postgres(ql)?:$/.test(u.protocol) || /\s/.test(url)) stop("The clipboard does not hold a connection string.");
if (!u.password || u.password.includes("*")) stop("The connection string has no password in it. Press Show password before copying.");
if (u.pathname !== "/ledger_desk") stop("That is the database " + JSON.stringify(u.pathname.slice(1)) + ", not ledger_desk.");
if (u.username !== "ledger_desk_owner") stop("That is the role " + JSON.stringify(u.username) + ", not ledger_desk_owner.");
const lines = fs.readFileSync(".dev.vars", "utf8").split("\n");
const at = lines.findIndex((l) => l.startsWith("DATABASE_URL="));
if (at < 0) stop(".dev.vars has no DATABASE_URL line.");
const old = new URL(lines[at].slice("DATABASE_URL=".length).replace(/^"|"$/g, ""));
const base = (h) => h.replace("-pooler", "");
if (base(old.hostname) !== base(u.hostname)) stop("That is another branch or project than the one in .dev.vars.");
const same = old.password === u.password;
lines[at] = "DATABASE_URL=\"" + url + "\"";
fs.writeFileSync(".dev.vars", lines.join("\n"), { mode: 0o600 });
console.log(same ? "Saved, but the password is the same as before. Was it reset?" : "Saved the new connection string for ledger_desk. The password is different from before.");
'

# Assumed by Claude:
# - DATABASE_URL in .dev.vars already points at the dev branch, so a different host is a mistake.
