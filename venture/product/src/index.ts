// The ledger-desk-dev Worker: three Durable Object classes, one per foundation.
// Not built yet: each class only throws until the tests have been seen failing.
import { DurableObject } from "cloudflare:workers";
import { NotBuiltYet, type AskInput, type RecordedScript } from "./contract";

class NotBuilt extends DurableObject<Env> {
  async useRecording(_script: RecordedScript) { throw new NotBuiltYet(this.constructor.name); }
  async holdAfterTool(_on: boolean) { throw new NotBuiltYet(this.constructor.name); }
  async ask(_input: AskInput) { throw new NotBuiltYet(this.constructor.name); }
  async result(_requestId: string) { throw new NotBuiltYet(this.constructor.name); }
  async record() { throw new NotBuiltYet(this.constructor.name); }
}

export class PiWorker extends NotBuilt {}
export class SdkWorker extends NotBuilt {}
export class ManagedWorker extends NotBuilt {}

export default {
  async fetch(): Promise<Response> {
    return new Response("ledger-desk-dev: step 16 workers are not built yet", { status: 501 });
  },
} satisfies ExportedHandler<Env>;
