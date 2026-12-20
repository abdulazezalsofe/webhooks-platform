# WP-005 — Test plan

## Objective
Approve retention, deletion and backup policy. Verify the task's acceptance criteria against the linked requirements.

## Levels
Document review and consistency checks. No application tests apply.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-005-TC1 | Review / P1 | Expired payload; isolated document evidence | Classify each data class, expire synthetic records and restore an older backup; inspect lineage and deletion ledger. | Replay denied with lineage preserved | INV-04 INV-05 INV-06 |
| WP-005-TC2 | Review / P1 | Restore older backup; isolated document evidence | Classify each data class, expire synthetic records and restore an older backup; inspect lineage and deletion ledger. | Deletion ledger reapplied | INV-04 INV-05 INV-06 |
| WP-005-TC3 | Traceability / P1 | Valid baseline and prerequisites | Review source links and decision status | Objective and acceptance criteria hold; evidence recorded | INV-04 INV-05 INV-06 |

## Deliverables and commands
Review source links, decision status and document diff. Run `git diff --check`; record manual review results.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
