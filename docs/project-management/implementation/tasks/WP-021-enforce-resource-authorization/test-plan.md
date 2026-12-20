# WP-021 — Test plan

## Objective
Apply role and ownership policy to all operations. Verify the task's acceptance criteria against the linked requirements.

## Levels
Select unit and integration tests for the specified behavior; include database/security or recovery tests where the task touches those boundaries.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-021-TC1 | Integration / unit / P1 | Foreign resource ID; isolated synthetic fixture | Run role/resource cases with foreign IDs and concurrent owner removal; inspect mutations. | No data or mutation | FR-IAM-02 INV-06 |
| WP-021-TC2 | Integration / unit / P1 | Concurrent owner removal; isolated synthetic fixture | Run role/resource cases with foreign IDs and concurrent owner removal; inspect mutations. | One Owner remains | FR-IAM-02 INV-06 |
| WP-021-TC3 | Normal / unit / P1 | Valid baseline and prerequisites | Exercise valid input through the specified boundary | Objective and acceptance criteria hold; evidence recorded | FR-IAM-02 INV-06 |

## Deliverables and commands
Create or update real automated test sources for these cases, using deterministic fixtures and controlled dependencies. Commands TBD — AVAILABLE AFTER PROJECT INITIALIZATION. Discover scripts before running.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
