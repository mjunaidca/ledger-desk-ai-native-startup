# Does every path to a client's books use the door? 26 December 2026

*Written by Claude. Made-up firms only, no AI model called, $0. No file of the product was changed.*

The door (`venture/product/src/dsor/door.ts`) is where the firm, the person's authority and the approval are checked. The architecture check reads which files load which, so it can't show that a running call went through it. Here the calls themselves were watched.

**How.** [A small plug-in](watch-the-books.mjs) wraps each part that can reach a client's books while the product's own tests run. It notes which file asked, from the call stack.

**What it saw.** In both of the product's test suites, every call from the product's own code that could be traced was asked for by the door ([all of them](calls.txt)). That covers our own ledger, QuickBooks, spreadsheet exports and the made-up books, asked through the chat, the AI apps, a month's worker and a month's Workflow. No way round was found.

**It can see a way round.** One was put in on purpose, and the watch named its file. The product's tests and the architecture check both passed with it there ([record](broken-on-purpose.txt)). It was taken out again.

## Three things in the list to explain

- **`src/month/coordinator.ts` asks the books itself.** In tests, a month's worker has no books of its own, so each of its calls crosses to the firm's coordinator, which passes it on. The other side of that crossing is in the list as "month's worker", and the door asked there every time.
- **One post says "nobody we can name".** Claude's reading of the code is that a test holds this post back for a moment, and after such a wait the call stack is empty. It is a post to made-up books. It could not be traced.
- **One test and one test file failed because of the watch.** In `usage-rows.test.ts`, "every log line of the month carries the month's correlation ID" reads every line that is printed, so the watch's own lines upset it. `worker-without-lessons.test.ts` reads a product file as text, which the plug-in then refused; that is repaired in the version kept here, and the file passes with it. Both pass without the watch. So of the 3,315 tests, 3,312 passed under the watch, one failed and the two in that file didn't run.

## What this does not show

- **Only paths that a test walks.** A path no test walks would not be seen.
- **The watch is not part of the product's checks.** It ran by hand on this day. A new way round added tomorrow would not be stopped by it. Adding it to every run changes the product's files, so it waits for a release.
- **Direct database reads are not calls to the books, so the watch doesn't see them.** By reading the code, Claude found two in the running product: billing counts a month's entries (`src/billing/store.ts`), and the made-up sample looks up its latest month (`src/sample/add.ts`). Both are under the database's own wall between firms. The code that loads, imports and deletes books also works in the database directly.
- It ran on Claude's cloud machine, not on staging or production, and not against a real company's QuickBooks.

## Run it again

1. Copy `watch.config.ts` and `watch.native.config.ts` into `venture/product/`.
2. Run the two commands there, then delete the copies. The second needs Postgres with the vector extension.

```sh
npx vitest run --config watch.config.ts --reporter=verbose | grep DOORWATCH | sort -u
npx vitest run --config watch.native.config.ts --reporter=verbose | grep DOORWATCH | sort -u
```

## Assumed by Claude

- "The books" means the four parts that reach a client's ledger: our own, QuickBooks, a spreadsheet export and the made-up books. Ledger Desk's own records, such as approvals and usage, are not in it.
- The list of direct database reads comes from searching the code for the ledger's tables, not from watching the database.
