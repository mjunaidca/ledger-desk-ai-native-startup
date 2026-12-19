// Step 26: loading a checked package into our own ledger, through the one database function (src/import/schema.sql).
// Called only by the door's store (src/dsor/records/postgres-store.ts) after the door has recorded its decision.
// The firm is the transaction's and the person is set on it here, never passed as an argument (as src/sample/add.ts).
import type { RecordsSql } from "../dsor/records/postgres-store";
import type { CheckedImport, ImportedStatement } from "./package";

export interface ImportLoad {
  clientId: string;
  clientName: string;
  reviewerUserId: string;
  checked: CheckedImport;
}
export type ImportRefusal = "NOT_ALLOWED" | "BAD_CLIENT" | "NO_REVIEWER" | "PACKAGE_SEEN" | "FILE_SEEN" | "CLIENT_EXISTS" | "BAD_PACKAGE" | "FAILED";
export type ImportLoaded = { ok: true } | { ok: false; code: ImportRefusal; message: string };

/** What a client brought in by a package keeps in its settings, beside the ledger's own rows. */
export interface ImportedFrom {
  /** "sha256:<package fingerprint>" */
  fingerprint: string;
  month: string;
  /** Written by the database: the person on the transaction and its own clock. */
  by: string;
  at: string;
  /** What the reviewer is shown before confirming: each file, the chart's flags and the package's totals. */
  files?: Array<{ name: string; sha256: string; bytes: number }>;
  flags?: string[];
  totals?: CheckedImport["totals"];
}
export interface ImportSettings {
  name: string;
  adapter: "native-postgres";
  knownVendors: string[];
  holdingAccounts: string[];
  reconAccounts: Record<string, string>;
  /** The statements the month proves against; reported until the reviewer confirms the package. */
  importedStatements: ImportedStatement[];
  /** The database adds the fingerprint, month, who and when to this, and they win over anything sent. */
  import: Pick<ImportedFrom, "files" | "flags" | "totals">;
}

export const importSettings = (load: ImportLoad): ImportSettings => ({
  name: load.clientName,
  adapter: "native-postgres",
  knownVendors: [],
  holdingAccounts: load.checked.holdingAccounts,
  reconAccounts: load.checked.reconAccounts,
  importedStatements: load.checked.statements,
  import: { files: load.checked.files.map(({ name, sha256, bytes }) => ({ name, sha256, bytes })), flags: load.checked.flags, totals: load.checked.totals },
});

/** A file that may repeat from month to month: the chart, or a file with no rows past its header and notes. */
const repeatable = (kind: string, text: string | undefined) => kind === "chart" || (text !== undefined && text.split(/\r?\n/).filter((l) => l.trim() && !l.startsWith("#")).length <= 1);

/** Loads the package in one transaction. Any refusal or failure leaves nothing behind. */
export async function loadImport(records: Pick<RecordsSql, "tx">, firmId: string, userId: string, load: ImportLoad, texts: ReadonlyMap<string, string> = new Map()): Promise<ImportLoaded> {
  const pkg = {
    month: load.checked.month,
    sha256: load.checked.packageSha256,
    files: load.checked.files.map((f) => ({ name: f.name, sha256: f.sha256, kind: f.kind, bytes: f.bytes, repeatable: repeatable(f.kind, texts.get(f.name)) })),
  };
  try {
    await records.tx(firmId, async (q) => {
      await q("SELECT set_config('app.user_id', $1, true)", [userId]);
      await q("SELECT import_client_month($1, $2, $3::jsonb, $4::jsonb, $5::jsonb) AS out", [load.clientId, load.reviewerUserId, JSON.stringify(pkg), JSON.stringify(load.checked.rows), JSON.stringify(importSettings(load))]);
    });
    return { ok: true };
  } catch (e) {
    const m = String((e as Error)?.message ?? e);
    const code = (["NOT_ALLOWED", "BAD_CLIENT", "NO_REVIEWER", "PACKAGE_SEEN", "FILE_SEEN", "CLIENT_EXISTS", "BAD_PACKAGE"] as const).find((c) => m.includes(`IMPORT_${c}`));
    if (code === "PACKAGE_SEEN") return { ok: false, code, message: `This package was already brought in (${/on (\d{4}-\d{2}-\d{2})/.exec(m)?.[1] ?? "earlier"}). Nothing was changed.` };
    if (code === "FILE_SEEN") return { ok: false, code, message: `${/IMPORT_FILE_SEEN: (\S+)/.exec(m)?.[1] ?? "A file"} was already brought in, in an earlier package. Nothing was changed.` };
    if (code === "CLIENT_EXISTS") return { ok: false, code, message: "This firm already has a client with that ID. Nothing was brought in, and no client's books were changed." };
    if (code === "NO_REVIEWER") return { ok: false, code, message: "The reviewer named is not a reviewer of this firm. Nothing was brought in." };
    if (code === "NOT_ALLOWED") return { ok: false, code, message: "Only the firm's owner, an admin or a preparer can bring a client's month in. Nothing was brought in." };
    if (code === "BAD_CLIENT") return { ok: false, code, message: "A client ID is 3 to 40 lower-case letters, digits or underscores, and not a sample's. Nothing was brought in." };
    if (code === "BAD_PACKAGE") return { ok: false, code, message: "The package did not name its month and fingerprint. Nothing was brought in." };
    // The ledger's own guards at commit (an entry that does not balance, a closed month): all of it was rolled back.
    return { ok: false, code: "FAILED", message: "The books could not be loaded, so nothing was kept: the whole package was rolled back." };
  }
}
