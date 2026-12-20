# WP-011 — Test plan

## Objective
Specify durable dispatch and reconciliation. Verify the task's acceptance criteria against the linked requirements.

## Levels
Document review and consistency checks. No application tests apply.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-011-TC1 | Review / P1 | Publish then crash; isolated document evidence | Simulate claim expiry, lost publish acknowledgement and missing queue signal; inspect durable recovery. | Duplicate signal safe | FR-ING-06 INV-01 INV-02 INV-08 |
| WP-011-TC2 | Review / P1 | Lost queue job; isolated document evidence | Simulate claim expiry, lost publish acknowledgement and missing queue signal; inspect durable recovery. | Due work rediscovered | FR-ING-06 INV-01 INV-02 INV-08 |
| WP-011-TC3 | Traceability / P1 | Valid baseline and prerequisites | Review source links and decision status | Objective and acceptance criteria hold; evidence recorded | FR-ING-06 INV-01 INV-02 INV-08 |

## Deliverables and commands
Review source links, decision status and document diff. Run `git diff --check`; record manual review results.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
