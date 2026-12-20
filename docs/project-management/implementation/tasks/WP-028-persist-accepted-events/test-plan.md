# WP-028 — Test plan

## Objective
Commit Event and dispatch intent atomically. Verify the task's acceptance criteria against the linked requirements.

## Levels
Select unit and integration tests for the specified behavior; include database/security or recovery tests where the task touches those boundaries.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-028-TC1 | Integration / unit / P1 | Commit fails; isolated synthetic fixture | Force commit failure and repeat a key with changed payload; inspect response and Event/Outbox atomicity. | No 2xx or partial records | FR-ING-06 INV-01 INV-02 |
| WP-028-TC2 | Integration / unit / P1 | Same key different body; isolated synthetic fixture | Force commit failure and repeat a key with changed payload; inspect response and Event/Outbox atomicity. | Conflict | FR-ING-06 INV-01 INV-02 |
| WP-028-TC3 | Normal / unit / P1 | Valid baseline and prerequisites | Exercise valid input through the specified boundary | Objective and acceptance criteria hold; evidence recorded | FR-ING-06 INV-01 INV-02 |

## Deliverables and commands
Create or update real automated test sources for these cases, using deterministic fixtures and controlled dependencies. Commands TBD — AVAILABLE AFTER PROJECT INITIALIZATION. Discover scripts before running.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
