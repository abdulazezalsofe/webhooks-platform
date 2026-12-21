# Master Task Index

Stable display numbers resolve to permanent WP identifiers. Do not reuse IDs. Status is a planning snapshot. All Phase 2 tasks inherit WP-015 and WP-016 dependencies. See [execution standard](task-execution-standard.md).

| No. | ID | Title | Phase | Status | Dependencies | Specification | Test plan |
|---|---|---|---|---|---|---|---|
| 1 | WP-001 | Verify authoritative sources | 1 | BLOCKED | None | [Spec](tasks/WP-001-verify-authoritative-sources/task.md) | [Test](tasks/WP-001-verify-authoritative-sources/test-plan.md) |
| 2 | WP-002 | Approve credential policy | 1 | BLOCKED | WP-001 | [Spec](tasks/WP-002-approve-credential-policy/task.md) | [Test](tasks/WP-002-approve-credential-policy/test-plan.md) |
| 3 | WP-003 | Approve authorization matrix | 1 | BLOCKED | WP-001 | [Spec](tasks/WP-003-approve-authorization-matrix/task.md) | [Test](tasks/WP-003-approve-authorization-matrix/test-plan.md) |
| 4 | WP-004 | Define duplicate contracts | 1 | BLOCKED | WP-001 | [Spec](tasks/WP-004-define-duplicate-contracts/task.md) | [Test](tasks/WP-004-define-duplicate-contracts/test-plan.md) |
| 5 | WP-005 | Approve data lifecycle | 1 | BLOCKED | WP-001 | [Spec](tasks/WP-005-approve-data-lifecycle/task.md) | [Test](tasks/WP-005-approve-data-lifecycle/test-plan.md) |
| 6 | WP-006 | Approve retry policy | 1 | BLOCKED | WP-001 | [Spec](tasks/WP-006-approve-retry-policy/task.md) | [Test](tasks/WP-006-approve-retry-policy/test-plan.md) |
| 7 | WP-007 | Specify batch replay | 1 | BLOCKED | WP-004, WP-006 | [Spec](tasks/WP-007-specify-batch-replay/task.md) | [Test](tasks/WP-007-specify-batch-replay/test-plan.md) |
| 8 | WP-008 | Approve outbound security | 1 | BLOCKED | WP-001 | [Spec](tasks/WP-008-approve-outbound-security/task.md) | [Test](tasks/WP-008-approve-outbound-security/test-plan.md) |
| 9 | WP-009 | Approve config version policy | 1 | BLOCKED | WP-002, WP-007, WP-008 | [Spec](tasks/WP-009-approve-config-version-policy/task.md) | [Test](tasks/WP-009-approve-config-version-policy/test-plan.md) |
| 10 | WP-010 | Specify queue compatibility evidence | 1 | BLOCKED | WP-001 | [Spec](tasks/WP-010-specify-queue-compatibility-evidence/task.md) | [Test](tasks/WP-010-specify-queue-compatibility-evidence/test-plan.md) |
| 11 | WP-011 | Finalize outbox recovery | 1 | BLOCKED | WP-004 | [Spec](tasks/WP-011-finalize-outbox-recovery/task.md) | [Test](tasks/WP-011-finalize-outbox-recovery/test-plan.md) |
| 12 | WP-012 | Align logical data design | 1 | BLOCKED | WP-002, WP-003, WP-005, WP-009, WP-011 | [Spec](tasks/WP-012-align-logical-data-design/task.md) | [Test](tasks/WP-012-align-logical-data-design/test-plan.md) |
| 13 | WP-013 | Review formal ADR decisions | 1 | BLOCKED | WP-002, WP-003, WP-008, WP-010, WP-011 | [Spec](tasks/WP-013-review-formal-adr-decisions/task.md) | [Test](tasks/WP-013-review-formal-adr-decisions/test-plan.md) |
| 14 | WP-014 | Complete traceability review | 1 | BLOCKED | WP-012, WP-013, WP-005, WP-006 | [Spec](tasks/WP-014-complete-traceability-review/task.md) | [Test](tasks/WP-014-complete-traceability-review/test-plan.md) |
| 15 | WP-015 | Assess Phase 1 gate | 1 | BLOCKED | WP-014, WP-010 | [Spec](tasks/WP-015-assess-phase-1-gate/task.md) | [Test](tasks/WP-015-assess-phase-1-gate/test-plan.md) |
| 16 | WP-016 | Initialize backend foundation | 2 | BLOCKED | WP-015 | [Spec](tasks/WP-016-initialize-backend-foundation/task.md) | [Test](tasks/WP-016-initialize-backend-foundation/test-plan.md) |
| 17 | WP-017 | Validate runtime configuration | 2 | BLOCKED | WP-016 | [Spec](tasks/WP-017-validate-runtime-configuration/task.md) | [Test](tasks/WP-017-validate-runtime-configuration/test-plan.md) |
| 18 | WP-018 | Establish database access | 2 | BLOCKED | WP-017 | [Spec](tasks/WP-018-establish-database-access/task.md) | [Test](tasks/WP-018-establish-database-access/test-plan.md) |
| 19 | WP-019 | Register users and organizations | 2 | BLOCKED | WP-018 | [Spec](tasks/WP-019-register-users-and-organizations/task.md) | [Test](tasks/WP-019-register-users-and-organizations/test-plan.md) |
| 20 | WP-020 | Authenticate management sessions | 2 | BLOCKED | WP-019 | [Spec](tasks/WP-020-authenticate-management-sessions/task.md) | [Test](tasks/WP-020-authenticate-management-sessions/test-plan.md) |
| 21 | WP-021 | Enforce resource authorization | 2 | BLOCKED | WP-020 | [Spec](tasks/WP-021-enforce-resource-authorization/task.md) | [Test](tasks/WP-021-enforce-resource-authorization/test-plan.md) |
| 22 | WP-022 | Manage memberships | 2 | BLOCKED | WP-021 | [Spec](tasks/WP-022-manage-memberships/task.md) | [Test](tasks/WP-022-manage-memberships/test-plan.md) |
| 23 | WP-023 | Manage API keys | 2 | BLOCKED | WP-021 | [Spec](tasks/WP-023-manage-api-keys/task.md) | [Test](tasks/WP-023-manage-api-keys/test-plan.md) |
| 24 | WP-024 | Manage projects | 2 | BLOCKED | WP-021 | [Spec](tasks/WP-024-manage-projects/task.md) | [Test](tasks/WP-024-manage-projects/test-plan.md) |
| 25 | WP-025 | Manage source credentials | 2 | BLOCKED | WP-024, WP-023 | [Spec](tasks/WP-025-manage-source-credentials/task.md) | [Test](tasks/WP-025-manage-source-credentials/test-plan.md) |
| 26 | WP-026 | Capture and validate ingress | 2 | BLOCKED | WP-025 | [Spec](tasks/WP-026-capture-and-validate-ingress/task.md) | [Test](tasks/WP-026-capture-and-validate-ingress/test-plan.md) |
| 27 | WP-027 | Verify inbound signatures | 2 | BLOCKED | WP-026 | [Spec](tasks/WP-027-verify-inbound-signatures/task.md) | [Test](tasks/WP-027-verify-inbound-signatures/test-plan.md) |
| 28 | WP-028 | Persist accepted events | 2 | BLOCKED | WP-027, WP-018 | [Spec](tasks/WP-028-persist-accepted-events/task.md) | [Test](tasks/WP-028-persist-accepted-events/test-plan.md) |
| 29 | WP-029 | Publish outbox work | 2 | BLOCKED | WP-028 | [Spec](tasks/WP-029-publish-outbox-work/task.md) | [Test](tasks/WP-029-publish-outbox-work/test-plan.md) |
| 30 | WP-030 | Reconcile missing work | 2 | BLOCKED | WP-029 | [Spec](tasks/WP-030-reconcile-missing-work/task.md) | [Test](tasks/WP-030-reconcile-missing-work/test-plan.md) |
| 31 | WP-031 | Manage destination versions | 2 | BLOCKED | WP-024, WP-023 | [Spec](tasks/WP-031-manage-destination-versions/task.md) | [Test](tasks/WP-031-manage-destination-versions/test-plan.md) |
| 32 | WP-032 | Manage routing rules | 2 | BLOCKED | WP-031 | [Spec](tasks/WP-032-manage-routing-rules/task.md) | [Test](tasks/WP-032-manage-routing-rules/test-plan.md) |
| 33 | WP-033 | Evaluate fan-out | 2 | BLOCKED | WP-030, WP-032 | [Spec](tasks/WP-033-evaluate-fan-out/task.md) | [Test](tasks/WP-033-evaluate-fan-out/test-plan.md) |
| 34 | WP-034 | Validate outbound connections | 2 | BLOCKED | WP-031 | [Spec](tasks/WP-034-validate-outbound-connections/task.md) | [Test](tasks/WP-034-validate-outbound-connections/test-plan.md) |
| 35 | WP-035 | Sign outbound requests | 2 | BLOCKED | WP-023, WP-031, WP-034 | [Spec](tasks/WP-035-sign-outbound-requests/task.md) | [Test](tasks/WP-035-sign-outbound-requests/test-plan.md) |
| 36 | WP-036 | Execute delivery claims | 2 | BLOCKED | WP-033, WP-035 | [Spec](tasks/WP-036-execute-delivery-claims/task.md) | [Test](tasks/WP-036-execute-delivery-claims/test-plan.md) |
| 37 | WP-037 | Record attempt evidence | 2 | BLOCKED | WP-036 | [Spec](tasks/WP-037-record-attempt-evidence/task.md) | [Test](tasks/WP-037-record-attempt-evidence/test-plan.md) |
| 38 | WP-038 | Schedule bounded retries | 2 | BLOCKED | WP-037, WP-006 | [Spec](tasks/WP-038-schedule-bounded-retries/task.md) | [Test](tasks/WP-038-schedule-bounded-retries/test-plan.md) |
| 39 | WP-039 | Finalize DLQ transitions | 2 | BLOCKED | WP-038 | [Spec](tasks/WP-039-finalize-dlq-transitions/task.md) | [Test](tasks/WP-039-finalize-dlq-transitions/test-plan.md) |
| 40 | WP-040 | Implement single replay | 2 | BLOCKED | WP-039, WP-009 | [Spec](tasks/WP-040-implement-single-replay/task.md) | [Test](tasks/WP-040-implement-single-replay/test-plan.md) |
| 41 | WP-041 | Implement batch replay | 2 | BLOCKED | WP-040, WP-004 | [Spec](tasks/WP-041-implement-batch-replay/task.md) | [Test](tasks/WP-041-implement-batch-replay/test-plan.md) |
| 42 | WP-042 | Expose event and delivery queries | 2 | BLOCKED | WP-037, WP-039 | [Spec](tasks/WP-042-expose-event-and-delivery-queries/task.md) | [Test](tasks/WP-042-expose-event-and-delivery-queries/test-plan.md) |
| 43 | WP-043 | Expose dashboard statistics | 2 | BLOCKED | WP-042 | [Spec](tasks/WP-043-expose-dashboard-statistics/task.md) | [Test](tasks/WP-043-expose-dashboard-statistics/test-plan.md) |
| 44 | WP-044 | Build dashboard views | 2 | BLOCKED | WP-043 | [Spec](tasks/WP-044-build-dashboard-views/task.md) | [Test](tasks/WP-044-build-dashboard-views/test-plan.md) |
| 45 | WP-045 | Enforce data lifecycle | 2 | BLOCKED | WP-018, WP-039, WP-005 | [Spec](tasks/WP-045-enforce-data-lifecycle/task.md) | [Test](tasks/WP-045-enforce-data-lifecycle/test-plan.md) |
| 46 | WP-046 | Instrument processing | 2 | BLOCKED | WP-030, WP-037, WP-039 | [Spec](tasks/WP-046-instrument-processing/task.md) | [Test](tasks/WP-046-instrument-processing/test-plan.md) |
| 47 | WP-047 | Validate end-to-end recovery | 2 | BLOCKED | WP-041, WP-044, WP-045, WP-046 | [Spec](tasks/WP-047-validate-end-to-end-recovery/task.md) | [Test](tasks/WP-047-validate-end-to-end-recovery/test-plan.md) |
| 48 | WP-048 | Prepare release and restore | 2 | BLOCKED | WP-047 | [Spec](tasks/WP-048-prepare-release-and-restore/task.md) | [Test](tasks/WP-048-prepare-release-and-restore/test-plan.md) |
| 49 | WP-049 | Verify security and capacity | 2 | BLOCKED | WP-047, WP-048 | [Spec](tasks/WP-049-verify-security-and-capacity/task.md) | [Test](tasks/WP-049-verify-security-and-capacity/test-plan.md) |
| 50 | WP-050 | Restricted NestJS Foundation Bootstrap | 1 · Restricted enablement | DONE | None | [Spec](tasks/WP-050-restricted-nestjs-foundation-bootstrap/task.md) | [Test](tasks/WP-050-restricted-nestjs-foundation-bootstrap/test-plan.md) |
| 51 | WP-051 | Harden NestJS Bootstrap After Independent Review | 1 · Restricted enablement | VERIFIED | WP-050 | [Spec](tasks/WP-051-harden-nestjs-bootstrap/task.md) | [Test](tasks/WP-051-harden-nestjs-bootstrap/test-plan.md) |

WP-050 is explicitly owner-authorized for the initial scaffold only. Its [execution report](tasks/WP-050-restricted-nestjs-foundation-bootstrap/execution-report.md) records results. It does not complete WP-015 or unblock WP-016. WP-016 retains WP-015 as a dependency and must review the scaffold later.

BLOCKED tasks require listed dependencies and approvals. WP-001 records the user's source and baseline responses. T-to-WP mapping reconciliation remains open in its [execution report](tasks/WP-001-verify-authoritative-sources/execution-report.md).
