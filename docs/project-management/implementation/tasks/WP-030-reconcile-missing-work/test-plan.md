# WP-030 — Test plan

## Objective
Recover lost signals from durable state. Verify the task's acceptance criteria against the linked requirements.

## Levels
Select unit and integration tests for the specified behavior; include database/security or recovery tests where the task touches those boundaries.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-030-TC1 | Integration / unit / P1 | Queue loses job; isolated synthetic fixture | Remove a queued signal for due work, run reconciliation and inspect renewed dispatch. | Work rediscovered | INV-01 INV-02 INV-08 |
| WP-030-TC2 | Integration / unit / P1 | Terminal DLQ; isolated synthetic fixture | Remove a queued signal for due work, run reconciliation and inspect renewed dispatch. | Not scheduled | INV-01 INV-02 INV-08 |
| WP-030-TC3 | Normal / unit / P1 | Valid baseline and prerequisites | Exercise valid input through the specified boundary | Objective and acceptance criteria hold; evidence recorded | INV-01 INV-02 INV-08 |

## Deliverables and commands
Create or update real automated test sources for these cases, using deterministic fixtures and controlled dependencies. Commands TBD — AVAILABLE AFTER PROJECT INITIALIZATION. Discover scripts before running.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
