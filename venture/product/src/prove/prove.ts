// Proving a month through the door. Step 18, stage 3 (tests first): stubs. Nothing here works yet.
import { NotBuiltYet } from "../contract";
import type { DoorStore } from "../dsor/store";
import type { Caller, Door } from "../dsor/types";
import type { ProveResult, ReconId, SourceDocument, Workpaper } from "./types";

export interface ProveDeps {
  door: Door;
  store: DoorStore;
  rulebookVersion: string;
  now(): Date;
}

/** Reads the books through the door, compares each account with its document, and records the workpapers. */
export async function proveMonth(
  _deps: ProveDeps,
  _caller: Caller,
  _req: { clientId: string; month: string; documents: SourceDocument[]; recons?: readonly ReconId[] },
): Promise<ProveResult> {
  throw new NotBuiltYet("proveMonth");
}

/** Reads the books again and marks a workpaper whose books have moved since it was prepared. */
export async function recheckWorkpaper(_deps: ProveDeps, _caller: Caller, _req: { workpaperId: string }): Promise<Workpaper> {
  throw new NotBuiltYet("recheckWorkpaper");
}
