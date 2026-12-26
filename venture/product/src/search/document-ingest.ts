// Step 32: the Workflow that makes an uploaded document searchable. One step, run again by Cloudflare when it fails.
import { WorkflowEntrypoint, type WorkflowEvent, type WorkflowStep } from "cloudflare:workers";
import { NonRetryableError } from "cloudflare:workflows";
import { recordsOver } from "../db/records-connection";
import { embeddingsThroughGateway } from "../platform/gateway";
import { memberForIn } from "../dsor/records/postgres-store";
import { recordsStore } from "../platform/postgres-api-keys";
import { inSpan } from "../trace/span";
import { countedEmbedder } from "./embed-spend";
import { ingestDocument } from "./ingest";
import { maskingFor } from "./masking";
import { type DocumentKey, ingestUploaded, isWorkOf, mayStillAdd, mayAdd, olderWorkOf, type Worked } from "./upload";

export class DocumentIngest extends WorkflowEntrypoint<Env, DocumentKey> {
  async run(event: Readonly<WorkflowEvent<DocumentKey>>, step: WorkflowStep): Promise<Worked> {
    const p = event.payload;
    if (!isWorkOf(event.instanceId, p) && event.instanceId !== olderWorkOf(p.uploadId)) throw new NonRetryableError("This Workflow's ID is not its upload's.");
    // Given back, so sending the same upload again can see how the work ended (startIngest). Numbers and IDs only.
    return step.do("make-searchable", { retries: { limit: 5, delay: "30 seconds", backoff: "exponential" }, timeout: "30 minutes" }, () => inSpan({ correlation: event.instanceId, part: "ingest", name: "document_ingest", attributes: { firm: p.firmId } }, async () => {
      const url = this.env.RECORDS_DB?.connectionString;
      const model = embeddingsThroughGateway(this.env, event.instanceId);
      const privacy = maskingFor(this.env);
      if (!url || !model || !privacy || !this.env.EVIDENCE) throw new NonRetryableError("The records, the model, the masking or the file store is not set up.");
      const bucket = this.env.EVIDENCE;
      const co = this.env.COORDINATOR.get(this.env.COORDINATOR.idFromName(`firm:${p.firmId}`));
      const embedder = countedEmbedder(model, { spend: { mayStart: () => co.mayStart(), recordUsage: (f, u) => co.recordUsage(f, u) }, firmId: p.firmId, job: { correlationId: event.instanceId, jobKind: "document_ingest", clientId: p.clientId }, now: () => new Date() });
      const records = recordsOver(url);
      try {
        const r = await ingestUploaded(
          {
            file: async (name) => { const kept = await bucket.get(name); return kept ? { text: await kept.text(), meta: kept.customMetadata ?? {} } : null; },
            mayStill: (by) => mayStillAdd(recordsStore(records), p, by),
            ingest: (books, doc, by) => ingestDocument({ sql: records.ledger, embedder, privacy, mayStill: async (q) => mayAdd(await memberForIn(q, p.firmId, by, p.clientId)) }, books, doc),
          },
          event.instanceId,
          p,
        );
        return { ...r };
      } finally {
        await records.close();
      }
    }));
  }
}

// Assumed by Claude:
// - The error of a failed step is kept by Cloudflare for days. ingestDocument's own messages hold counts, never the document's words.
