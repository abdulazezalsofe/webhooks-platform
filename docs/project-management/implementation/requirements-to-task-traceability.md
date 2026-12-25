# Requirements to task traceability

Derived mapping to [requirements inventory](../../architecture/01-requirements-and-architecture-drivers.md) §§2–4. PRD is external; IDs are preserved from the derived inventory. Mapping does not approve requirements.

| Requirement | Tasks |
|---|---|
| FR-DEL-01 | [WP-002](tasks/WP-002-approve-credential-policy/task.md), [WP-008](tasks/WP-008-approve-outbound-security/task.md), [WP-009](tasks/WP-009-approve-config-version-policy/task.md), [WP-031](tasks/WP-031-manage-destination-versions/task.md), [WP-035](tasks/WP-035-sign-outbound-requests/task.md), [WP-036](tasks/WP-036-execute-delivery-claims/task.md) |
| FR-DEL-02 | [WP-006](tasks/WP-006-approve-retry-policy/task.md), [WP-036](tasks/WP-036-execute-delivery-claims/task.md), [WP-038](tasks/WP-038-schedule-bounded-retries/task.md) |
| FR-DEL-03 | [WP-037](tasks/WP-037-record-attempt-evidence/task.md) |
| FR-DEL-04 | [WP-037](tasks/WP-037-record-attempt-evidence/task.md) |
| FR-DSH-01 | [WP-014](tasks/WP-014-complete-traceability-review/task.md), [WP-043](tasks/WP-043-expose-dashboard-statistics/task.md), [WP-044](tasks/WP-044-build-dashboard-views/task.md) |
| FR-DSH-02 | [WP-042](tasks/WP-042-expose-event-and-delivery-queries/task.md), [WP-044](tasks/WP-044-build-dashboard-views/task.md) |
| FR-DSH-03 | [WP-042](tasks/WP-042-expose-event-and-delivery-queries/task.md), [WP-044](tasks/WP-044-build-dashboard-views/task.md) |
| FR-IAM-01 | [WP-019](tasks/WP-019-register-users-and-organizations/task.md), [WP-020](tasks/WP-020-authenticate-management-sessions/task.md) |
| FR-IAM-02 | [WP-003](tasks/WP-003-approve-authorization-matrix/task.md), [WP-014](tasks/WP-014-complete-traceability-review/task.md), [WP-020](tasks/WP-020-authenticate-management-sessions/task.md), [WP-021](tasks/WP-021-enforce-resource-authorization/task.md), [WP-022](tasks/WP-022-manage-memberships/task.md), [WP-024](tasks/WP-024-manage-projects/task.md) |
| FR-IAM-03 | [WP-002](tasks/WP-002-approve-credential-policy/task.md), [WP-003](tasks/WP-003-approve-authorization-matrix/task.md), [WP-023](tasks/WP-023-manage-api-keys/task.md) |
| FR-ING-01 | [WP-025](tasks/WP-025-manage-source-credentials/task.md), [WP-026](tasks/WP-026-capture-and-validate-ingress/task.md) |
| FR-ING-02 | [WP-026](tasks/WP-026-capture-and-validate-ingress/task.md) |
| FR-ING-03 | [WP-026](tasks/WP-026-capture-and-validate-ingress/task.md) |
| FR-ING-04 | [WP-002](tasks/WP-002-approve-credential-policy/task.md), [WP-025](tasks/WP-025-manage-source-credentials/task.md), [WP-027](tasks/WP-027-verify-inbound-signatures/task.md) |
| FR-ING-05 | [WP-026](tasks/WP-026-capture-and-validate-ingress/task.md) |
| FR-ING-06 | [WP-004](tasks/WP-004-define-duplicate-contracts/task.md), [WP-011](tasks/WP-011-finalize-outbox-recovery/task.md), [WP-014](tasks/WP-014-complete-traceability-review/task.md), [WP-028](tasks/WP-028-persist-accepted-events/task.md) |
| FR-RET-01 | [WP-006](tasks/WP-006-approve-retry-policy/task.md), [WP-038](tasks/WP-038-schedule-bounded-retries/task.md) |
| FR-RET-02 | [WP-006](tasks/WP-006-approve-retry-policy/task.md), [WP-038](tasks/WP-038-schedule-bounded-retries/task.md) |
| FR-RET-03 | [WP-006](tasks/WP-006-approve-retry-policy/task.md), [WP-039](tasks/WP-039-finalize-dlq-transitions/task.md) |
| FR-RET-04 | [WP-039](tasks/WP-039-finalize-dlq-transitions/task.md), [WP-042](tasks/WP-042-expose-event-and-delivery-queries/task.md) |
| FR-ROU-01 | [WP-004](tasks/WP-004-define-duplicate-contracts/task.md), [WP-032](tasks/WP-032-manage-routing-rules/task.md), [WP-033](tasks/WP-033-evaluate-fan-out/task.md) |
| FR-ROU-02 | [WP-032](tasks/WP-032-manage-routing-rules/task.md) |
| FR-ROU-03 | [WP-008](tasks/WP-008-approve-outbound-security/task.md), [WP-031](tasks/WP-031-manage-destination-versions/task.md), [WP-034](tasks/WP-034-validate-outbound-connections/task.md), [WP-049](tasks/WP-049-verify-security-and-capacity/task.md) |
| FR-RPL-01 | [WP-007](tasks/WP-007-specify-batch-replay/task.md), [WP-009](tasks/WP-009-approve-config-version-policy/task.md), [WP-040](tasks/WP-040-implement-single-replay/task.md) |
| FR-RPL-02 | [WP-007](tasks/WP-007-specify-batch-replay/task.md), [WP-014](tasks/WP-014-complete-traceability-review/task.md), [WP-041](tasks/WP-041-implement-batch-replay/task.md) |
| FR-RPL-03 | [WP-004](tasks/WP-004-define-duplicate-contracts/task.md), [WP-007](tasks/WP-007-specify-batch-replay/task.md), [WP-040](tasks/WP-040-implement-single-replay/task.md), [WP-041](tasks/WP-041-implement-batch-replay/task.md) |
| INV-01 | [WP-001](tasks/WP-001-verify-authoritative-sources/task.md), [WP-010](tasks/WP-010-specify-queue-compatibility-evidence/task.md), [WP-011](tasks/WP-011-finalize-outbox-recovery/task.md), [WP-012](tasks/WP-012-align-logical-data-design/task.md), [WP-013](tasks/WP-013-review-formal-adr-decisions/task.md), [WP-015](tasks/WP-015-assess-phase-1-gate/task.md), [WP-016](tasks/WP-016-initialize-backend-foundation/task.md), [WP-018](tasks/WP-018-establish-database-access/task.md), [WP-028](tasks/WP-028-persist-accepted-events/task.md), [WP-029](tasks/WP-029-publish-outbox-work/task.md), [WP-030](tasks/WP-030-reconcile-missing-work/task.md), [WP-046](tasks/WP-046-instrument-processing/task.md), [WP-047](tasks/WP-047-validate-end-to-end-recovery/task.md), [WP-048](tasks/WP-048-prepare-release-and-restore/task.md) |
| INV-02 | [WP-004](tasks/WP-004-define-duplicate-contracts/task.md), [WP-010](tasks/WP-010-specify-queue-compatibility-evidence/task.md), [WP-011](tasks/WP-011-finalize-outbox-recovery/task.md), [WP-015](tasks/WP-015-assess-phase-1-gate/task.md), [WP-028](tasks/WP-028-persist-accepted-events/task.md), [WP-029](tasks/WP-029-publish-outbox-work/task.md), [WP-030](tasks/WP-030-reconcile-missing-work/task.md), [WP-036](tasks/WP-036-execute-delivery-claims/task.md), [WP-046](tasks/WP-046-instrument-processing/task.md), [WP-047](tasks/WP-047-validate-end-to-end-recovery/task.md) |
| INV-03 | [WP-012](tasks/WP-012-align-logical-data-design/task.md), [WP-015](tasks/WP-015-assess-phase-1-gate/task.md), [WP-033](tasks/WP-033-evaluate-fan-out/task.md), [WP-036](tasks/WP-036-execute-delivery-claims/task.md), [WP-047](tasks/WP-047-validate-end-to-end-recovery/task.md) |
| INV-04 | [WP-005](tasks/WP-005-approve-data-lifecycle/task.md), [WP-012](tasks/WP-012-align-logical-data-design/task.md), [WP-015](tasks/WP-015-assess-phase-1-gate/task.md), [WP-037](tasks/WP-037-record-attempt-evidence/task.md), [WP-045](tasks/WP-045-enforce-data-lifecycle/task.md) |
| INV-05 | [WP-005](tasks/WP-005-approve-data-lifecycle/task.md), [WP-007](tasks/WP-007-specify-batch-replay/task.md), [WP-009](tasks/WP-009-approve-config-version-policy/task.md), [WP-012](tasks/WP-012-align-logical-data-design/task.md), [WP-015](tasks/WP-015-assess-phase-1-gate/task.md), [WP-040](tasks/WP-040-implement-single-replay/task.md), [WP-041](tasks/WP-041-implement-batch-replay/task.md), [WP-045](tasks/WP-045-enforce-data-lifecycle/task.md), [WP-047](tasks/WP-047-validate-end-to-end-recovery/task.md) |
| INV-06 | [WP-003](tasks/WP-003-approve-authorization-matrix/task.md), [WP-005](tasks/WP-005-approve-data-lifecycle/task.md), [WP-012](tasks/WP-012-align-logical-data-design/task.md), [WP-013](tasks/WP-013-review-formal-adr-decisions/task.md), [WP-015](tasks/WP-015-assess-phase-1-gate/task.md), [WP-016](tasks/WP-016-initialize-backend-foundation/task.md), [WP-017](tasks/WP-017-validate-runtime-configuration/task.md), [WP-018](tasks/WP-018-establish-database-access/task.md), [WP-019](tasks/WP-019-register-users-and-organizations/task.md), [WP-021](tasks/WP-021-enforce-resource-authorization/task.md), [WP-022](tasks/WP-022-manage-memberships/task.md), [WP-024](tasks/WP-024-manage-projects/task.md), [WP-032](tasks/WP-032-manage-routing-rules/task.md), [WP-034](tasks/WP-034-validate-outbound-connections/task.md), [WP-042](tasks/WP-042-expose-event-and-delivery-queries/task.md), [WP-046](tasks/WP-046-instrument-processing/task.md), [WP-048](tasks/WP-048-prepare-release-and-restore/task.md), [WP-049](tasks/WP-049-verify-security-and-capacity/task.md) |
| INV-07 | [WP-001](tasks/WP-001-verify-authoritative-sources/task.md), [WP-002](tasks/WP-002-approve-credential-policy/task.md), [WP-013](tasks/WP-013-review-formal-adr-decisions/task.md), [WP-015](tasks/WP-015-assess-phase-1-gate/task.md), [WP-023](tasks/WP-023-manage-api-keys/task.md), [WP-025](tasks/WP-025-manage-source-credentials/task.md), [WP-027](tasks/WP-027-verify-inbound-signatures/task.md), [WP-031](tasks/WP-031-manage-destination-versions/task.md), [WP-035](tasks/WP-035-sign-outbound-requests/task.md), [WP-045](tasks/WP-045-enforce-data-lifecycle/task.md), [WP-049](tasks/WP-049-verify-security-and-capacity/task.md) |
| INV-08 | [WP-006](tasks/WP-006-approve-retry-policy/task.md), [WP-011](tasks/WP-011-finalize-outbox-recovery/task.md), [WP-015](tasks/WP-015-assess-phase-1-gate/task.md), [WP-030](tasks/WP-030-reconcile-missing-work/task.md), [WP-039](tasks/WP-039-finalize-dlq-transitions/task.md), [WP-047](tasks/WP-047-validate-end-to-end-recovery/task.md) |

## Quality domains

| Domain in §3 | Tasks |
|---|---|
| Reliability / Recovery | WP-011, WP-028–030, WP-036–039, WP-047–048 |
| Delivery Guarantee / Idempotency | WP-004, WP-028–030, WP-033, WP-036–041 |
| Scalability / Rate Limiting | WP-006, WP-010, WP-034, WP-041, WP-049 |
| Security / Tenant Isolation | WP-002–003, WP-008, WP-021–027, WP-031, WP-034–035, WP-049 |
| Observability | WP-046, WP-048 |

NFR domains have no invented numeric requirement IDs.

WP-050 provides restricted scaffolding supporting INV-01 and INV-06 without implementing either invariant. WP-016 retains responsibility for later foundation compliance review.

[WP-051](tasks/WP-051-harden-nestjs-bootstrap/task.md) hardens the WP-050 scaffold and verifies its process and build behavior. It implements neither invariant and leaves the original gates unchanged.

WP-001 records D-001–D-004 responses and acceptance of the local mapping and gaps. WP-002 records the subsequent Product Owner and Security Owner approval for option A.

WP-002 records Product Owner and Security Owner approval of the INV-07 credential amendment in [ADR-0006](../../adr/0006-credential-protection.md). Implementation remains assigned to later tasks.

WP-003 records approval of the authorization matrix and tenant isolation controls in [ADR-0005](../../adr/0005-tenant-authorization.md).

WP-004 records project owner approval of [duplicate contracts](tasks/WP-004-define-duplicate-contracts/duplicate-contract.md). WP-005 records project owner approval of the [data lifecycle policy](tasks/WP-005-approve-data-lifecycle/data-lifecycle.md).

WP-006 through WP-012 record [engineering decisions](phase-1-engineering-decisions.md) and [logical data review](logical-data-review.md). WP-013 through WP-015 retain the [gate blockers](phase-1-gate-report.md).

[Semantic review](phase-1-semantic-review.md) records the current verification scenarios and remaining approval dependency.

WP-013–015 are DONE following the recorded ADR-0011 approval and gate review. See [gate assessment](phase-1-gate-report.md).
