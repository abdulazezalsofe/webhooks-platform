# Security and Privacy Architecture

Status: Proposed security design. Security Owner approval required. GAP-001, GAP-003, GAP-014 and GAP-018 remain Critical.

The credential storage amendment and controls in [ADR-0006](../adr/0006-credential-protection.md) were accepted through WP-002. Other security design decisions retain their existing status.

## 1. Security objectives

Protect tenant confidentiality and integrity, prevent unauthorized delivery, protect source and destination credentials, make accepted events durable, constrain outbound network access, and retain enough sanitized audit evidence for investigation. Security claims are design targets until tested.

## 2. Identity and authorization

- Authenticate human users separately from machine API Keys and Source HMAC verification.
- Use an approved password hashing scheme (Argon2id candidate) and secure session lifecycle.
- Resolve Organization from authenticated membership or validated credential; never trust caller-supplied tenant identity.
- Apply authorization to every resource and action, including nested Event/Delivery/Attempt access.
- Use least privilege; Viewer is read-only per US-05.
- Prevent role self-escalation and require an authorized higher role for membership/credential changes.
- Workers reload resource ownership from PostgreSQL; queue payload tenant fields are not trusted.
- Exact Owner/Admin/Developer/Viewer permission matrix is pending GAP-003; Project membership model pending GAP-004.

## 3. API key and HMAC secret distinction

A one-way hash is appropriate for a random API key used only for verification: store a non-secret key prefix/identifier and a cryptographic verifier hash; display the raw key once. A verifier hash cannot be used to calculate HMAC.

Source and Destination HMAC secrets must be retrievable by a tightly controlled cryptographic operation. Proposed MVP design:
1. Generate high-entropy secret per Source/Destination key version.
2. Generate or obtain a Data Encryption Key (DEK).
3. Encrypt secret with authenticated encryption (for example AES-256-GCM) using a unique nonce and bound associated data (tenant, resource, key version).
4. Wrap DEK using a Key Encryption Key (KEK) protected by a KMS or equivalent controlled key service.
5. Store ciphertext, nonce, wrapped DEK, algorithm/version metadata and key reference; never store plaintext secret.
6. Decrypt only inside the authorized signature-verification/signing adapter; minimize memory lifetime and never log.
7. Rotate by adding a new key version and an explicit activation/overlap window; revoke old version after approved propagation.
8. Audit create, rotate, revoke and privileged read/use events without logging key material.

If a managed KMS provides MAC operations, evaluate whether it supports the required HMAC algorithm, throughput, latency, regional behavior and key lifecycle. It is an alternative, not assumed available.

WP-002 approved the INV-07 amendment distinguishing API-key hashing from encrypted HMAC secret protection. See ADR-0006 for the approved controls.

## 4. Cryptographic and signature controls

- Use a modern HMAC algorithm such as HMAC-SHA-256 only after confirming provider contract.
- Verify exact raw bytes and canonicalization defined by provider.
- Parse bounded signature inputs; compare in constant time.
- Include key ID/version and rotation overlap.
- Use timestamp tolerance and replay defenses where supported.
- Enforce TLS in transit; certificate validation must remain enabled.
- Use random nonces and unique encryption nonces; never reuse an AEAD nonce under the same key.
- Separate credential encryption keys from application signing secrets.
- Define key backup/recovery and rotation procedure before production.

HMAC authenticity does not prove that a request is fresh unless timestamp/nonce policy is included. The provider's replay semantics must be explicit.

## 5. SSRF and outbound destination safety

Destination URL validation is a network security control, not just URL syntax validation. Proposed controls:
- allow only approved schemes (HTTPS-only is safest default; source says TLS-only, exact policy pending);
- reject userinfo, unsupported ports, malformed hostnames and IP literal forms unless explicitly supported;
- resolve DNS and reject loopback, private, link-local, multicast, unspecified, reserved and cloud metadata ranges for IPv4 and IPv6;
- re-resolve/validate at connection time to resist DNS rebinding;
- pin the actual validated address for the connection while preserving Host and TLS SNI/certificate hostname verification;
- prevent proxy environment variables from bypassing policy;
- disable redirects by default; if enabled later, revalidate every redirect target and strip credentials across origins;
- apply outbound egress firewall/network policy as defense in depth;
- cap response size, connect/read/total timeouts and concurrent connections;
- never send platform secrets to an untrusted redirect target.

A pre-save DNS check alone is insufficient: DNS may change between validation and connect. GAP-014 remains pending for allowed schemes, redirects and exact policy.

## 6. Inbound and application protections

- Bound body size, header count/size, JSON depth and parsing time.
- Rate-limit by available trusted dimensions (IP, Source, Organization) without treating IP as identity.
- Avoid request smuggling by using consistent proxy/application framing and rejecting ambiguous lengths.
- Validate custom outbound header names/values; block hop-by-hop and host/authorization overrides.
- Protect session cookies with Secure, HttpOnly and appropriate SameSite; use CSRF defenses if cookie auth.
- Restrict CORS to explicit Dashboard origins.
- Keep dependencies updated; scan source and container images; use secret scanning.
- Use parameterized queries and allowlisted filters.
- Fail closed on signature, authorization, KMS and TLS failures.

## 7. Tenant isolation

Tenant isolation requires defense in depth:
- authenticated Organization context;
- centralized policy checks;
- tenant-scoped repositories;
- composite tenant foreign keys;
- negative cross-tenant tests on all resource paths;
- worker-side DB ownership revalidation;
- optional PostgreSQL RLS only after connection-pool context is designed;
- no raw payload in telemetry or cross-tenant shared cache keys.

## 8. Privacy and data minimization

GAP-008 and GAP-017 remain unresolved. Define bounded retention for raw payload, headers, attempts, audit, logs, traces and backups. Redact Authorization, Cookie, API key, signature and other configured sensitive headers. Do not log raw body, HMAC secret, full API key, database URL or response body by default. Payload access must be explicitly authorized and auditable. Define deletion/anonymization and backup expiry without silently violating INV-04/INV-05.

## 9. Threat model linkage

See [STRIDE Threat Model](12-threat-model.md) and [Threat Boundary Diagram](diagrams/20-security-trust-boundaries.mmd).

## 10. Security approval gates

Before pilot:
- close GAP-001, GAP-003, GAP-014, GAP-017 and GAP-018;
- validate secret encryption and rotation;
- test SSRF including DNS rebinding and IPv6;
- verify tenant isolation across APIs, workers and replay;
- review dependency/container/secrets scans;
- verify redaction and access audit;
- document security incident and credential revocation runbooks.

## 11. References

- [RFC 2104 — HMAC](https://www.rfc-editor.org/rfc/rfc2104)
- [OWASP SSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
- [NIST SP 800-57 Part 1 Rev. 5](https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final)
