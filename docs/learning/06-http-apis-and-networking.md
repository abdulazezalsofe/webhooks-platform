# 06 — HTTP وواجهات API وهندسة الشبكات

**الأهمية:** Critical. **المستوى:** Beginner → Advanced. **الجهد:** 16–22 ساعة.

## 1. HTTP fundamentals

HTTP protocol تطبيقي يحدد messages بين client وserver. يتكون الطلب من method, target, headers, body؛ والاستجابة من status, headers, body. فهم semantics مهم لأن Platform يرسل webhook ويحاول مجدداً عندما لا يعرف هل نُفذ الأثر.

| Method | Semantics | Idempotent؟ | ملحوظة |
|---|---|---|---|
| GET | قراءة | نعم | لا يفترض side effect |
| HEAD | metadata | نعم | لا body |
| POST | تنفيذ/إنشاء/معالجة | لا افتراضاً | retry قد يكرر side effect |
| PUT | استبدال representation | نعم حسب contract | idempotency لا تعني same response |
| PATCH | تعديل جزئي | ليس بالضرورة | يعتمد على patch semantics |
| DELETE | حذف | نعم في semantics | repeated request قد يرد status مختلفاً |

**Safe** يعني لا يطلب تغيير state المقصود من المستخدم. **Idempotent** يعني repeated identical request له نفس intended effect. POST ليس idempotent افتراضياً؛ يمكن للAPI تصميم idempotency key.

## 2. Status Codes

- 2xx: request accepted/successful وفق contract؛ لا يعني business side effect عند الطرف الآخر أصبح exactly once.
- 3xx: redirect؛ يجب عدم اتباعه عشوائياً في webhook egress.
- 400/401/403/404/409/413/422/429: أنواع أخطاء العميل/الصلاحية/conflict/body size/rate limit.
- 5xx: server error وقد يكون transient أو permanent.

لا تستخدم status classification وحده بدون error contract. مثلاً 429 يتطلب احترام Retry-After وفق السياسة؛ 401 غالباً permanent حتى تتغير credentials.

## 3. REST and API design

REST نمط معماري يستعمل resources, representations, uniform interface, stateless interactions and cache semantics. ليس مجرد "JSON over HTTP".

للمشروع:
- Ingestion API public and source-addressed.
- Management API authenticated and tenant-scoped.
- Resource route families متسقة.
- Error envelope ثابت بمعلومات آمنة وrequest_id.
- Cursor pagination للـEvents/Deliveries ذات الحجم الكبير.
- Filtering/sorting allowlisted.
- Versioning يحافظ على contracts؛ breaking change يحتاج version policy.
- OpenAPI يصف schema/auth/error/pagination، ويُختبر diff في CI.

المسار الوحيد المصرح به في PRD كمسار مصدر هو POST /v1/ingest/{source_public_id}. أما management routes في [API architecture](../architecture/10-api-and-integration-architecture.md) أمثلة مقترحة وليست implemented endpoints.

## 4. Headers and body

Headers metadata حول request مثل Content-Type, Authorization, Retry-After, Date, custom signature. لا تسجل secrets أو cookies. Headers لها limits وتفسيرات proxy/server؛ reject ambiguous/oversized content.

**Raw request body:** إذا HMAC يحسب على exact bytes، لا تحلل JSON ثم تعيد serialize قبل التحقق. اختلاف whitespace أو key ordering أو encoding يغير bytes. خزّن/احتفظ بالـraw bytes وفق retention policy؛ parsed JSON منفصل إذا تحتاج queries.

## 5. DNS, TCP, TLS and Proxies

### DNS

DNS يحول hostname إلى record(s) مثل A/AAAA. قد تتغير الإجابات بسبب TTL, load balancing أو attacker-controlled zone. فحص URL عند save time لا يكفي؛ re-resolve/validate عند الاتصال لتقليل DNS rebinding.

### TCP

TCP يوفر ordered byte stream مع retransmissions/flow control/congestion control. Connection setup يضيف handshake latency؛ keep-alive يسمح بإعادة استخدام connection لكنه يتطلب limits/timeouts. TCP ACK لا يعني التطبيق استلم/نفذ webhook.

### TLS

TLS 1.3 يوفر channel confidentiality/integrity وserver authentication باستخدام certificates. أبق certificate and hostname verification مفعلة. لا تتجاوزها عند Destination certificate error.

### Reverse Proxy

Edge proxy قد ينهي TLS، يطبق request limits/rate limits، يمرر headers مثل X-Forwarded-For. لا تثق forwarded headers إلا من trusted proxy chain. يجب اتساق request framing بين proxy وapp لتقليل request smuggling.

### Connection reuse

Keep-alive/pooling يخفض handshake cost، لكنه يحتاج idle timeout/max lifetime/connection budget. لا تحتفظ connection عالقة لDestination بطيئة دون limits.

## 6. Webhook signatures and HMAC

**Hash:** function one-way تلخص البيانات؛ لا تسترجع input.  
**Encryption:** تحول plaintext إلى ciphertext باستخدام key ويمكن عكسها بالمفتاح.  
**HMAC:** keyed message authentication code يحسب باستخدام secret + hash function؛ ليست encryption.

HMAC verification flow:
1. التقط raw bytes.
2. resolve Source/key version.
3. احسب HMAC بخوارزمية متفق عليها.
4. قارن MACs constant-time بعد decode/length validation.
5. طبق timestamp tolerance/replay protection إذا provider يدعمها.
6. ارفض invalid signature قبل durable acceptance.

HMAC secret يجب أن يكون متاحاً للـMAC operation أو لـKMS MAC service؛ hash-only لا يكفي. هذا يفسر GAP-001.

## 7. Replay attacks

المهاجم يعيد نفس request الموقّع. HMAC وحده لا يثبت freshness. عند supported contract:
- timestamp ضمن tolerance window.
- nonce/event ID uniqueness.
- dedup key محفوظ خلال retention window.
- key rotation/version.
- rate limiting.

هذه لا تمنع كل duplicates من retries المشروعة؛ يجب فصل provider retry من malicious replay عبر contract.

## 8. Retry-After and rate limiting

HTTP 429 يشير إلى throttling. Retry-After في RFC 9110 يمكن أن يكون HTTP-date أو delay-seconds. Client should cap/validate and apply backoff. لا تنشئ retry storm من كل worker بنفس الزمن.

## 9. Labs

1. اكتب webhook server يلتقط raw body ويقارن HMAC.
2. غيّر whitespace في JSON وأثبت signature mismatch مع raw-byte signing.
3. استكشف keep-alive وconnection timeout بعميل HTTP.
4. نفّذ cursor pagination بترتيب created_at/id.
5. اختبر redirect إلى localhost في egress lab محلي مع منع فعلي.
6. نفّذ 429 + Retry-After test.
7. افحص SNI/hostname validation بشهادة خاطئة داخل test environment.

### معيار الإتقان

تفسر لماذا POST retry قد يكرر side effect، لماذا TCP ACK لا يعني app success، لماذا raw bytes مهمة لـHMAC، وكيف يتغير DNS بين validation/connect، ولماذا redirects خطيرة.

## 10. مراجع

- [RFC 9110 — HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [RFC 2104 — HMAC](https://www.rfc-editor.org/rfc/rfc2104)
- [RFC 8446 — TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446)
- [RFC 9293 — TCP](https://www.rfc-editor.org/rfc/rfc9293)
- [RFC 1034 — DNS Concepts](https://www.rfc-editor.org/rfc/rfc1034)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
- [OWASP SSRF Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)
