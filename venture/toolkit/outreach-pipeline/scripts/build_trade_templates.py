#!/usr/bin/env python3
"""Make the plumbing and electrical guide templates from the heating and air one.

Written by Claude, 8 December 2026. Usage: python3 build_trade_templates.py BASE_TEMPLATE.html OUT_DIR
Only four things change: the "For small ... companies" line, the spoken job, the answer
that came back, and the line under it. The answers are the real ones in guide-page/trade-runs.md.
"""
import os
import sys

FOR = '<p class="for">For small heating and air companies</p>'
EG_START = '<p class="eg">'
GOT_START = '<div class="got" style="margin-top:10px">'
GOT_END = '</li>\n</ol>'

def row(cells, cls=""):
    c = f' class="{cls}"' if cls else ""
    return f"<tr{c}>" + "".join(f"<td>{x}</td>" for x in cells) + "</tr>"

def got(head, rows, subtotal, notes, muted):
    thead = "<thead><tr>" + "".join(f"<th>{h}</th>" for h in head) + "</tr></thead>"
    body = "".join(row(r) for r in rows)
    lis = "".join(f"<li>{n}</li>" for n in notes)
    return (GOT_START.replace('class="got"', 'class="got w"') + f'<table class="q4">{thead}<tbody>{body}</tbody></table>'
            f'<p class="gt">{subtotal}</p><ul class="gn">{lis}</ul></div>\n'
            f'<p class="muted" style="margin-top:8px">{muted}</p>')

CSS = ('.got table.q4 th,.got table.q4 td{padding-right:0}'
       '.got table.q4 th:nth-child(n+2),.got table.q4 td:nth-child(n+2){text-align:right;white-space:nowrap;width:auto;padding-left:10px}'
       '.got table.q4 th:last-child,.got table.q4 td:last-child{width:auto}'
       '.got ul.gn{margin:8px 0 0;padding-left:20px}.got ul.gn li{margin:6px 0 0}'
       '@media (max-width:480px){.got.w{margin-left:-26px;padding:12px 10px}.got table.q4{font-size:12.5px}'
       '.got table.q4 th:nth-child(n+2),.got table.q4 td:nth-child(n+2){padding-left:7px}}')

TRADES = {
 "plumbing": dict(
   for_line="For small plumbing companies",
   eg='"miller job. fifty gallon gas water heater fourteen fifty. expansion tank one eighty-five. new gas flex line forty-five. two shutoff valves thirty-five each. drain pan sixty. haul away the old tank ninety. permit one ten. labor two guys, three hours each, one fifteen an hour. also a recirculation pump."',
   head=["Item", "Qty", "Unit Price", "Amount"],
   rows=[["50-gallon gas water heater", "1", "$1,450.00", "$1,450.00"],
         ["Expansion tank", "1", "$185.00", "$185.00"],
         ["New gas flex line", "1", "$45.00", "$45.00"],
         ["Shutoff valves", "2", "$35.00", "$70.00"],
         ["Drain pan", "1", "$60.00", "$60.00"],
         ["Haul away old tank", "1", "$90.00", "$90.00"],
         ["Permit", "1", "$110.00", "$110.00"],
         ["Labor (2 technicians x 3 hrs = 6 hrs)", "6 hrs", "$115.00/hr", "$690.00"],
         ["Recirculation pump", "1", "Price needed", "TBD"]],
   subtotal="Subtotal, excluding recirculation pump: $2,700.00",
   notes=["<strong>Recirculation pump:</strong> Your notes gave no price, so I left it blank rather than guess. Send me the pump price, and any extra labor for installing it, and I’ll finish the total.",
          "<strong>Labor rate:</strong> I read $115/hr as per person, so 6 total labor hours. If $115 is the combined crew rate, labor would be $345 and the subtotal $2,355."],
   muted="From a real answer by Claude on 8 December 2026, for a made-up job. No price was said for the recirculation pump, so it did not invent one."),
 "electrical": dict(
   for_line="For small electrical companies",
   eg='"cooper job. two hundred amp panel nine fifty. main breaker one sixty. ten new breakers eighteen each. ground rod and wire one forty. new meter base three twenty. patch the drywall one fifty. permit one seventy-five. labor two guys, five hours each, one ten an hour. also an ev charger outlet in the garage."',
   head=["Item", "Qty", "Unit price", "Amount"],
   rows=[["200 amp panel", "1", "$950.00", "$950.00"],
         ["Main breaker", "1", "$160.00", "$160.00"],
         ["New breakers", "10", "$18.00", "$180.00"],
         ["Ground rod and wire", "1", "$140.00", "$140.00"],
         ["New meter base", "1", "$320.00", "$320.00"],
         ["Drywall patch", "1", "$150.00", "$150.00"],
         ["Permit", "1", "$175.00", "$175.00"],
         ["Labor (2 workers × 5 hrs = 10 hrs)", "10 hrs", "$110.00/hr", "$1,100.00"],
         ["EV charger outlet in garage", "1", "Price needed", "TBD"]],
   subtotal="Subtotal (excluding EV charger outlet): $3,175.00",
   notes=["The EV charger outlet had no price in your notes, so I left it as TBD and kept it out of the total. Send me the price (and whether it includes extra labor or materials) and I’ll add it.",
          "I read “one ten an hour” as $110/hr per worker, so 2 workers × 5 hours each is 10 billable hours. If $110 is a combined crew rate, the labor line would be $550 instead."],
   muted="From a real answer by Claude on 8 December 2026, for a made-up job. No price was said for the EV charger outlet, so it did not invent one."),
}

def main():
    base_path, out_dir = sys.argv[1:]
    base = open(base_path, encoding="utf-8").read()
    for needle in (FOR, EG_START, GOT_START, "</style>"):
        assert base.count(needle) == 1, needle
    for trade, d in TRADES.items():
        t = base.replace(FOR, f'<p class="for">{d["for_line"]}</p>')
        i = t.index(EG_START); j = t.index("</p>", i)
        t = t[:i] + EG_START + d["eg"] + t[j:]
        i = t.index(GOT_START); j = t.index(GOT_END, i)
        t = t[:i] + got(d["head"], d["rows"], d["subtotal"], d["notes"], d["muted"]) + t[j:]
        t = t.replace("</style>", CSS + "\n</style>", 1)
        for bad in ("heat pump", "surge protector", "7 December 2026", "heating and air", "Ledger Desk", "mailto:", "@gmail"):
            assert bad not in t, (trade, bad)
        assert t.count(f"(say your company's name)") == 1 and t.count("<title>Say the job. Get the estimate typed up.</title>") == 1
        os.makedirs(out_dir, exist_ok=True)
        p = f"{out_dir}/template-{trade}.html"
        open(p, "w", encoding="utf-8").write(t)
        print(trade, len(t), p)

if __name__ == "__main__":
    main()
