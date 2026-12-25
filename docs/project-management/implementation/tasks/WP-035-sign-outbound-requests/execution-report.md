# WP-035 — Execution report

Status DONE. Outbound HMAC-SHA-256 signs exact payload bytes using the referenced encrypted destination key. Revocation and disable override snapshots. RFC 4231 test vector and PostgreSQL revocation checks passed.

Verification: npm run typecheck, npm run lint, npm run check:boundaries, npm test and npm run test:db passed. Network delivery uses the separately tested pinned TLS transport; integration used a synthetic transport.
