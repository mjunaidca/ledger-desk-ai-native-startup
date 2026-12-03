import { DurableObject } from "cloudflare:workers";

// One CompanyCounter object per name. The Worker names it "company:<company>",
// so each company gets its own object, with its own storage, and one company's
// count can never be read or changed through another company's name.
export class CompanyCounter extends DurableObject {
  async increment(): Promise<number> {
    const current = (await this.ctx.storage.get<number>("count")) ?? 0;
    const next = current + 1;
    await this.ctx.storage.put("count", next);
    return next;
  }
}
