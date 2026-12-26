// The rules of 25 December 2026 that stand beside the filter: addresses, short codes, payees, half names and business names.
// Every person, business and place is invented. The filter here is a stand-in that marks exactly what each test says it saw.
import { describe, expect, it } from "vitest";
import { lessonSays } from "../../src/learning/dream";
import { hiddenIn } from "../../src/learning/read-back";
import { wordsOf } from "../../src/learning/words";
import { cleaner, type Use } from "../../src/privacy/clean";
import type { Label } from "../../src/privacy/mask";

const saw = (...marks: Array<[Label, string]>) => async (t: string) => marks.flatMap(([label, words]) => { const start = t.indexOf(words); return start < 0 ? [] : [{ label, start, end: start + words.length }]; });
const run = async (use: Use, text: string, ...marks: Array<[Label, string]>) => { const c = await cleaner(saw(...marks))(use, text); return c.ok ? c.text : c.say; };

describe("addresses the filter does not see", () => {
  it.each([
    ["He moved to 61 Pinnacle Row, send it there.", "He moved to [PRIVATE_ADDRESS], send it there."],
    ["We did the furnace at 4418 Larkmoor Ave, Tampa, FL 33601, $2,300.", "We did the furnace at [PRIVATE_ADDRESS], $2,300."],
    ["Go to 2750 Thistlewick Blvd Suite 12, Tempe, AZ 85281 tomorrow.", "Go to [PRIVATE_ADDRESS] tomorrow."],
    ["SHIP: PO Box 5519, Yuma, AZ 85364\nMOTOR 129.99", "SHIP: [PRIVATE_ADDRESS]\nMOTOR 129.99"],
    ["pick up at Rt 4 Box 210, Arcadia, FL", "pick up at [PRIVATE_ADDRESS]"],
    ["Bill to\n77 Quillfeather Ct\nMesa, AZ 85201\nFuel 40.00", "Bill to\n[PRIVATE_ADDRESS]\n\nFuel 40.00"],
    ["job at 88 pinnacle road is done", "job at [PRIVATE_ADDRESS] is done"],
    ["We were at 900 State Road 64 E, twice", "We were at [PRIVATE_ADDRESS], twice"],
  ])("%s", async (from, to) => { for (const use of ["typed", "question", "names_too"] as const) expect(await run(use, from)).toBe(to); });
  it("finishes an address the filter saw half of", async () => expect(await run("typed", "at Quill Yard 7, Mesa, AZ 85201 today", ["private_address", "Quill Yard 7"])).toBe("at [PRIVATE_ADDRESS] today"));
});
describe("short codes and passwords", () => {
  it.each([["gate code #2093", "gate code [SECRET]"], ["PIN for the shop card: 6620", "PIN for the shop card: [SECRET]"], ["wifi password is quartz_Lamp77.", "wifi password is [SECRET]."]])("%s", async (from, to) => expect(await run("typed", from)).toBe(to));
});
describe("what must stay, whatever the use", () => {
  it.each([
    // The harmless lesson that a release check stopped on 25 December 2026 (step 44).
    "Lines that name fuel sample stop were filed to account 62100 by the reviewer in 2026-08, 2026-09, 2026-10.",
    "2 Garage Door Springs", "Bought 3 Way Valve", "15 men worked 3 days on the road", "20 ft of drive belt", "7 Eleven", "2 PVC COURT",
    "account code 62100", "job code 4471", "password is wrong", "the wifi is down", "lockbox 45.00",
    "PAYROLL TAX -2204.10", "CHECK 1201 -75.00", "ZELLE TO DESERT ROSE CLEANING LLC -180.00", "Customer Refunds were high", "Technician hours are up",
    // Card lines, as banks write them: the number is the card's (step 44's made-up suppliers).
    "POS DEBIT 4417 SUNSET HARDWARE CENTER", "CHECKCARD 8820 VALLEY GLASS CENTER MESA AZ", "CHECKCARD 8820 MAIN STREET TIRE CENTER MESA AZ", "Invoice 2041 First Street job",
  ])("%s", async (t) => { for (const use of ["typed", "question", "names_too"] as const) expect(await run(use, t)).toBe(t); });
  it("an amount stays when the filter marks the word before it too, or only its front", async () => {
    const t = "TOTAL 994.18 and 2189.50";
    expect(await run("names_too", t, ["account_number", "TOTAL 994.18"], ["private_phone", "2189"])).toBe(t);
  });
});
describe("names, only where names are hidden", () => {
  it.each([
    ["ZELLE TO MARLO DENBY -150.00", "ZELLE TO [PRIVATE_PERSON] -150.00"],
    ["CHECK 1191 SOCORRO DE LA TORRE -640.00", "CHECK 1191 [PRIVATE_PERSON] -640.00"],
    ["Server: Kyle B\nTIP 5.00", "Server: [PRIVATE_PERSON]\nTIP 5.00"],
    ["Date of birth: 03/14/1986, paid 12/03/2026", "Date of birth: [PRIVATE_DATE], paid 12/03/2026"],
  ])("%s", async (from, to) => { expect(await run("names_too", from)).toBe(to); expect(await run("typed", from)).toBe(from); });
  it.each([
    ["Nguyen Thi Bao Tram sewed the covers", "Nguyen Thi Bao", "[PRIVATE_PERSON] sewed the covers"],
    ["paid danny furtado 200 cash", "danny", "paid [PRIVATE_PERSON] 200 cash"],
    ["ACH GUDRUN AAGAARD REFUND -88.00", "AAGAARD REFUND", "ACH [PRIVATE_PERSON] REFUND -88.00"],
  ])("a half name is made whole: %s", async (text, half, to) => expect(await run("names_too", text, ["private_person", half])).toBe(to));
  it.each([["Sunset Ridge Roofing wants $2,200", "Sunset Ridge"], ["POS GOLDEN OIL -61.02", "GOLDEN OIL"], ["ZELLE FEE -2.00", "ZELLE"]])("a business or a payment word is given back: %s", async (text, seen) => expect(await run("names_too", text, ["private_person", seen])).toBe(text));
  it("a person beside a business in one mark stays hidden", async () => expect(await run("names_too", "Ana Ruiz, Garcia Tile", ["private_person", "Ana Ruiz, Garcia Tile"])).toBe("[PRIVATE_PERSON]"));
});

// What Codex found on 25 December 2026, and what stood beside each finding.
describe("a person is never given back as a business", () => {
  it.each([
    ["Customer: Mira Power", "Mira Power", "Customer: [PRIVATE_PERSON]"],
    ["I paid Joe Steel $40.00", "Joe Steel", "I paid [PRIVATE_PERSON] $40.00"],
    ["ZELLE TO MIRA HOLLIS CLEANING -80.00", "MIRA HOLLIS", "ZELLE TO [PRIVATE_PERSON] CLEANING -80.00"],
    ["Sold to: Mira Hollis Heating repair", "Mira Hollis", "Sold to: [PRIVATE_PERSON] Heating repair"],
    ["Customer: Mira Fee", "Mira Fee", "Customer: [PRIVATE_PERSON]"],
    ["Ask Bill to call the shop", "Bill", "Ask [PRIVATE_PERSON] to call the shop"],
    ["Mira Hollis Insurance claim", "Mira Hollis", "[PRIVATE_PERSON] Insurance claim"],
    // One mark over a person and a business.
    ["paid Mira Hollis Cedar Supply", "Mira Hollis Cedar Supply", "paid [PRIVATE_PERSON]"],
    ["paid Mira Hollis at Supply", "Mira Hollis at Supply", "paid [PRIVATE_PERSON]"],
    ["Acme Roofing Mira Hollis came", "Acme Roofing Mira Hollis", "[PRIVATE_PERSON] came"],
  ])("%s", async (text, seen, to) => expect(await run("names_too", text, ["private_person", seen])).toBe(to));
  it.each([["ZELLE TO MIRA POWER -90.00", "ZELLE TO [PRIVATE_PERSON] -90.00"], ["Customer: Joe Steel", "Customer: [PRIVATE_PERSON]"]])("with no mark from the filter: %s", async (from, to) => expect(await run("names_too", from)).toBe(to));
  it.each([
    ["POS DEBIT 4417 DESERT POWER -90.00", "DESERT POWER"], ["CHECKCARD 8820 SUNSET HARDWARE CENTER", "SUNSET HARDWARE CENTER"],
    ["ZELLE TO DESERT ROSE CLEANING LLC -180.00", "DESERT ROSE"], ["Bill to:\nFuel 40.00", "Bill"],
  ])("still given back, because it is surely a business: %s", async (text, seen) => expect(await run("names_too", text, ["private_person", seen])).toBe(text));
});
describe("what the books need stays, whoever marks it", () => {
  it.each<[string, Label, string, string]>([
    ["paid $994.18 today", "private_person", "$994.18", "paid $994.18 today"],
    ["CASHIER MIRA 994.18", "private_person", "MIRA 994.18", "CASHIER [PRIVATE_PERSON] 994.18"],
    ["12/03/2026 ANN LEE -40.00", "private_person", "12/03/2026 ANN LEE", "12/03/2026 [PRIVATE_PERSON] -40.00"],
    ["TIE DOWN 24.99", "private_address", "TIE DOWN 24.99", "[PRIVATE_ADDRESS] 24.99"],
    ["CHECK 3015 -75.00", "private_address", "3015", "CHECK 3015 -75.00"],
    ["CHECK 5214 TAMPA FL", "private_address", "5214 TAMPA FL", "CHECK 5214 [PRIVATE_ADDRESS]"],
    ["SKU 77120094 FILTER", "account_number", "SKU 77120094", "SKU 77120094 FILTER"],
    ["CHECK 2214 HAYES MOTORS", "private_address", "CHECK 2214", "CHECK 2214 HAYES MOTORS"],
    ["CHECKCARD 3391 VALLEY HARDWARE", "account_number", "3391 VALLEY HARDWARE", "CHECKCARD 3391 VALLEY HARDWARE"],
    ["CHECKCARD 8820 DALE BROOK -20.00", "account_number", "8820 DALE BROOK", "CHECKCARD 8820 [PRIVATE_PERSON] -20.00"],
    ["Invoice: 4471902 paid", "account_number", "4471902", "Invoice: 4471902 paid"],
  ])("%s, marked as %s", async (text, label, seen, to) => expect(await run("names_too", text, [label, seen])).toBe(to));
  it.each([["Invoice 771900428836", "771900428836", "Invoice [ACCOUNT_NUMBER]"], ["account 77190042", "77190042", "account [ACCOUNT_NUMBER]"]])("a long number, or one that says it is an account, stays hidden: %s", async (text, seen, to) => expect(await run("names_too", text, ["account_number", seen])).toBe(to));
  it.each([
    ["Job at 12 Oak Rd\n62100 parts", "Job at [PRIVATE_ADDRESS]\n62100 parts"],
    ["12 Oak Rd\nGAS OR OIL 40.00", "[PRIVATE_ADDRESS]\nGAS OR OIL 40.00"],
    ["12 Oak Rd\nUNIT 2 MOTOR", "[PRIVATE_ADDRESS]\nUNIT 2 MOTOR"],
  ])("an address ends where its line does: %s", async (from, to) => { for (const use of ["typed", "question", "names_too"] as const) expect(await run(use, from)).toBe(to); });
  it.each([
    "Invoice: 2041 First Street", "Invoice: 2041 First Street Supply", "Invoice no. 2041 First Street", "PO #: 2041 First Street", "order 2041: First Street Supply", "20 First Street Supply",
    "20 Filters\nMesa, AZ 85201", "4 MOTOR 129.99\nTAMPA FL 33601", "REF DOB2026-12-25", "INV-DOB-2026-12-25", "wifi INV#4471 paid", "wifi 12/03 Cox",
  ])("%s", async (t) => { for (const use of ["typed", "question", "names_too"] as const) expect(await run(use, t)).toBe(t); });
});
describe("a supplier reads the same on its bank line, in a held-out case and in its lesson", () => {
  it.each(["365 CEDAR LANE", "4417 SUNSET ROAD", "1200 MAIN STREET", "88 PINNACLE COURT", "901 HARBOR DRIVE TIRE"])("%s", async (name) => {
    for (const line of [`CARD PURCHASE ${name}`, `POS DEBIT ${name}`, `Card purchase ${name.toLowerCase()} 2291`]) expect(await run("names_too", line)).toBe(line);
    expect(await hiddenIn(cleaner(saw()), lessonSays(wordsOf(name), "62100", ["2026-08", "2026-09"]))).toEqual([]);
  });
});

describe("a wide gap, as a PDF statement or a receipt's columns leave it", () => {
  const GAPS = [1, 2, 6, 7, 20, 21, 22, 40, 80, 500];
  it.each([["spaces", " "], ["tabs", "\t"], ["hard spaces", "\u00a0"], ["empty lines", "\n"]])("an account number is hidden after any number of %s", async (_what, blank) => {
    for (const n of GAPS) for (const use of ["typed", "question", "names_too"] as const) {
      const gap = blank.repeat(n);
      expect(await run(use, `Account number:${gap}12345678`), `${use}, ${n}`).toBe(`Account number:${gap}[ACCOUNT_NUMBER]`);
      expect(await run(use, `Acct${gap}no.${gap}ending in${gap}:${gap}4455 667 788 paid`), `${use}, ${n}, in parts`).toBe(`Acct${gap}no.${gap}ending in${gap}:${gap}[ACCOUNT_NUMBER] paid`);
    }
  });
  it("a chart code and an amount stay after one", async () => { for (const n of GAPS) { const line = `account:${" ".repeat(n)}51000 450`; expect(await run("typed", line)).toBe(line); } });
  it("a gate code and a password are hidden, whatever the filter took them for", async () => {
    for (const blank of [" ", "\t"]) for (const n of GAPS) {
      const gap = blank.repeat(n);
      expect(await run("typed", `alarm code:${gap}1811`, ["private_address", "1811"]), `${n}`).toBe(`alarm code:${gap}[SECRET]`);
      expect(await run("typed", `wifi password${gap}is${gap}quartz_Lamp77 ok`), `${n}`).toBe(`wifi password${gap}is${gap}[SECRET] ok`);
    }
  });
  it("a person after \"Customer:\" is not taken for a business because of it", async () => {
    for (const blank of [" ", "\t"]) for (const n of GAPS) {
      const gap = blank.repeat(n);
      expect(await run("names_too", `Customer:${gap}Mira Hollis Plumbing`, ["private_person", "Mira Hollis"]), `marked, ${n}`).not.toContain("Mira Hollis");
      expect(await run("names_too", `Customer:${gap}Mira Hollis`), `not marked, ${n}`).toBe(`Customer:${gap}[PRIVATE_PERSON]`);
    }
  });
});
describe("words the books need, from the second review", () => {
  it.each([
    "The lockbox is 500 dollars", "The lockbox is 500 bucks", "The safe code is 1200 USD", "file it under LOCKBOX-62100", "file it under LOCKBOX-4471",
    "CHECK 2214 NORTHSTAR DISTRIBUTION -75.00", "CHECK 2215 HARLOW QUILL DISTRIBUTORS -75.00", "CHECK 2216 QUILL HARLOW ENTERPRISES -75.00",
  ])("%s", async (line) => { for (const use of ["typed", "names_too"] as const) expect(await run(use, line)).toBe(line); });
  it("a lockbox code is still hidden", async () => { for (const line of ["the lockbox is 5004", "lockbox: 4471", "lockbox - 4471", "lockbox code 4471"]) expect(await run("typed", line)).toBe(line.replace(/\d+/, "[SECRET]")); });
  it("a chart code on an address's own line stays, and a ZIP code does not", async () => {
    expect(await run("names_too", "12 Cedar Lane, Tempe AZ 62100 PARTS")).toBe("[PRIVATE_ADDRESS] 62100 PARTS");
    expect(await run("typed", "12 Cedar Lane, Tempe AZ 62100 PARTS", ["private_address", "12 Cedar Lane"])).toBe("[PRIVATE_ADDRESS] 62100 PARTS");
    expect(await run("typed", "PO Box 5519, Yuma, AZ 62100 FUEL")).toBe("[PRIVATE_ADDRESS] 62100 FUEL");
    // The state's own ZIP code, or any number that nothing follows, belongs to the address.
    for (const zip of ["AZ 85281", "TX 88510", "TX 75001", "NY 10001", "FL 33601-1234"]) expect(await run("typed", `12 Cedar Lane, Tempe ${zip} PARTS`)).toBe("[PRIVATE_ADDRESS] PARTS");
    expect(await run("typed", "12 Cedar Lane, Tempe AZ 62100, call first")).toBe("[PRIVATE_ADDRESS], call first");
    expect(await run("typed", "job at 12 Cedar Lane, Tempe AZ 62100 is done")).toBe("job at [PRIVATE_ADDRESS] is done");
  });
});

describe("leads from the review that stopped half way", () => {
  it.each([
    ["Mira Hollis Roofing starts Monday", "Mira Hollis Roofing"], ["Mira Hollis Roofing is on Tuesday", "Mira Hollis Roofing"],
    ["Tell Mira Hollis Roofing starts Monday", "Mira Hollis Roofing"], ["Mira Hollis Insurance claim came in", "Mira Hollis Insurance"], ["Mira Hollis Plumbing called about the leak", "Mira Hollis Plumbing"],
    ["Owner: Mira Hollis Plumbing", "Mira Hollis"], ["Tenant: Mira Hollis Plumbing", "Mira Hollis Plumbing"], ["Paid to: Mira Hollis Plumbing 40.00", "Mira Hollis"], ["Mira Hollis Roofing starts Monday", "Mira Hollis"],
  ])("a person whose job is named next stays hidden: %s, marked %s", async (line, marked) => expect(await run("names_too", line, ["private_person", marked])).not.toContain("Hollis"));
  it("a shop in a sentence is still given back", async () => { for (const line of ["Sunset Ridge Roofing wants $2,200", "SUNSET RIDGE ROOFING -75.00", "Did Sunset Hardware refund the $20.00?", "Pay Fletcher Doyle Roofing LLC on Monday", "Sunset Hardware LLC starts Monday"]) expect(await run("names_too", line, ["private_person", line.match(/Sunset Hardware|Fletcher Doyle Roofing|Sunset Ridge/i)![0]])).toBe(line); });
  it("a hard space, as a PDF leaves it, is read as a space", async () => {
    for (const h of ["\u00a0", "\u202f", "\u2003", "\u3000"]) {
      expect(await run("names_too", `Customer:${h}Mira${h}Hollis${h}Plumbing`, ["private_person", `Mira${h}Hollis`])).toBe(`Customer:${h}[PRIVATE_PERSON]${h}Plumbing`);
      expect(await run("typed", `Go to 61${h}Pinnacle${h}Row, twice`)).toBe(`Go to [PRIVATE_ADDRESS], twice`);
      expect(await run("typed", `gate code${h}is${h}4471`)).toBe(`gate code${h}is${h}[SECRET]`);
      expect(await run("names_too", `ZELLE${h}TO${h}MIRA${h}HOLLIS${h}-75.00`)).toBe(`ZELLE${h}TO${h}[PRIVATE_PERSON]${h}-75.00`);
    }
  });
  it("a number after \"Invoice:\" stays hidden when the line says it is an account's", async () => {
    for (const line of ["Invoice: 12345678 account number on file", "Invoice 12345678 is her account number", "Ref 12345678 (acct)"]) expect(await run("names_too", line, ["account_number", "12345678"])).not.toContain("12345678");
    expect(await run("names_too", "Invoice: 12345678\nAccount: 62100", ["account_number", "12345678"])).toBe("Invoice: 12345678\nAccount: 62100");
  });
  it("a bare house number the filter saw stays hidden after a word for a place", async () => { for (const line of ["Deliver to house 482731", "She lives at 4418", "Address: 4418", "Drop it at unit 4418"]) expect(await run("typed", line, ["private_address", line.match(/\d+/)![0]])).toBe(line.replace(/\d+/, "[PRIVATE_ADDRESS]")); });
  it.each(["CHECK 2214 NORTHSTAR FASTENERS -75.00", "Lockbox is 500 CAD", "Invoice:        2041 First Street", "CHECK                      2041 First Street", "Lines that name quillworks were filed to account PIN-62100 by the reviewer in 2026-08."])("what the books need stays: %s", async (line) => { for (const use of ["typed", "names_too"] as const) expect(await run(use, line)).toBe(line); });
  it("an account called PIN-62100 is no reason to stop a lesson, and a PIN is still hidden", async () => {
    expect(await run("names_too", lessonSays(["quillworks"], "PIN-4471", ["2026-08"]))).toContain("account PIN-4471");
    const lesson = lessonSays(["quillworks"], "PIN-62100", ["2026-08"]);
    expect(lesson).toContain("account PIN-62100");
    expect(await run("names_too", lesson)).toBe(lesson);
    for (const line of ["PIN-4471", "the account PIN is 4471", "account pin 4471"]) expect(await run("typed", line)).toBe(line.replace("4471", "[SECRET]"));
  });
  it("an amount in another currency is not taken out by a name's mark", async () => expect(await run("names_too", "USD500.00 paid", ["private_person", "500.00"])).toBe("USD500.00 paid"));
});

describe("a second reading: what the rules took from the books", () => {
  it.each([
    "PAYROLL GUSTO -3200.00", "PAYROLL ADP -3200.00", "PAYROLL PAYCHEX -3200.00", "PAYROLL INTUIT -3200.00", "DIRECT DEP GUSTO 0412", "ZELLE GUSTO -40.00",
    "CHECK 1206 BEST BUY -88.00", "CHECK 1207 LIBERTY MUTUAL -88.00", "Payee: Verizon", "Customer: Verizon", "Received from Verizon",
    "Employee Handbook", "Customer Agreement", "Technician Checklist", "Payroll Policy", "Direct Deposit Authorization Form", "Payroll Report does not load", "PAYROLL POLICY MANUAL", "Employee: Handbook",
    "PAYROLL BRIGHTWAGE 0412", "Technician Safety Rules", "CHECK 2214 CASA DEL SOL FASTENERS -75.00", "CHECK 2214 CASA DEL SOL DISTRIBUTING -75.00",
  ])("nothing is hidden: %s", async (line) => expect(await run("names_too", line)).toBe(line));
  it.each([
    "COX WIFI -80.00", "NETGEAR WIFI AX3000 -80.00", "wifi is $80/month", "the wifi is AT&T, 80 a month", "file it under WIFI-62100", "the password reset is $80/month",
    "WHY 2026 PAYROLL IS HIGH", "MOVE 62100 FUEL IS WRONG", "2026 Revenue Est 45,000", "2 PRIMER PT 14.50", "100 WIRE NUTS CT 8.99", "20 SHINGLE SQ 45.00", "1 Belt Drive 45.00",
    "2 Garage Door Springs, Cables, Labor $450", "paid 300 small claims court fee", "a combination of 1200 and 800", "lockbox 1200", "file it under LOCKBOX-450", "file it under PIN-62100", "KWIK STOP 365 CEDAR LANE",
  ])("nothing is hidden, whatever the use: %s", async (line) => { for (const use of ["typed", "question", "names_too"] as const) expect(await run(use, line)).toBe(line); });
  it("what those rules are for is still hidden", async () => {
    for (const [line, piece] of [["PAYROLL BRITTANY COLE -900.00", "BRITTANY COLE"], ["VENMO BRITTANY -40.00", "BRITTANY"], ["Cashier: Brittany", "Brittany"], ["Employee: Mira Hollis", "Mira Hollis"]] as const) expect(await run("names_too", line), line).not.toContain(piece);
    for (const [line, to] of [["wifi is quartz_Lamp77", "wifi is [SECRET]"], ["wifi: Lamp77quartz", "wifi: [SECRET]"], ["the lockbox is 1200", "the lockbox is [SECRET]"], ["safe combination 1200", "safe combination [SECRET]"], ["go to 88 Quill Ct", "go to [PRIVATE_ADDRESS]"], ["88 QUILL CT, MESA, AZ 85201", "[PRIVATE_ADDRESS]"], ["job at 88 quill court", "job at [PRIVATE_ADDRESS]"], ["12 Harlow Pt, Mesa, AZ 85201", "[PRIVATE_ADDRESS]"]] as const) expect(await run("typed", line)).toBe(to);
  });
  it.each(["Contact Mira Hollis Office Manager for help", "Thanks, Mira Hollis Construction Manager", "Mira Hollis Insurance Agent", "Mira Hollis Marketing Director", "MIRA HOLLIS CONSTRUCTION MANAGER", "Mira Hollis Mobile 602-555-0142", "Mira Hollis Travel 220.00", "ACH MIRA HOLLIS INSURANCE -120.00"])("a person stays hidden before a job title or an everyday word: %s", async (line) => expect(await run("names_too", line, ["private_person", /Mira Hollis/i.exec(line)![0]])).not.toMatch(/hollis/i));
  it("what the filter marked is not given back without a reason", async () => {
    expect(await run("names_too", "Mira Hollis 03/14/1986", ["private_person", "Mira Hollis 03/14/1986"])).toBe("[PRIVATE_PERSON]");
    expect(await run("names_too", "Mira Hollis 03/14/2026", ["private_person", "Mira Hollis 03/14/2026"])).toBe("[PRIVATE_PERSON]");
    for (const line of ["The code is 4963", "zip 85201", "meet at 4418"]) expect(await run("typed", line, ["private_address", /\d+/.exec(line)![0]])).toBe(line.replace(/\d+/, "[PRIVATE_ADDRESS]"));
    expect(await run("typed", "CHECK 4418", ["private_address", "4418"])).toBe("CHECK 4418");
    expect(await run("names_too", "order 555-0142", ["private_phone", "555-0142"])).toBe("order [PRIVATE_PHONE]");
  });
  it("a lesson about a payroll company still finds its line", async () => { const c = await cleaner(saw())("names_too", "PAYROLL GUSTO 0412"); expect(c.ok && wordsOf(c.text)).toContain("gusto"); });
});

// Codex's last reading, 26 December 2026. Where hiding a person and keeping a word for the books pull apart, hiding wins.
describe("the last reading before the release", () => {
  it.each([
    ["Bank account on this invoice: 12345678", "account_number", "12345678", "Bank account on this invoice: [ACCOUNT_NUMBER]"],
    ["Bank account:\nInvoice 12345678", "account_number", "12345678", "Bank account:\nInvoice [ACCOUNT_NUMBER]"],
    ["Cell on this order: 6025550142", "private_phone", "6025550142", "Cell on this order: [PRIVATE_PHONE]"],
    ["ACH MIRA HOLLIS INSURANCE -120.00", "private_person", "MIRA HOLLIS INSURANCE", "ACH [PRIVATE_PERSON] -120.00"],
    ["ACH MIRA HOLLIS INSURANCE -120.00", "private_person", "MIRA HOLLIS", "ACH [PRIVATE_PERSON] INSURANCE -120.00"],
    ["ACH MIRA HOLLIS INSURANCE -120.00", "private_person", "HOLLIS INSURANCE", "ACH MIRA [PRIVATE_PERSON] -120.00"],
    ["CARD PURCHASE DANA STEEL", "private_person", "DANA STEEL", "CARD PURCHASE [PRIVATE_PERSON]"],
    ["Owner: Priya Nair LLC", "private_person", "Priya Nair LLC", "Owner: [PRIVATE_PERSON]"],
    ["Emma Hollis 04/02/2019", "private_person", "Emma Hollis 04/02/2019", "[PRIVATE_PERSON]"],
    ["Order: 61 Wexcombe", "private_address", "61 Wexcombe", "Order: [PRIVATE_ADDRESS]"],
    ["Did we pay Michael Card?", "private_person", "Card", "Did we pay Michael [PRIVATE_PERSON]?"],
    // A first word that is nobody's first name gives a business back, but not where the line says that a person comes next.
    ["Customer: Golden Doyle Roofing", "private_person", "Golden Doyle Roofing", "Customer: [PRIVATE_PERSON]"],
    ["Contact: Golden Doyle Roofing", "private_person", "Golden Doyle Roofing", "Contact: [PRIVATE_PERSON]"],
    ["Golden Doyle Construction Manager", "private_person", "Golden Doyle", "[PRIVATE_PERSON] Construction Manager"],
    ["ACH DESERT ROOFING MIRA HOLLIS", "private_person", "DESERT ROOFING MIRA HOLLIS", "ACH [PRIVATE_PERSON]"],
  ] as Array<[string, Label, string, string]>)("%s, marked as %s on %s", async (text, label, piece, to) => expect(await run("names_too", text, [label, piece])).toBe(to));
  it.each(["Lockbox is 1200 in cash", "CARD PURCHASE NORTHSTAR 142 CEDAR LANE", "PAYROLL BLUE ORCHID", "Employee Health Benefits\n2026 Edition", "Employee Health Benefits\nPremium 40.00", "DEBIT 4417 SUNSET HARDWARE CENTER", "Move it to account PIN-6210", "ACH DESERT ROSE CLEANING -40.00"])(
    "nothing is hidden: %s", async (line) => { for (const use of ["typed", "question", "names_too"] as const) expect(await run(use, line, ["private_person", "DESERT ROSE CLEANING"])).toBe(line); });
  it("a card purchase's place is still hidden when the filter marks it", async () => expect(await run("typed", "CARD PURCHASE NORTHSTAR 142 CEDAR LANE", ["private_address", "142 CEDAR LANE"])).toBe("CARD PURCHASE NORTHSTAR [PRIVATE_ADDRESS]"));
  it("a lesson passes however the client's chart writes its code, and the same words elsewhere are a code", async () => {
    for (const code of ["PIN:62100", "PIN:4471", "LOCKBOX: 62100", "PASSCODE/62100", "PIN 62100", "62100"]) expect(await hiddenIn(cleaner(saw()), lessonSays(["quillworks"], code, ["2026-08"])), code).toEqual([]);
    expect(await run("typed", "PIN:62100")).toBe("PIN:[SECRET]");
    expect(await run("typed", "The door's PIN:4471 is new")).toBe("The door's PIN:[SECRET] is new");
  });
});

// Assumed by Claude:
// - None.
