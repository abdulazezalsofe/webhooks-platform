# 0009 — outbound safety

Status — Accepted. Decision backlog D-12. Security Owner delegated consistent security design decisions in Phase 1.

## Context
Customer destinations cross the network trust boundary.

## Problem
Prevent access to internal resources and credential leakage.

## Decision drivers
Preserve documented invariants, tenant isolation, operational recoverability and MVP scope.

## Alternatives
URL-only checks permit rebinding; proxy-only controls depend on network configuration.

## Proposed decision
Require HTTPS, validated pinned socket address, original TLS hostname, no redirects and independent egress restrictions.

## Rationale
Prevent access to internal resources and credential leakage. The proposed approach balances the documented MVP constraints with explicit verification and operational boundaries.

## Positive consequences
Defense across application and network.

## Negative consequences
Restricts destination compatibility.

## Risks
DNS changes and proxy bypass require adversarial tests.

## Requirements supported
FR-ROU-03; NFR Security

## Related components and documents
11 §5; 12 TH-05/15; 22 F-07. See [decision closure](../architecture/22-decision-closure.md).

## Open questions
Verify deployment egress restrictions before production use. WP-008 specifies HTTPS on port 443 and connection pinning in the [Phase 1 decisions](../project-management/implementation/phase-1-engineering-decisions.md).

## Approval owner
Security Owner. Record approver, date and evidence only after authorization.
