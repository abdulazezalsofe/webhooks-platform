# WP-041 — Test plan

## Objective
Execute bounded repeatable batch replay. Verify the task's acceptance criteria against the linked requirements.

## Levels
Select unit and integration tests for the specified behavior; include database/security or recovery tests where the task touches those boundaries.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-041-TC1 | Integration / unit / P1 | Same key different selection; isolated synthetic fixture | Interrupt a batch after one item and repeat the key with changed selection; inspect resume and conflict. | Conflict | FR-RPL-02 FR-RPL-03 INV-05 |
| WP-041-TC2 | Integration / unit / P1 | Crash mid-batch; isolated synthetic fixture | Interrupt a batch after one item and repeat the key with changed selection; inspect resume and conflict. | Resume without duplicates | FR-RPL-02 FR-RPL-03 INV-05 |
| WP-041-TC3 | Normal / unit / P1 | Valid baseline and prerequisites | Exercise valid input through the specified boundary | Objective and acceptance criteria hold; evidence recorded | FR-RPL-02 FR-RPL-03 INV-05 |

## Deliverables and commands
Create or update real automated test sources for these cases, using deterministic fixtures and controlled dependencies. Commands TBD — AVAILABLE AFTER PROJECT INITIALIZATION. Discover scripts before running.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
