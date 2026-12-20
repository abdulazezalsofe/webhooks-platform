# 0006 — credential protection

Status — Proposed. Decision backlog D-08. No approval recorded.

## Context
INV-07 conflicts with HMAC key use.

## Problem
Protect credentials while allowing signing and verification.

## Decision drivers
Preserve documented invariants, tenant isolation, operational recoverability and MVP scope.

## Alternatives
Hash-only works for API verifiers; KMS MAC can avoid plaintext; envelope encryption supports local MAC.

## Proposed decision
Hash API keys and envelope-encrypt HMAC secrets with versioned keys and restricted decrypt adapter. Revocation overrides overlap.

## Rationale
Protect credentials while allowing signing and verification. The proposed approach balances the documented MVP constraints with explicit verification and operational boundaries.

## Positive consequences
Limits credential exposure.

## Negative consequences
KMS dependency and rotation complexity.

## Risks
Nonce reuse or stale keys; enforce unique nonces and fail closed.

## Requirements supported
FR-IAM-03, FR-ING-04, FR-DEL-01, INV-07

## Related components and documents
11 §§3–4; 22 F-01. See [decision closure](../architecture/22-decision-closure.md).

## Open questions
Approve INV-07 amendment and KMS policy.

## Approval owner
Security Owner + Product Owner. Record approver, date and evidence only after authorization.
