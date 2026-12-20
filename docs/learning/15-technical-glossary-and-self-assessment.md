# 15 — المصطلحات التقنية والتقييم الذاتي

## 1. Glossary — Architecture and Design

| English term | المعنى العربي | تعريف مختصر | استخدامه في المشروع |
|---|---|---|---|
| Software Architecture | هندسة/معمارية البرمجيات | قرارات بنيوية عالية التأثير | Modular Monolith target |
| Architecture Driver | محرك معماري | متطلب/قيد يغير شكل النظام | durable acceptance |
| Quality Attribute | خاصية جودة | سلوك مثل reliability/security | NFR scenarios |
| Trade-off | مفاضلة | مكسب مقابل تكلفة | PostgreSQL vs Redis |
| Cohesion | التماسك | ارتباط عناصر module بهدف | Delivery ownership |
| Coupling | الترابط | اعتماد وحدة على أخرى | forbidden direct table writes |
| Bounded Context | سياق محدود | حدود معنى ونموذج Domain | Delivery vs Event |
| Aggregate | تجمّع/حد اتساق | مجموعة domain objects تحمي invariants | Delivery lifecycle |
| Entity | كيان | عنصر له identity | Event/Delivery |
| Value Object | كائن قيمة | يقارن بالقيمة | RetryPolicy |
| Domain Event | حدث مجال | واقعة داخل domain | DeliverySucceeded |
| Integration Event | حدث تكامل | رسالة عبر boundary | EventAccepted |
| Repository | مستودع | واجهة persistence للـdomain | EventRepository |
| Unit of Work | وحدة عمل | تجميع writes ضمن transaction | Event+Outbox |
| Adapter | محول | يترجم port إلى تقنية | BullMQ/HTTP adapter |
| Port | منفذ/عقد | interface يطلبه application | QueuePort |
| Dependency Injection | حقن الاعتماد | تركيب dependencies من الخارج | Nest providers |
| ADR | سجل قرار معماري | سياق وقرار وآثاره | D-01–D-16 backlog |
| C4 | نموذج C4 | مستويات رسم سياق/حاويات/مكونات/كود | project diagrams |
| Fitness Function | فحص معماري آلي | اختبار يقيس/يحمي خاصية | no cyclic dependencies |

## 2. Distributed Systems and Messaging

| English term | المعنى | تعريف | استعمال المشروع |
|---|---|---|---|
| Partial Failure | فشل جزئي | مكون يفشل والبقية تعمل | Worker fails; API remains |
| Latency | زمن الاستجابة | وقت العملية | destination response |
| Throughput | معدل الإنجاز | عمليات/زمن | deliveries/sec |
| Concurrency | التزامن | مهام تتداخل | workers |
| Parallelism | التوازي | مهام تنفذ فعلياً معاً | multi-core |
| Queue | طابور مهام | تخزين/جدولة jobs | delivery dispatch |
| Producer | منتج رسالة | ينشر job | Relay |
| Consumer | مستهلك | يعالج job | Worker |
| Acknowledgement | إقرار | إشارة قبول/انتهاء | queue ack |
| At-most-once | مرة على الأكثر | لا duplicates ولكن احتمال فقد | غير مناسب للقبول الدائم |
| At-least-once | مرة على الأقل | إعادة التسليم قد تكرر | المقترح |
| Exactly-once | مرة واحدة تماماً | ضمان محدود النطاق | لا وعد خارجي |
| Idempotency | قابلية التكرار الآمن | repeated call نفس الأثر المنطقي | consumer/replay key |
| Deduplication | إزالة التكرار | كشف identity مكرر | GAP-006 |
| Outbox | صندوق إرسال | intent durable في DB transaction | Event/Delivery dispatch |
| Relay | مرحّل | يرسل outbox to queue | Outbox Relay process |
| CDC | التقاط تغير البيانات | stream من committed DB changes | Debezium alternative |
| WAL | سجل الكتابة المسبق | log يستخدمه PostgreSQL recovery/replication | Postgres internals |
| Lease | إيجار/حجز مؤقت | ownership expires after time | relay claims |
| SKIP LOCKED | تجاوز الصفوف المقفلة | claim other rows | concurrent relays |
| Backpressure | ضغط عكسي | تقليل producer when consumer saturated | bounded scheduling |
| Poison Message | رسالة سامة | job fails repeatedly due invalid/unprocessable state | quarantine |
| DLQ | طابور الرسائل الميتة | terminal/isolated failure view | Delivery DLQ |
| Replay | إعادة تشغيل | create new delivery attempt lineage | new Delivery |
| Jitter | عشوائية تأخير | desynchronize retries | retry schedules |
| Circuit Breaker | قاطع دائرة | stop repeated calls to failing dependency | possible future |
| Bulkhead | حاجز عزل | limit resource sharing | per-destination concurrency |
| Fan-out | تفريع | one event to multiple targets | independent Deliveries |
| Ordering | الترتيب | sequence guarantee | not guaranteed in MVP |

## 3. Database and Networking

| English term | المعنى | تعريف | استعمال المشروع |
|---|---|---|---|
| ACID | خصائص المعاملة | atomicity/consistency/isolation/durability | Event+Outbox |
| MVCC | التحكم بالتزامن متعدد النسخ | row versions/snapshots | concurrent state |
| WAL | write-ahead log | log قبل page writes | crash recovery |
| Vacuum | تنظيف | reclaim dead tuples/visibility | high-write tables |
| B-tree | شجرة متوازنة | ordered index | lookup/time range |
| GIN | inverted index | composite/document search | optional JSONB filters |
| BRIN | block range index | large physically ordered data | possible event partition data |
| Composite Index | فهرس مركب | index over multiple fields | tenant/time |
| Partial Index | فهرس جزئي | rows matching predicate | pending outbox |
| Query Planner | مخطط الاستعلام | chooses execution plan | EXPLAIN |
| Connection Pool | مجمع اتصالات | bounded reusable DB connections | API/Relay/Worker |
| Deadlock | تعارض انتظار دائري | sessions wait on each other's locks | transaction retry |
| Migration | ترحيل schema | versioned DDL change | release job |
| PITR | استعادة لنقطة زمن | restore base backup + WAL | DR |
| RPO | هدف نقطة الاستعادة | max data loss window | pending target |
| RTO | هدف زمن الاستعادة | max recovery time | pending target |
| DNS | نظام أسماء النطاقات | maps hostname to address | SSRF risk |
| TCP | بروتوكول تحكم النقل | reliable ordered byte stream | HTTP transport |
| TLS | أمان طبقة النقل | encrypt/authenticate channel | HTTPS |
| HMAC | MAC بمفتاح | keyed integrity/authentication | source/destination signatures |
| Hash | دالة تجزئة | one-way digest | API key verifier |
| Encryption | تشفير | reversible with key | secret storage |
| DNS Rebinding | إعادة ربط DNS | hostname answer changes to internal IP | SSRF risk |
| SSRF | طلب جهة خادم مزور | app coerced to call attacker target | Destination URL validation |
| SNI | اسم الخادم في TLS | server name indicator | preserve TLS host validation |
| Retry-After | إعادة المحاولة بعد | HTTP timing hint | 429/503 scheduling |

## 4. Security and Operations

| Term | المعنى | تعريف | استعمال المشروع |
|---|---|---|---|
| Authentication | مصادقة | إثبات هوية principal | human/API key/source signature |
| Authorization | تفويض | هل يسمح الفعل؟ | RBAC/resource policy |
| RBAC | صلاحيات الأدوار | role maps to permissions | Owner/Admin/Developer/Viewer |
| ABAC | صلاحيات السمات | policy over attributes | organization/project/resource |
| BOLA | تفويض كائن مكسور | وصول إلى object دون scope | cross-tenant risk |
| Least Privilege | أقل صلاحية | صلاحيات ضرورية فقط | DB/KMS/GitHub token |
| STRIDE | نموذج تهديد | Spoof/Tamper/Repudiate/Disclosure/DoS/Elevation | threat model |
| SLI | مؤشر مستوى الخدمة | measurable signal | ingest commit success |
| SLO | هدف مستوى الخدمة | target for SLI | pending approval |
| SLA | اتفاق مستوى الخدمة | contractual service promise | out of current product approval |
| Error Budget | ميزانية الأخطاء | allowable unreliability | future SLO operation |
| RPO/RTO | أهداف الاستعادة | data loss/time limits | recovery plan |
| Trace | أثر موزع | causal execution path | Event lifecycle |
| Span | مقطع تتبع | one operation | relay/worker/http |
| Metric | مقياس | numeric time series | backlog/latency |
| Structured Log | سجل منظم | timestamped fields | correlation |
| Correlation ID | معرف ترابط | ties related work | request/event/delivery IDs |
| Readiness | الجاهزية | process ready for traffic | DB/queue readiness |
| Liveness | الحيوية | process alive | event loop/process health |
| Graceful Shutdown | إيقاف سلس | stop intake and finish/release work | worker SIGTERM |

## 5. Self-Assessment

أجب أولاً دون الرجوع للملاحظات. الإجابات النموذجية تأتي بعد الأسئلة.

### Basic

1. ما الفرق بين architecture وimplementation؟
2. ما الفرق بين Context وContainer في C4؟
3. ما الفرق بين Event وDelivery؟
4. ما الفرق بين Hash وEncryption؟
5. لماذا لا يكفي UUID لعزل tenants؟

### Intermediate

6. لماذا transaction Event+Outbox مهمة؟
7. ما الذي يحدث إذا Relay نشر job ثم مات قبل acknowledge؟
8. ما الفرق بين at-least-once وexactly-once؟
9. كيف تستخدم SKIP LOCKED مع عدة Relays؟
10. لماذا يجب حفظ next_attempt_at في PostgreSQL؟
11. كيف تختلف RBAC عن ABAC؟
12. لماذا لا تكفي URL validation عند إنشاء Destination؟
13. ما الفرق بين SLI وSLO وSLA؟

### Advanced

14. كيف يمكن أن ينفذ Destination أثر POST بينما Platform يسجل timeout؟
15. لماذا BullMQ PostgreSQL backend لا يلغي Application Outbox؟
16. ما الذي يتغير في تجربة isolation بين Read Committed وRepeatable Read؟
17. ما مخاطر إرجاع DLQ إلى Pending بدلاً من إنشاء Replay Delivery؟
18. كيف يمنع lease token stale worker من الكتابة فوق claimant جديد؟
19. ما الذي يمكن وما لا يمكن أن تثبته PostgreSQL unique constraint بشأن external HTTP side effect؟
20. ما trade-off في استخدام نفس PostgreSQL للـproduct data وqueue jobs؟

### Committee-level Scenarios

21. حدث تم قبوله بـ2xx لكنه لم يصل إلى Worker بعد 20 دقيقة. ما المعلومات التي تفحصها؟
22. Destination A فشل وDestination B نجح لنفس Event. ماذا يجب أن يظهر في dashboard؟
23. تغير Destination URL بعد أن أصبحت Delivery في RetryScheduled. أي config يستخدم retry/replay ولماذا؟
24. إدارة الأمن تطلب حفظ كل HMAC secret كـHash فقط. كيف تشرح التعارض وتعرض resolution؟
25. الضغط ارتفع 10x والـDB pool مشبع. هل تضيف Redis أو Workers؟ ما القياسات قبل القرار؟

## 6. Answer Key — لا تقرأه قبل محاولة الإجابة

1. Architecture تحدد الحدود والاعتمادات والضمانات؛ implementation يحققها في code/config.
2. Context يوضح النظام والعالم الخارجي؛ Container يوضح التطبيقات/العمليات ومخازن البيانات داخله.
3. Event هو input مقبول؛ Delivery هو lifecycle لإرسال ذلك Event إلى Destination واحدة.
4. Hash one-way للتحقق؛ encryption reversible مع key.
5. UUID ليس authorization؛ تحتاج principal scope وtenant query/FK.
6. يغلق dual-write loss gap: Event والنية الدائمة للعمل يلتزمان معاً.
7. قد يتكرر publish؛ consumer يجب أن يكون idempotent.
8. at-least-once يعيد deliver وقد يكرر؛ exactly-once يحتاج حدود ضمان ضيقة ولا يضمن HTTP side effect العام.
9. Claim transaction قصير + SKIP LOCKED + lease/token؛ publish خارج transaction.
10. DB هي source of truth للـdue work حتى لو queue job فقد.
11. RBAC يعتمد roles؛ ABAC يضيف attributes/resource/context.
12. DNS قد يتغير عند connection (rebinding)، والredirect قد يغير target.
13. SLI قياس، SLO target داخلي، SLA عقد خارجي.
14. الطرف الآخر نفذ وأرسل response لكنها ضاعت؛ retry قد يكرر side effect.
15. Queue.add يستخدم connection pool/autocommit منفصلاً؛ ليس جزءاً من business transaction.
16. Read Committed snapshot لكل statement؛ Repeatable Read transaction snapshot ثابت تقريباً مع serialization/visibility semantics.
17. يضيع terminal audit state ويخلط manual replay مع automatic retry؛ new Delivery preserves lineage.
18. update acknowledgement only if lease token matches active claim.
19. unique constraint تمنع duplicate rows؛ لا تمنع remote system from processing HTTP twice.
20. كلفة خدمات أقل وtransaction boundary أسهل؛ لكن DB contention/pool budget/failure domain أكبر.
21. Event row, Outbox, oldest unpublished age, Relay health, queue publish metrics, reconciliation, DB/KMS/queue errors.
22. لكل Destination Delivery مستقلة، واحدة Failed/Retry/DLQ والأخرى Succeeded؛ Event summary يعرض partial outcome.
23. قرار GAP-020: snapshot/version at Delivery creation is proposed; Replay current vs historical config needs approval.
24. HMAC يحتاج secret/key operation؛ hash لا يعيد key. Hash API keys؛ envelope-encrypt HMAC secrets/KMS MAC operation؛ amend INV-07 through approval.
25. قياس ingest/queue/DB IO/locks/pool waits/worker wait/destination latencies؛ اختبر Pool caps، query/indexes وqueue DB contention قبل تغيير backend.

## 7. Practical decision scenarios

1. **Queue backend:** اكتب قراراً تختار فيه BullMQ PG أو Redis. لا تستخدم score دون معيار. ضمن التقييم transaction relation, persistence, recovery, DB contention, connections, operations.
2. **Ordering:** Destination تطلب ترتيب أحداث per customer. ما requirement الجديد؟ ما idempotency/partition/head-of-line blocking effect؟ هل يكون per-source أم per-business-key؟
3. **Retention:** Customer يطلب حذف payload مع الاحتفاظ audit. صمم data classes and deletion schedule مع backup/privacy constraints.
4. **Service extraction:** Delivery volume تضاعف لكن DB bottleneck. أثبت لماذا خدمة مستقلة ستساعد، أو لماذا تحسين SQL/worker pools كافٍ.
5. **HMAC key:** اختر KMS encryption vs KMS MAC operation وفق algorithms/throughput/latency/provider lock-in.

### إتقان الملف

القدرة على شرح الإجابة أهم من تذكر التعريف. لكل إجابة، اربط claim بمتطلب أو architecture doc أو اختبار.
