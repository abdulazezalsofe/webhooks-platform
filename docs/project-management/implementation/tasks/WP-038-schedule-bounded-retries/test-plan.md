# WP-038 — Test plan

## Objective
Persist retry policy decisions. Verify the task's acceptance criteria against the linked requirements.

## Levels
Select unit and integration tests for the specified behavior; include database/security or recovery tests where the task touches those boundaries.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-038-TC1 | Integration / unit / P1 | 429 with Retry-After; isolated synthetic fixture | Return 429 with Retry-After then TLS failure; advance clock and inspect due time and terminal state. | Bounded due time | FR-RET-01 FR-RET-02 FR-DEL-02 |
| WP-038-TC2 | Integration / unit / P1 | Permanent TLS error; isolated synthetic fixture | Return 429 with Retry-After then TLS failure; advance clock and inspect due time and terminal state. | No retry | FR-RET-01 FR-RET-02 FR-DEL-02 |
| WP-038-TC3 | Normal / unit / P1 | Valid baseline and prerequisites | Exercise valid input through the specified boundary | Objective and acceptance criteria hold; evidence recorded | FR-RET-01 FR-RET-02 FR-DEL-02 |

## Deliverables and commands
Create or update real automated test sources for these cases, using deterministic fixtures and controlled dependencies. Commands TBD — AVAILABLE AFTER PROJECT INITIALIZATION. Discover scripts before running.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
