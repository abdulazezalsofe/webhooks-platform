# WP-025 — Test plan

## Objective
Manage source endpoints and protected keys. Verify the task's acceptance criteria against the linked requirements.

## Levels
Select unit and integration tests for the specified behavior; include database/security or recovery tests where the task touches those boundaries.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-025-TC1 | Integration / unit / P1 | Disabled source; isolated synthetic fixture | Create source, rotate key and disable source; exercise overlap and rejected credentials. | Cannot ingest | FR-ING-01 FR-ING-04 INV-07 |
| WP-025-TC2 | Integration / unit / P1 | Rotate key; isolated synthetic fixture | Create source, rotate key and disable source; exercise overlap and rejected credentials. | Approved overlap enforced | FR-ING-01 FR-ING-04 INV-07 |
| WP-025-TC3 | Normal / unit / P1 | Valid baseline and prerequisites | Exercise valid input through the specified boundary | Objective and acceptance criteria hold; evidence recorded | FR-ING-01 FR-ING-04 INV-07 |

## Deliverables and commands
Create or update real automated test sources for these cases, using deterministic fixtures and controlled dependencies. Commands TBD — AVAILABLE AFTER PROJECT INITIALIZATION. Discover scripts before running.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
