# WP-050 — Test plan

## Objective
Prove the restricted scaffold builds, starts and rejects invalid configuration.

| Case | Level | Setup and steps | Expected |
|---|---|---|---|
| TC1 | Unit | Validate a valid test environment | Typed configuration returned |
| TC2 | Unit | Supply invalid port or environment | Safe validation error |
| TC3 | E2E | Start application on an ephemeral port and GET / | HTTP 200 and smoke response |
| TC4 | Build | Clean install, typecheck, lint, format check and build | All commands exit zero |
| TC5 | Manual | Start development server, request /, stop process | Response succeeds and shutdown completes |

Use synthetic configuration only. Record commands and outcomes in the execution report. No external services are required.
