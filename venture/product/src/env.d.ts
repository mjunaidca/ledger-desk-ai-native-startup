interface LedgerDeskEnv {
  /** The close worker: one object per conversation. */
  CLOSE_WORKER: DurableObjectNamespace;
  /** The coordinator: one object per firm, named `firm:<firmId>`. */
  COORDINATOR: DurableObjectNamespace<import("./month/coordinator").FirmCoordinator>;
  /** One client's month as a Workflow. Optional, so that code without it says so instead of failing oddly. */
  MONTHLY_CLOSE?: Workflow<import("./month/contract").MonthKey>;
  /** What arrived for a client's month, between the route that accepts it and the consumer that does the work. */
  MONTH_EVENTS?: Queue<import("./month/events").MonthMessage>;
  PI_WORKER: DurableObjectNamespace;
  MANAGED_WORKER: DurableObjectNamespace;
  /** Test double of Anthropic's Managed Agents servers (dev only). */
  FAKE_MANAGED_AGENTS: DurableObjectNamespace<import("./managed/fake-managed-agents").FakeManagedAgents>;
  /** The door's records in Postgres, through Hyperdrive. Without it the Worker uses the stand-in in its own storage. */
  RECORDS_DB?: { connectionString: string };
  /**
   * Step 20, the customer door (src/app.ts). Off unless all five core settings are there.
   * AUTH_DB: sign-in's own Hyperdrive (login ledger_auth_login). The two secrets are Worker secrets, never in a file.
   */
  AUTH_DB?: { connectionString: string };
  BETTER_AUTH_SECRET?: string;
  LINK_SECRET?: string;
  /** The product's own https origin, such as https://ledger-desk-dev.<account>.workers.dev. Passkeys are bound to it. */
  APP_ORIGIN?: string;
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
  MANAGED_AGENT_ID?: string;
  MANAGED_ENVIRONMENT_ID?: string;
  /** Live runs only: the model id for Pi, such as claude-sonnet-5-5 or claude-haiku-5-5. */
  LIVE_MODEL?: string;
  /** "on" only in .dev.vars, for cf dev on the founder's computer: turns on the /live endpoints. */
  LIVE_RUNS?: string;
}
interface Env extends LedgerDeskEnv {}
declare namespace Cloudflare {
  interface Env extends LedgerDeskEnv {}
}
