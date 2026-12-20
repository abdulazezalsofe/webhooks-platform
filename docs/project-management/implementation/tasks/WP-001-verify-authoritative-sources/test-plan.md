# WP-001 — Test plan

## Objective
Obtain PRD and Task Plan versions and compare the derived baseline. Verify the task's acceptance criteria against the linked requirements.

## Levels
Document review and consistency checks. No application tests apply.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-001-TC1 | Review / P1 | Missing original; isolated document evidence | Compare PRD version and source section to derived ID; record differences and owner. | Record unavailable source and block baseline signoff | INV-01 INV-07 |
| WP-001-TC2 | Review / P1 | Conflicting invariant; isolated document evidence | Compare PRD version and source section to derived ID; record differences and owner. | Record both texts and owner | INV-01 INV-07 |
| WP-001-TC3 | Traceability / P1 | Valid baseline and prerequisites | Review source links and decision status | Objective and acceptance criteria hold; evidence recorded | INV-01 INV-07 |

## Deliverables and commands
Review source links, decision status and document diff. Run `git diff --check`; record manual review results.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
