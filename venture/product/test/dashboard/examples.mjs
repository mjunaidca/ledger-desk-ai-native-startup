// Made-up dashboard parts, one of each, for the screen tests and scripts/dashboard-usable.mjs.
export const HOSTILE = '<img src=x onerror="document.title=1"><script>steal()</script>';
const counts = { questions: 2, untouched: 1, waiting: 3, breaks: 1, toSign: 0, unsure: 0 };
const zero = { questions: 0, untouched: 0, waiting: 0, breaks: 0, toSign: 0, unsure: 0 };
const month = "2026-11";
export const EXAMPLES = [
  { part: "status_board", heading: "Closes for November 2026", month, notes: ["Furthest behind first: not started, then the most left to do."], rows: [
    { clientId: "made_up_unreadable", stage: null, next: null, counts: null, left: null, job: null, problem: "Could not be read: this client has no AI preparer set up." },
    { clientId: "made_up_elm_street", stage: "waiting for approval", next: "The month waits for the reviewer's approval.", counts, left: 7, job: { taskId: "close-x", status: "input_required", message: "The reviewer is asked on the approval page." }, problem: null },
    { clientId: "made_up_with_a_very_long_name_that_has_no_place_to_break_on_a_phone", stage: "signed", next: null, counts: zero, left: 0, job: null, problem: null },
  ] },
  { part: "action_list", heading: "Open items for November 2026", month, total: 7, whole: false, notes: ["Showing the first 3. Open a client's month to see the rest."], items: [
    { clientId: "made_up_elm_street", kind: "question", text: `Whose is this? ${HOSTILE}`, amount: null },
    { clientId: "made_up_elm_street", kind: "approve", text: "2026-11-03, Sample Supply Co, Parts", amount: "420.00 USD" },
    { clientId: "made_up_oak_road", kind: "apart", text: "R01, account 10100. No line explains the difference.", amount: "50.00" },
  ] },
  { part: "comparison", by: "clients", heading: "Spending on fuel by client, November 2026", month, change: null, notes: ["Largest first. Each client's figure stands alone; they are not added together."], rows: [
    { clientId: "made_up_elm_street", label: "made_up_elm_street", amount: "1222.22", currency: "USD", share: 100, problem: null, notes: ["2026-11 is not closed yet, so this can still change."] },
    { clientId: "made_up_oak_road", label: "made_up_oak_road", amount: "64.20", currency: "USD", share: 5, problem: null, notes: [] },
    { clientId: "made_up_unreadable", label: "made_up_unreadable", amount: null, currency: null, share: null, problem: "No figure: account 62100 is not on this client's chart.", notes: [] },
  ] },
  { part: "comparison", by: "periods", heading: "made_up_elm_street: Spending on fuel, two periods", month, change: "24.10 USD more", notes: ["Read from the books at 2026-12-05T09:00:00.000Z."], rows: [
    { clientId: "made_up_elm_street", label: "November 2026", amount: "64.20", currency: "USD", share: 100, problem: null, notes: [] },
    { clientId: "made_up_elm_street", label: "October 2026", amount: "40.10", currency: "USD", share: 62, problem: null, notes: [] },
  ] },
  { part: "figure", heading: "made_up_elm_street: Cash in the books, end of November 2026", clientId: "made_up_elm_street", month, amount: "17830.40", currency: "USD", problem: null, notes: ["This is the balance in the books, not the bank's own figure."] },
  { part: "trend", heading: "made_up_elm_street: Profit (income less costs), month by month", clientId: "made_up_elm_street", month, notes: ["Read from the books at 2026-12-05T09:00:00.000Z."], rows: [
    { clientId: "made_up_elm_street", label: "September 2026", amount: "-310.00", currency: "USD", share: null, problem: null, notes: [] },
    { clientId: "made_up_elm_street", label: "October 2026", amount: null, currency: null, share: null, problem: "No figure: the lines of 2026-10 do not balance.", notes: [] },
    { clientId: "made_up_elm_street", label: "November 2026", amount: "1840.10", currency: "USD", share: 100, problem: null, notes: ["2026-11 is not closed yet, so this can still change."] },
  ] },
  { part: "ranking", heading: "made_up_elm_street: biggest suppliers, September 2026 to November 2026", clientId: "made_up_elm_street", month, total: "1063.33", currency: "USD", problem: null, notes: ["33.33 USD names no supplier in the books, so it is in the total and in no row."], rows: [
    { clientId: "made_up_elm_street", label: `Sample Supply Co ${HOSTILE}`, amount: "550.00", currency: "USD", share: 100, problem: null, notes: [] },
    { clientId: "made_up_elm_street", label: "made_up_supplier_with_a_very_long_name_and_no_place_to_break_on_a_phone", amount: "480.00", currency: "USD", share: 87, problem: null, notes: [] },
  ] },
  { part: "ranking", heading: "made_up_oak_road: biggest suppliers, November 2026", clientId: "made_up_oak_road", month, total: null, currency: null, problem: "No ranking: suppliers' names are not shown to your role.", notes: [], rows: [] },
];
