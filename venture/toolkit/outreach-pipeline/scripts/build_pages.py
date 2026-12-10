#!/usr/bin/env python3
"""Make one estimate-guide page per firm from the generic template.

Written by Claude, 7 December 2026. Changed on 8 December 2026 so it takes the template
of any trade (heating and air, plumbing, electrical), not only heating and air. Changed on
10 December 2026 so the sender's first name is given when the pages are built: the templates
hold the slot {{SENDER_FIRST_NAME}} and no longer the founder's name (see fill_sender.py).

Usage: python3 build_pages.py TEMPLATE.html FIRMS.json OUT_DIR SENDER_FIRST_NAME

TEMPLATE.html is the template of the firm's own trade. Run the script once per trade, with
only that trade's firms in FIRMS.json: a plumber must not get the heating and air page.

FIRMS.json is a list of [tracker ID, sheet row, firm name]. It holds firm names, so it
is PRIVATE: keep it outside the repo. OUT_DIR and the manifest it writes are private too.

SENDER_FIRST_NAME is the first name the owner saw under the email. It goes into the line
"From ..., who wrote to you." The script stops, and writes no page, if it is missing or is
a placeholder, or if the template does not hold the slot exactly once.

Each page is the template with the firm's name in three places: the "Made for" line,
the sentence the owner says out loud, and the page title. Nothing else changes.
The page must never pitch our product: the script stops if it finds our name, an email
address or a mail link in a page.
"""
import html
import json
import os
import re
import sys

from fill_sender import fill_sender

# the line that names the trade, for example "For small plumbing companies"
A = re.compile(r'<p class="for">For small [a-z ]+ companies</p>')
B = "(say your company's name)"
T = "<title>Say the job. Get the estimate typed up.</title>"
BANNED = ("Ledger Desk", "ledgerdesk", "@gmail", "mailto:")


def main():
    if len(sys.argv) != 5:
        sys.exit("usage: build_pages.py TEMPLATE.html FIRMS.json OUT_DIR SENDER_FIRST_NAME")
    tpl_path, firms_path, out_dir, sender = sys.argv[1:]
    # the sender's name goes in first, so a missing name stops the run before any page is written
    tpl = fill_sender(open(tpl_path, encoding="utf-8").read(), sender)
    assert len(A.findall(tpl)) == 1, 'template must hold one "For small ... companies" line'
    for needle in (B, T):
        assert tpl.count(needle) == 1, f"template must hold this exactly once: {needle}"
    firms = json.load(open(firms_path, encoding="utf-8"))
    ids = [f[0] for f in firms]
    assert len(set(ids)) == len(ids), "an ID is listed twice"
    out = []
    for fid, row, name in firms:
        # the name as shown on the page: without a trailing LLC or Inc
        shown = re.sub(r",?\s+(LLC|Inc\.?|L\.L\.C\.)$", "", name).strip()
        assert shown, f"{fid}: empty name"
        e = html.escape(shown, quote=True)
        title = f"{shown}: say the job, get the estimate typed up"
        page = A.sub(lambda m: f'<p class="for">Made for {e}</p>', tpl)
        page = page.replace(B, e)
        page = page.replace(T, f"<title>{html.escape(title, quote=True)}</title>")
        assert not A.search(page) and "say your company" not in page
        assert page.count(e) >= 3, f"{fid}: name not in all three places"
        for bad in BANNED:
            assert bad not in page, f"{fid}: page contains {bad!r}"
        d = os.path.join(out_dir, fid)
        os.makedirs(d, exist_ok=True)
        p = os.path.join(d, "index.html")
        open(p, "w", encoding="utf-8").write(page)
        out.append({"id": fid, "row": row, "name": name, "shown": shown, "title": title, "path": os.path.abspath(p)})
    json.dump(out, open(os.path.join(out_dir, "manifest.json"), "w", encoding="utf-8"), indent=1)
    print(f"{len(out)} pages written to {out_dir} (private: names inside)")


if __name__ == "__main__":
    main()

# Assumed by Claude: None.
