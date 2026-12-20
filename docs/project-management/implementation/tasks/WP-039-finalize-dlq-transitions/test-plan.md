# WP-039 — Test plan

## Objective
Terminate exhausted deliveries safely. Verify the task's acceptance criteria against the linked requirements.

## Levels
Select unit and integration tests for the specified behavior; include database/security or recovery tests where the task touches those boundaries.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-039-TC1 | Integration / unit / P1 | Age exhausted; isolated synthetic fixture | Exhaust attempts and deliver a late signal; inspect DLQ state and absence of new sends. | Terminal DLQ | FR-RET-03 FR-RET-04 INV-08 |
| WP-039-TC2 | Integration / unit / P1 | Late signal; isolated synthetic fixture | Exhaust attempts and deliver a late signal; inspect DLQ state and absence of new sends. | No send | FR-RET-03 FR-RET-04 INV-08 |
| WP-039-TC3 | Normal / unit / P1 | Valid baseline and prerequisites | Exercise valid input through the specified boundary | Objective and acceptance criteria hold; evidence recorded | FR-RET-03 FR-RET-04 INV-08 |

## Deliverables and commands
Create or update real automated test sources for these cases, using deterministic fixtures and controlled dependencies. Commands TBD — AVAILABLE AFTER PROJECT INITIALIZATION. Discover scripts before running.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
