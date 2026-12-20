# 01 — أسس هندسة البرمجيات المعمارية

**الدور:** بناء طريقة التفكير قبل حفظ أسماء التقنيات. **المستوى:** Beginner → Intermediate. **الأهمية:** Critical. **الجهد:** 10–14 ساعة.

## 1. ما Software Architecture؟

هندسة البرمجيات المعمارية هي مجموعة القرارات البنيوية ذات التأثير الواسع على النظام: تقسيمه إلى أجزاء، مسؤولية كل جزء، العلاقات والاتصال، ملكية البيانات، خصائص الجودة، النشر والتشغيل، والقيود التي يصعب تغييرها لاحقاً.

ليست المعمارية مجرد رسم مربعات وأسهم، ولا اختيار Framework أو Database، ولا قائمة Design Patterns، ولا وثيقة تكتب مرة واحدة.

**Architecture vs Detailed Design:** المعمارية تقرر مثلاً أن Event وOutbox يجب أن يُحفَظا في معاملة PostgreSQL واحدة قبل إعادة 2xx. التصميم التفصيلي يحدد أسماء الدوال وواجهات Repository وSQL وDTOs وطريقة حقن الاعتماد. الحد بينهما ليس مطلقاً: تفصيل صغير قد يصبح قراراً معمارياً إذا غيّر ضماناً أساسياً أو جعل التغيير مكلفاً.

**Architecture vs Implementation:** Architecture Overview الحالي يوصي بـModular Monolith وPostgreSQL وعمليات API/Relay/Worker. هذه Target Design مقترحة. لا يوجد تنفيذ في المستودع يثبت أنها تعمل.

## 2. طريقة تفكير المعماري

~~~text
Business goal
   ↓
Requirements and constraints
   ↓
Architecture drivers
   ↓
Candidate designs
   ↓
Trade-off analysis
   ↓
Decision + consequences
   ↓
Implementation
   ↓
Measurement and validation
   ↓
Evolution or reversal
~~~

لا تبدأ بسؤال: "هل نستخدم Redis؟" ابدأ بسؤال: "ما المشكلة التي تحتاج Queue لحلها؟ ما ضمان عدم فقد العمل؟ هل يستطيع PostgreSQL خدمة الحجم؟ ما تكلفة Redis؟ ما الدليل؟"

### Functional Requirements

تصف ما يفعله النظام. مثلاً FR-ING-06 يطلب عدم فقد Event بعد إرجاع 2xx. هذا يخلق التزاماً معمارياً بشأن لحظة القبول الدائم.

### Quality Attributes / NFRs

تصف صفات سلوك النظام: Reliability, Security, Performance, Recoverability. يجب ألا تبقى أوصافاً مبهمة مثل "النظام سريع وآمن".

### Architecture Drivers

هي المتطلبات والقيود التي تؤثر بقوة في البنية:

| Driver | Source | ماذا يفرض؟ |
|---|---|---|
| Durable acceptance | FR-ING-06 / INV-01 | Event + dispatch intent في transaction واحدة |
| At-least-once | NFR Delivery / INV-02 | Idempotency وتحمل duplicate processing |
| Independent fan-out | INV-03 | Delivery مستقلة لكل Destination |
| Immutable history | INV-04 / INV-05 | Append-only Attempts وReplay ينشئ Delivery جديدة |
| Tenant security | INV-06 | Authorization + tenant-aware queries/FKs |
| HMAC secret usability | INV-07 / GAP-001 | Hash API keys، لكن HMAC secret يحتاج حماية قابلة للاسترجاع |
| Terminal DLQ | INV-08 | Scheduler لا يعيد DLQ تلقائياً |
| Untrusted destination URL | FR-ROU-03 / GAP-014 | SSRF policy عند الاتصال وليس عند حفظ URL فقط |

راجع [Requirements and Architecture Drivers](../architecture/01-requirements-and-architecture-drivers.md).

## 3. Quality Attribute Scenarios

استخدم قالباً دقيقاً: **Stimulus → Environment → Response → Measure**.

**مثال Relay crash:**
- Stimulus: Relay يتوقف بعد Claim لصف Outbox.
- Environment: PostgreSQL متاح وتوجد Relay replicas.
- Response: تنتهي lease ويستطيع Relay آخر إعادة claim والنشر.
- Measure: لا يُفقد dispatch intent، ويُقاس عمر أقدم Outbox غير منشور.
- Approval: حد الاستعادة الزمني لا يزال يحتاج موافقة.

**مثال ضياع الاستجابة بعد أثر خارجي:**
- Stimulus: Worker يرسل HTTP POST؛ Destination ينفذ العملية لكن الاستجابة تضيع.
- Response: لا يستطيع Platform معرفة يقيناً هل نُفذ الأثر؛ قد يعيد المحاولة.
- Measure: احتمال duplicate ظاهر مع Delivery ID ثابت.
- النتيجة: at-least-once، وليس exactly-once.

## 4. Trade-offs

كل قرار يبدل شيئاً بشيء:
- PostgreSQL كمصدر حقيقة يبسّط المعاملات، لكنه يصبح bottleneck/failure domain مشتركاً.
- Modular Monolith يقلل operational complexity، لكنه يتطلب enforce module boundaries.
- Polling Outbox أبسط من CDC، لكنه يولّد polling load.
- عدم ضمان الترتيب يزيد concurrency، لكنه يترك للعميل التعامل مع out-of-order events.
- تشفير HMAC secrets يسمح باستخدامها، لكنه يضيف KMS/key lifecycle/rotation.

اسأل دائماً: ما المشكلة؟ ما الخيارات؟ ماذا نكسب؟ ما الذي نضحي به؟ ما الدليل؟ متى نعيد التقييم؟ وكيف نعكس القرار؟

## 5. Coupling, Cohesion, Modularity

- **Cohesion (التماسك):** مدى ارتباط مسؤوليات الوحدة بهدف واحد.
- **Coupling (الترابط):** مقدار معرفة واعتماد وحدة على تفاصيل أخرى.
- **Separation of Concerns:** فصل أسباب التغيير المختلفة.
- **Abstraction Boundary:** عقد يخفي تفاصيل تنفيذ خلف interface أو use case.
- **Reversibility:** هل يمكن تبديل Adapter دون إعادة كتابة Domain؟
- **Changeability:** كم وحدة تتأثر بتغيير واحد؟

Delivery يجب ألا يستورد BullMQ types داخل Domain. Queue adapter ينفذ Port. Routing يستخدم Destination contract بدلاً من كتابة جدول Destination مباشرة.

**تنبيه:** إضافة Interface لكل class ليست modularity. التجريد مفيد عندما يفصل سياسة عن تقنية أو يحمي عقداً مهماً، لا لمجرد زيادة الملفات.

## 6. توثيق المعمارية

### C4 Model

C4 يقدّم مستويات تكبير: System Context, Container, Component, Code؛ وتضاف Dynamic/Sequence وDeployment عند الحاجة.
- Context: من يستخدم المنصة وما الأنظمة الخارجية؟
- Container: API, Relay, Worker, DB, Queue.
- Component: داخل Ingestion أو Delivery.
- Dynamic: تسلسل التفاعل في ingestion/replay.
- Deployment: أين تنشر العمليات وما حدود الشبكة؟

لا ترسم كل شيء في مخطط واحد. المصدر: [C4 Model — Introduction](https://c4model.com/introduction).

### arc42

قالب توثيق من 12 قسماً تشمل Goals, Constraints, Context, Strategy, Building Blocks, Runtime, Deployment, Cross-cutting Concepts, Decisions, Quality, Risks, Glossary. لا يلزم أن تطابق أسماء ملفاتك هذه الأسماء حرفياً؛ المهم أن يكون لكل معلومة مكان واضح. القالب مجاني ومفتوح للاستخدام التجاري وفق الموقع الرسمي.

المصادر: [arc42 overview](https://arc42.org/overview/) و[documentation](https://arc42.org/documentation/).

### ADR

Architecture Decision Record يسجل قراراً بعد اتخاذه، لا مجرد فكرة. يحتوي Context, Drivers, Options, Decision, Consequences, Risks, Status, Links. لا تضع Accepted دون اعتماد فعلي.

في المشروع، docs/adr/README.md يحتوي Decision Backlog مقترحاً، ولا توجد ADRs مقبولة. ميّز بين Proposed recommendation وAccepted ADR وRejected/Superseded historical decision.

مرجع: [Michael Nygard — Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions).

### Diagram-as-Code

Mermaid يجعل الرسومات نصية قابلة للـdiff والمراجعة مع الكود. استخدم Flowchart للهيكل، Sequence للزمن، State Diagram لدورة الحياة، ER Diagram للعلاقات. صحة syntax لا تثبت صحة المعمارية. [Mermaid documentation](https://mermaid.js.org/intro/).

### Architecture Fitness Functions

اختبارات آلية تراقب خصائص معمارية:
- لا Domain imports لـNestJS/ORM/BullMQ.
- لا circular module dependencies.
- كل tenant-owned query لها Organization scope.
- لا schema synchronization في persistent environments.
- لكل FR/INV اختبار أو خطة تحقق.
- Mermaid والروابط تمر من CI.

لا تعوض هذه الاختبارات مراجعة الإنسان.

## 7. Quality Attributes وتعارضاتها

| Attribute | المعنى | مثال المنصة | التعارض |
|---|---|---|---|
| Reliability | أداء الوظيفة عند الأخطاء | Relay/Worker recovery | retries قد ترفع الحمل |
| Availability | القدرة على تقديم الخدمة | API acceptance | fail-closed على KMS يحمي السر لكنه يوقف العمل |
| Durability | بقاء committed data | Event + Outbox in PostgreSQL | fsync/replication تضيف latency |
| Performance | latency/throughput | ingestion commit p95 | التحقق والحفظ الدائم يزيدان زمن القبول |
| Scalability | استيعاب نمو الحمل | Worker replicas | المزيد قد يزيد DB contention |
| Security | حماية confidentiality/integrity/availability | tenant isolation/SSRF/HMAC | التحقق يضيف زمن وتعقيداً |
| Privacy | تقليل تعرض البيانات | no raw payload in logs | التحقيق قد يحتاج metadata جيدة |
| Maintainability | سهولة التعديل | module boundaries | قواعد واختبارات إضافية |
| Testability | إثبات السلوك | ports + real DB tests | abstractions زائدة ترفع التكلفة |
| Observability | فهم ما يحدث | event_id/delivery_id traces | telemetry قد تكشف بيانات |
| Recoverability | العودة بعد خلل | backup + reconciliation | كلفة تشغيلية |
| Operability | سهولة التشغيل | dashboards/runbooks | الأدوات تضيف عبئاً |
| Extensibility | إضافة behavior بأمان | provider signature adapters | abstraction مبكر يعقّد MVP |
| Interoperability | التكامل | HTTP/HMAC/OpenAPI | اختلاف contracts |
| Cost efficiency | قيمة مقابل الإنفاق | PostgreSQL queue candidate | مشاركة DB قد تخفض infra وتزيد contention |

## 8. تمارين

1. اكتب صفحة: ما الوعد الذي يعطيه 2xx؟ وما الذي لا يعد به؟
2. حوّل NFR "reliable" إلى ثلاثة quality scenarios.
3. ارسم Context وContainer وSequence منفصلة.
4. قارن Redis وPostgreSQL queue وفق متطلبات فعلية.
5. نفّذ fitness check يمنع import من Infrastructure في Domain.

### معيار الإتقان

تشرح الفرق بين architecture/design/implementation، تستخرج Drivers من PRD، تكتب quality scenario قابل للقياس، ترسم C4 مناسباً، وتبرر trade-off دون عبارات عامة.

## 9. موارد أساسية

- [Fundamentals of Software Architecture, 2nd ed. — O'Reilly](https://www.oreilly.com/library/view/fundamentals-of-software/9781098175504/) — Mark Richards وNeal Ford، 2025؛ مدفوع/اشتراك.
- [Software Architecture: The Hard Parts](https://www.oreilly.com/library/view/software-architecture-the/9781492086888/) — Ford, Richards, Sadalage, Dehghani، 2021؛ مدفوع.
- [C4 Model](https://c4model.com/) و[arc42](https://arc42.org/) و[Mermaid](https://mermaid.js.org/intro/) — مصادر مجانية.

**تاريخ تحقق الروابط:** 2026-12-20. انظر [Resource Catalogue](11-authoritative-study-resources.md).
