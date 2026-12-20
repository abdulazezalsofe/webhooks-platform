# WP-008 — Test plan

## Objective
Approve SSRF-resistant connection policy. Verify the task's acceptance criteria against the linked requirements.

## Levels
Document review and consistency checks. No application tests apply.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-008-TC1 | Review / P1 | DNS rebinding; isolated document evidence | Resolve a public hostname then return a private address at connect; verify no prohibited socket or redirect. | Prohibited socket denied | FR-ROU-03 FR-DEL-01 |
| WP-008-TC2 | Review / P1 | Redirect to metadata; isolated document evidence | Resolve a public hostname then return a private address at connect; verify no prohibited socket or redirect. | No follow | FR-ROU-03 FR-DEL-01 |
| WP-008-TC3 | Traceability / P1 | Valid baseline and prerequisites | Review source links and decision status | Objective and acceptance criteria hold; evidence recorded | FR-ROU-03 FR-DEL-01 |

## Deliverables and commands
Review source links, decision status and document diff. Run `git diff --check`; record manual review results.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
