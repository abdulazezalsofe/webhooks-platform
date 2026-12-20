# WP-013 — Test plan

## Objective
Collect explicit ADR approvals and evidence. Verify the task's acceptance criteria against the linked requirements.

## Levels
Document review and consistency checks. No application tests apply.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-013-TC1 | Review / P1 | No approval evidence; isolated document evidence | Inspect each proposed ADR for owner, status and evidence; reject unsupported acceptance. | Status stays Proposed | INV-01 INV-06 INV-07 |
| WP-013-TC2 | Review / P1 | Rejected proposal; isolated document evidence | Inspect each proposed ADR for owner, status and evidence; reject unsupported acceptance. | Dependent work remains blocked | INV-01 INV-06 INV-07 |
| WP-013-TC3 | Traceability / P1 | Valid baseline and prerequisites | Review source links and decision status | Objective and acceptance criteria hold; evidence recorded | INV-01 INV-06 INV-07 |

## Deliverables and commands
Review source links, decision status and document diff. Run `git diff --check`; record manual review results.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
