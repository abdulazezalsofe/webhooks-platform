# WP-026 — Test plan

## Objective
Validate inbound raw HTTP requests. Verify the task's acceptance criteria against the linked requirements.

## Levels
Select unit and integration tests for the specified behavior; include database/security or recovery tests where the task touches those boundaries.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-026-TC1 | Integration / unit / P1 | Malformed JSON; isolated synthetic fixture | Send malformed and oversized JSON with distinct raw formatting; inspect rejection and captured bytes. | No event accepted | FR-ING-01 FR-ING-02 FR-ING-03 FR-ING-05 |
| WP-026-TC2 | Integration / unit / P1 | Oversized body; isolated synthetic fixture | Send malformed and oversized JSON with distinct raw formatting; inspect rejection and captured bytes. | Rejected before persistence | FR-ING-01 FR-ING-02 FR-ING-03 FR-ING-05 |
| WP-026-TC3 | Normal / unit / P1 | Valid baseline and prerequisites | Exercise valid input through the specified boundary | Objective and acceptance criteria hold; evidence recorded | FR-ING-01 FR-ING-02 FR-ING-03 FR-ING-05 |

## Deliverables and commands
Create or update real automated test sources for these cases, using deterministic fixtures and controlled dependencies. Commands TBD — AVAILABLE AFTER PROJECT INITIALIZATION. Discover scripts before running.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
