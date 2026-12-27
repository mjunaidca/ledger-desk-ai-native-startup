// Step 45 (27 December 2026): what the connect page does. The owner signs in at Intuit and comes back; the company Intuit
// names is kept sealed and on hold, shown by its own name, and becomes the client's books only when the owner confirms it
// with a passkey. Every step reads the firm from the session, never from the address.
import type { ChallengeStore } from "../../../auth/step-up";
import { connectionFor, sealConnection } from "../../connections";
import { sha256Hex } from "../../money";
import { AdapterError, type BooksRef } from "../../types";
import { readCompany } from "./api";
import { type Company, type Connecting, type ConnectionDeps, disconnect, endAtIntuit, keepInside, type Kept, openConnection, PROVIDER, readState, STATE_TTL_MS, type Tokens, tokensForCode, whereToConnect } from "./connection";

/** A sign-in that came back and that nobody has confirmed yet. Beside the real connection and sealed the same way, and never opened as one. */
export const ON_HOLD = `${PROVIDER}-on-hold`;
const HOLD_MS = 10 * 60_000;
interface Held { v: 1; id: string; userId: string; until: number; company: Company; tokens: Tokens }

/** Why the owner is back on our page. A word in the address, never Intuit's own text. The page has a sentence for each. */
export type Said = "confirm" | "refused" | "intuit_error" | "not_yours" | "used" | "too_late" | "no_company" | "busy" | "not_kept";

export interface Standing {
  state: "none" | "connected" | "ended" | "does_not_open";
  company: string | null;
  /** The sign-in of this very person that waits for their yes. `replaces`: the company it would take the place of. */
  hold: { id: string; company: string; replaces: string | null } | null;
}

export interface ConnectingDeps extends ConnectionDeps { stateSecret: string; once: Pick<ChallengeStore, "put" | "take"> }

const HERE = (b: BooksRef): BooksRef => ({ firmId: b.firmId, clientId: b.clientId });
const onceKey = async (state: string) => `quickbooks-return:${await sha256Hex(state)}`;

export function connecting(d: ConnectingDeps) {
  async function held(books: BooksRef, userId: string, store = d.turns.store): Promise<Held | null> {
    const opened = await connectionFor(store, await d.key, books, ON_HOLD);
    if (!opened.ok) return null;
    const h = JSON.parse(opened.secret) as Held;
    return h.v === 1 && h.userId === userId && h.until > d.now() ? h : null;
  }
  const current = (books: BooksRef, store = d.turns.store): Promise<Kept | AdapterError> => openConnection(d, store, books).catch((e: unknown) => { if (e instanceof AdapterError) return e; throw e; });
  const same = (a: Company, b: Company) => a.realmId === b.realmId;

  return {
    /** Where the owner signs in. The way back works once, for this person, in this firm, for ten minutes. */
    async begin(who: Connecting): Promise<string> {
      // A key that is wrong is found here, before anyone signs in at Intuit for nothing.
      await d.key;
      const url = await whereToConnect(d.app, who, d.stateSecret, d.now());
      await d.once.put(await onceKey(new URL(url).searchParams.get("state")!), who.userId, new Date(d.now() + STATE_TTL_MS));
      return url;
    },

    /** The return from Intuit. It connects nothing: the best it can do is put a company on hold for this person's yes. */
    async back(params: URLSearchParams, signedIn: { firmId: string; userId: string }, isQuickbooksClient: (clientId: string) => Promise<boolean>): Promise<{ said: Said; clientId?: string }> {
      const state = params.get("state") ?? "";
      const who = await readState(state, d.stateSecret, d.now(), signedIn);
      if (!who || !(await isQuickbooksClient(who.clientId))) return { said: "not_yours" };
      const { clientId } = who;
      // Taken before anything is asked of Intuit, so of two returns at the same moment one goes on.
      if ((await d.once.take(await onceKey(state)))?.challenge !== who.userId) return { said: "used", clientId };
      if (params.has("error")) return { said: params.get("error") === "access_denied" ? "refused" : "intuit_error", clientId };
      const [code, realmId] = [params.get("code") ?? "", params.get("realmId") ?? ""];
      if (!code || !/^\d{1,30}$/.test(realmId)) return { said: "intuit_error", clientId };
      let tokens: Tokens;
      try {
        tokens = await tokensForCode(d, code);
      } catch (e) {
        if (!(e instanceof AdapterError)) throw e;
        return { said: e.code === "ACCESS_REVOKED" ? "too_late" : "busy", clientId };
      }
      // The number in the address is only what the browser says. The company's own record is read with the new sign-in, which opens no other company.
      const seen = await readCompany(d, realmId, tokens.accessToken).catch(() => null);
      if (!seen) return { said: "busy", clientId };
      if (!seen.company?.name) return { said: "no_company", clientId };
      const hold: Held = { v: 1, id: crypto.randomUUID(), userId: who.userId, until: d.now() + HOLD_MS, company: seen.company, tokens };
      try {
        await d.turns.inTurn(HERE(who), async (store) => store.save(await sealConnection(await d.key, who.firmId, clientId, ON_HOLD, JSON.stringify(hold)), who.userId));
      } catch {
        return { said: "not_kept", clientId };
      }
      return { said: "confirm", clientId };
    },

    async standing(books: BooksRef, userId: string): Promise<Standing> {
      const [now, hold] = [await current(books), await held(books, userId)];
      // A sign-in nobody confirmed in time is not left lying here.
      if (!hold) await this.forgetOld(books);
      const kept = now instanceof AdapterError ? null : now;
      return {
        state: kept ? (kept.tokens.accessToken ? "connected" : "ended") : (now as AdapterError).code === "NOT_FOUND" ? "none" : "does_not_open",
        company: kept?.company.name ?? null,
        hold: hold ? { id: hold.id, company: hold.company.name, replaces: kept && !same(kept.company, hold.company) ? kept.company.name : null } : null,
      };
    },

    /** Removes a hold that ran out, or that does not open. One that another owner still has time to confirm stays. */
    async forgetOld(books: BooksRef): Promise<void> {
      await d.turns.inTurn(HERE(books), async (store) => {
        const opened = await connectionFor(store, await d.key, books, ON_HOLD);
        if (opened.ok ? (JSON.parse(opened.secret) as Held).until <= d.now() : opened.reason === "does_not_open") await store.remove(books.firmId, books.clientId, ON_HOLD);
      });
    },

    /**
     * The owner's yes to the company they were shown, and to no other. The company's hold, the sign-in and the end of the
     * wait are one database transaction: all of them, or none. After it nothing is left to fail but ending the old company's access.
     */
    async confirm(who: Connecting, id: string): Promise<{ ok: true; company: string; oldEnded: boolean | null } | { ok: false; why: string }> {
      const done = await d.turns.inTurn(HERE(who), async (store, claims) => {
        const hold = await held(HERE(who), who.userId, store);
        if (hold?.id !== id) return { ok: false as const, why: "This sign-in was used already, was replaced by a newer one, or waited longer than ten minutes. Look at the page again: if the company is not connected, sign in at QuickBooks once more." };
        const before = await current(HERE(who), store);
        const kept: Kept = { v: 1, company: hold.company, tokens: hold.tokens };
        const r = await keepInside(d, who, kept, store, claims);
        await store.remove(who.firmId, who.clientId, ON_HOLD);
        return r.ok ? { ok: true as const, company: hold.company.name, old: before instanceof AdapterError || same(before.company, hold.company) ? null : before } : r;
      });
      if (!done.ok) return done;
      return { ok: true, company: done.company, oldEnded: done.old ? await endAtIntuit(d, done.old) : null };
    },

    /** Not this company. Our copy goes. Intuit is not told, because its answer could end the access of a firm that has this company. */
    cancel: (who: Connecting) => d.turns.inTurn(HERE(who), async (store) => { if (await held(HERE(who), who.userId, store)) await store.remove(who.firmId, who.clientId, ON_HOLD); }),
    disconnect: (books: BooksRef) => disconnect(d, books),
  };
}
export type ConnectingPart = ReturnType<typeof connecting>;

// Assumed by Claude:
// - Ten minutes to confirm is enough. A hold that nobody comes back to is removed when any owner next opens the page; until then it stays, sealed.
// - Whether ending one sign-in at Intuit also ends another firm's access to the same company was not found on Intuit's pages (27 December 2026), so a company that was only on hold is never ended there.
