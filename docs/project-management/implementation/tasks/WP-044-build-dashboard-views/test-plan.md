# WP-044 — Test plan

## Objective
Present event search and delivery visibility. Verify the task's acceptance criteria against the linked requirements.

## Levels
Select unit and integration tests for the specified behavior; include database/security or recovery tests where the task touches those boundaries.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-044-TC1 | Integration / unit / P1 | Viewer opens dashboard; isolated synthetic fixture | Open dashboard as Viewer and inspect a partially successful event; verify read-only per-target view. | Read-only controls | FR-DSH-01 FR-DSH-02 FR-DSH-03 |
| WP-044-TC2 | Integration / unit / P1 | Partial delivery; isolated synthetic fixture | Open dashboard as Viewer and inspect a partially successful event; verify read-only per-target view. | Per-target status shown | FR-DSH-01 FR-DSH-02 FR-DSH-03 |
| WP-044-TC3 | Normal / unit / P1 | Valid baseline and prerequisites | Exercise valid input through the specified boundary | Objective and acceptance criteria hold; evidence recorded | FR-DSH-01 FR-DSH-02 FR-DSH-03 |

## Deliverables and commands
Create or update real automated test sources for these cases, using deterministic fixtures and controlled dependencies. Commands TBD — AVAILABLE AFTER PROJECT INITIALIZATION. Discover scripts before running.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
