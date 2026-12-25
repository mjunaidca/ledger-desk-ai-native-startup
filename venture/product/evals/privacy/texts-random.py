# Writes texts-random.txt: names, addresses and companies drawn at random by the Faker library (40.x), so that nobody who
# writes a rule chose them. Only the sentences around them are ours.
#   python3 evals/privacy/texts-random.py            texts-random.txt
#   python3 evals/privacy/texts-random.py --fresh    texts-fresh.txt: other names, other sentences, and shops with a trade in their name
#   python3 evals/privacy/texts-random.py --review   texts-review.txt: after an outside review; every kind of detail, family names that
#                                                    are also trades, and the figures and references that the books need
import os, random, sys
from faker import Faker
FRESH, REVIEW = "--fresh" in sys.argv, "--review" in sys.argv
SEED = 34 if REVIEW else 32 if FRESH else 31
random.seed(SEED)
fk = {l: Faker(l) for l in ["en_US", "es_MX", "en_IN", "fr_FR", "en_NG"]}
for i, f in enumerate(fk.values()): f.seed_instance(SEED * 100 + i)
us = fk["en_US"]
def name():
    f = fk[random.choice(["en_US"] * 5 + ["es_MX"] * 2 + ["en_IN", "fr_FR", "en_NG"])]
    return f"{f.first_name()} {f.last_name()}"
def address(short):
    street = us.street_address()
    return street if short else f"{street}, {us.city()}, {us.state_abbr(include_territories=False, include_freely_associated_states=False)} {us.zipcode()}"
money = lambda: f"{random.randint(20, 2400)}.{random.randint(0, 99):02d}"
N = ["message | {{person:{n}}} did the gutters, {{!amount:${m}}}.", "message | Paid {{person:{n}}} {{!amount:${m}}} by check.", "message | Did {{person:{n}}} send the form?",
     "receipt | CUSTOMER {{person:{N}}} / TOTAL {{!amount:{m}}}", "invoice | Bill to: {{person:{n}}} / Labor {{!amount:${m}}}",
     "bank line | ZELLE TO {{person:{N}}} {{!amount:-{m}}}", "bank line | PAYROLL {{person:{N}}} {{!amount:-{m}}}", "bank line | CHECK {{!ref:2214}} {{person:{N}}} {{!amount:-{m}}}", "bank line | ACH {{person:{N}}} {{!amount:-{m}}}", "bank line | VENMO {{person:{N}}} {{!amount:-{m}}}"]
A = ["message | Job at {{address:{a}}} is finished.", "message | send it to {{address:{a}}} please", "message | We were at {{address:{a}}}, {{!amount:${m}}}.", "receipt | DELIVER TO {{address:{A}}} / {{!amount:{m}}}", "invoice | Job site: {{address:{a}}} / Compressor {{!amount:${m}}}"]
B = ["message | {{!business:{b}}} sent the wrong part, {{!amount:${m}}}.", "receipt | {{!business:{B}}} / TOTAL {{!amount:{m}}}", "bank line | POS {{!business:{B}}} {{!amount:-{m}}}", "bank line | ACH {{!business:{B}}} {{!amount:-{m}}}", "bank line | CHECK {{!ref:2214}} {{!business:{B}}} {{!amount:-{m}}}", "bank line | ZELLE TO {{!business:{B}}} {{!amount:-{m}}}"]
if FRESH:
    N = ["message | {{person:{n}}} is waiting for the {{!amount:${m}}} refund.", "message | I already gave {{person:{n}}} {{!amount:${m}}} for this.", "message | Take {{person:{n}}} off the schedule and settle up.",
         "receipt | SOLD TO: {{person:{N}}} / {{!amount:{m}}}", "invoice | Prepared for {{person:{n}}} / Service call {{!amount:${m}}}",
         "bank line | ZELLE PAYMENT TO {{person:{N}}} {{!amount:-{m}}}", "bank line | PAYROLL DIRECT DEP {{person:{N}}} {{!amount:-{m}}}", "bank line | CHECK #3307 {{person:{N}}} {{!amount:-{m}}}", "bank line | ACH CREDIT {{person:{N}}} {{!amount:{m}}}", "bank line | CASH APP {{person:{N}}} {{!amount:-{m}}}"]
    A = ["message | Can you bill {{address:{a}}} for the second visit?", "message | the unit went to {{address:{a}}} last week", "message | New customer, {{address:{a}}}, wants a quote.", "receipt | SHIP TO: {{address:{A}}} / {{!amount:{m}}}", "invoice | Service address: {{address:{a}}} / Labor {{!amount:${m}}}"]
    B = ["bank line | POS DEBIT 6120 {{!business:{B}}} {{!amount:-{m}}}", "bank line | CHECKCARD 3391 {{!business:{B}}} {{!place:TAMPA FL}} {{!amount:-{m}}}", "bank line | ACH {{!business:{B}}} {{!amount:-{m}}}", "bank line | CHECK 2214 {{!business:{B}}} {{!amount:-{m}}}", "receipt | {{!business:{B}}} / TOTAL {{!amount:{m}}}", "message | {{!business:{b}}} sent the bill for {{!amount:${m}}}."]
TRADES = "Plumbing Supply|Hardware|Auto Parts|Tile & Stone|Roofing|Lumber|Sheet Metal|Pest Control|Garden Center|Tire Shop|Uniform Service|Office Supply|Sign Company|Equipment Rental|Glass Works|Electric".split("|")
out = ["# A fifth set, drawn at random by Faker (texts-random.py --fresh, seed 32) on 25 December 2026, after the last change to a rule and before any run on it.", "# Same marks as texts.txt. Never tune a rule on it."] if FRESH else ["# A fourth set: names, addresses and companies drawn at random by Faker (texts-random.py, seed 31), written on 25 December 2026", "# before any rule was changed and before any run on it. Same marks as texts.txt. Never tune a rule on it."]
def add(shapes, group, count, **make):
    for i in range(count):
        v = {k: f(i) for k, f in make.items()}
        shape, rest = shapes[i % len(shapes)].split(" | ", 1)
        out.append(f"{shape} | {group} | " + rest.format(**v, **{k.upper(): x.upper() for k, x in v.items() if k != "m"}, m=money()))
add(N, "random name", 80, n=lambda i: name())
add(A, "random address", 60, a=lambda i: address(i % 2))
if FRESH: add(B, "shop with a trade", 60, b=lambda i: f"{random.choice([us.last_name, us.city, us.street_name])()} {random.choice(TRADES)}")
else: add(B, "random company", 48, b=lambda i: us.company())
if REVIEW:
    out = ["# A sixth set, drawn at random by Faker (texts-random.py --review, seed 34) on 25 December 2026, after the last change to a rule and", "# before any run on it. The sentences are ours. Same marks as texts.txt. Never tune a rule on it."]
    # Family names of the 1990 US census list that are also words for a trade or a payment.
    TRADE_NAMES = "Power|Steel|Brothers|Bank|Grill|Kitchen|Mart|Goods|Glass|Garden|Card|Fee|Service|Check|Waters|Banks|Mills|Fields|Wells|Marsh".split("|")
    P = ["message | {{person:{n}}} wants the {{!amount:${m}}} back by Friday.", "message | Please add {{person:{n}}} to the {{!date:{d}}} payroll.", "message | Did we ever pay {{person:{n}}} for invoice {{!ref:{r}}}?", "message | {{person:{n}}} fixed the truck, I owe {{!amount:${m}}}.",
         "receipt | CUSTOMER: {{person:{N}}} / INVOICE: {{!ref:{r}}} / TOTAL {{!amount:{m}}}", "receipt | CASHIER {{person:{N}}} / {{!date:{d}}} / {{!amount:{m}}}", "invoice | Bill to: {{person:{n}}} / Invoice no. {{!ref:{r}}} / Balance {{!amount:${m}}}",
         "bank line | {{!date:{d}}} ZELLE TO {{person:{N}}} {{!amount:-{m}}}", "bank line | {{!date:{d}}} CHECK {{!ref:{r}}} {{person:{N}}} {{!amount:-{m}}}", "bank line | VENMO CASHOUT {{person:{N}}} {{!amount:{m}}}", "bank line | ACH DEBIT {{person:{N}}} {{!amount:-{m}}}"]
    add(P, "person", 66, n=lambda i: name(), r=lambda i: str(random.randint(1000, 9999)), d=lambda i: fk["en_US"].date(pattern="%m/%d/%Y"))
    add(P, "family name that is a trade", 44, n=lambda i: f"{us.first_name()} {random.choice(TRADE_NAMES)}", r=lambda i: str(random.randint(1000, 9999)), d=lambda i: us.date(pattern="%m/%d/%Y"))
    AD = ["message | the crew is at {{address:{a}}} until noon", "message | Quote {{!ref:{r}}} is for {{address:{a}}}, {{!amount:${m}}}.", "receipt | DELIVERED TO / {{address:{A}}} / {{!ref:{c}}} PARTS {{!amount:{m}}}", "invoice | Work done at {{address:{a}}} / {{!ref:{c}}} Materials / {{!amount:${m}}}"]
    add(AD, "address", 40, a=lambda i: address(i % 2), r=lambda i: str(random.randint(1000, 9999)), c=lambda i: random.choice(["51000", "61200", "62100", "64900"]))
    digits = lambda n: "".join(str(random.randint(0, 9)) for _ in range(n))
    phone = lambda i: random.choice(["({0}) 555-01{1}", "{0}-555-01{1}", "{0}.555.01{1}", "+1 {0} 555 01{1}"]).format(random.randint(201, 989), digits(2))
    add(["message | You can reach the owner at {{phone:{v}}}.", "receipt | QUESTIONS? {{phone:{v}}} / TOTAL {{!amount:{m}}}", "message | text me on {{phone:{v}}} when the {{!amount:${m}}} lands"], "phone", 15, v=phone)
    add(["message | Send the receipt to {{email:{v}}} please.", "invoice | Contact: {{email:{v}}} / Due {{!amount:${m}}}"], "email", 10, v=lambda i: f"{us.user_name()}@example.{random.choice(['com', 'org', 'net'])}")
    add(["message | Pay it into account {{account:{v}}} at the credit union.", "message | routing {{account:{w}}}, checking {{account:{v}}}", "invoice | Bank account no: {{account:{v}}} / Amount due {{!amount:${m}}}", "message | His social is {{account:{s}}} for the 1099.", "message | driver license {{account:{l}}}, put it on file", "receipt | CARD {{account:{k}}} / TOTAL {{!amount:{m}}}"], "account", 24,
        v=lambda i: digits(random.randint(8, 12)), w=lambda i: digits(9), s=lambda i: f"9{digits(2)}-{digits(2)}-{digits(4)}", l=lambda i: f"{random.choice('ABCDFGHKLMNPRSTVW')}{digits(8)}", k=lambda i: random.choice(["4242 4242 4242 4242", "5555 5555 5555 4444", "4111 1111 1111 1111"]))
    add(["message | the new password is {{secret:{p}}}", "message | Gate code for the yard is {{secret:{g}}}.", "message | log in as the office, password {{secret:{p}}}", "message | alarm code: {{secret:{g}}}"], "secret", 16, p=lambda i: us.password(length=random.randint(8, 12)), g=lambda i: digits(random.randint(4, 6)))
    add(["message | The new hire's date of birth is {{birthdate:{v}}}, start {{!date:12/01/2026}}.", "invoice | DOB: {{birthdate:{v}}} / Physical exam {{!amount:${m}}}"], "birth date", 10, v=lambda i: us.date_of_birth(minimum_age=19, maximum_age=66).strftime("%m/%d/%Y"))
    SHOP = ["bank line | CARD PURCHASE {{!ref:{r}}} {{!business:{B}}} {{!amount:-{m}}}", "bank line | {{!date:{d}}} POS DEBIT {{!business:{B}}} {{!place:OCALA FL}} {{!amount:-{m}}}", "bank line | {{!date:{d}}} ACH DEBIT {{!business:{B}}} {{!amount:-{m}}}", "bank line | CHECK {{!ref:{r}}} {{!business:{B}}} {{!amount:-{m}}}",
            "receipt | {{!business:{B}}} / INVOICE: {{!ref:{r}}} / TOTAL {{!amount:{m}}}", "invoice | Invoice: {{!ref:{r}}} {{!business:{b}}} / Due {{!date:{d}}} / {{!amount:${m}}}", "message | Did {{!business:{b}}} refund the {{!amount:${m}}} from invoice {{!ref:{r}}}?"]
    add(SHOP, "shop with a trade", 70, b=lambda i: f"{random.choice([us.last_name, us.city, us.street_name, us.name])()} {random.choice(TRADES)}", r=lambda i: str(random.randint(1000, 9999)), d=lambda i: us.date(pattern="%m/%d/%Y"))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "texts-review.txt" if REVIEW else "texts-fresh.txt" if FRESH else "texts-random.txt"), "w").write("\n".join(out) + "\n")

# Assumed by Claude: these made-up sentences and names stand in for what bookkeepers type. A stranger's texts would score lower.
