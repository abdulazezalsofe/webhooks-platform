# WP-002 — Test plan

## Objective
Prepare INV-07 amendment and credential lifecycle for approval. Verify the task's acceptance criteria against the linked requirements.

## Levels
Document review and consistency checks. No application tests apply.

## Cases

| Case ID | Type / priority | Preconditions and setup | Steps | Expected result | Requirement |
|---|---|---|---|---|---|
| WP-002-TC1 | Review / P1 | Hash-only HMAC; isolated document evidence | Trace key creation, verification, MAC generation and revocation; inspect storage for plaintext or hash-only MAC. | Reject as unusable for MAC | FR-IAM-03 FR-ING-04 FR-DEL-01 INV-07 |
| WP-002-TC2 | Review / P1 | Revoked version; isolated document evidence | Trace key creation, verification, MAC generation and revocation; inspect storage for plaintext or hash-only MAC. | Policy denies use | FR-IAM-03 FR-ING-04 FR-DEL-01 INV-07 |
| WP-002-TC3 | Traceability / P1 | Valid baseline and prerequisites | Review source links and decision status | Objective and acceptance criteria hold; evidence recorded | FR-IAM-03 FR-ING-04 FR-DEL-01 INV-07 |

## Deliverables and commands
Review source links, decision status and document diff. Run `git diff --check`; record manual review results.
Record actual commands, results, failures and exceptions in the execution report. No tests have been run for this future task.
