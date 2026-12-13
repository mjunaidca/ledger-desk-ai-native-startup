import { bindings, defineConfig, exports, triggers } from "cf/config";

// Ledger Desk product Worker (step 16: three foundations side by side, dev only).
// Ported from wrangler.jsonc with `cf migrate` on 10 December 2026.
// Secrets are not in this file: keys stay in the git-ignored .dev.vars.
const WORKER = "ledger-desk-dev";

export default defineConfig({
	worker: {
		name: WORKER,
		compatibilityDate: "2026-12-01",
		compatibilityFlags: ["nodejs_compat"],
		entrypoint: "src/index.ts",
		observability: { enabled: true },
		// The code reaches each class as env.<NAME>. cf suggests `exports.<Class>` from
		// `cloudflare:workers` instead of bindings; kept as bindings so src/ and the tests are unchanged.
		env: {
			CLOSE_WORKER: bindings.durableObject({ worker: WORKER, exportName: "CloseWorker" }),
			COORDINATOR: bindings.durableObject({ worker: WORKER, exportName: "FirmCoordinator" }),
			MONTHLY_CLOSE: bindings.workflow({ name: "monthly-close", worker: WORKER, exportName: "MonthlyClose" }),
			MONTH_EVENTS: bindings.queue({ name: "month-events" }),
			PI_WORKER: bindings.durableObject({ worker: WORKER, exportName: "PiWorker" }),
			SDK_WORKER: bindings.durableObject({ worker: WORKER, exportName: "SdkWorker" }),
			MANAGED_WORKER: bindings.durableObject({ worker: WORKER, exportName: "ManagedWorker" }),
			// Test double of Anthropic's Managed Agents servers (recorded tests only).
			FAKE_MANAGED_AGENTS: bindings.durableObject({ worker: WORKER, exportName: "FakeManagedAgents" }),
		},
		// On Cloudflare's Free plan a message is kept for 24 hours and 10,000 operations a day are included, about
		// three for each message (developers.cloudflare.com/queues/platform/, checked 13 December 2026). A message
		// that fails every try goes to the second queue, where it also lasts 24 hours.
		triggers: [
			triggers.queue({ name: "month-events", deadLetterQueue: "month-events-failed", maxRetries: 10, maxBatchTimeout: 1 }),
			// Twice a day, in UTC: each client's month starts on its own day, and the second run makes up for a first
			// that failed, also on the last day of a month. Free allows 5 cron triggers an account (checked 13 December 2026).
			triggers.scheduled({ schedule: "0 12,18 * * *" }),
			// Once a day: the check that the case file and the Workflows agree (src/month/check.ts, CHECK_CRON).
			triggers.scheduled({ schedule: "0 3 * * *" }),
		],
		// Not bound here yet: RECORDS_DB, the Hyperdrive binding for the door's records in Postgres
		// (src/db/records-connection.ts). A Hyperdrive configuration is made in the Cloudflare account with
		// the ledger_worker login, by the founder, before the first deploy. Until then only the live test
		// run binds it (vitest.live.config.ts), and without it the Worker uses the stand-in in its own storage.
		// Replaces the old `migrations` block (tags v1 and v2, all new_sqlite_classes).
		exports: {
			CloseWorker: exports.durableObject({ storage: "sqlite" }),
			FirmCoordinator: exports.durableObject({ storage: "sqlite" }),
			MonthlyClose: exports.workflow({ name: "monthly-close" }),
			PiWorker: exports.durableObject({ storage: "sqlite" }),
			SdkWorker: exports.durableObject({ storage: "sqlite" }),
			ManagedWorker: exports.durableObject({ storage: "sqlite" }),
			FakeManagedAgents: exports.durableObject({ storage: "sqlite" }),
		},
	},
});
