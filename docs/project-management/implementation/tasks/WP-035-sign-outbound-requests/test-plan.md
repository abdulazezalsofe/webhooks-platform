# WP-035 — Test plan

## Objective
Sign requests under approved contract. Verify the task's acceptance criteria against the linked requirements.

## Levels
Select unit and integration tests for the specified behavior; include database/security or recovery tests where the task touches those boundaries.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-035-TC1 | Integration / unit / P1 | Revoked key; isolated synthetic fixture | Sign a fixed byte fixture with a test key; verify MAC then revoke the key and retry. | No send | FR-DEL-01 INV-07 |
| WP-035-TC2 | Integration / unit / P1 | Known test vector; isolated synthetic fixture | Sign a fixed byte fixture with a test key; verify MAC then revoke the key and retry. | Expected MAC | FR-DEL-01 INV-07 |
| WP-035-TC3 | Normal / unit / P1 | Valid baseline and prerequisites | Exercise valid input through the specified boundary | Objective and acceptance criteria hold; evidence recorded | FR-DEL-01 INV-07 |

## Deliverables and commands
Create or update real automated test sources for these cases, using deterministic fixtures and controlled dependencies. Commands TBD — AVAILABLE AFTER PROJECT INITIALIZATION. Discover scripts before running.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
