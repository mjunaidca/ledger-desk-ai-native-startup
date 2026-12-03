import { COMPANY_ID } from "./company";
import { readNotesAs, type Db } from "./notes";

// GET /rows. The company comes from a test header, x-test-company, ONLY in this
// toolkit; from step 20 on it always comes from the signed-in user.
// No company: refuse before any query runs (our decision: an error, not an
// empty list that could look like "no sales"). Row-level security still
// returns zero rows if a query ever runs without one.
export async function handleRows(request: Request, withDb: <T>(fn: (db: Db) => Promise<T>) => Promise<T>): Promise<Response> {
  const company = request.headers.get("x-test-company");
  if (!company) {
    return Response.json({ error: "no company set: send x-test-company" }, { status: 400 });
  }
  if (!COMPANY_ID.test(company)) {
    return Response.json({ error: "company must be 1-40 lowercase letters, digits or dashes" }, { status: 400 });
  }
  const only = new URL(request.url).searchParams.get("company") ?? undefined;
  const rows = await withDb((db) => readNotesAs(db, company, only));
  return Response.json({ actingAs: company, rows });
}
