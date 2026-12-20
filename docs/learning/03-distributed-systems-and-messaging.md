# 03 — الأنظمة الموزعة والمراسلة

**الأهمية:** Critical. **المستوى:** Intermediate → Advanced. **الجهد:** 20–28 ساعة.

## 1. لماذا الأنظمة الموزعة صعبة؟

في process واحد، استدعاء دالة محلية عادة يعطي نتيجة أو exception. عبر الشبكة لا تعرف دائماً ما حدث في الطرف الآخر. قد تصل الرسالة ولا يصل ACK، أو يصل ACK بعد timeout عند المرسل، أو ينفذ الطرف الآخر side effect ثم تنقطع الاستجابة، أو تتغير DNS answer، أو تصل packets بترتيب مختلف.

هذا هو **Partial Failure**: جزء من النظام يفشل ولا يتوقف النظام كله. لذلك لا تترجم timeout إلى "الطرف الآخر لم ينفذ".

## 2. الأساسيات

| المصطلح | الفكرة |
|---|---|
| Process / Thread | process مساحة تشغيل مستقلة؛ thread مسار تنفيذ داخل process |
| Concurrency | مهام تتداخل زمنياً |
| Parallelism | تنفيذ فعلي في الوقت نفسه على أكثر من core/resource |
| Latency | زمن إنجاز طلب |
| Throughput | عدد العمليات لكل وحدة زمن |
| Timeout | حد انتظار، وليس إثباتاً أن العملية لم تحدث |
| Network Partition | مكونات لا تستطيع التواصل رغم استمرارها |
| Clock Skew | اختلاف ساعة جهازين |
| Consistency | قواعد ما يراه القارئ بعد الكتابة |
| Availability | هل تستطيع الخدمة الرد الآن؟ وبأي contract؟ |
| Fault Tolerance | استمرار/استعادة عند فشل مكون |

الساعة wall clock قد تنحرف؛ استخدم monotonic clock لقياس المدة داخل process، وUTC timestamps للأحداث، ولا تستنتج causality من timestamps وحدها. Lamport clocks توضح partial order causality، لكنها ليست ضرورية مباشرة لنسخة MVP.

## 3. Synchronous vs Asynchronous

**Synchronous HTTP:** Ingestion API ينتظر DB commit ثم يرد. هذا هو الحد المتزامن الذي يمنح مصدر webhook قرار قبول.

**Asynchronous:** بعد commit ينشر Relay dispatch، ثم Worker يعالج job. المزايا: فصل latency ومعدل معالجة Destination عن Provider. التكلفة: queue delay وduplicates وstate tracking وreplay وobservability.

## 4. Queue vs Pub/Sub vs Event Stream

- **Work Queue:** job يلتقطه Worker واحد من مجموعة متنافسة لإنجاز task.
- **Pub/Sub:** message تصل إلى عدة subscriptions/consumers حسب broker.
- **Message Broker:** بنية تستقبل وتخزن وتوجه messages مثل RabbitMQ/Kafka/Redis queue.
- **Event Notification:** إشعار أن شيئاً حدث، وقد يحتاج المستهلك استرجاع التفاصيل.
- **Event Sourcing:** events هي السجل الأساسي للحالة.
- **Producer:** ينشر job/message.
- **Consumer:** يتسلم ويعالج.
- **Worker:** process ينفذ application use case.
- **Acknowledgement:** إشارة للوسيط أنه انتهى/قبل المسؤولية؛ ليست إثباتاً لأثر HTTP exactly once.
- **Consumer Group:** مجموعة instances تتقاسم partitions/workload في Kafka وأنظمة مشابهة.

في المشروع، Queue job يحمل ID/schema version/correlation، لا raw payload أو tenant claims موثوقة؛ Worker يعيد تحميل البيانات من PostgreSQL.

## 5. Delivery Semantics

| Semantics | المعنى | الخطر |
|---|---|---|
| At-most-once | لا تكرر التسليم، لكن قد تفقد العمل | Message loss |
| At-least-once | أعد التسليم حتى تؤكد/تنجح وفق السياسة | Duplicates |
| Exactly-once | يجب تحديد حدود الضمان بدقة؛ ليس ضماناً عاماً لأثر HTTP الخارجي | ادعاء مضلل |

مثال:
1. Worker يرسل POST.
2. Destination تعالج العملية.
3. Destination ترسل 200.
4. الشبكة تسقط الاستجابة.
5. Worker يسجل timeout.
6. Retry يعيد POST.

لا يعرف Platform هل أثرت المحاولة الأولى في النظام الخارجي. لذلك يرسل event_id/delivery_id ثابتاً ويطلب من العميل deduplicate.

**Idempotency:** تنفيذ العملية مرة أو عدة مرات يعطي النتيجة المنطقية نفسها. لا تعني أن الطلب لم يتكرر؛ بل تجعل تكراره آمناً عند تعريف المفتاح والـscope والاحتفاظ.

**Deduplication:** كشف مفاتيح سبق قبولها. يحتاج scope/window/business rule. GAP-006 ما زال يطلب قراراً حول provider event ID ومفتاح التكرار والمدة.

## 6. Transactional Outbox بعمق

### Dual Write

تطبيق يكتب في PostgreSQL ثم Queue:
- DB commit ثم crash قبل Queue → Event stranded.
- Queue publish ثم DB rollback → Worker يرى Event غير موجود.
- retry قد يكرر message لكنه لا يصلح atomicity.

### Transactional Outbox

داخل transaction واحدة:

~~~sql
BEGIN;
INSERT INTO events (...);
INSERT INTO outbox_messages (...);
COMMIT;
~~~

بعدها Relay:
1. يقرأ صفوفاً due وغير منشورة.
2. يحجز batch باستخدام FOR UPDATE SKIP LOCKED أو lease.
3. ينهي transaction القصيرة.
4. ينشر message إلى Queue.
5. يحدث published marker إذا lease token لا يزال صحيحاً.

لا تمسك row locks أثناء network call. إذا نجح Queue publish ثم سقط Relay قبل تحديث published_at، سينشر مجدداً. لهذا consumer idempotent.

### Claim, Lease, SKIP LOCKED

SKIP LOCKED يسمح لعدة Relay processes بتجاوز الصفوف التي يحجزها الآخرون بدلاً من الانتظار. لكنه لا يمنع duplicate publish عبر crash بين publish/ack. Lease expiry تعيد العمل بعد موت Relay. Lease token يمنع claimant قديماً من تأكيد حالة claimant أحدث.

### Polling vs CDC

| الخيار | كيف يعمل؟ | المزايا | الكلفة/الملاءمة |
|---|---|---|---|
| Polling | استعلام دوري عن Outbox table | بسيط، state visible، لا connector | query/lock overhead؛ مفضل بداية |
| CDC | قراءة تغيرات committed من WAL عبر logical decoding | stream فعال ومتعدد المستهلكين | replication slots/WAL retention/Debezium/Kafka ops |
| DB trigger sends queue | trigger ينفذ external side effect | يبدو فورياً | لا تستخدم network I/O داخل DB trigger كحل ذري |
| Post-commit publish فقط | publish بعد transaction | سهل | crash window تبقى |

Debezium PostgreSQL connector يأخذ initial consistent snapshot ثم يقرأ تغييرات committed عبر logical decoding/WAL. عند اختياره راقب replication slot وWAL retention وتغيير schema. CDC لا يلغي idempotency.

### Outbox في مراحل لاحقة

لا يكفي EventAccepted فقط:
- Fan-out: احفظ Delivery + DeliveryDispatch Outbox معاً.
- Retry: احفظ next_attempt_at + RetryDue Outbox معاً.
- Replay: احفظ new Delivery + audit + dispatch Outbox في transaction واحدة.

### Queue Reconciliation

لا تعتبر published_at دليلاً أن job لن تضيع مطلقاً. PostgreSQL يحتفظ بالعمل المستحق، وreconciliation يكتشف Deliveries due التي لا تملك dispatch نشطاً ويعيد نشر wake-up. Queue ليست سجل المنتج النهائي.

## 7. Queue Technologies

| التقنية | النموذج | ما تتعلمه | موقف المشروع |
|---|---|---|---|
| BullMQ | Job queue for Node/TS مع Redis أو PostgreSQL backend | Queue, Worker, retries, locks, stalled jobs, delayed jobs, concurrency | مرشح مشروط، وليس ADR Accepted |
| Redis | In-memory data structure store وBullMQ default backend | RDB/AOF persistence, replication, failover, maxmemory, latency | backend محتمل، ليس قرار Cache |
| PostgreSQL queue | Jobs في جداول، locking + notifications | DB pool, SQL transaction, bloat/vacuum | BullMQ PG candidate؛ shares DB |
| RabbitMQ | Broker: exchanges, queues, routing, manual ACK and publisher confirms | ACK/NACK, confirms, durability, DLX, quorum queues | بديل broker جدي |
| Kafka | Distributed append-only log + partitions + consumer groups | offsets, ordering per partition, retention, replication, transactions | ليس MVP؛ تعلم fundamentals |

**BullMQ PostgreSQL:** الوثائق الحالية تقول إن backend يستخدم جداول ووظائف SQL ضمن transactions، ويستخدم LISTEN/NOTIFY لإيقاظ Workers مع connection مخصص. Redis يبقى default والأكثر اختباراً وفق BullMQ docs. Pool/listener connections تستهلك DB capacity. [BullMQ PG backend](https://docs.bullmq.io/guide/postgresql).

**حد المعاملة المهم:** NestJS docs for Transactional Outbox تذكر أن Queue.add يستخدم connection pool مستقلاً/autocommit، ولا يدخل business transaction التي تحفظ Event. لذلك BullMQ PG لا يحل Application Outbox. اقرأ [NestJS Outbox](https://docs.nestjs.com/reliability/outbox) مع [BullMQ PostgreSQL](https://docs.bullmq.io/guide/postgresql).

**RabbitMQ:** Publisher confirms تثبت broker acceptance وفق protocol؛ consumer ACK يثبت acknowledgment، لكن هناك نافذة duplicate إن ضاع ACK. [RabbitMQ confirms](https://www.rabbitmq.com/docs/confirms).

**Kafka:** Producer idempotence/transactions يمكن أن تقدم guarantees داخل حدود Kafka والـoffset/transaction؛ لا تجعل arbitrary HTTP side effect exactly-once. [Kafka Documentation](https://kafka.apache.org/documentation/).

## 8. Reliability Patterns

### Retry + Exponential Backoff + Jitter

إذا كل العملاء يعيدون المحاولة بعد 5 ثوانٍ بالضبط يتكون Retry Storm. Backoff يزيد الانتظار، وJitter يوزع المواعيد.

~~~text
ceiling(n) = min(maxDelay, baseDelay * 2^(n-1))
delay(n)   = Uniform(0, ceiling(n))  // full-jitter candidate
~~~

احفظ next_attempt_at في DB. اقرأ Retry-After من 429/503 وفق HTTP semantics ثم طبّق bounds معتمدة.

### Timeout

حد أقصى للانتظار. افصل connect timeout عن request/response timeout إن كان client يدعم. Timeout لا يعني عدم التنفيذ في الطرف الآخر.

### Circuit Breaker

يوقف محاولات مؤقتاً عند تكرر فشل dependency. حالات Closed/Open/Half-open. قد يضيف تعقيداً لكل Destination؛ لا تضفه قبل أدلة timeout/retry/rate limiting.

### Bulkhead

يعزل الموارد حتى لا يستهلك Destination واحد Worker capacity. مثال: حد concurrency لكل host/tenant مع capacity عامة.

### Backpressure

إذا producers أسرع من consumers، أبطئ producer/الجدولة أو ارفض بعض الطلبات. لا تجعل queue تنمو بلا حد. احتفظ durable intent وقس backlog age.

### Rate Limiting / Throttling

تنظيم عدد الطلبات خلال interval. عرّف scope: IP, Source, Organization, Destination. Distributed rate limiting أصعب من counter داخل process لأن replicas تشترك في quota.

### DLQ and Replay

DLQ حالة تشغيلية نهائية بعد retry budget. Replay عملية جديدة ذات audit/new Delivery ID. لا تعدّل history السابق ولا تعيد DLQ إلى automatic scheduler.

## 9. متى ندرس CAP/Sagas/Consensus؟

أساسيات CAP وpartial failure تستحق القراءة لفهم availability/consistency. لكن MVP مع relational DB وOutbox لا يحتاج تنفيذ consensus algorithm أو Saga framework. تعلم المبادئ الآن، وعمق التنفيذ عند ظهور distributed transactions أو multi-region.

## 10. Labs

1. اصنع dual-write bug: DB commit ثم process exit قبل enqueue.
2. أضف Outbox بجدول وRelay polling.
3. شغّل Relay instances متعددة واستخدم SKIP LOCKED.
4. اقطع الاتصال بعد Queue publish وقبل acknowledge وأثبت duplicate.
5. اجعل consumer idempotent بمفتاح فريد.
6. أوقف Queue backend ثم شغّل reconciliation.
7. اجعل Fake Destination يعالج POST ويقطع response؛ لاحظ duplicate effect.
8. نفذ retry + jitter + Retry-After + terminal DLQ.
9. قارن BullMQ PG وRedis تحت workload مصغر وسجل DB pool/CPU/latency.

### معيار الإتقان

تشرح dual write وleases وduplicate publish وat-least-once وunknown HTTP outcome وqueue reconciliation ولماذا Event Sourcing مختلف، ولماذا Kafka/Redis ليسا اختيارات تلقائية.

## 11. موارد

- [AWS Prescriptive Guidance — Transactional Outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)
- [BullMQ Architecture](https://docs.bullmq.io/guide/architecture) · [Workers](https://docs.bullmq.io/guide/workers) · [Retries](https://docs.bullmq.io/guide/retrying-failing-jobs)
- [Debezium PostgreSQL Connector](https://debezium.io/documentation/reference/stable/connectors/postgresql.html)
- [RabbitMQ confirms](https://www.rabbitmq.com/docs/confirms)
- [MIT 6.5840 Distributed Systems, Spring 2026](https://pdos.csail.mit.edu/6.5840/) — مواد ومحاضرات ومختبرات ظاهرة للعامة؛ مستوى دراسات عليا مع prerequisites قوية؛ لا أفترض منح شهادة مجانية.
- [Lamport — Time, Clocks, and the Ordering of Events](https://research.cs.wisc.edu/areas/os/Qual/papers/lamport-clocks.pdf) — ورقة تأسيسية؛ PDF متاح مجاناً.
- [Enterprise Integration Patterns](https://www.pearson.com/en-us/subject-catalog/p/enterprise-integration-patterns-designing-building-and-deploying-messaging-solutions/P200000009198/9780321200686) — Hohpe/Woolf، Addison-Wesley، 2003؛ مدفوع، 736 صفحة؛ Integration styles/channels/message construction/routing/endpoints.
