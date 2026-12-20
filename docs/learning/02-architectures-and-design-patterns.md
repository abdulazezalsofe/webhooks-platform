# 02 — الأنماط المعمارية وأنماط التصميم

**المستوى:** Beginner → Advanced. **الأهمية:** Critical. **الجهد:** 16–22 ساعة.

## 1. افهم اختلاف الأبعاد

ليست المصطلحات كلها بدائل متنافسة. بعضها يصف شكل النظام، وبعضها اتجاه الاعتمادات، وبعضها نمذجة المجال، وبعضها نمطاً محلياً.

| المفهوم | ما الذي يصفه؟ | علاقته بالبقية |
|---|---|---|
| Modular Monolith | وحدات داخل تطبيق يُنشر كوحدة/إصدار واحد غالباً | أسلوب بنيوي رئيسي مقترح |
| Microservices | خدمات مستقلة النشر والبيانات والاتصال الشبكي | بديل أعلى كلفة للـMVP |
| Event-Driven | تنسيق عبر أحداث/رسائل غير متزامنة | أسلوب اتصال يمكن دمجه مع monolith أو services |
| Layered | تقسيم إلى Presentation/Application/Domain/Infrastructure | مكمل للـmodular design |
| Hexagonal / Ports and Adapters | اتجاه الاعتماد وعزل المجال عن التقنيات | مكمل لـModular Monolith |
| Clean / Onion | تنظيم الطبقات باتجاه الداخل | متقاربة مع Hexagonal |
| DDD | فهم المجال وحدود السياقات وقواعده | نمذجة، وليس deployment style |
| Dependency Injection | آلية تركيب الاعتمادات | نمط تنفيذ وليس architecture style |

## 2. Architecture Styles

### 2.1 Monolithic Architecture

**التعريف:** تطبيق واحد يُبنى ويُنشر عادة كوحدة واحدة؛ قد يكون منظماً أو متشابكاً.

**المحفز:** تقليل تعقيد التوزيع والنشر والاتصال الشبكي عند وجود فريق صغير ومنتج واحد.

**الهيكل:** Controllers/Services/Repositories داخل process واحد وقاعدة بيانات واحدة غالباً. الاتصالات محلية داخل الذاكرة.

**المزايا:** Transactions أبسط، debug أسهل، deployment أبسط، كلفة تشغيل أقل.

**السلبيات:** Monolith غير المنظم يتدهور إلى Coupling كثيف؛ scaling لكل التطبيق؛ releases مشتركة.

**ملاءمته:** أساس جيد، لكن Webhooks يحتاج حدوداً داخلية بين Ingestion وRouting وDelivery وIdentity.

### 2.2 Modular Monolith — المقترح

**التعريف:** تطبيق ذو وحدات داخلية مستقلة نسبياً، لكل واحدة مسؤوليات وبيانات وعقود عامة، مع كود وإصدار نشر موحد غالباً.

**الآلية:** كل Module يعرّف public API؛ لا تكتب وحدات أخرى في جداولها مباشرة؛ dependencies اتجاهية ولا cycles. يمكن تشغيل نفس codebase كـAPI أو Relay أو Worker process.

**مثال:** Delivery يستهلك Destination application contract ولا يستورد ORM Entity.

**المزايا:** حدود domain دون network hops؛ معاملات DB مشتركة؛ deployment أصغر؛ أسهل للتطوير والاختبار.

**السلبيات:** مشاركة DB/process؛ boundary erosion إذا لم توجد fitness tests؛ استخراج خدمة لاحقاً يحتاج فصل data/contracts.

**أخطاء شائعة:** shared module ضخم، circular dependencies، direct table access، وتحويل كل module إلى CRUD wrapper بلا domain ownership.

**لماذا يناسب المشروع؟** لا دليل على الحاجة إلى فرق أو خدمات مستقلة أو scaling منفصل لحدود المجال، لكن توجد حدود قوية مثل Source وEvent وDelivery. فصل API/Relay/Workers هو فصل process لأسباب تشغيلية، ولا يجعلها Microservices.

### 2.3 Microservices

**التعريف:** مجموعة خدمات مستقلة النشر، غالباً لكل منها ملكية بيانات وعقد شبكي.

**المحفز:** فرق متعددة، استقلال deploy/scale/availability، وحدود بيانات مستقرة.

**الآثار:** network latency، partial failure، versioned contracts، tracing، service authentication، eventual consistency، migrations متعددة، وincident complexity.

**لماذا لا الآن؟** لا يوجد دليل أن فصل Identity/Ingestion/Delivery إلى خدمات مستقلة يحل مشكلة قائمة. سيزيد failure modes ويعقّد المعاملات والتشغيل.

**متى نعيد النظر؟** قياسات تثبت أن Worker يحتاج isolation/scale لا يمكن تلبيته بعملية منفصلة، أو فريق مستقل يملك bounded context، أو متطلبات توافر/امتثال مختلفة.

### 2.4 Service-Oriented Architecture (SOA)

يركز على خدمات أعمال قابلة لإعادة الاستخدام وعقود تكامل مؤسسية. قد يستخدم ESB وحوكمة خدمات. يناسب منظومات مؤسسية ذات أنظمة كثيرة، لكنه يزيد governance/operations ولا يبرره MVP. ليس مرادفاً لـMicroservices.

### 2.5 Event-Driven Architecture

تنتج مكونات Events وتستهلكها مكونات أخرى، مع فصل زمني ومكاني. مفيد لعزل ingestion عن downstream delivery، لكنه يفرض فهم delivery semantics وduplicates وschema evolution وreplay وordering.

في المشروع، EventAccepted وDeliveryDispatch إشعارات داخلية. هذا لا يعني Event Sourcing.

**Event Notification vs Event Sourcing**
- Event Notification: يخبر أن شيئاً حدث، وقد يحتاج المستهلك استرجاع التفاصيل من مصدر الحقيقة.
- Event Sourcing: الأحداث نفسها هي السجل الأساسي لتاريخ الحالة، وتُبنى الحالة بإعادة تطبيقها.
- المنصة تقترح relational state + Event records + Outbox، وليست Event Store يعيد بناء aggregates من الأحداث.

### 2.6 Layered Architecture

تقسم إلى Presentation, Application, Domain, Infrastructure. مفيدة لفصل المسؤوليات، لكنها لا تمنح وحدها module ownership. يمكن تطبيقها داخل كل Module.

### 2.7 Hexagonal Architecture / Ports and Adapters

**المشكلة:** Domain code يصبح مربوطاً بـORM أو Queue library أو HTTP client أو KMS SDK.

**الحل:** Application/Domain يعرف Port مجرداً مثل OutboxPublisher أو DestinationHttpClient؛ Adapter خارجي ينفذه باستخدام BullMQ أو pg أو HTTP أو KMS.

الاتجاه: high-level policy لا يعتمد على low-level technology. Dependency inversion أهم من عدد interfaces.

**في المشروع:** Domain Delivery لا يعرف BullMQ. Relay يستخدم Queue port. Safe HTTP adapter يطبق SSRF policy.

### 2.8 Clean Architecture

تقسم إلى Entities/Use Cases/Interface Adapters/Frameworks، وتؤكد أن dependencies تتجه للداخل. مكملة لـHexagonal. لا تحولها إلى خمس folders مكررة دون فائدة.

### 2.9 Onion Architecture

Domain في المركز؛ application services حوله؛ infrastructure على الأطراف. متقاربة مع Clean/Hexagonal. اختر vocabulary واحداً للفريق بدل دمج تسميات عدة بلا ضرورة.

### 2.10 Component-Based Architecture

تقسيم إلى مكونات ذات interfaces ومسؤوليات واضحة. يمكن تطبيقه داخل modules، لكنه لا يحدد deployment topology بمفرده.

### 2.11 Serverless

Functions/managed triggers تدير بنيتها جهة المزود. قد تخفض إدارة الخوادم وتوسع burst workload، لكنها تفرض قيود execution duration وcold starts وnetworking وdebugging وDB connections وretry orchestration. ليست مستبعدة للأبد، لكن workers طويلة/متواصلة واتصالات DB وSSRF egress قد تجعل container processes أبسط هنا.

## 3. Domain-Driven Design (DDD)

### Strategic Design

- **Domain:** مساحة المشكلة: إدارة webhook events وتوصيلها.
- **Subdomain:** جزء من المشكلة. Core: delivery reliability/routing؛ Supporting: dashboard/management؛ Generic: auth/observability، وقد تُستخدم لها حلول جاهزة.
- **Core Domain:** القدرة المميزة: routing والتسليم القابل للتتبع والاسترداد.
- **Bounded Context:** حدود معنى وموديل. Delivery ليس مرادفاً لـEvent؛ لكل منهما lifecycle.
- **Ubiquitous Language:** قاموس موحد يميز Event, Outbox Record, Delivery, Attempt, Replay.
- **Context Map:** كيف تتفاعل السياقات وتتبادل العقود؛ Identity/Organizations توفر principal/tenant context، وDelivery يستهلك Destinations contract.

### Tactical Design

| Concept | المعنى | استعمال مناسب |
|---|---|---|
| Entity | هوية واستمرارية | Delivery, Event, Source |
| Value Object | مقارنة بالقيمة لا الهوية | RetryPolicy, validated DestinationUrl |
| Aggregate | consistency boundary يحمي invariants | Delivery lifecycle قد تكون aggregate |
| Aggregate Root | يحمي قواعد aggregate | Delivery root يمنع transition غير صالح |
| Repository | واجهة تحميل/حفظ aggregate | لا تنشئ repository لكل table تلقائياً |
| Domain Service | قاعدة لا تنتمي إلى Entity واحدة | FailureClassifier أو RoutingPolicy |
| Application Service | تنسيق use case | AcceptWebhook, ReplayDelivery |
| Domain Event | حدث داخل domain boundary | DeliverySucceeded |
| Integration Event | رسالة عبر حد process/system | EventAccepted / DeliveryDispatch |
| Factory | إنشاء كائن مع invariants | إنشاء Replay Delivery |
| Anti-Corruption Layer | ترجمة نموذج خارجي إلى نموذجنا | Provider-specific signature adapter |

**لا تفرض DDD بالكامل:** ليس كل جدول Aggregate ولا تحتاج Repository لكل Entity. استخدم tactical patterns حيث توجد invariants وسلوك.

## 4. Design Patterns — المشكلة والحل

| Pattern | المشكلة | مثال المنصة | الحذر |
|---|---|---|---|
| Repository | Application مربوط بتفاصيل التخزين | EventRepository port | لا تخفِ SQL معقداً |
| Unit of Work | عدة writes يجب أن تنجح/تفشل معاً | Event + Outbox transaction | لا تستخدم manager عالمي خارج transaction |
| Dependency Injection | إنشاء dependencies متشابك | Nest providers | DI ليس architecture |
| Strategy | سياسات متعددة خلف عقد | Provider signature / failure strategy | لا تكثر strategies لمتغير واحد |
| Factory | إنشاء معقد مع validation | Replay Delivery factory | لا تخفِ side effects |
| Adapter | اختلاف واجهة تقنية | BullMQ, safe HTTP, KMS adapters | لا تسرب vendor types |
| Facade | تعقيد subsystem للمستهلك | Outbox service facade | تجنب God service |
| Decorator | إضافة behavior دون تعديل الأصل | tracing/logging/timeout wrapper | لا تخفِ transaction |
| Observer / Pub-Sub | المرسل لا يعرف المستقبل | internal notifications | in-process events ليست durability |
| State | سلوك حسب الحالة | Delivery transitions | احم transition في DB لا الذاكرة فقط |
| Command | تمثيل طلب عمل | ReplayDelivery command | Command Bus ليس ضرورياً |
| Specification | predicate قابل لإعادة الاستخدام | Rule match specification | لا تحول SQL إلى object maze |
| Middleware | cross-cutting HTTP pipeline | request ID/body limits | لا تضع domain logic فيه |
| Chain of Responsibility | معالجة validators متتابعة | URL safety validators | ترتيب chain يجب أن يكون واضحاً |
| Ports and Adapters | فصل المجال عن التقنية | Queue/DB/HTTP/KMS ports | لا تبالغ في interfaces |
| Transactional Outbox | dual write | Event + Outbox transaction | Relay duplicates متوقعة |
| Idempotent Consumer | duplicate messages | duplicate DeliveryDispatch | يحتاج durable key/DB guard |
| Retry | transient failures | delivery attempts | لا تعِد permanent failure |
| Circuit Breaker | dependency متعطل يستهلك الموارد | destination breaker مستقبلاً | يضيف حالات/open/half-open |
| Bulkhead | مورد واحد يستهلك capacity | per-destination concurrency cap | تقسيم capacity قد يهدر الموارد |
| Backpressure | producer أسرع من consumer | cap relay/worker scheduling | حافظ على durable pending work |
| Rate Limiter | quota ضمن interval | ingress/tenant/destination | distributed quota يحتاج coordination |
| Saga | business transaction عبر خدمات مستقلة | لا حاجة حالية | Outbox + local transaction ليست Saga |
| CQRS | read/write models تختلف جوهرياً | dashboard read projection مستقبلاً | لا تفرضها على CRUD بسيط |

### مثال Outbox

~~~text
Before:
DB INSERT Event → COMMIT → Queue.add()
                         ↑ crash window

After:
DB INSERT Event + Outbox → COMMIT
Relay → Queue.publish(OutboxId) → Worker reloads DB truth
~~~

### مثال Idempotent Consumer

قبلها: duplicate job قد ينشئ Delivery مرتين. بعدها: stable logical key + unique DB constraint + conditional state update تمنع duplicate logical work. لا تمنع duplicate HTTP side effect بعد فقد response.

## 5. ما الذي نستخدمه فعلياً؟

| الموضوع | الوضع في Architecture |
|---|---|
| Modular Monolith | Proposed |
| DDD | Pragmatic modules/invariants, Proposed |
| Ports and Adapters | Proposed at DB/Queue/HTTP/KMS |
| Transactional Outbox | Proposed core reliability mechanism |
| Idempotent Consumer | ضروري لتصميم at-least-once |
| Retry/Backoff/DLQ/Replay | Policies مقترحة؛ القيم والصلاحيات Pending |
| Circuit Breaker | Deferred؛ يقيّم بعد أدلة timeout/backoff |
| CQRS/Event Sourcing/Saga | غير مقترحة للـMVP |
| Microservices/Kafka/Serverless | Alternatives وليست MVP selections |

## 6. Labs

1. ارسم Modular Monolith وحدد public interfaces.
2. صمم glossary لـEvent/Delivery/Attempt/Replay.
3. صمم Provider Signature Strategy بواجهتين.
4. اكتب Delivery state machine دون NestJS imports.
5. نفّذ Repository port مع in-memory fake وPostgres adapter.
6. أثبت duplicate Queue message باستخدام unique key.

### معيار الإتقان

تشرح أن Modular Monolith يصف boundaries/deployment، وHexagonal اتجاه dependency، وDDD نمذجة للمجال، وEvent-Driven طريقة اتصال غير متزامنة. وتحدد متى يصبح Pattern زائداً.

## 7. موارد

- [C4 Introduction](https://c4model.com/introduction)
- [arc42](https://arc42.org/overview/)
- [Implementing Domain-Driven Design](https://www.pearson.com/en-us/subject-catalog/p/implementing-domain-driven-design/P200000009616/9780321834577) — Vaughn Vernon، Addison-Wesley، 2013؛ مدفوع؛ الفصول 1–14 تغطي strategic/tactical DDD.
- [Domain-Driven Design](https://www.pearson.com/en-gb/subject-catalog/p/domain-driven-design-tackling-complexity-in-the-heart-of-software/P200000009375) — Eric Evans، Addison-Wesley، 2003/2004؛ مدفوع؛ أساس نظري واستراتيجي.
- [Software Architecture: The Hard Parts](https://www.oreilly.com/library/view/software-architecture-the/9781492086888/) — مدفوع؛ trade-offs and service boundaries.
