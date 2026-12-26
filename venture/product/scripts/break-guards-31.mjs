// Step 31: breaks each guard on purpose, one at a time, in a throwaway copy of the product, and shows a test failing.
//   node scripts/break-guards-31.mjs > ../../step-31-keep-personal-data-in-its-place/evidence/guards-broken.txt
// The real files are never touched. It exits 1 if any broken guard went unnoticed, or if the unbroken copy fails.
import { spawn } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const W = { config: [], ext: ".test.ts" };
const N = { config: ["--config", "vitest.native.config.ts"], ext: ".node.ts" };
// what the guard stops | file | the guard | what it is replaced with | which tests must notice
const BREAKS = [
  ["a person's message is checked before it reaches the AI (phone)", "src/channels/handle.ts", [["quoted(words.text)]", "quoted(m.text)]"]], W, "privacy/planted"],
  ["a voice note's words are checked", "src/channels/handle.ts", [["doc.transcript = checked.text;", "doc.transcript = heard;"]], W, "privacy/planted"],
  ["a file's name is checked", "src/channels/handle.ts", [["(called?.ok && called.text)", "m.media.name"]], W, "privacy/planted"],
  ["the web chat sends only checked words", "src/privacy/chat.ts", [["requestId: input.requestId, text: words.text,", "requestId: input.requestId, text: input.text,"]], W, "privacy/planted"],
  ["what the person typed is kept with details hidden too", "src/privacy/chat.ts", [["{ typed: words.text }", "{ typed: input.typed }"]], W, "privacy/planted"],
  ["a text receipt is checked before the worker reads it", "src/draft/open.ts", [["const words = checked ? checked.text : raw;", "const words = raw;"]], W, "privacy/planted"],
  ["a kept answer is the checked one", "src/tools/index.ts", [["{ text: answer.text, by:", "{ text: args.answer, by:"]], W, "privacy/planted"],
  ["the reason kept with a moved line is the checked one", "src/tools/index.ts", [["{ ...args, answer: answer.text }", "args"]], W, "seven-tools"],
  ["feedback hides names", "src/tools/feedback.ts", [['("names_too", args.description)', '("typed", args.description)']], W, "privacy/planted"],
  ["our log prints an error's kind, never its words", "src/channels/routes.ts", [['console.warn("A channel message failed:", errorKind(e))', 'console.warn("A channel message failed:", String(e))']], W, "privacy/planted"],
  ["a stopped filter refuses", "src/privacy/clean.ts", [["      return { ok: false, say: FILTER_DOWN };\n    }\n  };", "      return { ok: true, text };\n    }\n  };"]], W, "privacy/planted"],
  ["no filter given at all refuses", "src/privacy/clean.ts", [["REFUSE_ALL: Clean = async () => ({ ok: false, say: FILTER_DOWN })", "REFUSE_ALL: Clean = async (_u, text) => ({ ok: true, text })"]], W, "privacy/planted"],
  ["a filter's error page is not read as nothing found", "src/privacy/filter.ts", [["if (!r?.ok) {", "if (r && !r.ok) return [];\n    if (!r) {"]], W, "privacy/planted"],
  ["a mark outside the text is not trusted", "src/privacy/filter.ts", [["s.end <= s.start || s.end > text.length", "false"]], W, "privacy/planted"],
  ["the filter's address must be on this computer", "src/privacy/filter.ts", [['if (u.protocol !== "http:" || !["127.0.0.1", "localhost"].includes(u.hostname))', "if (false)"]], W, "privacy/planted"],
  ["phone, email and account rules run beside the filter", "src/privacy/clean.ts", [["...fixedFormats(text), ", ""]], W, "privacy/planted"],
  ["a question that quotes a photo is checked before it is kept", "src/tools/question.ts", [["Object.assign(question, { [part]: checked.text });", ""]], W, "privacy/planted"],
  ["the app gives the web chat only through the check", "src/app.ts", [["chat: checkedChat(clean, chat),", "chat,"]], W, "privacy/planted"],
  ["a redirect is never followed", "src/privacy/filter.ts", [['redirect: "manual" as const, ', ""]], W, "privacy/planted"],
  ["a voice note is checked before anything is kept", "src/channels/handle.ts", [["    if (checked?.ok === false) {", "    await deps.keep(evidenceKey(caller.firmId, clientId, sha), got.bytes, mediaType);\n    if (checked?.ok === false) {"]], W, "privacy/planted"],
  ["an amount is never hidden", "src/privacy/clean.ts", [["cutsAmounts(text, [...streets(text), ...names, ...keepsAmounts(text, others)])", "[...streets(text), ...names, ...others]"]], W, "privacy/rules privacy/places-and-names"],
  ["a code from the client's chart is never hidden", "src/privacy/rules.ts", [["{5,18}(?", "{3,18}(?"]], W, "privacy/rules"],
  ["a document's lines keep their numbers", "src/privacy/mask.ts", [['${text.slice(s.start, s.end).replace(/[^\\r\\n]/g, "")}', ""]], W, "privacy/rules"],
  // 25 December 2026: the rules for addresses, codes, payees and business names.
  ["a street address the filter missed is hidden", "src/privacy/clean.ts", [["...streets(text), ", ""]], W, "privacy/places-and-names"],
  ["a gate code or a password the filter missed is hidden", "src/privacy/clean.ts", [["...codes(text), ", ""]], W, "privacy/places-and-names"],
  ["the rest of a half-hidden address is hidden", "src/privacy/clean.ts", [["{ ...s, end: Math.max(s.end, withoutCode(text, s.start, s.end + tail(text, s.end))) }", "s"]], W, "privacy/places-and-names"],
  ["the person paid on a bank line is hidden", "src/privacy/clean.ts", [["...payees(text, seen), ", ""]], W, "privacy/places-and-names"],
  ["a date of birth is hidden where names are", "src/privacy/clean.ts", [["...birthDates(text)", ""]], W, "privacy/places-and-names"],
  ["a half name is made whole", "src/privacy/names.ts", [["words < 4; words++", "words < 0; words++"]], W, "privacy/places-and-names"],
  ["a business is given back", "src/privacy/names.ts", [[" && !business(text, s, named, alone)", ""]], W, "privacy/places-and-names"],
  ["a card's number before a shop's name is not a house number", "src/privacy/places.ts", [['CARD_WORDS = "pos|debit|credit|card|checkcard|', 'CARD_WORDS = "']], W, "privacy/places-and-names"],
  ["parts for a door are not an address", "src/privacy/places.ts", [["\\\\d{3,6}${SP}${TURN}${NAME}{1,4}(?:${up(RARE)})", "\\\\d{1,6}${SP}${TURN}${NAME}{1,4}(?:${up(RARE)})"]], W, "privacy/places-and-names"],
  // After Codex's review of the same day.
  ["a family name that is also a trade (Mira Power) stays hidden", "src/privacy/names.ts", [["isAnyTrade.test(w) && !isFamilyToo.test(w)", "isAnyTrade.test(w)"]], W, "privacy/places-and-names"],
  ["after \"Customer:\" or \"ZELLE TO\" only a legal form makes a business", "src/privacy/names.ts", [["if (person) return false;", ""]], W, "privacy/places-and-names"],
  ["one mark over a person and a shop stays hidden", "src/privacy/names.ts", [["if (trade > 2 || words.slice(", "if (words.slice("], ["if (NO_FIRST_NAME.test(words[0]!)) return true;", "return true;"]], W, "privacy/places-and-names"],
  ["a shop and then a person in one mark stay hidden", "src/privacy/names.ts", [["!ENDING.test(w))) return false;", "!ENDING.test(w))) void 0;"]], W, "privacy/places-and-names"],
  ["Bill is a person unless it heads an invoice", "src/privacy/names.ts", [["/(?:^|\\n)[ \\t]{0,6}$/.test(text.slice(Math.max(0, s.start - 8), s.start)) && /^[ \\t]{1,6}to[ \\t]{0,6}(?::|\\r?\\n)/iu", "/^[ \\t]{1,6}to\\b/iu"]], W, "privacy/places-and-names"],
  ["an amount marked as a person stays", "src/privacy/rules.ts", [['if (s.label === "secret") return [s];', "return [s];"]], W, "privacy/places-and-names"],
  ["a check's or a bill's own number stays", "src/privacy/clean.ts", [["keepsReferences(text, seen.filter((s) => s.label !== \"private_person\"))", "seen.filter((s) => s.label !== \"private_person\")"]], W, "privacy/places-and-names"],
  ["a chart code on the line after an address stays", "src/privacy/places.ts", [["const ZIP = `(?:,?${SP}", "const ZIP = `(?:,?\\\\s{1,6}"], ["const TAIL = `${UNIT}?${TOWN}?`", "const TAIL = `${UNIT}?${TOWN}?${ZIP}?`"]], W, "privacy/places-and-names"],
  ["a number after \"Invoice:\" is not a house number", "src/privacy/places.ts", [["[:#=-]{0,2}", ""]], W, "privacy/places-and-names"],
  ["a date inside a reference stays", "src/privacy/names.ts", [["(?:[ \\t]{0,6}[:=][ \\t]{0,6}|[ \\t]{1,6}(?:-[ \\t]{1,6})?)(\\d{1,4}", "[ \\t]{0,6}[:=-]?[ \\t]{0,6}(\\d{1,4}"]], W, "privacy/places-and-names"],
  ["a supplier's number reads the same in its lesson", "src/privacy/places.ts", [["|lines that name ", ""]], W, "privacy/places-and-names"],
  // After Codex's second look: gaps of any width, and words the books need.
  ["an account number after a wide gap is hidden", "src/privacy/rules.ts", [["at < text.length && blank.test", "at < text.length && at - from < 20 && blank.test"], ["const past = (at: number) => {", "const past = (at: number) => { const from = at;"]], W, "privacy/places-and-names"],
  ["a chart code and an amount after \"account:\" stay", "src/privacy/rules.ts", [["if (!/^(?:\\d{5} \\d{1,4}|\\d{4} \\d{1,3})$/.test(text.slice(s.start, s.end))) out.push", "out.push"]], W, "privacy/places-and-names"],
  ["a customer after a wide gap is hidden and not taken for a business", "src/privacy/names.ts", [['while (text[at] === " " || text[at] === "\\t") at++; return at;', "return at;"]], W, "privacy/places-and-names"],
  ["a gate code after a wide gap is hidden", "src/privacy/places.ts", [["const s = squeezed(text);", "const s = { text, at: Array.from(text, (_, i) => i) };"]], W, "privacy/places-and-names"],
  ["500 dollars is not a code for a door", "src/privacy/places.ts", [["(?:dollars?|bucks|", "(?:zz|"]], W, "privacy/places-and-names"],
  ["a distributor paid by check stays", "src/privacy/names.ts", [["|distribution|distributing|distributors?|enterprises", ""]], W, "privacy/places-and-names"],
  ["a chart code on an address's own line stays", "src/privacy/places.ts", [["own && !own[1].test(m[3]!)", "false"]], W, "privacy/places-and-names"],
  ["a mistyped ZIP code in a sentence stays hidden", "src/privacy/places.ts", [["!/^[ \\t]{1,6}\\p{Lu}/u.test", "!/^[ \\t]{1,6}\\p{L}/u.test"]], W, "privacy/places-and-names"],
  // After the leads of the review that stopped half way.
  ["a hard space is read as a space", "src/privacy/clean.ts", [['given.replace(/[^\\S\\r\\n\\t ]/g, " ")', "given"]], W, "privacy/places-and-names"],
  ["after \"Owner:\" a trade alone makes no business", "src/privacy/names.ts", [["PERHAPS_ROLE, HEADING].flatMap", "PERHAPS_ROLE].flatMap"]], W, "privacy/places-and-names"],
  ["a number the line calls an account's stays hidden, whichever word stands nearer", "src/privacy/places.ts", [["if (PRIVATE_NUMBER.test(around(text, s))) return [s];", ""]], W, "privacy/places-and-names privacy/no-detail-comes-back"],
  ["a bill's number after a wide gap is not a house number", "src/privacy/places.ts", [["!afterBill(text, m.index) && ", ""]], W, "privacy/places-and-names"],
  ["an account called PIN-62100 does not stop a lesson", "src/privacy/places.ts", [["s.text.slice(Math.max(0, m.index - 9), m.index))) return [];", "s.text.slice(Math.max(0, m.index - 9), m.index))) void 0;"]], W, "privacy/places-and-names"],
  ["a maker of fasteners paid by check stays", "src/privacy/names.ts", [[" || (check && count > 0 && MADE_OR_SOLD.test(word))", ""]], W, "privacy/places-and-names"],
  ["an amount in another currency is no name", "src/privacy/rules.ts", [["|(?<=(?<!\\p{L})(?:USD|CAD|EUR|GBP|AUD))", ""]], W, "privacy/places-and-names"],
  ["no pattern is without a longest length", "src/privacy/places.ts", [["const OSP = \"[ \\\\t]{0,6}\"", "const OSP = \"[ \\\\t]*\""]], N, "privacy/slow-text"],
  ["a company that runs a payroll is not hidden as a person", "src/privacy/names.ts", [[" || NO_PERSON.test(word)", ""]], W, "privacy/places-and-names"],
  ["wages need two words of a name", "src/privacy/names.ts", [["[WAGES, 2, true]", "[WAGES, 1, true]"]], W, "privacy/places-and-names"],
  ["a check hides a name only when the filter saw part of it", "src/privacy/names.ts", [["[CHECK_TO, 2, false]", "[CHECK_TO, 2, true]"]], W, "privacy/places-and-names"],
  ["\"Payee:\" hides a name only when the filter saw part of it", "src/privacy/names.ts", [["[PERHAPS_ROLE, 1, false]", "[PERHAPS_ROLE, 1, true]"]], W, "privacy/places-and-names"],
  ["\"Received from\" hides a name only when the filter saw part of it", "src/privacy/names.ts", [["[PERHAPS_BY, 1, false]", "[PERHAPS_BY, 1, true]"]], W, "privacy/places-and-names"],
  ["a heading such as Employee Handbook stays", "src/privacy/names.ts", [["if (s && re === ON_RECEIPT && !NUMBER_UNDER.test(text.slice(s.end, s.end + 60))) continue;", ""]], W, "privacy/places-and-names"],
  ["a job title after the trade keeps the person hidden", "src/privacy/names.ts", [[" || TITLE.test(next)", ""]], W, "privacy/places-and-names"],
  ["a birth date marked with a name stays hidden", "src/privacy/rules.ts", [["const both = [...amounts, ...recent]", "const both = [...amounts, ...dates]"]], W, "privacy/places-and-names"],
  ["a phone's number marked as a phone is never let go", "src/privacy/places.ts", [["if (s.label === \"private_phone\" &&", "if (false &&"]], W, "privacy/places-and-names"],
  ["a word such as IS or CT is no street without a unit or a state", "src/privacy/places.ts", [["|Trfy|Tunl\"", "|Trfy|Tunl|Is|Pt|CT|SQ\""]], W, "privacy/places-and-names"],
  ["a shop's name before the number is no address", "src/privacy/places.ts", [["const SHOP_BEFORE = \"STOP|", "const SHOP_BEFORE = \"ZZ|"]], W, "privacy/places-and-names"],
  ["wifi alone is no password", "src/privacy/places.ts", [["wi-?fi(?=[ \\\\t]{0,6}(?:is\\\\b|[:=]|password|pass\\\\b|key|code|pw\\\\b))", "wi-?fi"]], W, "privacy/places-and-names"],
  ["a lockbox and a number is no code without is or a colon, nor an account called LOCKBOX-450", "src/privacy/places.ts", [["lock ?box(?:es)?(?=[ \\\\t]{0,6}(?:[^\\\\d\\\\s-]|-[ \\\\t]))", "lock ?box(?:es)?"]], W, "privacy/places-and-names"],
  ["an account called PIN-62100 is no code", "src/privacy/places.ts", [["pin(?!-\\\\d{5}(?!\\\\d))", "pin"]], W, "privacy/places-and-names"],
  ["a combination of two numbers is no code", "src/privacy/places.ts", [["combination(?![ \\\\t]{1,6}of\\\\b)", "combination"]], W, "privacy/places-and-names"],
  // After the last reading before the release: what the version before hid stays hidden.
  ["a person's name and a trade stays hidden (MIRA HOLLIS INSURANCE)", "src/privacy/names.ts", [["return trade === 0 && !alsoName && isTrade", "return !alsoName && isTrade"]], W, "privacy/places-and-names privacy/no-detail-comes-back"],
  ["DESERT ROSE CLEANING is given back", "src/privacy/names.ts", [["if (NO_FIRST_NAME.test(words[0]!)) return true;", ""]], W, "privacy/places-and-names"],
  ["after \"Owner:\" not even LLC makes a business", "src/privacy/names.ts", [["if (after(alone)) return false;", ""]], W, "privacy/places-and-names privacy/no-detail-comes-back"],
  ["a family name such as Card is not cut off a name", "src/privacy/names.ts", [["!(words.length > 1 && isPayFamily.test(words.at(-1)!.word))", "true"]], W, "privacy/places-and-names privacy/no-detail-comes-back"],
  ["a date beside a name is let go only as a statement's own", "src/privacy/rules.ts", [["const both = [...amounts, ...recent]", "const both = [...amounts, ...dates.filter((d) => /20[12]\\d$/.test(text.slice(d.start, d.end)))]"]], W, "privacy/places-and-names privacy/no-detail-comes-back"],
  ["a house number after \"Order:\" stays hidden", "src/privacy/places.ts", [["const number = CHECK_LINE.test(before(text, s.start)) &&", "const number = NAMED_NUMBER.test(before(text, s.start)) &&"]], W, "privacy/places-and-names privacy/no-detail-comes-back"],
  ["the street on a card purchase's line is the shop's", "src/privacy/places.ts", [[" && !onCardPurchase(text, m.index)", ""]], W, "privacy/places-and-names"],
  ["a chart code such as PIN:62100 does not stop a lesson", "src/privacy/places.ts", [["if (/ were filed to account", "if (/^$^/.test(text) && / were filed to account"]], W, "privacy/places-and-names learning/read-back"],
  ["Lockbox is 1200 in cash: an amount is no code", "src/privacy/places.ts", [["(?:in[ \\\\t]{1,6})?cash", "zzcash"]], W, "privacy/places-and-names"],
  ["PAYROLL BLUE ORCHID is a company", "src/privacy/names.ts", [["!(re === WAGES && NO_FIRST_NAME", "!(false && NO_FIRST_NAME"]], W, "privacy/places-and-names"],
  ["Employee Health Benefits is a heading", "src/privacy/names.ts", [["|id|benefits?)$", "|id)$"]], W, "privacy/places-and-names"],
];

const base = mkdtempSync(join(tmpdir(), "guards-31-"));
const skip = new Set(["node_modules", ".wrangler", ".dev.vars", ".cloudflare", "privacy-filter"]);
const lane = (n) => {
  const dir = join(base, `lane-${n}`);
  cpSync(root, dir, { recursive: true, filter: (p) => !skip.has(p.slice(root.length).split("/")[0]) && !p.endsWith("/node_modules") && !p.startsWith(join(root, "web/node_modules")) });
  symlinkSync(join(root, "node_modules"), join(dir, "node_modules"));
  return dir;
};
const run = (dir, kind, tests) =>
  new Promise((done) => {
    const p = spawn("npx", ["vitest", "run", ...kind.config, ...tests.split(" ").map((t) => `test/${t}${kind.ext}`)], { cwd: dir, env: { ...process.env, NO_COLOR: "1" } });
    let out = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (out += d));
    p.on("close", (code) => done({ code, out }));
  });
const failing = (out) => [...new Set([...out.matchAll(/^ FAIL {2}(.+)$/gm)].map((m) => m[1].split(" > ").slice(1).join(" > ").trim()))].filter(Boolean);

const LANES = 3;
const said = [];
let bad = 0;
try {
  const jobs = BREAKS.map((b, i) => ({ b, i }));
  await Promise.all(
    Array.from({ length: LANES }, async (_, n) => {
      const dir = lane(n);
      const mine = jobs.filter((_, i) => i % LANES === n);
      for (const kind of [W, N]) {
        const tests = [...new Set(mine.filter(({ b }) => b[3] === kind).flatMap(({ b }) => b[4].split(" ")))].join(" ");
        if (!tests) continue;
        const r = await run(dir, kind, tests);
        if (r.code !== 0) throw new Error(`The unbroken copy fails, so breaking it proves nothing:\n${r.out.slice(-3000)}`);
      }
      for (const { b, i } of mine) {
        const [what, file, pairs, kind, tests] = b;
        const guard = pairs[0][0];
        const path = join(dir, file);
        const was = readFileSync(path, "utf8");
        let text = was;
        for (const [g, broken] of pairs) {
          if (!text.includes(g)) throw new Error(`This guard is not in ${file} any more: ${g}`);
          text = text.replaceAll(g, broken);
        }
        writeFileSync(path, text);
        const r = await run(dir, kind, tests);
        writeFileSync(path, was);
        const seen = failing(r.out);
        if (!seen.length) bad += 1;
        said[i] = `${seen.length ? "NOTICED" : "MISSED "}  ${what}\n         broken: ${file}: ${guard.split("\n")[0].slice(0, 110)}\n${seen.length ? seen.map((s) => `         failing: ${s}`).join("\n") : `         ${r.out.slice(-600)}`}`;
      }
    }),
  );
  console.log(`Step 31: each guard broken on purpose, ${new Date().toISOString().slice(0, 16)}Z. The unbroken copy passed the same tests first.\n`);
  console.log(said.join("\n"));
  console.log(`\n${BREAKS.length - bad} of ${BREAKS.length} broken guards were noticed.`);
} finally {
  rmSync(base, { recursive: true, force: true });
}
process.exit(bad ? 1 : 0);
// Assumed by Claude: a guard counts as noticed when at least one named test fails while it is broken.
