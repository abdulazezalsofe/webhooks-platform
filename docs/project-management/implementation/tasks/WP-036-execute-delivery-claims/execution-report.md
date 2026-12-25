# WP-036 — Execution report

Status DONE. Delivery claims lock the durable row, allocate a token lease and append start evidence before sending outside the transaction. The worker rechecks destination and key authorization. Expired claims record an unknown outcome before retry. Concurrent claims and stale completion were tested.

Verification: npm run typecheck, npm run lint, npm run check:boundaries, npm test and npm run test:db passed. Network delivery uses the separately tested pinned TLS transport; integration used a synthetic transport.
