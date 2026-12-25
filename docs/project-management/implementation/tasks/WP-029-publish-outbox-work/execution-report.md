# WP-029 — Execution report

Status DONE. Outbox claims use SKIP LOCKED and 30-second token leases. Publication occurs outside database transactions, with one transport attempt and stable job IDs. Acknowledgements require an unexpired matching token. Invalid messages are quarantined. Queue schema migration is explicit via npm run queue:migrate.

Verification: typecheck, lint and npm run test:db passed (6 tests). The PostgreSQL integration test published a job, simulated a lost acknowledgement and expired lease, rejected stale acknowledgement and republished safely. Queue migration completed before opening the producer after an initial test exposed a startup race.
