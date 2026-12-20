# WP-007 — Test plan

## Objective
Define authorized bounded replay with partial outcomes. Verify the task's acceptance criteria against the linked requirements.

## Levels
Document review and consistency checks. No application tests apply.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-007-TC1 | Review / P1 | Repeated batch key; isolated document evidence | Freeze a tenant-scoped batch, repeat its key and reject one item; inspect audit and per-item results. | Same result returned | FR-RPL-01 FR-RPL-02 FR-RPL-03 INV-05 |
| WP-007-TC2 | Review / P1 | One ineligible item; isolated document evidence | Freeze a tenant-scoped batch, repeat its key and reject one item; inspect audit and per-item results. | Other items retain recorded outcomes | FR-RPL-01 FR-RPL-02 FR-RPL-03 INV-05 |
| WP-007-TC3 | Traceability / P1 | Valid baseline and prerequisites | Review source links and decision status | Objective and acceptance criteria hold; evidence recorded | FR-RPL-01 FR-RPL-02 FR-RPL-03 INV-05 |

## Deliverables and commands
Review source links, decision status and document diff. Run `git diff --check`; record manual review results.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
