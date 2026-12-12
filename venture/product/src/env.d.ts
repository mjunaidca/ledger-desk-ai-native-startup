interface LedgerDeskEnv {
  /** The close worker: one object per conversation. */
  CLOSE_WORKER: DurableObjectNamespace;
  PI_WORKER: DurableObjectNamespace;
  SDK_WORKER: DurableObjectNamespace;
  MANAGED_WORKER: DurableObjectNamespace;
  /** Test double of Anthropic's Managed Agents servers (dev only). */
  FAKE_MANAGED_AGENTS: DurableObjectNamespace<import("./managed/fake-managed-agents").FakeManagedAgents>;
  /** The door's records in Postgres, through Hyperdrive. Without it the Worker uses the stand-in in its own storage. */
  RECORDS_DB?: { connectionString: string };
  /** Live runs only, from the git-ignored .dev.vars. */
  ANTHROPIC_API_KEY?: string;
  MANAGED_AGENT_ID?: string;
  MANAGED_ENVIRONMENT_ID?: string;
  /** Live runs only: the model id for Pi and the SDK, such as claude-sonnet-5-5 or claude-haiku-5-5. */
  LIVE_MODEL?: string;
  /** "on" only in .dev.vars, for cf dev on the founder's computer: turns on the /live endpoints. */
  LIVE_RUNS?: string;
}
interface Env extends LedgerDeskEnv {}
declare namespace Cloudflare {
  interface Env extends LedgerDeskEnv {}
}
