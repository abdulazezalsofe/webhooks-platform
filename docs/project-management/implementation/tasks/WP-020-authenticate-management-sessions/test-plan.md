# WP-020 — Test plan

## Objective
Authenticate human principals securely. Verify the task's acceptance criteria against the linked requirements.

## Levels
Select unit and integration tests for the specified behavior; include database/security or recovery tests where the task touches those boundaries.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-020-TC1 | Integration / unit / P1 | Revoked session; isolated synthetic fixture | Authenticate, revoke the session and retry; inspect authorization and error responses. | Access denied | FR-IAM-01 FR-IAM-02 |
| WP-020-TC2 | Integration / unit / P1 | Invalid password; isolated synthetic fixture | Authenticate, revoke the session and retry; inspect authorization and error responses. | Generic denial | FR-IAM-01 FR-IAM-02 |
| WP-020-TC3 | Normal / unit / P1 | Valid baseline and prerequisites | Exercise valid input through the specified boundary | Objective and acceptance criteria hold; evidence recorded | FR-IAM-01 FR-IAM-02 |

## Deliverables and commands
Create or update real automated test sources for these cases, using deterministic fixtures and controlled dependencies. Commands TBD — AVAILABLE AFTER PROJECT INITIALIZATION. Discover scripts before running.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
