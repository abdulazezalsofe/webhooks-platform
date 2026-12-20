# WP-006 — Test plan

## Objective
Finalize failure taxonomy and bounded retry policy. Verify the task's acceptance criteria against the linked requirements.

## Levels
Document review and consistency checks. No application tests apply.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-006-TC1 | Review / P1 | Timeout after send; isolated document evidence | Classify response and timeout fixtures; advance a fake clock through retry budget and age limits. | Unknown outcome recorded | FR-DEL-02 FR-RET-01 FR-RET-02 FR-RET-03 INV-08 |
| WP-006-TC2 | Review / P1 | Budget exhausted; isolated document evidence | Classify response and timeout fixtures; advance a fake clock through retry budget and age limits. | Terminal DLQ specified | FR-DEL-02 FR-RET-01 FR-RET-02 FR-RET-03 INV-08 |
| WP-006-TC3 | Traceability / P1 | Valid baseline and prerequisites | Review source links and decision status | Objective and acceptance criteria hold; evidence recorded | FR-DEL-02 FR-RET-01 FR-RET-02 FR-RET-03 INV-08 |

## Deliverables and commands
Review source links, decision status and document diff. Run `git diff --check`; record manual review results.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
