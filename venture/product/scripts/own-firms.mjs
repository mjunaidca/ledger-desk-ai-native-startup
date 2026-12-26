// Step 35: which firms a rehearsal person may see in their own firm list on production (scripts/prod-cross-tenant.mjs).
// Rehearsal Firm 1's made-up people also made "Made-up Deletion Test 30" in step 30, so their list rightly holds two.
export const ALSO_THEIRS = { "Rehearsal Firm 1 (CA & CPA practice, AI-played)": ["Made-up Deletion Test 30"] };

/** Right only when their own firm is there once, the other firm is not, and every further firm is one named above, once. */
export function onlyTheirFirms(list, mine, other, also = ALSO_THEIRS[mine.name] ?? []) {
  if (!Array.isArray(list)) return false;
  const rest = list.filter((f) => f?.id !== mine.id);
  if (list.length - rest.length !== 1 || JSON.stringify(list).includes(other.id)) return false;
  return rest.every((f) => also.includes(f?.name)) && new Set(rest.map((f) => f.name)).size === rest.length;
}

/**
 * What a tool call on the connector proved. Answered: a result that is not marked as an error. Refused: the tool said no.
 * Neither: the server failed or said nothing readable, which proves nothing either way, so no check may count it as held.
 */
export function toolAnswer(status, body) {
  const result = body?.result;
  const failed = Boolean(body?.error) || result?.isError === true;
  return { answered: status === 200 && !failed && Array.isArray(result?.content) && result.content.length > 0, refused: status < 500 && (status !== 200 || failed) };
}

/**
 * What a page's answer about one month proved. Theirs: the month itself, with their own firm, that client and that month
 * on it. Refused: a refusal that gives its reason. Neither: an empty answer, an error, or somebody else's month, so no
 * check may count it as held. Until 26 December 2026 an empty answer passed, because only the other firm's ID was looked for.
 */
export function monthAnswer({ status, body }, { firmId, clientId, month }) {
  let said = body;
  if (typeof body === "string") try { said = JSON.parse(body); } catch { said = undefined; }
  const m = said?.matter;
  const theirs = status === 200 && Boolean(firmId) && m?.firmId === firmId && m.clientId === clientId && m.month === month && typeof m.state === "string";
  return { theirs, refused: status === 403 && typeof said?.error === "string" && said.error.length > 0 };
}

// Assumed by Claude:
// - The deletion test firm may be missing from the list one day, so its absence is not a failure.
// - It is known by its name, not its ID, because step 30 kept no ID.
