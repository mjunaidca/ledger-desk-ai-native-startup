// Step 26 (the founder's yes of 20 December 2026): the import's three moves for a signed-in person, behind /api/v1.
// - bringIn: through the door's importMonth; each file is kept in the evidence store by its fingerprint first.
// - show: what was brought in for a client the person is assigned to, and for its reviewer the passkey request.
// - confirm: the reviewer confirms that exact package as the client's books, with a touch of a passkey the firm
//   confirmed for them (as on the approval page), for this firm, client, month and fingerprint only.
import { hasRole } from "../auth/roles";
import type { Began, StepUp } from "../auth/step-up";
import type { DoorStore } from "../dsor/store";
import type { Caller, Door, DoorResult, ImportRequest, ImportResult } from "../dsor/types";
import type { ImportedFrom } from "./load";

/** A touch to confirm one package is good for that package only. */
export const confirmSourcePurpose = (firmId: string, clientId: string, month: string, fingerprint: string) => `confirm-source:${firmId}:${clientId}:${month}:${fingerprint}`;

export type ImportShown = ImportedFrom & {
  clientId: string;
  confirmed: boolean;
  /** For the client's reviewer while the package waits: the passkey request for confirming it. */
  touch?: Extract<Began, { ok: true }>["options"];
  /** Why this person cannot confirm it, when they cannot. */
  cannotConfirm?: "not_a_reviewer" | "no_confirmed_passkey" | "already_confirmed";
};
export type ConfirmRefusal = { ok: false; code: "TOUCH_NEEDED" | "NO_CONFIRMED_PASSKEY"; message: string };

export interface TouchedImportsDeps {
  door: Pick<Door, "importMonth" | "confirmSource">;
  store: Pick<DoorStore, "client" | "sourceConfirmed" | "memberFor">;
  stepUp: Pick<StepUp, "begin" | "finish">;
  /** The passkeys the firm confirmed for this reviewer (src/auth/reviewer-check.ts); none when not confirmed. */
  confirmedKeys(firmId: string, userId: string): Promise<string[]>;
  /** Keeps each file's bytes by fingerprint (the evidence store). Throws when it cannot. */
  keep(firmId: string, clientId: string, files: Array<{ name: string; sha256: string; text: string }>): Promise<void>;
}

export function touchedImports(d: TouchedImportsDeps) {
  return {
    bringIn(caller: Caller, req: Omit<ImportRequest, "keep">): Promise<DoorResult<ImportResult>> {
      return d.door.importMonth(caller, { ...req, keep: (files) => d.keep(caller.firmId, req.clientId, files) });
    },

    async show(caller: Caller, clientId: string): Promise<ImportShown | null> {
      // Their role with this client, in one look: it decides below whether they may confirm.
      const me = await d.store.memberFor(caller.firmId, caller.userId, clientId);
      if (!me) return null;
      const from = (await d.store.client(caller.firmId, clientId))?.import;
      if (!from) return null;
      const confirmed = await d.store.sourceConfirmed(caller.firmId, clientId, from.month, from.fingerprint);
      const shown: ImportShown = { clientId, ...from, confirmed };
      if (confirmed) return { ...shown, cannotConfirm: "already_confirmed" };
      if (me.kind !== "human" || !hasRole(me.roles, "reviewer")) return { ...shown, cannotConfirm: "not_a_reviewer" };
      const keys = await d.confirmedKeys(caller.firmId, caller.userId);
      if (keys.length === 0) return { ...shown, cannotConfirm: "no_confirmed_passkey" };
      const began = await d.stepUp.begin(caller.userId, confirmSourcePurpose(caller.firmId, clientId, from.month, from.fingerprint), keys);
      return began.ok ? { ...shown, touch: began.options } : { ...shown, cannotConfirm: "no_confirmed_passkey" };
    },

    /** The touch is checked first; the door then checks the role, the assignment and the exact package again. */
    async confirm(caller: Caller, req: { clientId: string; month: string; fingerprint: string; touch: unknown }): Promise<DoorResult<{ fingerprint: string }> | ConfirmRefusal> {
      const keys = await d.confirmedKeys(caller.firmId, caller.userId);
      if (keys.length === 0) return { ok: false, code: "NO_CONFIRMED_PASSKEY", message: "Your firm has not confirmed a passkey of yours as a reviewer's, so you cannot confirm a package yet. Nothing was confirmed." };
      const touched = await d.stepUp.finish(caller.userId, confirmSourcePurpose(caller.firmId, req.clientId, req.month, req.fingerprint), req.touch, keys);
      if (!touched.ok) return { ok: false, code: "TOUCH_NEEDED", message: "Touch your passkey to confirm this package. Nothing was confirmed." };
      return d.door.confirmSource(caller, { clientId: req.clientId, month: req.month, fingerprint: req.fingerprint });
    },
  };
}
export type TouchedImports = ReturnType<typeof touchedImports>;
