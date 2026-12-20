# WP-022 — Test plan

## Objective
Manage authorized membership changes. Verify the task's acceptance criteria against the linked requirements.

## Levels
Select unit and integration tests for the specified behavior; include database/security or recovery tests where the task touches those boundaries.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-022-TC1 | Integration / unit / P1 | Admin changes Owner; isolated synthetic fixture | Attempt self elevation and owner changes as Admin; verify denial and audit. | Denied | FR-IAM-02 INV-06 |
| WP-022-TC2 | Integration / unit / P1 | Authorized change; isolated synthetic fixture | Attempt self elevation and owner changes as Admin; verify denial and audit. | Audit and membership agree | FR-IAM-02 INV-06 |
| WP-022-TC3 | Normal / unit / P1 | Valid baseline and prerequisites | Exercise valid input through the specified boundary | Objective and acceptance criteria hold; evidence recorded | FR-IAM-02 INV-06 |

## Deliverables and commands
Create or update real automated test sources for these cases, using deterministic fixtures and controlled dependencies. Commands TBD — AVAILABLE AFTER PROJECT INITIALIZATION. Discover scripts before running.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
