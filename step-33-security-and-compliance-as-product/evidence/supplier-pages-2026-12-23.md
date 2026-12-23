# What our suppliers' own pages say (opened 23 December 2026)

Collected by Claude for `venture/docs/security/subprocessors.md`, which is not written yet. These are each company's own claims, not checked by us. "Not found" means the pages opened did not say it.

| Company | Security reports it lists | Encryption at rest | How long it keeps data | Trains on it? | Terms |
| --- | --- | --- | --- | --- | --- |
| Anthropic (API) | SOC 2 Type 2, ISO 27001 and others ([trust page](https://trust.anthropic.com/)) | AES-256 ([data processing terms](https://www.anthropic.com/legal/data-processing-addendum)) | Inputs and outputs deleted within 30 days; flagged content up to 2 years, its safety scores up to 7 years, feedback 5 years ([page](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data)) | "Anthropic may not train models on Customer Content from Services" ([terms](https://www.anthropic.com/legal/commercial-terms)) | [Data processing terms](https://www.anthropic.com/legal/data-processing-addendum) |
| Cloudflare | SOC 2 Type II, ISO 27001 and others ([trust page](https://www.cloudflare.com/trust-hub/)) | AES-256 for files ([R2](https://developers.cloudflare.com/r2/reference/data-security/)) and conversations ([Durable Objects](https://developers.cloudflare.com/durable-objects/reference/data-security/)) | Worker logs at most 7 days ([page](https://developers.cloudflare.com/workers/observability/logs/workers-logs/)); Workers AI keeps nothing for an ordinary request ([page](https://developers.cloudflare.com/workers-ai/platform/data-usage/)) | Workers AI: no (same page) | [Data processing terms](https://www.cloudflare.com/cloudflare-customer-dpa/), version 6.4 |
| Neon | SOC 2 Type 1 and 2; ISO certificates are held by its parent, Databricks ([page](https://neon.com/docs/security/compliance)) | AES-256 (same page) | Its own backups 30 days (same page) | Not found | [PDF](https://neon.com/pdf/DPA.pdf), opened but not read: its text could not be extracted |
| OpenAI (only when a person uses ChatGPT with us) | SOC 2 Type 2 and others ([trust page](https://trust.openai.com/)) | Not found | Not found | Not found | Not opened |
| Telegram | Not found | "Heavily encrypted" ([privacy page](https://telegram.org/privacy)) | Messages: not found; details such as IP address up to 12 months (same page) | Not found | Not found |
| WhatsApp (Meta) | Not found | Not found | Account data up to 90 days after closing ([platform terms](https://www.whatsapp.com/legal/WhatsApp-Terms-for-WhatsApp-Business-Platform)) | Not found | [Processing terms](https://www.whatsapp.com/legal/business-data-processing-terms) |

## What this changes for us

- **AI Gateway log length, unverified since step 30:** gateways made on or after 24 September 2026 follow Workers Logs' retention ([page](https://developers.cloudflare.com/ai-gateway/observability/logging/)), which is at most 7 days. Our gateways were made on 21 December 2026.
- **Neon keeps its own backups for 30 days.** `deletion.md` lists only its 6-hour history. To add as a gap or an exception.
- **Where files are kept:** R2 promises a region only when a bucket is made with a jurisdiction ([page](https://developers.cloudflare.com/r2/reference/data-location/)), and that can't be changed later. `cloudflare.config.ts` names none for ours; the live buckets are not checked yet.

## Assumed by Claude

- The pages were read by a helper agent on 23 December 2026. Anything quoted to a customer is opened again first.
- Our gateways' creation date comes from step 29's notes, not from Cloudflare.
