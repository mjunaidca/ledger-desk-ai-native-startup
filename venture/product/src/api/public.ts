// Step 29: the public API, for a firm's own software. It calls the tools of src/tools/, the same ones our chat and the
// connector use, with a company key in place of a signed-in person (docs/platform-policy.md section 5). It is a face:
// it decides nothing, and holds no copy of a rule.
//
//   GET  /api/v1/openapi.json                    what is here, made from the tools themselves
//   GET  /api/v1/months/:clientId/:month         where the month stands and what it handed over
//   POST /api/v1/tools/:name                     one tool, its input as the body
//
// Only a request that carries a company key is answered here (and openapi.json). Any other goes on to the site's own API.
import type { KeyCheck, KeyUse } from "../platform/api-keys";
import type { MonthBrief, MonthKey } from "../month/contract";
import { type Connection, runForSoftware } from "../mcp/server";
import { askBooksTool, draftEntryTool, explainBalanceTool, getWorkpaper, listAccounts, listBreaks, monthStatus, startMonth, type ToolDef, whatNeedsMeTool } from "../tools/index";
import { openApi } from "./openapi";

/**
 * What a key may reach at all; the role table then says which of them its scope may use. Left out on purpose: anything
 * that approves, signs or hands out an approval link, and answer_question, because an answer is a person's word.
 */
export const API_TOOLS: ToolDef[] = [monthStatus, whatNeedsMeTool, listBreaks, listAccounts, getWorkpaper, explainBalanceTool, askBooksTool, draftEntryTool, startMonth] as ToolDef[];

export interface PublicApiDeps {
  check(key: string, about: { firmId?: string; clientId?: string; tool: string }): Promise<KeyCheck>;
  /** The month in the key's own firm. Null when it has not started. */
  brief(key: MonthKey): Promise<MonthBrief | null>;
  /** The connector's own connection, for this key (src/platform/key-caller.ts). */
  connection(use: KeyUse): Connection;
}
const BODY_MOST = 64_000;
const json = (status: number, body: unknown, more: Record<string, string> = {}) => Response.json(body, { status, headers: { "cache-control": "no-store", ...more } });
const refuse = (status: number, error: string) => json(status, { error }, status === 429 ? { "retry-after": "60" } : {});
const named = (v: unknown) => (typeof v === "string" ? v : undefined);

/** month_status without its case-file part, whatever the key's scope: this answer has the state as its own field. */
const withoutFile = (text: string) => text.split("\nFrom the case file.")[0]!;

async function bodyOf(request: Request): Promise<Record<string, unknown> | null> {
  if (Number(request.headers.get("content-length") ?? 0) > BODY_MOST * 4) return null;
  const text = await request.text();
  if (text.length > BODY_MOST) return null;
  try {
    const v: unknown = JSON.parse(text);
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function publicApi(d: PublicApiDeps): { handle(request: Request): Promise<Response | null> } {
  return {
    async handle(request) {
      const url = new URL(request.url);
      if (!url.pathname.startsWith("/api/v1/")) return null;
      const { method } = request;
      const parts = url.pathname.slice("/api/v1/".length).split("/");
      if (method === "GET" && url.pathname === "/api/v1/openapi.json") return json(200, openApi());
      const key = /^Bearer (ldk_\S{1,200})$/.exec(request.headers.get("authorization") ?? "")?.[1];
      if (!key) return null;

      if (method === "GET" && parts.length === 3 && parts[0] === "months") {
        const [, clientId = "", month = ""] = parts;
        if (!/^[A-Za-z0-9_-]{1,64}$/.test(clientId) || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return refuse(400, "Name a client and a month as YYYY-MM.");
        const who = await d.check(key, { clientId, tool: monthStatus.name });
        if (!who.ok) return refuse(who.status, who.reason);
        const brief = await d.brief({ firmId: who.firmId, clientId, month });
        if (!brief) return refuse(404, "This month has not started.");
        // The state, and the same words the tools give. The case file's own records stay inside: they hold people's
        // words and single amounts, which a viewer may not see (found by the Codex review, 21 December 2026).
        const c = d.connection(who);
        const [status, balances] = [await runForSoftware(c, monthStatus, { clientId, month }), await runForSoftware(c, listBreaks, { clientId, month })];
        if (status.status !== "ok" || balances.status !== "ok") return refuse(409, "This month cannot be read just now.");
        return json(200, { clientId, month, state: brief.matter.state, waitingFor: brief.waitingFor, status: withoutFile(status.returned), balances: balances.returned });
      }

      const def = method === "POST" && parts.length === 2 && parts[0] === "tools" ? API_TOOLS.find((t) => t.name === parts[1]) : undefined;
      if (!def) return refuse(404, "No such route for a company key.");
      const body = await bodyOf(request);
      if (!body) return refuse(400, "Send the tool's input as one JSON object.");
      const who = await d.check(key, { firmId: named(body.firmId), clientId: named(body.clientId), tool: def.name });
      if (!who.ok) return refuse(who.status, who.reason);
      const said = await runForSoftware(d.connection(who), def, body);
      return said.status === "invalid" ? refuse(400, said.returned) : json(200, said);
    },
  };
}

// Assumed by Claude:
// - A tool that says no for its own reason (a month not open, a balance not known) answers 200 with status "refused", as in
//   the connector. 4xx is for the key, the address or the body.
// - The same draft_entry or start_month sent twice is one: the shared tools already see to that.
