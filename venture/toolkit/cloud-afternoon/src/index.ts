import { Client } from "@neondatabase/serverless";
import { COMPANY_ID } from "./company";
import { CompanyCounter } from "./counter";
import { handleRows } from "./rows";

export { CompanyCounter };

export interface Env {
  COUNTER: DurableObjectNamespace<CompanyCounter>;
  // The toolkit_worker connection string: .dev.vars locally, a Wrangler secret when deployed.
  DATABASE_URL: string;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/hello") {
      return new Response("Hello from the Ledger Desk toolkit\n");
    }

    const count = url.pathname.match(/^\/count\/([^/]+)$/);
    if (count) {
      const company = count[1];
      if (!COMPANY_ID.test(company)) {
        return Response.json({ error: "company must be 1-40 lowercase letters, digits or dashes" }, { status: 400 });
      }
      // The object's name decides whose counter this is.
      const stub = env.COUNTER.get(env.COUNTER.idFromName(`company:${company}`));
      const value = await stub.increment();
      return Response.json({ company, count: value });
    }

    if (url.pathname === "/rows") {
      // A new connection per request: a Worker keeps nothing between requests.
      return handleRows(request, async (fn) => {
        const client = new Client(env.DATABASE_URL);
        await client.connect();
        try {
          return await fn(client);
        } finally {
          ctx.waitUntil(client.end());
        }
      });
    }

    return Response.json({ error: "not found" }, { status: 404 });
  },
} satisfies ExportedHandler<Env>;
