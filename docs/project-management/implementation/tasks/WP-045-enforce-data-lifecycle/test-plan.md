# WP-045 — Test plan

## Objective
Apply approved retention and privacy rules. Verify the task's acceptance criteria against the linked requirements.

## Levels
Select unit and integration tests for the specified behavior; include database/security or recovery tests where the task touches those boundaries.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-045-TC1 | Integration / unit / P1 | Expired payload; isolated synthetic fixture | Expire a payload and restore an older backup; inspect tombstone and deletion reapplication. | Replay denied | INV-04 INV-05 INV-07 |
| WP-045-TC2 | Integration / unit / P1 | Restore deletion ledger; isolated synthetic fixture | Expire a payload and restore an older backup; inspect tombstone and deletion reapplication. | Deleted data not exposed | INV-04 INV-05 INV-07 |
| WP-045-TC3 | Normal / unit / P1 | Valid baseline and prerequisites | Exercise valid input through the specified boundary | Objective and acceptance criteria hold; evidence recorded | INV-04 INV-05 INV-07 |

## Deliverables and commands
Create or update real automated test sources for these cases, using deterministic fixtures and controlled dependencies. Commands TBD — AVAILABLE AFTER PROJECT INITIALIZATION. Discover scripts before running.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
