# WP-004 — Test plan

## Objective
Resolve identity scopes and conflict semantics. Verify the task's acceptance criteria against the linked requirements.

## Levels
Document review and consistency checks. No application tests apply.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-004-TC1 | Review / P1 | Same key different payload; isolated document evidence | Submit identical and conflicting keys concurrently; inspect committed identities and responses. | Conflict defined | FR-ING-06 FR-ROU-01 FR-RPL-03 INV-02 |
| WP-004-TC2 | Review / P1 | Concurrent same key; isolated document evidence | Submit identical and conflicting keys concurrently; inspect committed identities and responses. | One logical result specified | FR-ING-06 FR-ROU-01 FR-RPL-03 INV-02 |
| WP-004-TC3 | Traceability / P1 | Valid baseline and prerequisites | Review source links and decision status | Objective and acceptance criteria hold; evidence recorded | FR-ING-06 FR-ROU-01 FR-RPL-03 INV-02 |

## Deliverables and commands
Review source links, decision status and document diff. Run `git diff --check`; record manual review results.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
