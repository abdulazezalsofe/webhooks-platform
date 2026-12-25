# WP-030 — Execution report

Status DONE. Bounded reconciliation scans rediscover unrouted Events and due or expired-lease Deliveries without a recent or unpublished signal. Repairs create fresh outbox IDs and record a reason. Terminal deliveries are excluded. Relay runs the scan every 30 seconds.

Verification: typecheck, lint and npm run test:db passed (6 tests). Tests simulated lost published signals, verified a single repair, and excluded routed Events and DLQ Deliveries. Database restoration and sustained outage remain release exercises.
