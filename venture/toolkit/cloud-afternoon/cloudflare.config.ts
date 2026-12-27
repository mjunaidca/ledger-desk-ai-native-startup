import { bindings, defineConfig, exports } from "cf/config";

// Step 5 toolkit Worker: delete it at the end of the step (see CLEANUP.md).
// Ported from wrangler.jsonc with `cf migrate` on 10 December 2026.
// Secrets are not in this file: DATABASE_URL comes from .dev.vars locally and
// from a Worker secret (`cf workers secrets update DATABASE_URL`) when deployed.
export default defineConfig({
	worker: {
		name: "ledger-desk-toolkit",
		compatibilityDate: "2026-12-03",
		// Lets the Worker use Node's own functions. No reason was recorded when it was added. Checked on 28 December 2026: /hello,
		// /count and the refusal on /rows work without it. Reading Neon was not tried, so it stays (step 5 NOTES).
		compatibilityFlags: ["nodejs_compat"],
		entrypoint: "src/index.ts",
		env: {
			// The code reaches the counter as env.COUNTER. cf suggests `exports.CompanyCounter`
			// from `cloudflare:workers` instead of a binding; kept as a binding so src/ is unchanged.
			COUNTER: bindings.durableObject({
				worker: "ledger-desk-toolkit",
				exportName: "CompanyCounter",
			}),
		},
		// Replaces the old `migrations` block (tag v1, new_sqlite_classes).
		exports: {
			CompanyCounter: exports.durableObject({ storage: "sqlite" }),
		},
	},
});
