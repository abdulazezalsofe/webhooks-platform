# WP-034 — Test plan

## Objective
Enforce SSRF-safe HTTP transport. Verify the task's acceptance criteria against the linked requirements.

## Levels
Select unit and integration tests for the specified behavior; include database/security or recovery tests where the task touches those boundaries.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-034-TC1 | Integration / unit / P1 | DNS rebinding; isolated synthetic fixture | Return public DNS then private DNS at connection; attempt redirect and invalid TLS; inspect blocked connections. | Private socket denied | FR-ROU-03 INV-06 |
| WP-034-TC2 | Integration / unit / P1 | Certificate mismatch; isolated synthetic fixture | Return public DNS then private DNS at connection; attempt redirect and invalid TLS; inspect blocked connections. | Connection rejected | FR-ROU-03 INV-06 |
| WP-034-TC3 | Normal / unit / P1 | Valid baseline and prerequisites | Exercise valid input through the specified boundary | Objective and acceptance criteria hold; evidence recorded | FR-ROU-03 INV-06 |

## Deliverables and commands
Create or update real automated test sources for these cases, using deterministic fixtures and controlled dependencies. Commands TBD — AVAILABLE AFTER PROJECT INITIALIZATION. Discover scripts before running.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
