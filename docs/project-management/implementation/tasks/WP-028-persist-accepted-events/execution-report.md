# WP-028 — Execution report

Status DONE. Ingestion commits raw Event and Outbox intent in one transaction before returning 202. Source and project are locked and active key state rechecked. Per-source request keys expire after 24 hours; provider event_id is retained with the Event. Same identity with changed bytes returns 409. No key creates a new Event.

Verification: typecheck, lint and npm run test:db passed (5 tests). HTTP integration covers concurrent duplicate requests, conflicting keys and provider identities, invalid signatures, and a PostgreSQL-triggered Outbox failure proving rollback and no 2xx.
