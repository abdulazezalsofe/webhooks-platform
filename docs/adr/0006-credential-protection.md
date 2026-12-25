# 0006 — credential protection

Status — Accepted. Decision backlog D-08. Product Owner and Security Owner approval recorded in WP-002.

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
Select the managed key service and define provider-specific overlap and algorithm parameters during authorized implementation.

## WP-002 policy proposal

The user explicitly approved the INV-07 amendment as Product Owner and the option A encryption, Rotation and Revocation controls as Security Owner in the conversation. See the WP-002 execution report.

- API keys: generate high entropy random tokens, display once over TLS, store a non-secret identifier and verifier hash. Compare verifiers in constant time. Check active status on every authentication and deny revoked keys.
- HMAC: encrypt each secret version with authenticated encryption and a unique nonce per encryption key. Bind organization, resource and version as associated data. Wrap the data key with a managed key. Store only ciphertext, wrapped key and required metadata.
- Restrict unwrap and decrypt to the authorized signing or verification adapter. Never log secrets, signatures or raw credentials. Fail closed if keys are unavailable, revoked or fail integrity checks.
- Rotate by creating a new version with an explicit activation and bounded overlap. Revoke immediately on compromise. Revocation overrides cached versions and overlap. Audit creation, activation, revocation and privileged use without key material.
- Verify inbound signatures against provider-defined raw bytes and constant-time comparison. Enforce provider-supported freshness checks. Sign outbound requests using the selected active version.
- Approved INV-07 amendment — API keys are stored as one-way verifiers. HMAC secrets are protected by authenticated encryption with restricted key access. Plaintext persistence is prohibited.

Hash-only HMAC storage cannot reproduce the original MAC. A protected KMS MAC operation is an alternative if algorithm support, latency and lifecycle requirements are verified. Envelope encryption requires managed key availability, access controls and recovery procedures. Exact overlap, provider algorithms and key service selection remain open for approval.

## Approval owner
Security Owner + Product Owner. Record approver, date and evidence only after authorization.

## Password implementation

WP-019 uses Node 24 Argon2id with a random 16-byte salt, 32-byte output, 19 MiB memory, two passes and one lane. The versioned verifier fixes parameters to prevent untrusted stored values from selecting excessive work. This delegated engineering choice follows the [OWASP password storage guidance](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html). Benchmark under deployment load before release.
