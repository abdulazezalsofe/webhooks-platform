# Phase 1 Closure Backlog

Documentation and approval only. No application or executable spike.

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
| 50 | WP-050 | Restricted NestJS Foundation Bootstrap | 1 · Restricted enablement | DONE | None | [Spec](tasks/WP-050-restricted-nestjs-foundation-bootstrap/task.md) | [Test](tasks/WP-050-restricted-nestjs-foundation-bootstrap/test-plan.md) |
| 51 | WP-051 | Harden NestJS Bootstrap After Independent Review | 1 · Restricted enablement | VERIFIED | WP-050 | [Spec](tasks/WP-051-harden-nestjs-bootstrap/task.md) | [Test](tasks/WP-051-harden-nestjs-bootstrap/test-plan.md) |
