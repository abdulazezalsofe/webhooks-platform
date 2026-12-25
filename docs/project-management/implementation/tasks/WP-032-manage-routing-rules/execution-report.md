# WP-032 — Execution report

Status DONE. Project-scoped exact event-type rules reference an active destination in the same organization and project. Duplicate rules conflict; disabling excludes future evaluations. Event type is taken from the signed JSON type field when present.

Verification: typecheck, lint and npm run test:db passed (6 tests), including foreign destination rejection, duplicate rule and disable.
