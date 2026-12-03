# The deployed Worker, called from my Mac (3 December 2026)

Worker `ledger-desk-toolkit`, version `5a8313b5-64d7-4d72-b6d5-031911da9c7f`, at `https://ledger-desk-toolkit.mr-junaid-ca.workers.dev`. The `DATABASE_URL` secret (role `toolkit_worker`) was set with `wrangler secret put` from `.dev.vars`, never shown. Copied from my terminal by Claude. Screenshot of the same run: `cloud.png`.

```
$ curl $U/hello
Hello from the Ledger Desk toolkit
$ curl $U/count/shop-a
{"company":"shop-a","count":4}
$ curl $U/count/shop-b
{"company":"shop-b","count":1}
$ curl -H "x-test-company: shop-a" $U/rows
{"actingAs":"shop-a","rows":[{"company_id":"shop-a","body":"Shop A (made up): card sales on Monday, $310.50"},{"company_id":"shop-a","body":"Shop A (made up): paid supplier invoice, $120.00"}]}
$ curl -H "x-test-company: shop-a" "$U/rows?company=shop-b"     (shop A asks for shop B)
{"actingAs":"shop-a","rows":[]}
$ curl $U/rows            (no company; from my browser, `rows-no-company.png`, which doesn't show the address bar, so it can't prove by itself that this was the deployed Worker)
{"error":"no company set: send x-test-company"}
```
