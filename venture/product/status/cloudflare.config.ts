import { bindings, defineConfig } from "cf/config";

// Step 35: the status page, a Worker of its own beside each product Worker. Deploy the product first: the binding needs
// its `Health` entrypoint. From this folder: npx cf deploy --mode staging (or production), with the founder's go-ahead.
const PLACES = {
  staging: { worker: "ledger-desk-staging-status", product: "ledger-desk-staging", origin: "https://ledger-desk-staging.mr-junaid-ca.workers.dev" },
  production: { worker: "ledger-desk-status", product: "ledger-desk-prod", origin: "https://ledger-desk-prod.mr-junaid-ca.workers.dev" },
};

export default defineConfig(({ mode }) => {
  if (mode !== "staging" && mode !== "production") throw new Error("Say --mode staging or --mode production. Nothing was deployed.");
  const p = PLACES[mode];
  return {
    worker: {
      name: p.worker,
      compatibilityDate: "2026-12-01",
      // Without this flag a Worker may not fetch another Worker of the same account by its public address.
      compatibilityFlags: ["nodejs_compat", "global_fetch_strictly_public"],
      entrypoint: "src/index.ts",
      observability: { enabled: true },
      env: {
        PRODUCT: bindings.worker({ worker: p.product, exportName: "Health" }),
        PRODUCT_ORIGIN: bindings.text(p.origin),
      },
    },
  };
});

// Assumed by Claude:
// - workers.dev for now, as for the product. The status page shares Cloudflare with the product, so a Cloudflare-wide outage takes both; the outside check in GitHub Actions still notices.
