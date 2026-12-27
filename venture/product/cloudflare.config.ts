import { execFileSync } from "node:child_process";
import { bindings, defineConfig, defineContainer, exports, triggers } from "cf/config";

// Ledger Desk product Worker. Ported from wrangler.jsonc with `cf migrate` on 10 December 2026.
// Secrets are not in this file: keys stay in the git-ignored .dev.vars, and on Cloudflare they are set
// with `cf workers secrets update` by the founder.
//
// Two shapes, chosen with the `--mode` flag:
// - no mode (local dev) and "test" (the Vitest run): the Worker `ledger-desk-dev`, with no database bound,
//   so the tests use their stand-ins. This is also the name of step 16's Worker, live since 10 December
//   2026, which step 20 leaves untouched (the founder's pick, 14 December 2026, 04:50 UTC).
// - "staging": the step 20 Worker `ledger-desk-staging`, on Neon's dev branch through two Hyperdrive
//   configurations made by scripts/dev-setup.sh (14 December 2026, 04:37 UTC; caching off, 04:44 UTC).
//   Deploy with `npx cf deploy --mode staging`, only with the founder's go-ahead.
// - "production" (step 26): the Worker `ledger-desk-prod`, on Neon's production branch through its own two Hyperdrive
//   configurations made by scripts/prod-setup.sh. The same shape as staging, so what passed on staging is what runs
//   here; its own queue, Workflow and evidence bucket. Deploy only by docs/deploy.md, with the founder's go-ahead.
const STAGING = {
  worker: "ledger-desk-staging",
  // Hyperdrive configurations are named ledger-desk-dev-records and ledger-desk-dev-auth: each holds one login.
  records: "f981f09129134e499951f80a2621c8bf", // ledger_worker: the door, case file and channel tables, walled by firm
  auth: "518ab72316e8409693dde0b632bb7d67", // ledger_auth_login: Better Auth's tables only
  origin: "https://ledger-desk-staging.mr-junaid-ca.workers.dev",
};

// Step 26 (the founder's pick, 19 December 2026: "workers.dev for now"). Passkeys are bound to this address, so moving
// production to its own domain later means every person adds a new passkey. The two IDs are filled in from
// scripts/prod-setup.sh's output (they are not secret); until then a production deploy stops here.
const PRODUCTION = {
  worker: "ledger-desk-prod",
  records: "9c56ede873c346be8cc09d6fcbb0b055", // ledger-desk-prod-records: ledger_worker on the production branch (made 19 December 2026)
  auth: "a716f3d00a1c4bb8b4176566c7d936bb", // ledger-desk-prod-auth: ledger_auth_login on the production branch
  origin: "https://ledger-desk-prod.mr-junaid-ca.workers.dev",
};

export default defineConfig(({ mode }) => {
  const production = mode === "production";
  if (production && !(PRODUCTION.records && PRODUCTION.auth)) throw new Error("Production's Hyperdrive IDs are not set in cloudflare.config.ts yet (scripts/prod-setup.sh prints them). Nothing was deployed.");
  // Step 34: no production deploy unless GitHub's tests, rules build and connector eval passed on this exact commit.
  if (production) execFileSync(process.execPath, ["scripts/release-gate.mjs"], { cwd: new URL(".", import.meta.url).pathname, stdio: "inherit" });
  // Production has exactly staging's shape; only its names and its database differ.
  const live = mode === "staging" || production;
  const TARGET = production ? PRODUCTION : STAGING;
  const WORKER = live ? TARGET.worker : "ledger-desk-dev";
  // 27 December 2026: a staging deploy may show a part that is off everywhere, for that deploy only:
  //   LD_STAGING_ON="billing,count_filings,quickbooks,webhooks" npx cf deploy --mode staging
  // The next deploy without the word switches it off again. Production never takes one, and a name that isn't here stops the deploy.
  const MAY_SHOW = ["billing", "count_filings", "quickbooks", "webhooks"] as const;
  const shown = (process.env.LD_STAGING_ON ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (shown.length && mode !== "staging") throw new Error("LD_STAGING_ON is for staging only. Nothing was deployed.");
  if (shown.some((s) => !MAY_SHOW.some((m) => m === s))) throw new Error(`LD_STAGING_ON takes only these words, with a comma between them: ${MAY_SHOW.join(", ")}. Nothing was deployed.`);
  const onFor = (part: (typeof MAY_SHOW)[number]) => bindings.text(shown.includes(part) ? "on" : "off");
  // Queue and Workflow names are the account's, not the Worker's: staging and production get their own.
  const suffix = production ? "-prod" : live ? "-staging" : "";
  const queue = `month-events${suffix}`;
  const workflow = `monthly-close${suffix}`;
  const ingest = `document-ingest${suffix}`;
  const dream = `dream${suffix}`;
  // Steps 31 and 32: the privacy filter in its own container (needs Workers Paid). Staging and production each have their own, from
  // the same image; production's since step 34 (the founder's pick, 23 December 2026). It sleeps when quiet. No SSH into it, and it has no internet (src/privacy/filter-container.ts).
  const filter = live
    ? defineContainer({
        name: production ? "ledger-desk-prod-privacy-filter" : "ledger-desk-staging-privacy-filter",
        schedulingPolicy: "durable-object",
        // Built from privacy-filter/Dockerfile and pushed by scripts/push-privacy-filter.sh, which prints this digest (tag 2026-12-22).
        images: { filter: { reference: "registry.cloudflare.com/4844ee57c7d1a433de18e151ee140bc3/ledger-desk-privacy-filter@sha256:2a6c40ac2c0fb65c94fc614c72bf7b24cdf3bf9f4b1b46000ead80626fcdc856" } },
        ssh: { enabled: false },
      })
    : undefined;
  return {
    ...(filter ? { containers: [filter] } : {}),
    worker: {
      name: WORKER,
      compatibilityDate: "2026-12-01",
      // nodejs_compat is on by itself from the date 2026-08-04, so it isn't named here (taken out on 27 December 2026; Cloudflare's own
      // tools drop it for such a date). We need it: Better Auth keeps each request's own database pool with node:async_hooks.
      // Step 24 (F-12): a fetch to a name in our own zone goes through Cloudflare's front door, never straight to an origin.
      compatibilityFlags: ["global_fetch_strictly_public"],
      entrypoint: "src/index.ts",
      observability: { enabled: true },
      // Staging serves the sign-in screens (web/dist, built by wrangler.config.ts). Since 27 December 2026 the Worker is asked first
      // for every path but /assets/, so that a page is never given over plain http (src/platform/https-only.ts). The built scripts and
      // styles under /assets/ are public and hold no customer's data. Cloudflare gives them out itself, near the visitor, because through
      // the Worker's one region a script took 904 ms instead of 71. Asked for directly over http, they are answered over http. It answers the paths it
      // owns (OURS in src/index.ts), and any other path gets the screens' files or index.html, which picks the screen by its address.
      ...(live
        ? {
            assets: {
              notFoundHandling: "single-page-application" as const,
              runWorkerFirst: ["/*", "!/assets/*"],
            },
            // Run near a US region: Telegram looks unreachable from Cloudflare's Karachi location (connect hung there, 14 December 2026).
            placement: { region: "aws:us-east-1" },
          }
        : {}),
      // The code reaches each class as env.<NAME>. cf suggests `exports.<Class>` from
      // `cloudflare:workers` instead of bindings; kept as bindings so src/ and the tests are unchanged.
      env: {
        CLOSE_WORKER: bindings.durableObject({ worker: WORKER, exportName: "CloseWorker" }),
        COORDINATOR: bindings.durableObject({ worker: WORKER, exportName: "FirmCoordinator" }),
        MONTHLY_CLOSE: bindings.workflow({ name: workflow, worker: WORKER, exportName: "MonthlyClose" }),
        DOCUMENT_INGEST: bindings.workflow({ name: ingest, worker: WORKER, exportName: "DocumentIngest" }),
        DREAM: bindings.workflow({ name: dream, worker: WORKER, exportName: "Dream" }),
        MONTH_EVENTS: bindings.queue({ name: queue }),
        ...(filter ? { PRIVACY_FILTER_CONTAINER: bindings.durableObject({ worker: WORKER, exportName: "PrivacyFilter" }) } : {}),
        ...(live
          ? {
              RECORDS_DB: bindings.hyperdrive({ id: TARGET.records }),
              AUTH_DB: bindings.hyperdrive({ id: TARGET.auth }),
              APP_ORIGIN: bindings.text(TARGET.origin),
              ASSETS: bindings.assets(),
              // A real firm's month and chat use Claude, capped at $1.00 a firm a month (the founder's pick F, 04:34 UTC).
              // Nothing is spent until the founder sets ANTHROPIC_API_KEY as a secret.
              MONTH_MODEL: bindings.text("live"),
              MONTH_BUDGET_USD: bindings.text("1.00"),
              LIVE_MODEL: bindings.text("claude-sonnet-5-5"),
              // Telegram on staging (14 December 2026, after the founder saved the bot token): files people send
              // are kept here as evidence, under evidence/<firm>/<client>/<sha256>; a voice note's words go through
              // Workers AI (Whisper). The bucket is private: nothing in it has a public address.
              EVIDENCE: bindings.r2({ name: production ? "ledger-desk-prod-evidence" : "ledger-desk-staging-evidence" }),
              AI: bindings.ai(),
              // Step 29: every model call goes through this AI Gateway, with its copies of questions and answers off. The
              // gateway must exist before this is deployed: without it a real firm's call is refused, never sent around it.
              // Step 37: said out loud in every place. "on" also needs Stripe's two test secrets (docs/deploy.md).
              BILLING: onFor("billing"),
              // Step 44: the learning's counting tool (src/learning/tools-in-use.ts). The founder left it off on 25 December 2026.
              COUNT_FILINGS: onFor("count_filings"),
              // Step 45: QuickBooks and its two pages (src/dsor/adapters/quickbooks/in-worker.ts). It also needs three secrets. Staging
              // reaches Intuit's practice companies only, and production has no word for where Intuit is, so it could not open one either.
              QUICKBOOKS: onFor("quickbooks"),
              ...(production ? {} : { QUICKBOOKS_ENVIRONMENT: bindings.text("sandbox") }),
              // Step 45: moving a booked entry by chat, with no document. Built and tried, and off: rule D3.16 asks for evidence.
              CHAT_CORRECTION: bindings.text("off"),
              // Step 45: posts to webhook addresses, an AI app's (step 23) and a firm's own (steps 29 and 45). Off on
              // production, and on staging but for a showing, until the founder signs it off by name (docs/deploy.md, "Switched off until signed off").
              WEBHOOKS: onFor("webhooks"),
              // Step 42: anywhere but production, the founder's weekly brief says that its firms are made up.
              BRIEF_FROM: bindings.text(production ? "production" : "staging"),
              // Step 40: "on" lets anyone open an account and one firm, for the made-up client only (src/auth/open-sign-up.ts).
              // On for both with the founder's yes, 24 December 2026 ("get it all live"). No firm is approved for real books yet.
              OPEN_SIGN_UP: bindings.text("on"),
              AI_GATEWAY: bindings.text(production ? "ledger-desk-prod" : "ledger-desk-staging"),
            }
          : {}),
      },
      // No retention is set here, so Cloudflare's own applies: 4 days on the Workers Paid plan the account is on
      // (14 at most; it was 24 hours on Free), opened 25 December 2026 at developers.cloudflare.com/queues/platform/limits/.
      // A message that fails every try goes to the second queue, kept as long. docs/deletion.md lists both.
      triggers: [
        triggers.queue({ name: queue, deadLetterQueue: `${queue}-failed`, maxRetries: 10, maxBatchTimeout: 1 }),
        // Twice a day, in UTC: each client's month starts on its own day, and the second run makes up for a first
        // that failed, also on the last day of a month. Free allows 5 cron triggers an account (checked 13 December 2026).
        triggers.scheduled({ schedule: "0 12,18 * * *" }),
        // Once a day: the check that the case file and the Workflows agree (src/month/check.ts, CHECK_CRON).
        triggers.scheduled({ schedule: "0 3 * * *" }),
      ],
      // Replaces the old `migrations` block (tags v1 and v2, all new_sqlite_classes).
      exports: {
        CloseWorker: exports.durableObject({ storage: "sqlite" }),
        FirmCoordinator: exports.durableObject({ storage: "sqlite" }),
        MonthlyClose: exports.workflow({ name: workflow }),
        DocumentIngest: exports.workflow({ name: ingest }),
        Dream: exports.workflow({ name: dream }),
        ...(filter ? { PrivacyFilter: exports.durableObject({ storage: "sqlite", container: filter }) } : {}),
        // Step 16's OpenAI comparison worker, removed on 14 December 2026 (code in the tag step-16-done). The live
        // ledger-desk-dev Worker of 10 December still has the class, so its next deploy needs this line to retire it.
        // The new staging Worker never had it.
        ...(live ? {} : { SdkWorker: exports.durableObject({ state: "deleted" as const }) }),
        // Step 16's spend workers (Pi, Managed and its test double), removed on 15 December 2026 by the founder's
        // decision (code in the tag step-16-done). Staging had the classes but never answered on them (LIVE_RUNS is not
        // set there), so retiring them there loses nothing. The old ledger-desk-dev Worker of 10 December also has them:
        // its next deploy retires them too, so that deploy needs the founder's go-ahead.
        // Production (step 26) never had them, so it carries no line for them.
        ...(production
          ? {}
          : {
              PiWorker: exports.durableObject({ state: "deleted" as const }),
              ManagedWorker: exports.durableObject({ state: "deleted" as const }),
              FakeManagedAgents: exports.durableObject({ state: "deleted" as const }),
            }),
      },
    },
  };
});

// Assumed by Claude:
// - Workers AI's free daily allowance covers a few test voice notes; the price was not checked today.
// - The workers.dev subdomain is mr-junaid-ca, as the step 16 Worker's address shows; the first staging deploy prints the real address, and APP_ORIGIN is corrected before anyone adds a passkey if it differs.
// - The two queues and the Workflow for staging are created by the first deploy or by one `cf` command each before it; checked at deploy time.
// - Production (step 26) keeps staging's budget ($1.00 a firm a month) and model: an academy default the founder kept, not a new choice.
// - Staging's step 16 classes held nothing: their only route answered 404 without LIVE_RUNS, which staging never set (checked 15 December 2026, 02:20 UTC).
// - Karachi is why connect hung: from aws:us-east-1 it answered in 1.6 seconds (14:50 UTC, 14 December 2026); only the region changed between the two.
