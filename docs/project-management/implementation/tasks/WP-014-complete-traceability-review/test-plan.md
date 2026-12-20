# WP-014 — Test plan

## Objective
Verify requirement-to-design coverage. Verify the task's acceptance criteria against the linked requirements.

## Levels
Document review and consistency checks. No application tests apply.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-014-TC1 | Review / P1 | Missing requirement link; isolated document evidence | Walk each source ID through design, task and test plan; flag missing links. | Review fails | FR-ING-06 FR-RPL-02 FR-IAM-02 FR-DSH-01 |
| WP-014-TC2 | Review / P1 | Unapproved policy; isolated document evidence | Walk each source ID through design, task and test plan; flag missing links. | Marked blocked | FR-ING-06 FR-RPL-02 FR-IAM-02 FR-DSH-01 |
| WP-014-TC3 | Traceability / P1 | Valid baseline and prerequisites | Review source links and decision status | Objective and acceptance criteria hold; evidence recorded | FR-ING-06 FR-RPL-02 FR-IAM-02 FR-DSH-01 |

## Deliverables and commands
Review source links, decision status and document diff. Run `git diff --check`; record manual review results.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
