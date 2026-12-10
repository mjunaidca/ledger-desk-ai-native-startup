#!/usr/bin/env python3
"""Put the sender's first name into a guide-page template.

Written by Claude, 10 December 2026, after the founder chose to keep his own first name
out of the email wording and the guide-page templates in this repo. Each template holds
the slot {{SENDER_FIRST_NAME}} exactly once, in the line "From ..., who wrote to you."
The name is given when a page is built, and the built page is private (it also holds a
firm's name), so the name is not written in any file here.

A page with the slot still open, or with a placeholder printed as the name, must never
be published. So this stops, and writes nothing, when the name is missing, is not a
plain name, or the template does not hold the slot exactly once.

Usage, for a page that is not built per firm (the practice page):

    python3 fill_sender.py TEMPLATE.html OUT.html SENDER_FIRST_NAME

Write OUT under out/ (ignored by Git) or outside the repo: it holds the name.
build_pages.py calls fill_sender() itself for the per-firm pages.
"""
import os
import re
import sys

SLOT = "{{SENDER_FIRST_NAME}}"
# a plain first name: letters, with a space, hyphen, apostrophe or dot inside it
PLAIN_NAME = re.compile(r"[A-Za-z][A-Za-z '.-]{0,39}")
# words that mean somebody passed the placeholder instead of the name
NOT_A_NAME = ("name", "sender", "founder", "placeholder", "todo")


def fill_sender(tpl, name):
    """Return the template with the slot filled. Stops on any doubt, before anything is written."""
    name = (name or "").strip()
    if not PLAIN_NAME.fullmatch(name) or any(w in name.lower().split() for w in NOT_A_NAME):
        sys.exit("the sender's first name is missing or is not a plain name (letters only, "
                 "not a placeholder): give it as the last argument")
    found = tpl.count(SLOT)
    if found != 1:
        sys.exit(f"the template must hold {SLOT} exactly once, and it holds it {found} times")
    page = tpl.replace(SLOT, name)
    if "SENDER_FIRST_NAME" in page:
        sys.exit("a sender slot is still open in the page")
    return page


def main():
    if len(sys.argv) != 4:
        sys.exit("usage: fill_sender.py TEMPLATE.html OUT.html SENDER_FIRST_NAME")
    tpl_path, out_path, name = sys.argv[1:]
    if os.path.abspath(tpl_path) == os.path.abspath(out_path):
        sys.exit("OUT.html is the template itself: the filled page must be a different file")
    page = fill_sender(open(tpl_path, encoding="utf-8").read(), name)
    open(out_path, "w", encoding="utf-8").write(page)
    print(f"page written to {out_path} (private: it holds the sender's name)")


if __name__ == "__main__":
    main()

# Assumed by Claude: a first name is at most 40 characters of letters, spaces, hyphens,
# apostrophes and dots; a name written in another script (not A to Z) would be refused.
