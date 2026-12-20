# WP-003 — Test plan

## Objective
Approve resource ownership and role/action permissions. Verify the task's acceptance criteria against the linked requirements.

## Levels
Document review and consistency checks. No application tests apply.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-003-TC1 | Review / P1 | Cross-tenant resource; isolated document evidence | Enumerate each role and resource action; simulate cross-tenant access and concurrent owner removals. | Deny read and write | FR-IAM-02 FR-IAM-03 INV-06 |
| WP-003-TC2 | Review / P1 | Concurrent last-Owner removal; isolated document evidence | Enumerate each role and resource action; simulate cross-tenant access and concurrent owner removals. | At least one Owner remains | FR-IAM-02 FR-IAM-03 INV-06 |
| WP-003-TC3 | Traceability / P1 | Valid baseline and prerequisites | Review source links and decision status | Objective and acceptance criteria hold; evidence recorded | FR-IAM-02 FR-IAM-03 INV-06 |

## Deliverables and commands
Review source links, decision status and document diff. Run `git diff --check`; record manual review results.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
