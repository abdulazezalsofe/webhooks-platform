# WP-009 — Test plan

## Objective
Resolve config selection on retry and replay. Verify the task's acceptance criteria against the linked requirements.

## Levels
Document review and consistency checks. No application tests apply.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-009-TC1 | Review / P1 | URL edited after send; isolated document evidence | Change URL and key between attempts; compare retry snapshot and new replay configuration. | Retry uses approved snapshot | FR-RPL-01 FR-DEL-01 INV-05 |
| WP-009-TC2 | Review / P1 | Key revoked; isolated document evidence | Change URL and key between attempts; compare retry snapshot and new replay configuration. | No send with revoked key | FR-RPL-01 FR-DEL-01 INV-05 |
| WP-009-TC3 | Traceability / P1 | Valid baseline and prerequisites | Review source links and decision status | Objective and acceptance criteria hold; evidence recorded | FR-RPL-01 FR-DEL-01 INV-05 |

## Deliverables and commands
Review source links, decision status and document diff. Run `git diff --check`; record manual review results.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
