# WP-036 — Test plan

## Objective
Coordinate one current delivery claim. Verify the task's acceptance criteria against the linked requirements.

## Levels
Select unit and integration tests for the specified behavior; include database/security or recovery tests where the task touches those boundaries.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-036-TC1 | Integration / unit / P1 | Concurrent workers; isolated synthetic fixture | Race two claims and drop the response after remote acceptance; inspect lease and unknown outcome. | One active claim | FR-DEL-01 FR-DEL-02 INV-02 INV-03 |
| WP-036-TC2 | Integration / unit / P1 | Crash after send; isolated synthetic fixture | Race two claims and drop the response after remote acceptance; inspect lease and unknown outcome. | Outcome unknown | FR-DEL-01 FR-DEL-02 INV-02 INV-03 |
| WP-036-TC3 | Normal / unit / P1 | Valid baseline and prerequisites | Exercise valid input through the specified boundary | Objective and acceptance criteria hold; evidence recorded | FR-DEL-01 FR-DEL-02 INV-02 INV-03 |

## Deliverables and commands
Create or update real automated test sources for these cases, using deterministic fixtures and controlled dependencies. Commands TBD — AVAILABLE AFTER PROJECT INITIALIZATION. Discover scripts before running.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
