# Threat Model — STRIDE

Status: Proposed threat model; Security Owner review and validation required. No implemented controls are claimed.

## 1. Scope and assets

Assets: customer payloads, Event/Delivery history, Organization membership, API Keys, HMAC secrets, Destination URLs, signing keys, DB credentials, Outbox messages, queue state, audit records, logs/traces, deployment credentials and backup data.

Trust boundaries: public Ingestion, Management API, queue/worker process boundary, outbound HTTP, database/KMS, CI/CD and operations plane.

Risk scale: Likelihood and Impact use Low / Medium / High / Critical as qualitative prioritization, not measured probabilities. Residual risk remains until controls are implemented and tested.

## 2. STRIDE register

| ID | Asset / STRIDE | Threat scenario and impact | Likelihood / Impact | Proposed mitigation | Residual risk / owner / validation |
|---|---|---|---|---|---|
| TH-01 | Tenant data — Information Disclosure | User changes resource ID to read another Organization's Event or payload | High / Critical | Derive tenant from principal; scoped repositories; composite FKs; negative tests | Medium until tests; Security Owner; cross-tenant API suite |
| TH-02 | Membership — Elevation of Privilege | Developer changes own role or invokes Owner-only replay/key action | Medium / Critical | Central policy matrix, server-side role assignment, audit | Medium; Product + Security; authorization matrix tests |
| TH-03 | HMAC secret — Information Disclosure | DB dump or log exposes plaintext secret, enabling forged events/deliveries | Medium / Critical | Envelope encryption, KMS/KEK, strict decrypt adapter, no secret logs, rotation | Medium; Security Owner; DB dump and log scan |
| TH-04 | Source ingestion — Spoofing / Tampering | Attacker sends forged or modified payload without valid signature | Medium / High | Exact raw-body HMAC verification, key version, timing-safe compare, timestamp/replay policy | Medium pending provider contract; Security Owner; negative signature tests |
| TH-05 | Destination HTTP — SSRF | Malicious URL/DNS targets loopback, private network or cloud metadata | High / Critical | Connection-time DNS/IP checks, address pinning, redirect off, egress firewall | Medium; Security Owner/Platform; SSRF and DNS rebinding suite |
| TH-06 | Outbound HTTP — Information Disclosure | Redirect forwards signature or custom credentials to attacker-controlled origin | Medium / High | Disable redirects; revalidate every hop if later allowed; strip sensitive headers cross-origin | Low/Medium; Security Owner; redirect tests |
| TH-07 | Queue message — Tampering / Spoofing | Forged/stale job claims another tenant or resource | Medium / High | Treat queue payload as hint; reload DB ownership; signed transport if threat warrants | Low/Medium; Technical Lead; tampered-job test |
| TH-08 | Outbox / Event — Repudiation | Actor disputes replay or configuration change | Medium / Medium | Append audit record with actor, request ID, action, resource, timestamp | Medium until retention approved; Product/Security; audit review |
| TH-09 | API availability — Denial of Service | Large body, burst, expensive JSON or tenant flood exhausts DB/CPU | High / High | Request bounds, rate limits, quotas, connection pool caps, backpressure | Medium; Technical Lead; load/abuse tests |
| TH-10 | Worker availability — Denial of Service | Destination hangs or returns huge body, consuming workers | High / High | Timeouts, bounded response capture, concurrency bulkheads, graceful cancellation | Medium; Technical Lead; slow/large response tests |
| TH-11 | Attempt history — Tampering | Application code or operator modifies old attempt to hide failure | Medium / High | Append-only DB permissions, immutable API, audit; controlled retention | Low/Medium; Technical Lead; DB permission tests |
| TH-12 | Credential lifecycle — Spoofing / Elevation | Revoked or old key remains accepted after rotation | Medium / High | Versioned keys, explicit overlap/revocation, cache invalidation, audit | Medium pending policy; Security Owner; rotation/revoke tests |
| TH-13 | Logs/traces — Information Disclosure | Payload, cookie, Authorization or signature is emitted to telemetry | High / High | Allowlisted structured fields, redaction at source and exporter, no raw body logs | Medium; Security/Operations; synthetic secret scan |
| TH-14 | Backup — Information Disclosure / Tampering | Backup object is exposed or corrupted; restore cannot be trusted | Medium / Critical | Encryption, least privilege, immutable/offsite copy, integrity and restore drills | Medium; Platform/Security; restore drill |
| TH-15 | DNS — Spoofing / Tampering | DNS rebinding changes validated public host to private address before connect | Medium / Critical | Resolve at connect, pin validated IP, preserve TLS hostname check, egress policy | Medium; Security Owner; controlled rebinding test |
| TH-16 | Replay — Repudiation / DoS | Repeated or oversized batch replay creates a delivery storm | High / High | Permission, idempotency key, bounded batch, rate control, audit and preview | Medium; Product/Technical Lead; repeated request and batch tests |
| TH-17 | CI/CD — Elevation / Tampering | Compromised workflow token alters release or exfiltrates secrets | Medium / Critical | Least-privilege GitHub token, protected environment approval, pinned actions, secret scopes | Medium; Platform Owner; workflow review |
| TH-18 | Database — Tampering / DoS | SQL injection or pool exhaustion compromises data or availability | Medium / Critical | Parameterized queries, validation, connection budgets, statement timeouts, patching | Medium; Technical Lead; SAST/DB abuse tests |

## 3. Priority threats before pilot

TH-01, TH-03, TH-05, TH-09, TH-12, TH-13 and TH-15 are release blockers until mitigation is implemented and validated. This list is a proposed security gate, not an approved risk acceptance.

## 4. Assumptions and limitations

- Hosting provider, network architecture and KMS provider are not selected.
- No penetration test or dependency scan evidence exists.
- Threat likelihoods are qualitative engineering estimates.
- Legal/privacy obligations and data residency are not specified.
- The design does not claim protection against compromise of the trusted application runtime or KMS administrator.

## 5. References

- [OWASP SSRF Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)
- [OWASP Logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
- [NIST Key Management](https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final)
