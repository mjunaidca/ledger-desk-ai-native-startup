// Step 51: does every path to a client's books go through the door (src/dsor/door.ts)?
// A Vite plugin that runs with the product's own tests and changes nothing in the product. Each adapter that can reach
// the books is wrapped as it loads. Every call to it then says which file of the product asked, read from the call
// stack. Asked by the door is right. Asked by any other file of src/ is a way round it.
const FACTORIES = {
  "src/dsor/adapters/fake.ts": "buildFakeAdapter",
  "src/dsor/adapters/spreadsheet-export.ts": "buildSpreadsheetExportAdapter",
  "src/dsor/adapters/native-postgres.ts": "nativeLedgerAdapter",
  "src/dsor/adapters/quickbooks-online.ts": "quickbooksOnlineAdapter",
};
// A month's worker has no books of its own in tests: each call crosses to the firm's coordinator, which passes it on.
// The stack stops at that crossing, so the worker's side is watched too, under the name "month's worker".
const CROSSING = "src/worker/dev-world.ts";
const PASSES_ON = /=> (facade\(books, .*\)) as DevState\["books"\];/g;
const WATCH = `
const __asks = new Set(["trialBalance", "ledgerLines", "agingList", "postEntry", "findByKey", "attachDocument", "whichBooks"]);
function __watch(books, from = "") {
  const seen = (globalThis.__doorSeen ??= new Set());
  return new Proxy(books, {
    get(t, p, r) {
      const f = Reflect.get(t, p, r);
      if (typeof f !== "function" || !__asks.has(p)) return f;
      return (...a) => {
        const before = Error.stackTraceLimit;
        Error.stackTraceLimit = 80;
        const files = [...new Error().stack.matchAll(/\\/(src|test|evals)\\/([\\w./-]+?\\.(?:ts|tsx|mjs))/g)].map((m) => m[1] + "/" + m[2]);
        Error.stackTraceLimit = before;
        // An adapter's own file, and the made-up world that only passes a call on, are not who asked.
        const asked = files.find((x) => !x.startsWith("src/dsor/adapters") && x !== "src/worker/dev-world.ts") ?? "nobody we can name";
        // Who asked the door: the first file past it.
        const past = asked === "src/dsor/door.ts" ? files.slice(files.lastIndexOf(asked) + 1).find((x) => !x.startsWith("src/dsor/")) ?? "not on the stack" : "-";
        const line = "DOORWATCH|" + from + books.name + "|" + String(p) + "|" + asked + "|" + past;
        if (!seen.has(line)) { seen.add(line); console.log(line); }
        return Reflect.apply(f, t, a);
      };
    },
  });
}
`;
export const watchTheBooks = () => ({
  name: "watch-the-books",
  enforce: "pre",
  transform(code, id) {
    // A test that reads a file as text gets the text as it is.
    if (/[?&]raw\b/.test(id)) return null;
    if (id.split("?")[0].endsWith(`/${CROSSING}`)) {
      if ([...code.matchAll(PASSES_ON)].length !== 1) throw new Error(`${CROSSING} no longer passes the books on as it did`);
      return { code: `${code.replace(PASSES_ON, `=> __watch($1 as never, "month's worker, ") as DevState["books"];`)}\n// @ts-nocheck\n${WATCH}`, map: null };
    }
    const file = Object.keys(FACTORIES).find((f) => id.split("?")[0].endsWith(`/${f}`));
    if (!file) return null;
    const name = FACTORIES[file];
    const head = `export function ${name}(`;
    if (code.split(head).length !== 2) throw new Error(`${file} no longer makes its books in ${name}`);
    return { code: `${code.replace(head, "function __make(")}\nexport const ${name}: typeof __make = ((...a: Parameters<typeof __make>) => __watch(__make(...a) as never)) as never;\n// @ts-nocheck\n${WATCH}`, map: null };
  },
});
