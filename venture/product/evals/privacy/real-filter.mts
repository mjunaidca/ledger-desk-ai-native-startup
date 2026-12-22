// One planted message through the real filter service, as our code sends it: prints what would go on, for both settings.
//   npx tsx evals/privacy/real-filter.mts   (with privacy-filter running; stop it to see the refusal)
import { cleaner } from "../../src/privacy/clean";
import { filterFrom } from "../../src/privacy/filter";
import { PLANTED as P } from "../../test/privacy/kit";
const text = `Paid ${P.person} 450.00 in October to account ${P.account}, call ${P.phone} or ${P.email}, at ${P.address}. Password ${P.secret}.`;
const clean = cleaner(filterFrom({ PRIVACY_FILTER_URL: "http://127.0.0.1:8080" }));
for (const use of ["typed", "names_too"] as const) console.log(`${use}: ${JSON.stringify(await clean(use, text))}`);

// Assumed by Claude:
// - None.
