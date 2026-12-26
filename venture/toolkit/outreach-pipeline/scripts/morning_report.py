#!/usr/bin/env python3
"""Morning outreach report (step 12). Read-only: prints counts from the tracker CSV.
Usage: python3 -I morning_report.py TRACKER.csv YYYY-MM-DD [number_of_INT_files]
Written with Claude, my developer, on 7 December 2026. It prints tracker IDs and counts only.
Changed on 11 December 2026 (step 12), with Claude, my developer: warm-introduction rows
(channel warm_intro) are left out of the outreach counts and shown on their own line, and
the number of held rows of every kind is compared with the number of interview files (test_morning_report.py).
Changed on 26 December 2026 (step 12): held talks whose first contact was never recorded (channel unknown)
are left out in the same way, on a line of their own."""
import csv, sys, datetime as dt, collections

AFTER_SENT = {"sent","replied_no","replied_yes","answered_full","answered_partial","booked","held","no_show","opted_out"}
REPLIED = AFTER_SENT - {"sent"}
COUNTED = {"booked","held","no_show","answered_full"}   # outreach.md, "What counts toward step 7's 5"
DEADLINE = dt.date(2026,12,19)
SEND_DAYS = [dt.date(2026,12,d) for d in (7,8,9,10,11)]

def workdays_between(a, b):
    n, d = 0, a
    while d < b:
        d += dt.timedelta(days=1)
        if d.weekday() < 5: n += 1
    return n

def main():
    path, today = sys.argv[1], dt.date.fromisoformat(sys.argv[2])
    ints = int(sys.argv[3]) if len(sys.argv) > 3 else None
    rows = list(csv.DictReader(open(path, newline="")))
    errors, good, warm, unrecorded = [], [], [], []
    for r in rows:
        if r.get("channel") == "warm_intro":  # met through someone I know, not outreach: no first_sent_date by rule
            warm.append(r); continue
        if r.get("channel") == "unknown":  # a held talk; how I met the person was never recorded
            unrecorded.append(r); continue
        st, d = r["status"], r["first_sent_date"].strip()
        if st in AFTER_SENT and not d:
            errors.append(f'{r["interview_id"]}: status {st} but no first_sent_date (left out of every count)'); continue
        if st == "listed" and d:
            errors.append(f'{r["interview_id"]}: listed but has a first_sent_date (left out of every count)'); continue
        if d:
            try: dt.date.fromisoformat(d)
            except ValueError:
                errors.append(f'{r["interview_id"]}: unreadable date "{d}" (left out of every count)'); continue
        good.append(r)
    hv = [r for r in good if r["profile"] == "hvac_owner"]
    sent = [r for r in hv if r["status"] in AFTER_SENT]
    by = collections.Counter(r["status"] for r in hv)
    replied = [r for r in sent if r["status"] in REPLIED]
    counted = [r for r in sent if r["status"] in COUNTED]
    held = by["held"]
    print(f"Tracker rows: {len(rows)} ({len(hv)} heating and air owners usable, {len(errors)} with errors)")
    print(f"First messages sent: {len(sent)} of 200   | still listed: {by['listed']}")
    print(f"Touches so far: {sum(int(r['touches'] or 0) for r in sent)}")
    print(f"Replies: {len(replied)}   | counted toward the kill rule: {len(counted)} (rule: fewer than 5 from 200 by 19 Dec means switch)")
    print(f"Calls: booked {by['booked']}, held {held} of 10, no-show {by['no_show']}   | days left to 19 Dec: {(DEADLINE - today).days}")
    per_day = collections.Counter(r["first_sent_date"] for r in sent)
    for d in SEND_DAYS:
        if d < today and per_day[d.isoformat()] < 40:
            print(f"FLAG: {d.strftime('%a %d %b')} had {per_day[d.isoformat()]} first messages, under 40")
    fu1 = [r["interview_id"] for r in sent if r["status"]=="sent" and int(r["follow_ups"] or 0)==0 and workdays_between(dt.date.fromisoformat(r["first_sent_date"]), today) >= 2]
    fu2 = [r["interview_id"] for r in sent if r["status"]=="sent" and int(r["follow_ups"] or 0)==1 and workdays_between(dt.date.fromisoformat(r["first_sent_date"]), today) >= 5]
    print(f"Follow-up 1 due: {len(fu1)}" + (f" ({fu1[0]} to {fu1[-1]})" if fu1 else ""))
    print(f"Follow-up 2 due: {len(fu2)}" + (f" ({fu2[0]} to {fu2[-1]})" if fu2 else ""))
    today_calls = [r["interview_id"] for r in hv if r["status"]=="booked" and r["booked_date"].strip()==today.isoformat()]
    print("Calls booked for today: " + (", ".join(today_calls) if today_calls else "none"))
    if warm:
        print(f"Warm introductions, left out of the counts above: {len(warm)} ({sum(r['status'] == 'held' for r in warm)} held)")
    if unrecorded:
        print(f"How we met not recorded, left out of the counts above: {len(unrecorded)} ({sum(r['status'] == 'held' for r in unrecorded)} held)")
    all_held = sum(r["status"] == "held" for r in rows)  # every held talk has an interview file, whatever its profile or channel
    if ints is not None and all_held != ints:
        print(f"FLAG: {all_held} held rows but {ints} interview files")
    for e in errors: print("ERROR: " + e)

if __name__ == "__main__":
    main()
