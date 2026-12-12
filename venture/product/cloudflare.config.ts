import { bindings, defineConfig, exports } from "cf/config";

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
			PI_WORKER: bindings.durableObject({ worker: WORKER, exportName: "PiWorker" }),
			SDK_WORKER: bindings.durableObject({ worker: WORKER, exportName: "SdkWorker" }),
			MANAGED_WORKER: bindings.durableObject({ worker: WORKER, exportName: "ManagedWorker" }),
			// Test double of Anthropic's Managed Agents servers (recorded tests only).
			FAKE_MANAGED_AGENTS: bindings.durableObject({ worker: WORKER, exportName: "FakeManagedAgents" }),
		},
		// Not bound here yet: RECORDS_DB, the Hyperdrive binding for the door's records in Postgres
		// (src/db/records-connection.ts). A Hyperdrive configuration is made in the Cloudflare account with
		// the ledger_worker login, by the founder, before the first deploy. Until then only the live test
		// run binds it (vitest.live.config.ts), and without it the Worker uses the stand-in in its own storage.
		// Replaces the old `migrations` block (tags v1 and v2, all new_sqlite_classes).
		exports: {
			CloseWorker: exports.durableObject({ storage: "sqlite" }),
			PiWorker: exports.durableObject({ storage: "sqlite" }),
			SdkWorker: exports.durableObject({ storage: "sqlite" }),
			ManagedWorker: exports.durableObject({ storage: "sqlite" }),
			FakeManagedAgents: exports.durableObject({ storage: "sqlite" }),
		},
	},
});
