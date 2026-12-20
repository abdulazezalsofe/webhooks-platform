# WP-037 — Test plan

## Objective
Persist immutable attempt evidence. Verify the task's acceptance criteria against the linked requirements.

## Levels
Select unit and integration tests for the specified behavior; include database/security or recovery tests where the task touches those boundaries.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-037-TC1 | Integration / unit / P1 | Stale result; isolated synthetic fixture | Append start and result, submit a stale result and attempt mutation; inspect immutable history. | Cannot overwrite current state | FR-DEL-03 FR-DEL-04 INV-04 |
| WP-037-TC2 | Integration / unit / P1 | Repeat result; isolated synthetic fixture | Append start and result, submit a stale result and attempt mutation; inspect immutable history. | No duplicate evidence | FR-DEL-03 FR-DEL-04 INV-04 |
| WP-037-TC3 | Normal / unit / P1 | Valid baseline and prerequisites | Exercise valid input through the specified boundary | Objective and acceptance criteria hold; evidence recorded | FR-DEL-03 FR-DEL-04 INV-04 |

## Deliverables and commands
Create or update real automated test sources for these cases, using deterministic fixtures and controlled dependencies. Commands TBD — AVAILABLE AFTER PROJECT INITIALIZATION. Discover scripts before running.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
