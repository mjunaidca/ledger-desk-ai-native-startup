interface LedgerDeskEnv {
  /** The close worker: one object per conversation. */
  CLOSE_WORKER: DurableObjectNamespace;
  /** The coordinator: one object per firm, named `firm:<firmId>`. */
  COORDINATOR: DurableObjectNamespace<import("./month/coordinator").FirmCoordinator>;
  /** One client's month as a Workflow. Optional, so that code without it says so instead of failing oddly. */
  MONTHLY_CLOSE?: Workflow<import("./month/contract").MonthKey>;
  /** Step 32: makes one uploaded document searchable. Without it no document is taken. */
  DOCUMENT_INGEST?: Workflow<import("./search/upload").DocumentKey>;
  /** Step 43: a firm's weekly dream, which proposes lessons and tries them. Without it none is started. */
  DREAM?: Workflow<import("./learning/nightly").DreamWeek>;
  /** What arrived for a client's month, between the route that accepts it and the consumer that does the work. */
  MONTH_EVENTS?: Queue<import("./month/events").MonthMessage>;
  /** The door's records in Postgres, through Hyperdrive. Without it the Worker uses the stand-in in its own storage. */
  RECORDS_DB?: { connectionString: string };
  /**
   * Step 20, the customer door (src/app.ts). Off unless all five core settings are there.
   * AUTH_DB: sign-in's own Hyperdrive (login ledger_auth_login). The two secrets are Worker secrets, never in a file.
   */
  AUTH_DB?: { connectionString: string };
  BETTER_AUTH_SECRET?: string;
  /** The one before it, only while it is being changed (docs/deploy.md): it still opens firms' sealed client secrets. */
  BETTER_AUTH_SECRET_BEFORE?: string;
  LINK_SECRET?: string;
  /** The product's own https origin, such as https://ledger-desk-dev.<account>.workers.dev. Passkeys are bound to it. */
  APP_ORIGIN?: string;
  /** The screens' files (web/dist). Only staging and production serve them. */
  ASSETS?: Pick<Fetcher, "fetch">;
  /** Step 24: emails that may open an account and a firm with no invitation, with commas between. A Worker secret: they are personal details. */
  FIRM_OWNERS?: string;
  /** Step 40: "on" lets anyone open an account and one firm, for the made-up client only. Anything else is closed. */
  OPEN_SIGN_UP?: string;
  /** Step 40: the firms that may bring in real books, by firm ID, with commas between. */
  APPROVED_FIRMS?: string;
  /** Step 40: the word OpenAI gives us to show that we run this address. */
  OPENAI_APPS_CHALLENGE?: string;
  /** WhatsApp Cloud API: on only when all four are set (plus EVIDENCE and AI). */
  WHATSAPP_TOKEN?: string;
  WHATSAPP_PHONE_NUMBER_ID?: string;
  WHATSAPP_APP_SECRET?: string;
  WHATSAPP_VERIFY_TOKEN?: string;
  /** The Graph API version, a setting; v27.0 when unset. */
  WHATSAPP_GRAPH_VERSION?: string;
  /** Telegram Bot API: on only when both are set (plus EVIDENCE and AI). */
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_SECRET?: string;
  /** Step 42: the founder's own chat with the bot, a Worker secret. Without it the weekly brief is off. */
  BRIEF_TELEGRAM_CHAT?: string;
  /** Step 42: "production" only there. Anywhere else the brief says that its firms are made up. */
  BRIEF_FROM?: string;
  /** Step 46: the firm ID of our own company, whose workers do our own work (src/operations/). Without it there are none. */
  COMPANY_FIRM?: string;
  /** Step 46: the helper's and the expert's chats with the bot, Worker secrets. The founder's is BRIEF_TELEGRAM_CHAT. */
  COMPANY_HELPER_CHAT?: string;
  COMPANY_EXPERT_CHAT?: string;
  /** Where every received file is kept as evidence (R2). */
  EVIDENCE?: R2Bucket;
  /** Workers AI, for a voice note's words (Whisper). */
  AI?: Ai;
  /**
   * Step 20, stage 8b: "live" lets a real firm's month and chat call Claude (ANTHROPIC_API_KEY, a Worker secret,
   * with LIVE_MODEL). Anything else: recorded answers only. Spending is charged to the firm's coordinator.
   */
  MONTH_MODEL?: string;
  /** A real firm's monthly model budget in US dollars, such as "1.00" (the founder's step 20 cap). Default 5.00. */
  MONTH_BUDGET_USD?: string;
  /** Live runs only, from the git-ignored .dev.vars. */
  ANTHROPIC_API_KEY?: string;
  /** The model id for the close worker's live runs and a real firm's month, such as claude-sonnet-5-5. */
  LIVE_MODEL?: string;
  /** Step 29: the AI Gateway every real model call goes through (src/platform/gateway.ts). Without it no real firm's call is made. */
  AI_GATEWAY?: string;
  /** Step 31: the privacy filter (privacy-filter/) as its own container beside the Worker. Without it, words people type are refused, never sent on unchecked. */
  PRIVACY_FILTER?: Fetcher;
  /** Step 32: the same filter in its Cloudflare container, one for every firm (src/privacy/filter-container.ts). */
  PRIVACY_FILTER_CONTAINER?: DurableObjectNamespace<import("./privacy/filter-container").PrivacyFilter>;
  /** Step 31: only in .dev.vars, for cf dev: the filter running on this same computer, such as http://127.0.0.1:8080. */
  PRIVACY_FILTER_URL?: string;
  /** Step 37: "on" turns on the paid check, the daily bills and Stripe's messages. "off" or not set: nothing is charged or checked. Anything else is an error. */
  BILLING?: string;
  /** Step 44: only the exact word "on" gives the learning its counting tool (src/learning/tools-in-use.ts). Off but for a showing on staging. */
  COUNT_FILINGS?: string;
  /** Step 45: only the exact word "on" lets a person have a booked entry moved by chat with no document (src/dsor/correction.ts). It is off everywhere: a typed yes is not the evidence rule D3.16 asks for. */
  CHAT_CORRECTION?: string;
  /** Step 45: only the exact word "on" lets the product post to a webhook address or keep a new one (src/mcp/webhooks.ts). Off on staging and production until the founder signs it off (docs/deploy.md). */
  WEBHOOKS?: string;
  /** Step 37: Stripe's test key (sk_test_ or rk_test_; any other is refused) and its webhook's secret. Worker secrets. */
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  /** "on" only in .dev.vars, for cf dev on the founder's computer: lets the close worker load a made-up firm with a real model. */
  LIVE_RUNS?: string;
}
interface Env extends LedgerDeskEnv {}
declare namespace Cloudflare {
  interface Env extends LedgerDeskEnv {}
}
