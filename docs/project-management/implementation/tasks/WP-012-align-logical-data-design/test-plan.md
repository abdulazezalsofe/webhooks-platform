# WP-012 — Test plan

## Objective
Align logical relationships with transactions. Verify the task's acceptance criteria against the linked requirements.

## Levels
Document review and consistency checks. No application tests apply.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-012-TC1 | Review / P1 | Cross-tenant FK; isolated document evidence | Compare logical entities with each transaction and tenant relationship; check missing references. | Rejected | INV-01 INV-03 INV-04 INV-05 INV-06 |
| WP-012-TC2 | Review / P1 | Retry scheduling; isolated document evidence | Compare logical entities with each transaction and tenant relationship; check missing references. | State and intent atomic | INV-01 INV-03 INV-04 INV-05 INV-06 |
| WP-012-TC3 | Traceability / P1 | Valid baseline and prerequisites | Review source links and decision status | Objective and acceptance criteria hold; evidence recorded | INV-01 INV-03 INV-04 INV-05 INV-06 |

## Deliverables and commands
Review source links, decision status and document diff. Run `git diff --check`; record manual review results.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
