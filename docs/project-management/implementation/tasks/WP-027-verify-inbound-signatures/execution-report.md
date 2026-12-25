# WP-027 — Execution report

Status DONE. HMAC-SHA-256 verifies exact captured bytes with constant-time comparison. Required signatures use x-webhooks-key-id (UUID) and x-webhooks-signature (sha256=lowercase hex). Optional sources accept unsigned requests; supplied signatures are still verified. Revoked or expired keys fail closed. No freshness guarantee is implied by this format.

Verification: typecheck, lint, npm test (11 passed), and npm run test:db (5 passed). Tests exercise modified bytes, malformed signatures, valid keys and revocation against isolated PostgreSQL. Provider-specific canonicalization and freshness require separate adapters when supported.
