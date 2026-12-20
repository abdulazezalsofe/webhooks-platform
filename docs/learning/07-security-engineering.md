# 07 — هندسة الأمن والحماية

**الأهمية:** Critical. **المستوى:** Beginner → Advanced. **الجهد:** 18–24 ساعة.

## 1. Security objectives and threat thinking

استخدم Confidentiality, Integrity, Availability (CIA) كمدخل، ثم حدد assets وtrust boundaries وabuse cases. في Webhooks Platform الأصول تشمل payloads وtenant data وAPI keys وHMAC secrets وDestination URLs وDB credentials وqueue messages وlogs/backups.

Threat Model الحالي يستخدم STRIDE:
- Spoofing: تزوير identity/source.
- Tampering: تعديل message/data.
- Repudiation: إنكار replay/config action.
- Information Disclosure: تسريب payload/tenant/secrets.
- Denial of Service: استنزاف DB/Workers.
- Elevation of Privilege: تصعيد role.

راجع [Threat Model](../architecture/12-threat-model.md).

## 2. Authentication vs Authorization

**Authentication (AuthN):** من أنت؟ credential يثبت principal.  
**Authorization (AuthZ):** ماذا يسمح لهذا principal أن يفعل على resource محدد؟

**RBAC:** policy حسب role مثل Owner/Admin/Developer/Viewer. جيد للـMVP كبداية، لكنه يحتاج permission matrix لكل resource/action.  
**ABAC:** policy تعتمد attributes مثل organization_id, project_id, action, resource status, environment. قد يكمل RBAC عندما تحتاج Project scope.

القاعدة في النظام multi-tenant: استخرج Organization context من authenticated membership/API key؛ لا تثق organization_id القادم من body/header. افحص authorization لكل read/write nested resource.

## 3. Tenant Isolation

Defense in depth:
1. Trusted tenant context من principal.
2. Central policy/guards.
3. Tenant-scoped repositories/queries.
4. Composite foreign keys.
5. Worker reload/revalidate resources from DB.
6. Optional PostgreSQL RLS بعد تصميم pool context.
7. Negative cross-tenant tests.

UUID صعب التخمين لكنه ليس authorization. GAP-003 وGAP-018 Critical حتى تتحدد matrix and coverage.

## 4. API Key vs HMAC Secret: لماذا التخزين مختلف؟

| Material | كيف يستخدم؟ | التخزين الصحيح المقترح |
|---|---|---|
| API Key | Client يرسله؛ platform يتحقق أن القيمة مساوية للمفتاح المولد | تخزين verifier hash + prefix/id؛ لا نحتاج استرجاع raw key |
| HMAC Secret | Platform يحتاج استخدامه لحساب/التحقق من MAC | تشفير authenticated encryption مع KEK/KMS أو KMS MAC operation |

**Hash** one-way؛ لا يعيد plaintext. **Encryption** reversible مع key. إذا خزنت HMAC secret كـHash فقط فلن تستطع حساب MAC لاحقاً. لذلك المقترح: hash API keys، وencrypt HMAC secrets using envelope encryption. هذا resolution تقني مقترح لـGAP-001 وليس اعتماداً لتعديل INV-07.

### Envelope Encryption

1. Generate DEK.
2. Encrypt secret باستخدام AEAD (مثلاً AES-GCM) مع nonce فريد.
3. Wrap DEK بواسطة KEK داخل KMS/controlled key service.
4. Store ciphertext, nonce, wrapped DEK, key version and metadata.
5. Decrypt فقط ضمن protected signer/verifier boundary.
6. لا تسجل plaintext ولا تطبعه ولا تحتفظ به طويلاً.
7. Rotate key version مع overlap policy ثم revoke old key.

لا تعِد استخدام GCM nonce تحت نفس key. KMS outage يجب أن يفشل closed، لا يرجع إلى plaintext.

## 5. Passwords and sessions

Password hashing ليس encryption. استخدم adaptive password hash مثل Argon2id وفق OWASP recommendations، مع salt per password وparameters مقيّمة على hardware. لا تخترع parameters من blog عشوائي.

Human auth session يحتاج lifecycle, expiration, revocation, MFA/password reset policy. إذا cookie-based: Secure, HttpOnly, appropriate SameSite + CSRF defenses. إذا token-based: expiry, refresh, revocation and storage risk. القرار لم يعتمد بعد.

## 6. HMAC Signature Controls

- Provider-specific canonicalization.
- Exact raw body.
- Key version/id.
- Algorithm agreed.
- Constant-time compare.
- Timestamp tolerance and replay policy.
- Key rotation and overlap.
- Audit rotation/revocation without logging key.

HMAC authenticity لا تثبت freshness بدون timestamp/nonce controls. RFC 2104 هو معيار HMAC.

## 7. SSRF and DNS Rebinding

Destination URL يقدمه tenant غير موثوق. Platform هو الذي ينفذ network request من شبكة داخلية؛ لذلك قد يتحول feature إلى server-side request forgery.

الضوابط المقترحة:
- Allow approved schemes (HTTPS-only strict default pending).
- Reject userinfo, malformed hostname, unsupported port.
- Reject loopback, private, link-local, multicast, unspecified, reserved, metadata IP ranges IPv4/IPv6.
- Resolve/validate DNS at connection time.
- Pin selected validated IP for socket while preserving Host/SNI/certificate hostname check.
- Disable redirects by default; if ever allowed, revalidate each hop and strip sensitive headers across origins.
- Egress firewall/network policy defense-in-depth.
- Ignore proxy env vars unless explicitly controlled.
- Cap response size, timeout, concurrency.
- Do not forward secrets to redirects.

GAP-014 remains Critical. A DNS lookup only at create time is insufficient because DNS may change before connection.

## 8. OWASP API Security

ادرس API Security Top 10 2023، خصوصاً:
- Broken Object Level Authorization (BOLA): user changes object ID and reads another tenant.
- Broken Authentication.
- Broken Object Property Level Authorization: overexposed/mass assignment.
- Unrestricted Resource Consumption: body/batch/rate limits.
- Broken Function Level Authorization: Viewer can trigger replay.
- Server Side Request Forgery.
- Security Misconfiguration.
- Improper Inventory Management.
- Unsafe Consumption of APIs.

اربط كل فئة باختبار threat model وليس checklist نظرياً.

## 9. Input Validation, DoS and Logs

- Body/header/depth/request time bounds.
- Allowlisted custom headers; block Host/Authorization/hop-by-hop overrides.
- JSON parsing limits and rate limits.
- Parameterized SQL and safe sorting.
- No raw payload/Authorization/Cookie/HMAC/API keys in logs.
- Structured allowlisted telemetry fields.
- Audit privileged credential changes and replay.
- Dependency/container/image scans.

Privacy: GAP-008/GAP-017 تحددان retention, deletion, redaction. لا تستنتج أن append-only Attempt means indefinite raw payload retention.

## 10. Security Labs

1. نفذ API key issuance: show once, store hash, revoke.
2. نفذ HMAC source secret encryption local-only using test key, and verify signature; don't build production KMS with dev key.
3. جرّب modified raw body / stale timestamp.
4. اكتب cross-tenant test matrix لـEvents/Deliveries/Replay.
5. أنشئ SSRF test harness يرفض loopback/private/link-local/IPv6 metadata; لا تمس شبكات خارجية.
6. اختبر DNS rebinding logic using controlled local DNS.
7. تحقق أن synthetic secret canaries لا تظهر في logs/traces.
8. اختبر role escalation وViewer write denial.

### معيار الإتقان

تشرح Hash vs Encryption vs HMAC، لماذا السر المشترك قابل للاستخدام يحتاج حماية قابلة للاسترجاع، كيف تمنع BOLA، ولماذا create-time URL validation وحده لا يمنع SSRF.

## 11. مراجع

- [OWASP API Security Top 10](https://api-security.owasp.org/)
- [OWASP SSRF Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)
- [OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [OWASP Access Control](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [OWASP Logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
- [RFC 2104 HMAC](https://www.rfc-editor.org/rfc/rfc2104)
- [NIST SP 800-57 Part 1 Rev. 5 — Key Management](https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final)
