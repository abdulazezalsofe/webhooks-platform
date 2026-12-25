# WP-037 — Execution report

Status DONE. Attempt start and result are separate append-only evidence rows with unique stage identity. Completion requires the current unexpired token and matching attempt number. Stale results cannot overwrite state. Integration tested unknown recovery, duplicate execution and rejected evidence updates.

Verification: npm run typecheck, npm run lint, npm run check:boundaries, npm test and npm run test:db passed. Network delivery uses the separately tested pinned TLS transport; integration used a synthetic transport.
