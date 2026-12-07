#!/usr/bin/env python3
"""Mark discovery-tracker rows as sent by email, or undo it. Edits the file in place.

Written by Claude, 7 December 2026. It works on tracker IDs only: no name, no address.

Usage:
  python3 mark_sent.py TRACKER.csv sent YYYY-MM-DD H-0NN [H-0NN ...]
  python3 mark_sent.py TRACKER.csv revert OLD_CHANNEL OLD_VARIANT H-0NN [H-0NN ...]

"sent" sets channel=email, variant=guide, status=sent, first_sent_date, touches=1.
It prints the old row first: keep that line, because "revert" needs the old channel
and variant to put the row back exactly.

Rule this script exists for: the tracker row is marked BEFORE the email is sent, and
put back with "revert" if the send fails. Never restore the tracker with a git command:
other work adds rows to the same file.
"""
import datetime as dt
import os
import subprocess
import sys

FIELDS = 19  # interview_id ... touches
CHANNEL, VARIANT, STATUS, DATE, TOUCHES = 9, 10, 11, 12, 18


def die(msg):
    print("STOPPED, nothing written: " + msg)
    sys.exit(1)


def main():
    if len(sys.argv) < 5:
        die("usage: mark_sent.py TRACKER.csv sent YYYY-MM-DD ID... | revert OLD_CHANNEL OLD_VARIANT ID...")
    path, mode = sys.argv[1], sys.argv[2]
    if mode == "sent":
        day, ids = sys.argv[3], sys.argv[4:]
        try:
            dt.date.fromisoformat(day)
        except ValueError:
            die(f'"{day}" is not a date like 2026-12-08')
    elif mode == "revert":
        if len(sys.argv) < 6:
            die("revert needs OLD_CHANNEL OLD_VARIANT and at least one ID")
        old_channel, old_variant, ids = sys.argv[3], sys.argv[4], sys.argv[5:]
    else:
        die(f'unknown mode "{mode}"')
    if len(set(ids)) != len(ids):
        die("the same ID is given twice")

    lines = open(path, encoding="utf-8").read().split("\n")
    changed = []
    for i in ids:
        hits = [n for n, l in enumerate(lines) if l.startswith(i + ",")]
        if len(hits) != 1:
            die(f"{i}: found {len(hits)} rows, need exactly 1 (a firm in the sheet with no tracker row must be added first)")
        f = lines[hits[0]].split(",")
        if len(f) != FIELDS:
            die(f"{i}: row has {len(f)} fields, expected {FIELDS}")
        old = ",".join(f)
        if mode == "sent":
            if not (f[STATUS] == "listed" and f[DATE] == "" and f[TOUCHES] == "0"):
                die(f"{i}: not a fresh listed row (status {f[STATUS]}, date '{f[DATE]}', touches {f[TOUCHES]})")
            f[CHANNEL], f[VARIANT], f[STATUS], f[DATE], f[TOUCHES] = "email", "guide", "sent", day, "1"
        else:
            if not (f[STATUS] == "sent" and f[CHANNEL] == "email" and f[TOUCHES] == "1"):
                die(f"{i}: not a row this script marked (status {f[STATUS]}, channel {f[CHANNEL]}, touches {f[TOUCHES]})")
            f[CHANNEL], f[VARIANT], f[STATUS], f[DATE], f[TOUCHES] = old_channel, old_variant, "listed", "", "0"
        changed.append((hits[0], old, ",".join(f)))

    for n, old, new in changed:  # nothing is written unless every ID passed its checks
        lines[n] = new
        print("was: " + old)
        print("now: " + new)
    open(path, "w", encoding="utf-8").write("\n".join(lines))

    check = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "discovery-tracker-check", "check.mjs")
    if os.path.exists(check):
        r = subprocess.run(["node", check, path], capture_output=True, text=True)
        print((r.stdout.strip() + " " + r.stderr.strip()).strip(), "| checker exit", r.returncode)
        sys.exit(r.returncode)
    print("checker not found beside this script: run the tracker check by hand")


if __name__ == "__main__":
    main()
