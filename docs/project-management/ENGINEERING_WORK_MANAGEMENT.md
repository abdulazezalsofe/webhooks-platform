# Webhooks Platform — نظام إدارة العمل الهندسي

> **المرجع التشغيلي الموحد لإدارة العمل الهندسي في Webhooks Platform**
>
> يحدد هذا المستند كيف نسجل العمل ونصنفه ونرتبه وننفذه ونراجعه ونربطه بالمتطلبات والقرارات والتنفيذ وأدلة التحقق، وكيف ندير تغييرات النطاق ومقاييس نجاح MVP وتجربة Pilot. الغرض أن يستطيع أي مهندس فهم حالة المشروع وسبب كل عمل والخطوة التالية من المستودع ولوحة GitHub، دون الاعتماد على المحادثات أو الذاكرة الشخصية.

| الحقل | القيمة |
|---|---|
| المشروع | Webhooks Platform |
| المستودع | `abdulazezalsofe/webhooks-platform` |
| فرع العمل الحالي | `dev` |
| أداة إدارة العمل | GitHub Projects V2 + GitHub Issues + Pull Requests |
| المسار الرسمي | `docs/project-management/ENGINEERING_WORK_MANAGEMENT.md` |
| الإصدار | `2.0` |
| تاريخ الإعداد | 2026-12-14 |
| الحالة | **Approved — Governing Reference on `dev`; T-004 operational rollout pending** |
| مالك النظام | Project Maintainer |
| نطاق المستند | إدارة المهام والعيوب والقرارات والتبعيات والنطاق والتقدم والتحقق ومقاييس MVP وPilot |
| المستند السابق | الإصدار `1.0` من `ENGINEERING_WORK_MANAGEMENT.md` |

> **حالة الاعتماد:** اعتمد مالك المشروع استبدال الإصدار السابق بهذه النسخة. تحل هذه الوثيقة محل الإصدار `1.0` بوصفها المرجع الوحيد لقواعد إدارة العمل الهندسي. هذا الاعتماد لا يعني أن إعداد GitHub Project قد اكتمل؛ يظل تطبيق الحقول واللوحات والقوالب واختبارها ضمن T-004 حتى توثيق أدلة الإغلاق.

---

## فهرس المحتويات

1. [الغرض والنطاق](#1-الغرض-والنطاق)
2. [المبادئ الحاكمة](#2-المبادئ-الحاكمة)
3. [مصادر الحقيقة وترتيب الوثائق](#3-مصادر-الحقيقة-وترتيب-الوثائق)
4. [الأدوار والمسؤوليات](#4-الأدوار-والمسؤوليات)
5. [نموذج العمل ومستوياته](#5-نموذج-العمل-ومستوياته)
6. [إعداد GitHub Project](#6-إعداد-github-project)
7. [نظام التصنيفات Labels](#7-نظام-التصنيفات-labels)
8. [سير العمل Workflow](#8-سير-العمل-workflow)
9. [Definition of Ready وDefinition of Done](#9-definition-of-ready-وdefinition-of-done)
10. [إنشاء البطاقات وتحديد حجم العمل](#10-إنشاء-البطاقات-وتحديد-حجم-العمل)
11. [القوالب الرسمية](#11-القوالب-الرسمية)
12. [التبعيات والعوائق](#12-التبعيات-والعوائق)
13. [التتبع بين المتطلبات والقرارات والتنفيذ](#13-التتبع-بين-المتطلبات-والقرارات-والتنفيذ)
14. [إدارة القرارات المعمارية ADR](#14-إدارة-القرارات-المعمارية-adr)
15. [إدارة نطاق MVP وطلبات التغيير](#15-إدارة-نطاق-mvp-وطلبات-التغيير)
16. [حوكمة المرحلة 0 — T-001 إلى T-005](#16-حوكمة-المرحلة-0--t-001-إلى-t-005)
17. [إدارة الجودة والمراجعة والتحقق](#17-إدارة-الجودة-والمراجعة-والتحقق)
18. [مقاييس نجاح MVP — T-005](#18-مقاييس-نجاح-mvp--t-005)
19. [خطة Pilot](#19-خطة-pilot)
20. [إدارة العمل اليومية والأسبوعية](#20-إدارة-العمل-اليومية-والأسبوعية)
21. [العمل الجاري والتأخير والمخاطر](#21-العمل-الجاري-والتأخير-والمخاطر)
22. [الأتمتة والصلاحيات وحماية المعلومات](#22-الأتمتة-والصلاحيات-وحماية-المعلومات)
23. [خطة تطبيق نظام الإدارة — T-004](#23-خطة-تطبيق-نظام-الإدارة--t-004)
24. [تغيير هذا المستند وحوكمته](#24-تغيير-هذا-المستند-وحوكمته)
25. [المراجع](#25-المراجع)
26. [القاعدة النهائية](#26-القاعدة-النهائية)

---

## 1. الغرض والنطاق

### 1.1 الغرض

إنشاء نظام عملي واحد يجعل الأسئلة التالية قابلة للإجابة من GitHub:

1. ما العمل المطلوب، وما المشكلة أو الحاجة التي يحققها؟
2. لماذا نعمل عليه؟ وما المتطلب أو الخطر أو الالتزام الذي يبرره؟
3. ما الأولوية والمرحلة والحالة الحالية؟
4. من المسؤول عن النتيجة، ومن يملك القرار أو المراجعة؟
5. ما التبعيات والقرارات التي تمنع البدء أو الاستمرار؟
6. ما المخرج المتوقع، وما شروط قبوله؟
7. ما الاختبارات أو الروابط أو الأدلة التي تثبت الإنجاز؟
8. إذا توقف العمل، فما السبب المحدد، ومن يتابع إزالة المانع، وما الإجراء التالي؟
9. هل العمل داخل MVP؟ وإذا لم يكن، فما مسار الموافقة عليه؟
10. هل نجاح MVP قابل للقياس، وهل Pilot آمن وجاهز للتشغيل؟

### 1.2 ما يدخل في النطاق

- إدارة Engineering Tasks وBugs وDecisions وChange Requests ومهام Metrics/Pilot.
- GitHub Project وKanban Status وViews والحقول والتصنيفات.
- Definition of Ready (DoR) وDefinition of Done (DoD).
- قوالب موحدة للبطاقات والقرارات والتغييرات والقياس.
- ربط Issues بالمتطلبات وInvariants وADRs وPRs والوثائق والاختبارات.
- تسجيل التبعيات والعوائق والمخاطر ومتابعتها.
- حماية MVP من Scope Creep عبر Change Control.
- إدارة T-001 إلى T-005 وشروط إغلاقها.
- تعريف طريقة إعداد KPIs وقياسها ومراجعتها ضمن T-005.
- تنظيم إعداد Pilot ومراجعة الجاهزية والمخاطر والنتائج.
- مراجعة سير العمل والتأخير وWIP وتحسين النظام.

### 1.3 ما لا يدخل في النطاق

هذا المستند لا يحل محل:

- Product Requirements Document (PRD) أو Project Charter أو MVP Scope.
- Requirements Gaps Audit أو سجل القرارات أو ADRs.
- وثائق التصميم التفصيلي أو API Contracts أو Data Model.
- Source Code أو اختبارات النظام أو سجلات التشغيل الفعلية.
- أداة إدارة مشاريع مخصصة أو نظام Workflow داخل المنتج.
- خطة تجارية أو تسعير أو التزام SLA لم يوافق عليه أصحاب الصلاحية.

كما أنه لا يفرض Redis أو BullMQ أو Kafka أو Microservices أو أي تقنية لمجرد توفرها. الاختيار التقني يُبرَّر بمتطلب موثق وقرار معماري عند الحاجة.

### 1.4 العلاقة بين النجاح التجاري والتعلم الهندسي

يوجد للمشروع هدفان مختلفان ويجب عدم دمجهما:

| البعد | ما الذي يثبته؟ | أمثلة على الدليل |
|---|---|---|
| نجاح المنتج والأعمال | أن Webhooks Platform تقدم قيمة فعلية لفرق تستخدمها، وأن فرضية الطلب تستحق الاستمرار | شركات Pilot نشطة، أحداث مقبولة، تسليمات ناجحة، استخدام متكرر، ملاحظات العملاء |
| التعلم الهندسي | تطور قدرة المطور على تصميم وبناء وتشغيل نظام موثوق وآمن | تصميم موثق، اختبارات أعطال، استرداد، فهم Trade-offs، مراجعات هندسية |

**لا يُعد بناء بنية معقدة أو استخدام تقنية متقدمة دليلاً على نجاح المنتج.** ولا تُحتسب ساعات التعلم أو عدد التقنيات المستخدمة كـ Business KPI. يمكن تسجيل أهداف التعلم في خطة شخصية أو Task مستقلة، لكن لا تغيّر تعريف نجاح MVP التجاري.

---

## 2. المبادئ الحاكمة

1. **المتطلب قبل الحل:** نحدد المشكلة والسلوك المطلوب قبل اختيار التقنية أو كتابة الكود.
2. **النطاق قبل التنفيذ:** لا تدخل ميزة جديدة إلى التنفيذ لأنها مثيرة أو سهلة أو اقترحها المطور أثناء العمل.
3. **مصدر حقيقة واحد لكل نوع معلومة:** لا تنشئ حقولاً أو Labels أو ملفات متكررة تتنافس على تمثيل الحالة نفسها.
4. **القرار ليس توصية:** `Proposed` و`Recommended` لا تعنيان `Accepted`.
5. **التتبع من الحاجة إلى الدليل:** كل عمل يجب أن يملك مبرراً وناتجاً وشروط قبول ودليلاً مناسباً.
6. **الإغلاق مبني على القبول:** إنشاء ملف أو Commit أو PR لا يكفي وحده لإغلاق Issue.
7. **العمل المتوقف ظاهر:** لا تترك مهمة عالقة في `In Progress` أو تخفِ المانع داخل التعليقات.
8. **التعقيد يحتاج مبرراً:** نستخدم أبسط تصميم يحقق متطلبات المنتج والاعتمادية والأمن والتشغيل.
9. **التشغيل جزء من التسليم:** النسخ الاحتياطي والاسترداد والسجلات والتنبيه والاحتفاظ ليست تحسينات تجميلية عند الحاجة إليها لتشغيل MVP بأمان.
10. **القياس لا يُختلق:** لا نضع أهدافاً رقمية للأداء أو السعة أو التحويل دون مصدر أو اختبار أو موافقة.
11. **الخصوصية والأمن افتراضيان:** لا تُخزن أسرار أو بيانات شخصية أو Payload حقيقي حساس في Issues أو PRs أو Logs غير محمية.
12. **التوثيق يتبع القرار:** نحدّث المصدر الأصلي عند قبول قرار يغيّر المتطلبات أو النطاق، ولا نكتفي بتعديل البطاقة.
13. **قابلية التراجع مهمة:** تُفضّل التغييرات القابلة للعكس عندما تكون المخاطر أو المعلومات غير مكتملة.
14. **لا نغلق التبعية بالافتراض:** اكتمال Issue سابقة يوجب إعادة تقييم العمل التابع، ولا يحوّله تلقائياً إلى Ready.
15. **العمل الفردي يلتزم بالانضباط نفسه:** يمكن لشخص واحد أن يؤدي أكثر من دور، لكن يجب تسجيل الدور الذي اتخذ القرار أو نفذ المراجعة بوضوح.

---

## 3. مصادر الحقيقة وترتيب الوثائق

### 3.1 جدول مصادر الحقيقة

| نوع المعلومة | مصدر الحقيقة | ما الذي لا يُستخدم بديلاً عنه؟ |
|---|---|---|
| المتطلبات الوظيفية وغير الوظيفية | PRD المعتمد أو خط أساس المتطلبات المعلن | وصف Issue أو محادثة غير معتمدة |
| سبب المنتج والعملاء والقيمة | `docs/product/project-charter.md` بعد اعتماده | README أو وصف شفهي قديم |
| ما يدخل أو لا يدخل MVP | `docs/product/mvp-scope.md` بعد اعتماد Product Owner | وجود Feature في User Story وحده |
| الفجوات والتناقضات | `docs/product/requirements-gaps.md` | قائمة ملاحظات غير مرتبطة بمصدر |
| قرار معماري نهائي | ADR بحالة `Accepted` | توصية داخل Issue أو PR |
| سياسة إدارة العمل | هذا المستند، الإصدار `2.0` المعتمد بتاريخ 2026-12-14 | إعداد GitHub غير موثق أو عادة شخصية |
| حالة العمل الحية | `Status` وبيانات العنصر في GitHub Project | جدول ثابت داخل وثيقة Markdown |
| التفاصيل ومعايير القبول | GitHub Issue المرتبطة بالعمل | عنوان البطاقة أو اسم الفرع وحده |
| التنفيذ | Source Code وPull Request | وصف التنفيذ في Issue |
| صحة التنفيذ | Tests وCI وReview وVerification Evidence | قول المطور إن العمل يعمل محلياً |
| مقاييس المنتج | Metric Definitions المعتمدة ومصدر البيانات الفعلي | أرقام يدوية أو تعريفات متغيرة |
| نتائج Pilot | سجل Pilot وتقارير القياس وملاحظات المشاركين | الانطباعات الشخصية وحدها |

### 3.2 وضع وثائق المشروع عند إعداد هذا الإصدار

وفق حالة المستودع التي تمت مراجعتها في `dev` بتاريخ 2026-12-14:

| الوثيقة | المسار | الحالة المسجلة | ملاحظة حوكمة |
|---|---|---|---|
| Project Charter | `docs/product/project-charter.md` | Source-aligned draft; Product Owner approval pending | لا تعتبر أهداف الأعمال أو الحدود معتمدة قبل تسجيل الموافقة |
| Requirements Gaps Audit | `docs/product/requirements-gaps.md` | Audit prepared; T-002 not closed | التوصيات تظل Proposed حتى موافقة المالك المناسب |
| MVP Scope | `docs/product/mvp-scope.md` | Proposed; approval pending | لا يصبح نطاق التسليم نهائياً قبل موافقة Product Owner |
| Engineering Work Management | `docs/project-management/ENGINEERING_WORK_MANAGEMENT.md` | الإصدار `2.0` المعتمد على `dev` | يحل محل الإصدار `1.0`؛ تطبيق إعدادات GitHub ما زال ضمن T-004 |
| MVP Success Metrics | `docs/product/mvp-success-metrics.md` | لم يظهر ضمن الملفات الموجودة في `docs/product` عند المراجعة | مخرج T-005 المطلوب إنشاؤه |

هذه لقطة توثيقية بتاريخ إعداد المستند، وليست بديلاً عن الحالة الحية في GitHub Project أو تحديثات الموافقة اللاحقة.

### 3.3 التعامل مع التعارض

إذا تعارضت وثيقتان أو ظهر أن متطلباً غير قابل للتنفيذ كما كُتب:

1. لا تختَر التفسير الأسهل بصمت.
2. افتح Decision Issue أو Requirements Clarification Issue.
3. سجّل معرفات المتطلبات والمصادر المتعارضة والأثر.
4. حدّد صاحب القرار والجهات التي يجب أن تراجع.
5. ضع البطاقة التابعة في `Backlog` أو `Blocked` إذا كان التعارض يمنع التصميم أو التنفيذ.
6. بعد اعتماد القرار، حدّث المصدر الأصلي والوثائق التابعة والبطاقات المتأثرة.
7. احتفظ برابط القرار وتاريخ اعتماده؛ لا تمسح التاريخ السابق بطريقة تخفي سبب التغيير.

### 3.4 قاعدة ترتيب الصلاحية

- متطلبات المنتج المعتمدة وقرارات Product Owner تحكم سلوك المنتج ونطاقه.
- ADR المعتمد يحكم القرار المعماري الذي يسجله إلى أن يستبدل بـ ADR أحدث.
- هذا المستند يحكم كيفية تسجيل العمل وإدارته ومراجعته.
- GitHub Project يعرض الحالة التشغيلية الحية، لكنه لا يمنح موافقة على متطلب أو قرار.
- Issue تسجل العمل والسياق ومعايير القبول، ولا تتجاوز موافقة مالك المنتج أو القرار المعماري.
- المحادثات والملاحظات المؤقتة مصادر استكشاف، وليست سجلاً نهائياً للاعتماد.
- إذا لم تكن الوثيقة أو المتطلب معتمداً بعد، فيجب إظهار ذلك في البطاقة وعدم معاملته كحقيقة محسومة.

---

## 4. الأدوار والمسؤوليات

### 4.1 الأدوار

| الدور | المسؤولية الأساسية | القرارات أو المخرجات التي يملكها |
|---|---|---|
| Product Owner (PO) | قيمة المنتج، العملاء، الأولويات التجارية، تعريف MVP | Charter، MVP Scope، قرارات المنتج، قبول Pilot من منظور القيمة |
| Technical Lead / Architect | الاتساق التقني، جودة التصميم، المفاضلات المعمارية | التصميم، التوصيات التقنية، ADRs أو مراجعتها، المخاطر التقنية |
| Security / Privacy Owner | أمن الهوية والأسرار والعزل والبيانات والاحتفاظ | اعتماد الضوابط الأمنية والخصوصية ذات الأثر المهم |
| Project Maintainer | إدارة GitHub والنظام والوثائق والحوكمة | Board، Templates، Labels، سلامة قواعد إدارة العمل |
| Task Owner | إنجاز المخرج وإبقاء البطاقة دقيقة ومحدثة | خطة التنفيذ، التقدم، الأدلة، الإبلاغ عن المخاطر |
| Reviewer | فحص المخرج بصورة مستقلة قدر الإمكان | ملاحظات المراجعة وقبول معايير الجودة |
| Metrics / Pilot Owner | تعريف القياس وجمعه ومراجعة Pilot | Metric Dictionary، تقارير القياس، سجل Pilot |

### 4.2 تعيين المسؤولية

- يجب أن يكون لكل Issue مالك مسؤول واحد على الأقل (`Assignee`) حتى لو شارك أكثر من شخص.
- يمكن أن يحمل شخص واحد أكثر من دور في مشروع فردي، لكن يسجل القرار بصفته المناسبة، مثل `Approved by: Product Owner`.
- عند توفر أكثر من شخص، يفضّل أن يراجع شخص غير منفذ الأعمال عالية الأثر، خصوصاً الأمن والعزل والبيانات والاعتمادية.
- لا يُترك قرار بلا `Decision Owner`.
- إذا لم يتوفر صاحب صلاحية للموافقة، تبقى الحالة `Pending Approval` ولا تُحوّل إلى `Accepted`.

### 4.3 مسؤولية الموافقات

| نوع القرار | المالك الأساسي | مراجعات لازمة عند الانطباق |
|---|---|---|
| العملاء والقيمة والأهداف والنطاق | Product Owner | Technical Lead، Security Owner إذا تأثر الأمن |
| متطلب وظيفي أو تجربة استخدام | Product Owner | Technical Lead |
| حدود المجال والبيانات والتكامل | Technical Lead + Product Owner | Security Owner عند أثر الصلاحيات أو الخصوصية |
| التشفير والأسرار والعزل | Security Owner | Product Owner + Technical Lead |
| ضمانات الاعتمادية والتسليم | Technical Lead | Product Owner عند تغيير وعد المنتج |
| سياسة إدارة العمل | Project Maintainer | موافقة مالك المشروع |
| KPI وأهداف Pilot | Product Owner + Metrics Owner | Technical Lead للتحقق من قابلية القياس |

---

## 5. نموذج العمل ومستوياته

### 5.1 مستويات العمل

| المستوى | ماذا يمثل؟ | أين يسجل؟ |
|---|---|---|
| Project | مشروع Webhooks Platform | Repository + GitHub Project |
| Product Goal | نتيجة المنتج المراد تحقيقها | Charter / MVP Scope |
| Requirement | سلوك أو قيد مطلوب | PRD + Requirement ID |
| Gap | نقص أو تناقض يحتاج حسمًا | Requirements Gaps Audit |
| Plan Task | بند الخطة مثل T-001 | Plan Reference في Issue |
| Issue | وحدة عمل قابلة للتخطيط والمتابعة والإغلاق | GitHub Issue |
| Decision | سؤال يحتاج مقارنة واعتماد | Decision Issue |
| ADR | سجل قرار معماري نهائي | `docs/adr/` أو مسار ADR معتمد |
| Pull Request | تغيير مقترح في المستودع | GitHub Pull Request |
| Evidence | دليل تحقق أو اختبار أو تقرير | PR / CI / وثيقة / سجل اختبار |
| Pilot / KPI Record | تجربة أو قياس ميداني | Metric/Pilot docs أو تقارير مرتبطة |

### 5.2 أنواع العمل

يجب اختيار نوع واحد أساسي لكل Issue:

| النوع | الاستخدام | مثال |
|---|---|---|
| Task | عمل ينتج وثيقة أو تصميمًا أو تنفيذاً أو اختباراً | Define event ingestion contract |
| Bug | سلوك قائم لا يطابق السلوك المتوقع | Duplicate Delivery after worker recovery |
| Decision | سؤال يتطلب مقارنة بدائل واعتماد موقف | Decide HMAC secret protection |
| Change Request | تغيير نطاق أو التزام بعد تثبيت MVP | Add customer-configurable retry policy |
| Metric / Pilot Task | تعريف قياس أو تشغيل تجربة Pilot | Define eventual delivery success KPI |

يمكن استخدام GitHub Issue Types إن كانت متاحة؛ وإلا استخدم `type:*` Labels. لا تستخدم الآليتين كمصدرين متنافسين.

### 5.3 متى تتحول الملاحظة إلى Issue؟

أنشئ Issue عندما يتطلب الأمر واحداً أو أكثر من الآتي:

- مالكاً واضحاً أو متابعة مستمرة.
- مخرجاً قابلاً للفحص.
- شروط قبول أو اختباراً.
- اعتماداً أو قراراً.
- تبعية أو موعداً أو أولوية.
- تغييراً في الكود أو الوثائق أو البيانات أو التشغيل.

لا تحول كل فكرة عابرة إلى Issue. يمكن تسجيل الأفكار الأولية في Backlog مؤقتاً، لكن يجب أن تملك سبباً ومراجعة لاحقة، أو تُغلق باعتبارها غير مطلوبة.

### 5.4 معرفات العمل

- رقم GitHub Issue هو معرف المتابعة الأساسي داخل المستودع.
- معرفات الخطة مثل `T-001` و`T-005` تبقى كما هي في `Plan Reference` ولا تُستبدل برقم Issue.
- معرفات المتطلبات مثل `FR-*` و`NFR-*` و`INV-*` و`GAP-*` تحفظ كما وردت في المصدر.
- معرفات ADR مثل `ADR-0001` مستقلة عن أرقام Issues.
- لا تُنشأ أرقام يدوية إضافية إذا كانت ستتنافس مع معرفات GitHub.

---

## 6. إعداد GitHub Project

### 6.1 اسم المشروع ووصفه

**Project Name:** `Webhooks Platform — Engineering Board`

**الوصف المقترح:**

> Central engineering workspace for requirements-driven tasks, bugs, decisions, scope changes, dependencies, progress, verification evidence, MVP metrics, and pilot readiness for the Webhooks Platform.

اربط Project بالمستودع `abdulazezalsofe/webhooks-platform`، واضبط الصلاحيات وفق أقل صلاحية لازمة.

### 6.2 الحقول (Fields)

استخدم الحقول التالية فقط عندما تضيف قيمة واضحة:

| الحقل | النوع | الغرض | مصدر الحقيقة |
|---|---|---|---|
| Status | Single select / built-in | حالة سير العمل | GitHub Project |
| Estimate | Number | تقدير الجهد بالساعات أو وحدات متفق عليها | Project item / Issue |
| Target Date | Date | موعد مستهدف عند وجود التزام فعلي | Project item |
| Blocked Reason | Text | وصف المانع الحالي | Issue + Project item عند الحاجة |
| Plan Reference | Text | مثل `T-004` أو رقم مرحلة في خطة معتمدة | Issue |
| Priority | Labels أو حقل واحد فقط | أولوية العمل | اختر آلية واحدة فقط |
| Phase | Labels أو حقل واحد فقط | المرحلة الأساسية | اختر آلية واحدة فقط |

لا تنشئ حقولاً تكرر GitHub metadata الأصلية:

- استخدم `Assignees` للمالك.
- استخدم `Labels` للتصنيفات.
- استخدم `Milestone` لحد تسليم أو إصدار عند الحاجة.
- استخدم `Issue Type` إن كان متاحاً، أو `type:*` Labels، وليس كليهما.
- استخدم روابط GitHub الأصلية لربط Pull Requests وIssues.

### 6.3 عروض Project Views

| View | Layout | الترتيب أو الفلتر | الهدف |
|---|---|---|---|
| Engineering Board | Board | Columns by Status | متابعة تدفق العمل |
| Engineering Backlog | Table | العناصر غير المؤرشفة | مراجعة الأولويات والتبعيات |
| Blocked Work | Table | Status = Blocked | إزالة العوائق |
| Decisions | Table | Type = Decision | متابعة القرارات والموافقات |
| Bugs | Table | Type = Bug | فرز العيوب حسب الأثر |
| MVP Delivery | Table | MVP In Scope + غير Done/Cancelled | مراقبة التسليم |
| T-001–T-005 | Table | Plan Reference يبدأ بـ T- | متابعة مرحلة التأسيس |
| Pilot & Metrics | Table | Type = Metric/Pilot أو Label مناسبة | متابعة الجاهزية والقياس |

لا تنشئ View إضافية إلا عندما توجد حاجة متكررة، ولا تجعل كثرة Views بديلاً عن جودة بيانات Issues.

### 6.4 حالات Kanban

الحالات الأساسية بالترتيب:

1. `Backlog`
2. `Ready`
3. `In Progress`
4. `In Review`
5. `Blocked`
6. `Done`
7. `Cancelled` — حالة نهائية لا تعني إنجاز العمل.

`Cancelled` إضافة مقصودة حتى لا نغلق العمل المرفوض أو الملغى على أنه `Done`. إذا لم تتوفر قيمة منفصلة في Project، استخدم إغلاق GitHub بسبب `not planned` مع Label مثل `resolution:cancelled`، ولا تسجله في مؤشرات الإنجاز.

### 6.5 Milestones وIterations

- استخدم Milestone لإصدار أو Pilot Gate أو حزمة تسليم لها نتيجة واضحة.
- لا تستخدم Milestones بديلاً عن Phase Labels أو Priority.
- لا تنشئ Sprints/Iterations لمجرد أن الأداة تسمح بها؛ اعتمدها فقط إذا كان هناك إيقاع تخطيط متكرر.
- لا تضف Target Date لكل Issue شكلياً.
- إذا تغير موعد مستهدف، وثق سبب التغيير عند أثره على الالتزام أو التبعيات.

---

## 7. نظام التصنيفات Labels

### 7.1 القواعد العامة

- استخدم الإنجليزية وصيغة `category:value`.
- يجب أن يكون لكل Issue تصنيف أولوية واحد فقط وتصنيف مرحلة أساسي واحد فقط.
- يمكن وجود أكثر من Area إذا كان العمل يلمس أكثر من مجال بصورة حقيقية.
- لا تستخدم Labels لتكرار Status أو Assignee أو Milestone.
- لا تضف Label جديدة لحالة مؤقتة لمجرد أنها ظهرت مرة واحدة.
- لا تضع كلمات مرور أو مفاتيح أو بيانات عميل أو معلومات حساسة في Label أو وصفها.

### 7.2 الأولويات

| Label | المعنى | متى تستخدم؟ |
|---|---|---|
| `priority:P0` | Critical / Release or safety blocker | خطر مباشر على أمن أو سلامة بيانات أو invariant أساسي، أو فجوة حرجة تمنع تصميم/إطلاق مسار أساسي |
| `priority:P1` | High / MVP essential | عمل لازم لإكمال MVP أو لإزالة اعتماد مهم أو معالجة خطر مرتفع |
| `priority:P2` | Normal | عمل مهم لكنه لا يمنع المسار الأساسي في الوقت الحالي |
| `priority:P3` | Low | تحسين أو عمل اختياري يمكن تأجيله دون كسر MVP |

قواعد تحديد الأولوية:

1. الأولوية تعبّر عن الأثر والاستعجال، لا عن حجم المهمة أو صعوبتها.
2. لا تمنح P0 بسبب التأخير أو الإزعاج وحدهما.
3. درجة `Critical` في Gap Audit ليست تلقائياً Priority P0 لبطاقة التنفيذ؛ قيّم الأثر على البطاقة نفسها.
4. يمكن لعمل P0 أن يبقى Backlog إذا لم يكن جاهزاً؛ يجب إظهار سبب عدم جاهزيته وخطة إزالة الغموض.
5. كل تغيير مؤثر في الأولوية يجب أن يملك سبباً موثقاً.

### 7.3 المراحل

استخدم Phase واحدة تمثل المرحلة الأساسية الحالية:

| Label | الاستخدام |
|---|---|
| `phase:discovery` | فهم المجال واستكشاف المشكلة |
| `phase:requirements` | تحليل المتطلبات وتثبيتها |
| `phase:design` | تصميم معماري أو بيانات أو API |
| `phase:implementation` | بناء التغيير |
| `phase:testing` | كتابة أو تنفيذ التحقق والاختبارات |
| `phase:security` | Threat Modeling أو مراجعة أو معالجة أمنية |
| `phase:documentation` | إعداد أو تحديث الوثائق |
| `phase:operations` | تشغيل ومراقبة واسترداد ونشر |
| `phase:release` | تجهيز إصدار أو Pilot |
| `phase:review` | مراجعة تقنية أو معمارية أو قبول مخرج |

عند تغير المرحلة الأساسية، حدّث Label الحالية ولا تحتفظ بكل المراحل السابقة كأنها حالة متزامنة.

### 7.4 المجالات (Areas)

القائمة الأولية:

- `area:product`
- `area:api`
- `area:auth`
- `area:database`
- `area:events`
- `area:delivery`
- `area:routing`
- `area:security`
- `area:observability`
- `area:infrastructure`
- `area:operations`
- `area:documentation`
- `area:testing`

أضف Area عند ظهور مجال مستقل ومتكرر، لا لمهمة وحيدة عابرة.

### 7.5 إشارات مساعدة

استخدمها مؤقتاً عند وجود حاجة فعلية:

- `needs:research`
- `needs:decision`
- `needs:product-input`
- `needs:security-review`
- `needs:external-dependency`
- `scope:mvp`
- `scope:deferred`
- `scope:out-of-scope`
- `resolution:cancelled`
- `resolution:rejected`

`needs:*` إشارة إلى مدخل مطلوب وليست حالة. احذفها بعد تلبية الحاجة.

### 7.6 ما لا ننشئه

لا تنشئ:

- `status:blocked` بالتوازي مع حقل Status.
- `priority:high` بالتوازي مع `priority:P1`.
- `phase:backend` لأن Backend مجال عمل وليس مرحلة.
- `done` أو `in-progress` لأنها تكرر Status.
- Label باسم شخص لتحديد Assignee.
- Label باسم إصدار إذا كان Milestone يحقق الغرض.

---

## 8. سير العمل Workflow

### 8.1 تعريف الحالات

| الحالة | التعريف | متى تستخدم؟ |
|---|---|---|
| Backlog | عمل مسجل لكنه غير جاهز أو لم يحن دوره | غموض متطلبات، قرار مانع، تبعية، أو ترتيب لاحق |
| Ready | عمل واضح وقابل للبدء | اجتاز DoR والتبعيات المانعة محسومة |
| In Progress | العمل الفعلي جارٍ | المالك ينفذ أو يحقق أو ينتج المخرج |
| In Review | المخرج جاهز لفحص شخص آخر أو تحقق مستقل | يوجد وثيقة أو PR أو تصميم أو تقرير يمكن مراجعته |
| Blocked | مانع محدد يمنع التقدم | قرار أو تبعية أو نقص مدخلات أو عطل خارجي |
| Done | شروط القبول تحققت وسجل الدليل | المخرج مقبول ولا يوجد عمل متبقٍ مخفي داخل البطاقة |
| Cancelled | العمل أُلغي أو رُفض أو أصبح غير مطلوب | يوجد سبب وقرار أو مرجع واضح، ولا يحتسب إنجازاً |

### 8.2 الانتقالات المسموحة

| الانتقال | شروط السماح |
|---|---|
| Backlog → Ready | تحقق DoR، وضوح المخرج والقبول، وتوفر المدخلات وعدم وجود مانع حاسم |
| Ready → In Progress | تعيين مالك، وبدء العمل فعلياً، وعدم وجود تبعية مانعة |
| In Progress → In Review | اكتمال المخرج ووجود روابط وأدلة كافية للمراجعة |
| In Review → In Progress | ملاحظات تتطلب تعديلًا أو تحقق فشل |
| In Review → Done | مراجعة ناجحة، معايير قبول مكتملة، والأدلة مسجلة |
| أي حالة نشطة → Blocked | يوجد مانع واقعي موثق مع مالك للإزالة وخطوة تالية |
| Blocked → Ready | أزيل المانع ولم يبدأ التنفيذ بعد، وتحقق DoR مجدداً |
| Blocked → In Progress | أزيل المانع والعمل كان جارياً ويمكن استئنافه |
| أي حالة غير نهائية → Cancelled | ثبت أن العمل غير مطلوب أو رُفض Change Request أو استُبدل بعمل آخر، مع توثيق السبب |
| Cancelled → Backlog | فقط إذا تغيرت المعطيات وأعيد فتح العمل بقرار واضح |

### 8.3 قواعد الحالات

- `Backlog` ليست مخزناً للعناصر المنسية؛ يجب أن تملك سبب تسجيل ومراجعة دورية.
- `Ready` لا تعني أن كل تفصيل تنفيذي محسوم، لكنها تعني عدم وجود مجهول يمنع البدء أو يغيّر النطاق جذرياً.
- `In Progress` لا تستخدم لمجرد إنشاء البطاقة أو تعيين المسؤول.
- `In Review` تتطلب مخرجاً يمكن لشخص آخر تقييمه.
- `Blocked` تتطلب سبباً وإجراءً تالياً ومالك متابعة. لا تستخدمها كمرادف لـ Waiting أو Backlog.
- `Done` لا تعني أن المبرمج اختبر الكود على جهازه فقط.
- `Cancelled` ليست `Done` ولا يجوز احتسابها ضمن throughput أو نسبة إكمال العمل.

### 8.4 تحديث الحالة

يُحدّث Status فور تغير واقع العمل، وليس في نهاية الأسبوع فقط. عند نهاية كل جلسة عمل، يجب أن تكون البطاقة صادقة بشأن:

- ما أُنجز منذ آخر تحديث.
- ما تبقى.
- ما الذي يمنع التقدم إن وجد.
- ما الخطوة التالية.
- رابط المخرج أو Commit/PR أو الدليل عند وجوده.

---

## 9. Definition of Ready وDefinition of Done

### 9.1 Definition of Ready (DoR)

لا تنقل Task إلى `Ready` قبل تحقق ما ينطبق:

- [ ] عنوان محدد يصف العمل أو النتيجة.
- [ ] Objective يشرح ما الذي يجب تحقيقه.
- [ ] Context يوضح لماذا نحتاج هذا العمل.
- [ ] Scope وOut of Scope محددان بالقدر الضروري.
- [ ] مخرج Deliverable واضح وقابل للفحص.
- [ ] Acceptance Criteria قابلة للتحقق وليست عبارات ذاتية.
- [ ] متطلبات PRD/FR/NFR/INV أو Operational Requirement مرتبطة، أو سبب N/A موثق.
- [ ] نطاق MVP محدد: `In Scope` أو `Deferred` أو `Out of Scope` أو `Pending Decision`.
- [ ] التبعيات معروفة وممثلة بعلاقات GitHub متى أمكن.
- [ ] القرارات التي تمنع التنفيذ محسومة، أو توجد بطاقة Decision مستقلة بمالك واضح.
- [ ] Priority واحدة وPhase واحدة ونوع العمل محدد.
- [ ] Assignee موجود عندما يبدأ التنفيذ.
- [ ] خطة التحقق معروفة، أو موضح ما الذي سيحددها.
- [ ] Estimate مضاف عند الحاجة إلى التخطيط، لا كمتطلب شكلي.

إذا لم ينطبق حقل، اكتب `N/A — السبب` بدلاً من تركه غامضاً.

### 9.2 Definition of Done (DoD)

لا تنقل البطاقة إلى `Done` إلا بعد تحقق ما ينطبق:

- [ ] المخرج المطلوب موجود في المسار أو المرجع المحدد.
- [ ] جميع Acceptance Criteria مستوفاة.
- [ ] التغييرات في الكود مدمجة بالفرع المستهدف عند انطباق ذلك.
- [ ] الاختبارات ذات الصلة ناجحة، ونتائج CI محفوظة.
- [ ] تمت مراجعة التغييرات المناسبة للأثر والمخاطر.
- [ ] لا توجد مشكلة أمنية أو Regression معروفة تمنع القبول.
- [ ] الوثائق وAPI Contracts وERD وRunbooks وConfig examples حدثت عند تأثرها.
- [ ] رُبطت المتطلبات وADRs وPRs وأدلة التحقق عند انطباقها.
- [ ] أُعيد تقييم Issues التابعة وأزيل الحجب الذي انتهى.
- [ ] أي عمل متبقٍ تحول إلى Issue متابعة منفصلة.
- [ ] ملخص الإنجاز يشرح ما اكتمل وما بقي خارج البطاقة.

**قاعدة خاصة بالوثائق والقرارات:** كتابة الوثيقة لا تعني اعتمادها. إن كان معيار الإغلاق يتطلب موافقة Product Owner أو Security Owner، فلا تغلق المهمة على أنها مكتملة حتى تسجل الموافقة أو تسجل بوضوح أن مخرج المهمة هو `Draft prepared` وليس `Approved` وتكون معايير المهمة نفسها متوافقة مع ذلك.

### 9.3 إغلاق Bug

بالإضافة إلى DoD العام:

- [ ] تم تحديد السلوك المتوقع والفعلي.
- [ ] أعيد إنتاج العطل، أو وثقت حدود تعذر إعادة إنتاجه.
- [ ] السبب الجذري أو التفسير الفني موثق بقدر كافٍ.
- [ ] Regression Test مناسب أضيف أو وُضح سبب عدم إمكانه.
- [ ] تحقق الإصلاح في البيئة ذات الصلة.

### 9.4 إغلاق Decision

- [ ] سجلت الخيارات الواقعية ومفاضلاتها.
- [ ] اتخذ صاحب القرار النتيجة النهائية.
- [ ] الحالة النهائية صريحة: `Accepted` أو `Rejected` أو `Superseded`.
- [ ] أنشئ ADR عند الحاجة.
- [ ] حدثت الوثائق والمهام المتأثرة.
- [ ] أضيف تاريخ القرار وهوية الموافقين بصفاتهم.

---

## 10. إنشاء البطاقات وتحديد حجم العمل

### 10.1 قواعد العنوان

العنوان يصف نتيجة محددة، وليس مجالاً عاماً.

**جيد:**

- `[TASK] Define durable ingestion acceptance contract`
- `[BUG] Prevent duplicate delivery after worker recovery`
- `[DECISION] Choose HMAC secret protection strategy`
- `[CHANGE] Add customer-configurable retention to MVP`
- `[METRIC] Define eventual delivery success KPI`

**غير جيد:**

- `Important`
- `Database`
- `Fix issue`
- `Work on security`
- `Improve everything`

### 10.2 متطلبات Task

كل Task يجب أن تحدد:

1. Objective.
2. Context & Motivation.
3. Scope / Out of Scope.
4. Requirement & Scope References.
5. Dependencies / Decisions.
6. Technical Preparation عند الحاجة.
7. Work Plan عالي المستوى.
8. Deliverables.
9. Acceptance Criteria.
10. Verification Plan & Evidence.
11. Risks & Engineering Notes.
12. Completion Summary.

لا تكتب خطوات تنفيذ مفصلة تخمينية إذا لم تُحسم المتطلبات أو التصميم. أنشئ Research/Decision Task أولاً عندما يكون عدم اليقين جوهرياً.

### 10.3 متطلبات Bug

يجب أن تتضمن:

- Expected Behavior.
- Actual Behavior.
- Steps to Reproduce.
- Environment / Version / Commit عند الحاجة.
- Impact / Severity.
- Evidence: sanitized logs, trace IDs, request/response samples, screenshots عند الحاجة.
- Workaround إن وجد.
- Regression Test أو Verification Plan.

لا ترفع Tokens أو API Keys أو HMAC Secrets أو بيانات عميل حقيقية. نظّف السجلات والبيانات أو استخدم بيانات اصطناعية.

### 10.4 متطلبات Decision

يجب أن توضح:

- السؤال الذي يحتاج قراراً.
- لماذا يلزم حسمه الآن؟
- القيود والمصادر ذات الصلة.
- Decision Drivers.
- البدائل الفعلية، بما فيها عدم التغيير إذا كان خياراً.
- Trade-offs والمخاطر.
- توصية منفصلة عن النتيجة النهائية.
- Decision Owner وApprovers.
- متطلبات/مهام/ADRs المتأثرة.

### 10.5 تقسيم العمل وحجمه

قسّم Task إذا تحقق واحد أو أكثر:

- تحتوي على أكثر من مخرج مستقل يمكن قبوله منفصلاً.
- لا يمكن كتابة Acceptance Criteria واضحة لها بسبب اتساع نطاقها.
- تتطلب أكثر من قرار مستقل.
- يتوقع أن تبقى مفتوحة فترة طويلة دون دليل تقدم قابل للمراجعة.
- تجمع بين اكتشاف وتصميم وتنفيذ وإطلاق لا تحتاج إلى Issue واحدة.

لا تقسّمها إلى عشرات المهام الصغيرة التي تزيد عبء الإدارة دون تحسين التدفق. القاعدة: **Issue واحدة = نتيجة قابلة للقبول والتحقق.**

### 10.6 التقدير

- التقدير أداة تخطيط لا تعهد مطلق.
- سجّل الجهد المتوقع بوحدة واحدة متسقة (ساعات أو نقاط، لا تخلط بينهما).
- حدّث التقدير عندما يظهر نطاق أو خطر جديد، وسجل سبب التعديل إذا كان مؤثراً.
- لا تستخدم التقدير لقياس إنتاجية الأشخاص أو ترتيبهم.
- العمل البحثي يقدر على شكل Timebox إن كان ذلك أنسب من تقدير التنفيذ.

---

## 11. القوالب الرسمية

> القوالب التالية هي القوالب المرجعية. يمكن تحويلها إلى GitHub Issue Forms أو Markdown Templates لاحقاً، لكن يجب أن تبقى حقولها ومعانيها متوافقة مع هذا المستند.

### 11.1 قالب Task Card

```markdown
# [TASK] — [Clear Outcome-Oriented Title]

## Metadata
- **Type:** Task
- **Plan Reference:** T-XXX / N/A
- **Priority:** P0 / P1 / P2 / P3
- **Phase:** discovery / requirements / design / implementation / testing / security / documentation / operations / release
- **Area:**
- **Assignee:**
- **Estimate:**
- **Target Date:** N/A / YYYY-MM-DD
- **Status:** Backlog
- **Scope Classification:** In Scope / Deferred / Out of Scope / Pending Decision

## Objective
What measurable or reviewable outcome must this task produce?

## Context & Motivation
Why is this work needed now? What problem, risk, or obligation does it address?

## Scope
### In Scope
- 

### Out of Scope
- 

## Requirement & Scope References
- PRD / FR / NFR / INV:
- GAP:
- MVP Scope section:
- Operational requirement:

## Decisions & ADRs
- Required decision:
- Accepted ADR:
- New ADR required? Yes / No / To be assessed

## Prerequisites & Dependencies
- Blocked by:
- Blocking:
- External dependency:

## Technical Preparation
- Research / documentation:
- Constraints / assumptions:
- Unknowns to resolve:

## Work Plan
1. 
2. 
3. 

## Deliverables
- [ ] File / code / diagram / test / report:

## Acceptance Criteria
- [ ] Observable criterion 1
- [ ] Observable criterion 2

## Verification Plan & Evidence
- Tests / commands:
- CI / review:
- Evidence links:

## Risks & Engineering Notes
- Risks:
- Security / privacy:
- Reliability / operations:

## Completion Summary
- Result:
- Evidence:
- Follow-up Issues:
```

### 11.2 قالب Bug Report

```markdown
# [BUG] — [Observable Failure]

## Metadata
- **Type:** Bug
- **Priority:** P0 / P1 / P2 / P3
- **Area:**
- **Assignee:**
- **Environment / Version / Commit:**
- **First Observed:** YYYY-MM-DD or unknown

## Summary
What is failing?

## Expected Behavior
What should happen?

## Actual Behavior
What happens instead?

## Steps to Reproduce
1. 
2. 
3. 

## Reproducibility
Always / Intermittent / Once / Not reproduced

## Impact
- Affected functionality:
- Data / tenant / security impact:
- Customer or operational impact:
- Workaround:

## Evidence
- Sanitized logs / trace IDs:
- Screenshots / request samples:
- Relevant Commit / PR:

## Investigation
- Findings:
- Suspected or confirmed root cause:

## Proposed Fix
- 

## Regression Verification
- Test to add or execute:
- Environment:

## Acceptance Criteria
- [ ] The failure can no longer be reproduced under the documented conditions.
- [ ] A regression test or justified alternative exists.
- [ ] Related functionality remains correct.

## Related Requirements / ADRs / PRs
- 
```

### 11.3 قالب Decision Record / Decision Issue

```markdown
# [DECISION] — [Question That Requires a Decision]

## Metadata
- **Type:** Decision
- **Status:** Proposed / Accepted / Rejected / Superseded
- **Decision Owner:**
- **Required Approvers:**
- **Target Decision Date:** N/A / YYYY-MM-DD
- **Related Requirements / Gaps:**
- **Related Tasks:**
- **Related ADR:** Pending / ADR-XXXX / N/A

## Problem Statement
What must be decided, and why now?

## Context & Constraints
- Product / MVP:
- Technical:
- Security / Privacy:
- Reliability / Operations:
- Existing invariants / decisions:

## Decision Drivers
- Reliability:
- Security:
- Performance:
- Maintainability:
- Cost / operational complexity:
- Reversibility:

## Considered Alternatives
### Option A
- Description:
- Benefits:
- Costs / drawbacks:
- Risks:

### Option B
- Description:
- Benefits:
- Costs / drawbacks:
- Risks:

### Other viable option / Do nothing
- 

## Trade-off Analysis
Explain consequences; do not use unsupported scoring.

## Recommendation
A proposed recommendation and its rationale. This is not the final approval.

## Approval & Outcome
- **Final status:** Proposed / Accepted / Rejected / Superseded
- **Approved by (role):**
- **Decision date:**
- **Reason:**

## ADR
- Required? Yes / No
- ADR link:
- If no, why not?

## Impacted Artifacts
- Requirements:
- Charter / MVP Scope:
- Data / API / Architecture:
- Tasks / Tests / Runbooks:

## Follow-up Actions
- [ ]
```

### 11.4 قالب Change Request

```markdown
# [CHANGE] — [Proposed Scope or Commitment Change]

## Metadata
- **Type:** Change Request
- **Status:** Proposed / Under Review / Approved / Deferred / Rejected
- **Requester:**
- **Product Owner:**
- **Technical Reviewer:**
- **Security Reviewer:** N/A / Name or role
- **Related Requirements / MVP section:**

## Requested Change
Describe exactly what should be added, removed, or modified.

## Business Justification
- Customer problem / evidence:
- Expected value:
- Why now?

## Scope Impact
- Current scope:
- Proposed scope:
- Deferred or removed work:

## Impact Assessment
- Functional requirements:
- Architecture / data / API:
- Security / privacy:
- Reliability / operations:
- Capacity / cost:
- Schedule / effort:
- Dependencies / risks:
- Migration / backward compatibility:

## Alternatives
- Keep current scope:
- Defer:
- Smaller alternative:

## Recommendation
Approve / Defer / Reject — with rationale.

## Approval & Outcome
- **Decision:**
- **Approved by:**
- **Date:**
- **Reason:**

## Required Updates
- [ ] PRD / Charter
- [ ] MVP Scope
- [ ] Requirements Gaps / Requirement IDs
- [ ] ADR
- [ ] Task Plan / GitHub Issues
- [ ] Metrics / Pilot Plan
```

### 11.5 قالب Metric / Pilot Task

```markdown
# [METRIC] — [Metric or Pilot Outcome]

## Metadata
- **Type:** Metric / Pilot Task
- **Owner:**
- **Decision Owner:**
- **Related T-Task:** T-005 / N/A
- **Related MVP capability:**
- **Status:** Proposed / Approved / Instrumented / Verified

## Question
What product or operational question should this metric answer?

## Metric Definition
- Name:
- Unit:
- Numerator:
- Denominator:
- Formula:
- Cohort / time window:
- Inclusion / exclusion rules:
- Segmentation:

## Data Source & Collection
- Authoritative source:
- Events / fields required:
- Collection method:
- Owner:
- Data quality checks:

## Target
- Target or method for determining target:
- Approval owner:
- Rationale / evidence:

## Pilot Use
- Pilot cohort:
- Review cadence:
- Safety threshold / stop condition:
- Customer feedback method:

## Acceptance Criteria
- [ ] Definition is unambiguous.
- [ ] Source data is identified and available.
- [ ] Calculation is reproducible.
- [ ] Target or target-setting method is approved.
- [ ] Limitations and exclusions are documented.
```

### 11.6 قالب Pull Request Description

```markdown
## Summary
What changed and why?

## Related Issues
Refs #123

## Requirements / Invariants
- FR / NFR / INV / GAP:

## Scope Classification
In Scope / Approved Change / N/A

## Design & Decision References
- ADR:
- Design / API / data model:

## Verification
- [ ] Unit tests
- [ ] Integration tests
- [ ] E2E tests when applicable
- [ ] Migration / rollback verified when applicable
- [ ] CI passed
- Other evidence:

## Security & Operational Impact
- Tenant isolation / authorization:
- Secrets / sensitive data:
- Logging / observability:
- Failure / recovery:
- Config / migration:

## Documentation
- [ ] Updated
- [ ] Not applicable — reason:

## Completion
Use `Closes #123` only if this PR completes the entire Issue and all Acceptance Criteria.
```

---

## 12. التبعيات والعوائق

### 12.1 تمثيل التبعيات

استخدم GitHub Issue Relationships عند توفرها:

- `Blocked by`: هذه البطاقة لا تستطيع التقدم قبل اكتمال Issue أخرى.
- `Blocking`: هذه البطاقة تمنع Issue أخرى من التقدم.

اكتب في الوصف ما الناتج الذي يجب أن توفره المهمة السابقة حتى تنتهي التبعية. لا تسجل العلاقة لمجرد وجود صلة موضوعية بين عملين.

### 12.2 قواعد التبعيات

1. سجّل التبعيات التي تمنع البدء أو الإكمال فعلياً.
2. افحص عدم وجود Dependency Cycle.
3. لا تستخدم الاعتماد على وثيقة كاملة كسبب لمنع عمل مستقل يمكن تنفيذه بالتوازي.
4. عند وجود قرار مانع، اربط Decision Issue بوضوح.
5. عند انتهاء المهمة السابقة، أعد فحص شروط DoR للبطاقة التابعة.
6. التبعية الخارجية تحتاج جهة مسؤولة ووسيلة متابعة وموعد إعادة تقييم عند الحاجة.
7. لا تخلط بين `Related to` و`Blocked by`؛ الأولى صلة، والثانية مانع حقيقي.

### 12.3 بطاقة Blocked

عند نقل البطاقة إلى `Blocked` يجب تحديث:

- **Blocked Reason:** وصف مباشر ومحدد للمانع.
- **Blocked By:** رابط Issue أو ADR أو اعتماد أو خدمة خارجية إن وجد.
- **Next Action:** ما الإجراء الذي يزيل المانع؟
- **Blocker Owner:** من يتابع إزالة المانع؟
- **Review Date:** موعد إعادة التقييم إذا كان مناسباً.
- **Impact:** ما العمل أو الموعد أو الخطر المتأثر؟

تجنب أسباباً مثل `Waiting` أو `Pending` دون تفسير.

### 12.4 إزالة الحجب

1. تأكد أن المانع أزيل بالفعل.
2. حدّث أو امسح Blocked Reason.
3. حدّث العلاقة إن انتهت التبعية.
4. أعد البطاقة إلى `Ready` أو `In Progress` وفق الواقع.
5. اكتب تعليقاً مختصراً عند وجود أثر مهم أو قرار جديد.

---

## 13. التتبع بين المتطلبات والقرارات والتنفيذ

### 13.1 نموذج التتبع

```text
Product Goal / Approved Requirement / Invariant
                    │
          ┌─────────┴─────────┐
          ▼                   ▼
   Decision Issue        Engineering Task / Bug
          │                   │
          ▼                   ├───────────────┐
   Accepted ADR             ▼               ▼
                       Pull Request      Document / Diagram
                            │               │
                            ▼               ▼
                      CI / Tests / Review / Verification Evidence
                            │
                            ▼
                      Acceptance Criteria
                            │
                            ▼
                          Done
```

### 13.2 ربط Requirement

عندما ترتبط البطاقة بمتطلب:

1. استخدم معرفه الأصلي مثل `FR-*` أو `NFR-*` أو `INV-*`.
2. أضف رابط الوثيقة أو القسم إن أمكن.
3. لا تغير معنى المتطلب عند إعادة صياغته.
4. إذا لم يكن هناك Requirement مباشر، اكتب `N/A` مع السبب.
5. إذا كان المتطلب غامضاً أو متعارضاً، سجل Gap أو Decision ولا تخترع معرفاً.
6. لا تعتبر User Story وحدها إثباتاً أن الميزة داخل MVP؛ ارجع إلى تصنيف MVP المعتمد.

### 13.3 ربط Gap

عندما تنفذ بطاقة قراراً أو معالجة لفجوة:

- اربط `GAP-*` كما هو في Requirements Gaps Audit.
- سجل `Decision Owner` و`Resolution Date` بعد الموافقة الفعلية فقط.
- حدّث قرار الفجوة في سجلها الأصلي.
- حدّث المتطلبات أو MVP Scope عند الحاجة.
- أنشئ ADR إذا كان القرار معمارياً.
- لا تغيّر `Decision Status` إلى `Accepted` بسبب وجود توصية مكتوبة.

### 13.4 ربط ADR

أضف ADR Reference إذا كانت المهمة:

- تعتمد على قرار معماري قائم.
- تنتج قراراً معمارياً طويل الأثر.
- تستبدل قراراً سابقاً.

ليس كل اختيار تنفيذي يحتاج ADR. اكتب `N/A` إذا لم يوجد أثر معماري يستحق سجلاً مستقلاً.

### 13.5 متى يكون ADR مطلوباً؟

أنشئ ADR عندما يؤثر القرار جوهرياً في واحد أو أكثر مما يلي:

- حدود الوحدات أو Modular Monolith أو طريقة فصل الخدمات.
- ملكية البيانات أو نموذج المجال أو استراتيجية التخزين.
- API Contracts أو التوافق الخلفي.
- Tenant Isolation أو Authorization أو Secret Management.
- Delivery Semantics أو Consistency أو Idempotency أو Ordering.
- Retry / Outbox / Queue / Recovery guarantees.
- Deployment أو Observability أو Operational Model.
- اعتماد تقني يصعب تغييره أو يحمل تكلفة تشغيلية طويلة الأمد.

لا تنشئ ADR لتغيير اسم متغير أو إضافة مكتبة صغيرة منخفضة المخاطر أو تعديل محلي لا يغير قراراً معمارياً.

### 13.6 أنواع أدلة التحقق

الأدلة المقبولة بحسب طبيعة المهمة:

- Unit / Integration / E2E Test Results.
- CI Run Link.
- Pull Request وReview.
- API Contract أو OpenAPI diff.
- ERD أو Architecture Diagram.
- Migration / Rollback evidence.
- Reproduction steps قبل الإصلاح وبعده.
- Load / Failure / Recovery Test Report.
- Security test أو Threat Review.
- Metric calculation query أو dashboard evidence.
- Pilot report وملاحظات المشاركين المنزوعة من البيانات الحساسة.

لا تتطلب الوثيقة الاختبار البرمجي إذا كان نوع المخرج لا يستدعيه، لكن يجب توفير دليل مناسب لطبيعة العمل.

---

## 14. إدارة القرارات المعمارية ADR

### 14.1 حالات القرار

| الحالة | المعنى |
|---|---|
| Proposed | توجد توصية أو مقترح لم يعتمد بعد |
| Accepted | اعتمد صاحب الصلاحية القرار، وأُنشئ ADR إذا تطلب الأمر |
| Rejected | رُفض المقترح مع تسجيل السبب |
| Superseded | استُبدل بقرار أحدث؛ يحتفظ بالسجل التاريخي |

لا تستخدم `Accepted` قبل تسجيل اسم/دور الموافق وتاريخ القرار.

### 14.2 شروط قرار معماري جيد

يجب أن يوضح:

- السياق والمشكلة.
- القيود والمتطلبات والـ Invariants.
- البدائل الحقيقية.
- معايير التقييم.
- المزايا والعيوب والمخاطر والتكلفة التشغيلية.
- القرار والسبب.
- العواقب الإيجابية والسلبية.
- خطة الانتقال أو التراجع عندما تكون مهمة.
- حالة القرار والمالك والتاريخ.

### 14.3 قواعد ADR

- ADR يسجل القرار المعتمد، وليس النقاش اليومي كله.
- Decision Issue تتبع عملية اتخاذ القرار، وADR يحفظ نتيجته المعمارية.
- لا تنسخ ADR كاملاً إلى Issue؛ اربط به.
- عند استبدال قرار، لا تحذف القديم؛ أنشئ ADR جديداً يشير إلى السابق بوصفه Superseded.
- التوصيات في `requirements-gaps.md` أو `mvp-scope.md` لا تصبح ADR مقبولاً من تلقاء نفسها.
- عند تغيير قرار يؤثر في التنفيذ، أنشئ مهام تحديث واختبار وترحيل منفصلة.

### 14.4 مكان ADR

المسار المقترح: `docs/adr/`، مع ترقيم ثابت مثل:

- `docs/adr/0001-modular-monolith.md`
- `docs/adr/0002-event-durable-acceptance.md`

لا تنشئ ADRs قبل اعتماد القرار وحسم مكان التخزين والرقم وفق سياسة المشروع.

---

## 15. إدارة نطاق MVP وطلبات التغيير

### 15.1 تصنيف النطاق

يجب أن يحمل كل عمل يؤثر في المنتج تصنيفاً واضحاً:

| التصنيف | معناه | قاعدة التنفيذ |
|---|---|---|
| In Scope | داخل MVP وفق أحدث Scope معتمد | يمكن إدخاله إلى Ready بعد استكمال المتطلبات والقرارات |
| Deferred | غير داخل MVP الحالي وقد يعاد تقييمه لاحقاً | لا ينفذ في مسار MVP إلا بموافقة تغيير صريحة |
| Out of Scope | خارج حدود المنتج الحالية | لا يدخل التنفيذ قبل تغيير رسمي في حدود المنتج |
| Pending Decision | لا يمكن تحديد التصنيف حتى قرار منتج | يبقى Backlog/Blocked حسب أثره |
| Operationally Required | عمل تشغيلي ضروري لإطلاق ميزة In Scope بأمان | يمكن أن يكون ضمن MVP إذا كان ضرورياً لتشغيله، مع ربطه بالقدرة التي يحميها |

### 15.2 أمثلة حدود MVP الواجب الحفاظ عليها

بحسب نسخة `mvp-scope.md` المقترحة التي تمت مراجعتها، يجب أن تظل البنود التالية مستبعدة من MVP ما لم يعتمد تغيير رسمي:

- Multi-region Delivery.
- Enterprise SSO.
- Custom Workflow Engine.
- AI-based Routing.
- Kafka لمجرد استخدامه كتقنية، أو Full Microservices Architecture.
- Advanced Payload Transformations.
- Dozens of packaged provider integrations.
- Complex multi-tier billing.
- Customer-supplied code hosting/execution.
- Non-HTTP delivery protocols.
- End-customer portal.
- Contractual MVP SLA.

وجود بند في User Story أو اقتراح هندسي لا يغير هذا التصنيف وحده.

### 15.3 Change Request Process

كل إضافة أو حذف أو تعديل التزام في MVP تمر بالخطوات التالية:

1. **Register:** افتح Change Request قبل التنفيذ.
2. **Justify:** وضح مشكلة العميل والقيمة المتوقعة والدليل.
3. **Classify:** حدد هل التغيير Feature جديد أم توسيعاً لقدرة قائمة أم Operational Requirement.
4. **Assess:** قيّم أثره على المتطلبات والمعمارية والبيانات والأمن والخصوصية والاعتمادية والوقت والتبعيات والتكلفة.
5. **Compare:** قارن الإضافة بالتأجيل أو الحل الأصغر أو عدم التغيير.
6. **Approve:** Product Owner يعتمد أثر المنتج والنطاق؛ Technical Lead يراجع التقنية؛ Security Owner يراجع الأمن عند الانطباق.
7. **Update:** بعد الموافقة، حدّث PRD وCharter وMVP Scope وGaps/ADRs والمهام المرتبطة.
8. **Plan:** أنشئ Issues قابلة للتنفيذ بمعايير قبول.

### 15.4 نتائج Change Request

- `Approved`: يدخل التغيير النطاق بعد تحديث مصادر الحقيقة.
- `Deferred`: يسجل خارج التزام MVP الحالي مع سبب أو شرط لإعادة النظر.
- `Rejected`: يرفض مع السبب ويغلق كـ Cancelled/Not Planned، لا Done.
- `Needs More Evidence`: يفتح Research Task محدودة، ولا يسمح بالتنفيذ قبل اكتمالها.

### 15.5 شروط منع Scope Creep

- لا تبدأ ميزة `Deferred` أو `Out of Scope` دون Change Request معتمد.
- لا تخلط Technical Refactoring ضروري لميزة In Scope مع Product Feature جديدة.
- لا تستخدم كلمة "ضروري" دون بيان الخطر الذي سيحدث إن لم ننفذه.
- لا تجعل الأدوات أو المهارات المتاحة سبباً لتغيير نطاق المنتج.
- احتفظ بسجل التغيير وأثره على الجدول والقبول.

---

## 16. حوكمة المرحلة 0 — T-001 إلى T-005

هذا القسم يربط قواعد الإدارة بخطة تأسيس المشروع. معايير كل مهمة مأخوذة من خطة المرحلة 0، أما الحالة الحية فتدار من GitHub Issues/Project ولا تُحدّث في هذا الجدول كبديل عن اللوحة.

### 16.1 خريطة التبعيات

```text
T-001 — Project Charter
   ├──────────────► T-002 — Requirements Gaps Audit
   │                    │
   │                    ▼
   │               T-003 — MVP Scope
   │                    │
   ├──────────────► T-004 — Engineering Work Management
   │
   └──────────────► T-005 — MVP Success Metrics & Pilot
                         ▲
                         │
                    T-003 — MVP Scope
```

التبعيات حسب خطة المهام:

| المهمة | تعتمد على |
|---|---|
| T-001 | لا شيء |
| T-002 | T-001 |
| T-003 | T-002 |
| T-004 | T-001 |
| T-005 | T-001 وT-003 |

### 16.2 T-001 — Project Charter

| الحقل | القيمة |
|---|---|
| الأولوية والمدة | P0 · 2–3 ساعات |
| المخرج | `docs/product/project-charter.md` |
| الهدف | تثبيت سبب بناء المنتج والعملاء والقيمة وأهداف MVP وحدوده |

**معايير القبول:**

- [ ] المشكلة مكتوبة بصيغة يفهمها شخص غير مشارك في النقاش.
- [ ] الفئات المستهدفة والقيمة لكل فئة واضحتان دون اختراع Persona غير موثقة.
- [ ] أهداف الأعمال منفصلة عن أهداف التعلم الهندسي.
- [ ] أهداف MVP وحدوده واضحة.
- [ ] يستطيع شخص لم يشارك في النقاش أن يشرح في صفحة واحدة: لمن نبني؟ ما المشكلة؟ ما القيمة؟ وما تعريف نجاح MVP؟
- [ ] القيود والافتراضات والمصادر المرجعية ظاهرة.
- [ ] موافقة Product Owner مسجلة، أو يبقى المستند Draft وتظل المهمة غير مغلقة إذا كان اعتماد PO جزءاً من معيار المهمة.

**حالة اللقطة بتاريخ 2026-12-14:** الوثيقة موجودة بوصفها Source-aligned draft، وموافقة Product Owner ما زالت Pending وفق محتواها. هذا لا يُعد إغلاقاً نهائياً تلقائياً لـ T-001.

### 16.3 T-002 — Requirements Gaps Audit

| الحقل | القيمة |
|---|---|
| الأولوية والمدة | P0 · 4–6 ساعات |
| المخرج | `docs/product/requirements-gaps.md` |
| الهدف | استخراج النواقص والتناقضات وربط كل فجوة بقرار ومالك وتاريخ حسم |

**مجالات التدقيق الأساسية:**

- FRs وNFRs وUser Stories وInvariants.
- MVP Scope وحدود المنتج.
- Hash مقابل HMAC Secret.
- دعوات المستخدمين ودورة عضويتهم.
- حدود Project والموارد.
- Event Ordering وDeduplication وFan-out.
- Retention وDeletion وPrivacy.
- Limits وQuotas وCapacity.
- Retry / DLQ / Replay / Failure Policy.
- Durable Acceptance وOutbox Recovery.
- SSRF وDestination Security وAuthorization.

**معايير القبول:**

- [ ] جميع المصادر التي تمت مراجعتها مسجلة.
- [ ] كل فجوة تحمل معرفاً ومشكلة وأثراً وشدة وقراراً مطلوباً ومالكاً.
- [ ] كل توصية موسومة بأنها Proposed إلى أن تعتمد.
- [ ] كل فجوة تحصل على قرار واضح: `Included in MVP` أو `Deferred` أو `Not supported` أو نتيجة معتمدة مكافئة.
- [ ] تاريخ الحسم يسجل بعد الموافقة الفعلية، لا عند كتابة التوصية.
- [ ] لا تبقى فجوة Critical مجهولة تمنع التصميم ذي الصلة قبل إغلاق T-002.
- [ ] الوثائق والمتطلبات وADRs المترتبة على القرارات تحدث.

**حالة اللقطة بتاريخ 2026-12-14:** تقرير التدقيق موجود، لكن T-002 غير مغلقة. يسجل التقرير 20 Gap (9 Critical و9 High و2 Medium)، وتظل الفجوات الحرجة غير المحسومة مانعاً للإغلاق. التقرير نفسه يقول إن العمل التحليلي أُعد لكن شرط الإغلاق لم يتحقق.

### 16.4 T-003 — تثبيت MVP Scope وقائمة Out of Scope

| الحقل | القيمة |
|---|---|
| الأولوية والمدة | P0 · 2–3 ساعات |
| يعتمد على | T-002 |
| المخرج | `docs/product/mvp-scope.md` |
| الهدف | تحويل نطاق MVP إلى التزامات In/Out واضحة ومنع التوسع غير المنضبط |

**معايير القبول:**

- [ ] جميع قدرات MVP المعتمدة في مصدر المتطلبات ممثلة.
- [ ] Deferred منفصلة عن Out of Scope.
- [ ] Multi-region وEnterprise SSO وWorkflow Engine وAI Routing وKafka/Full Microservices مذكورة صراحة بوصفها خارج MVP وفق خط الأساس الحالي.
- [ ] المتطلبات التشغيلية اللازمة لإطلاق MVP موثقة.
- [ ] قرارات T-002 المفتوحة معروضة على أنها Proposed/Pending وليست Approved.
- [ ] كل Task لاحقة تملك Scope Reference.
- [ ] توجد آلية Change Request.
- [ ] موافقة Product Owner والاعتمادات التقنية/الأمنية اللازمة مسجلة.

**حالة اللقطة بتاريخ 2026-12-14:** الملف موجود بوصفه Proposed Baseline وحالته Approval Pending. لا يعامل نطاقه على أنه نهائي قبل تسجيل الموافقة.

### 16.5 T-004 — إعداد لوحة إدارة المهام وقواعد العمل

| الحقل | القيمة |
|---|---|
| الأولوية والمدة | P1 · نحو ساعتين |
| يعتمد على | T-001 |
| المخرج | GitHub Project جاهز مع Kanban وLabels وقوالب Task/Bug/Decision |
| الهدف | جعل حالة كل بطاقة وتبعياتها ومخرجها وسبب تأخرها ظاهرة من GitHub |

**معايير القبول:**

- [ ] سياسة إدارة العمل معتمدة ومحفوظة في المسار الرسمي.
- [ ] GitHub Project مرتبط بالمستودع الصحيح.
- [ ] حالات Kanban والحقول وViews مضبوطة.
- [ ] Priority / Phase / Type / Area Labels موجودة دون تكرار.
- [ ] قوالب Task وBug وDecision متاحة ومختبرة.
- [ ] علاقات Blocked by / Blocking تعمل.
- [ ] يمكن تتبع Issue إلى Requirement/ADR/PR/Evidence عند الانطباق.
- [ ] تم اختبار Blocked ثم إزالة الحجب.
- [ ] لا تُغلق Issues تلقائياً بسبب دمج PR إذا لم تستوف معايير القبول.
- [ ] رابط Project وأدلة الاختبار والقيود المسجلة متاحة.

**تنبيه:** اعتماد هذا الملف وحده لا يغلق T-004؛ يجب تنفيذ إعداد GitHub واختباره وتسجيل الأدلة.

### 16.6 T-005 — مقاييس نجاح MVP وخطة Pilot

| الحقل | القيمة |
|---|---|
| الأولوية والمدة | P0 · 3–4 ساعات |
| يعتمد على | T-001 وT-003 |
| المخرج | `docs/product/mvp-success-metrics.md` |
| الهدف | وضع تعريفات قابلة للقياس لنجاح MVP وطريقة اختبار المنتج مع Pilot |

**معايير القبول:**

- [ ] لكل KPI تعريف ومعادلة ووحدة قياس ونافذة زمنية.
- [ ] البسط والمقام وشروط الإدراج والاستبعاد واضحة.
- [ ] مصدر البيانات وطريقة جمعها معروفان.
- [ ] يوجد هدف أولي معتمد أو طريقة موثقة لتحديد الهدف بالاختبار.
- [ ] هدف 3–5 شركات Pilot نشطة محفوظ كما ورد في Charter، مع تعريف تشغيلي لكلمة Active يوافق عليه Product Owner.
- [ ] معدلات الأحداث والاستقبال والتسليم والتكرار وDLQ وزمن الاستجابة لها تعريفات غير متداخلة.
- [ ] توجد طريقة لتمييز النجاح الأولي عن النجاح النهائي، والتسليمات المعلقة عن الفاشلة.
- [ ] خطة Pilot تحدد الجاهزية والاختيار والتشغيل والمراجعة ومعايير الإيقاف أو التوسع.
- [ ] لا تتحول الأهداف إلى SLA تعاقدي أو وعود للعميل دون موافقة منفصلة.

### 16.7 قاعدة إغلاق مهام المرحلة 0

لا تغلق أي مهمة لمجرد وجود الملف. يجب أن يطابق معنى `Done` معيارها الفعلي:

- `Prepared` يعني أن المسودة أو مخرج العمل موجود.
- `Reviewed` يعني أن المراجعة المطلوبة تمت.
- `Approved` يعني أن صاحب الصلاحية وافق وسُجلت الموافقة.
- `Implemented` يعني أن الإعداد أو التغيير طبق فعلياً.
- `Verified` يعني أن الاختبار أو دليل التحقق نجح.

يمكن أن تكون المهمة مكتملة جزئياً وفق مخرجها المعلن، لكن لا تُسجل حالة Draft على أنها Approved.

---

## 17. إدارة الجودة والمراجعة والتحقق

### 17.1 المراجعة الهندسية

راجع العمل وفق أثره لا وفق حجمه فقط. وتشمل المراجعة عند الانطباق:

- صحة المتطلبات والسلوك.
- صحة حدود Domain وOwnership وTenant Isolation.
- صحة المعاملات والاتساق وIdempotency.
- حالات الفشل والتكرار والاسترداد.
- Security / Privacy / Secrets / SSRF.
- أداء واستعلامات قاعدة البيانات والفهارس.
- Observability وجودة Logs وMetrics.
- Migration / Rollback / Backward Compatibility.
- وضوح الكود والاختبارات والوثائق.

### 17.2 قواعد Pull Request

- يجب أن ترتبط PR بـ Issue أو تشرح سبب عدم وجود Issue.
- يجب أن تذكر متطلبات/ADRs ذات الصلة.
- يجب أن توضح التغيير والأثر والمخاطر والتحقق.
- لا تجمع تغييرات غير مرتبطة في PR واحدة إذا أضعف ذلك المراجعة أو التراجع.
- لا تستخدم `Closes #...` إلا عندما تنفذ PR كامل معايير قبول Issue.
- لا تدمج تغييرات ذات مخاطر أمنية أو بيانات حساسة دون المراجعة اللازمة.
- عند تغيير Migration أو Configuration، اذكر أثر النشر والاسترداد.

### 17.3 الاختبارات المطلوبة حسب نوع التغيير

| نوع التغيير | أنواع التحقق المتوقعة |
|---|---|
| Pure domain logic | Unit tests للحالات والقواعد والحواف |
| Database / transaction | Integration tests مع تحقق القيود والمعاملات |
| HTTP API | E2E/Integration للعقود والحالات والأخطاء |
| Authentication / RBAC | اختبارات صلاحيات إيجابية وسلبية وTenant isolation |
| Outbox / Workers / Retries | اختبارات تكرار وفشل واسترداد وLease/timeout بحسب التصميم |
| Delivery / SSRF | اختبارات URL/IP/redirect/TLS/timeout وحدود الاستجابة |
| Migrations | تطبيق على قاعدة نظيفة ومسار ترقية وRollback إن كان مدعوماً |
| Observability / Metrics | تحقق من أسماء القياسات والبسط والمقام والـ labels وعدم تسريب البيانات |
| Documentation only | مراجعة اتساق واكتمال وروابط وأمثلة قابلة للتحقق |

### 17.4 اختبار الفشل والاسترداد

الأنظمة التي تعد بالاستقبال الدائم أو التسليم الموثوق يجب أن تختبر سيناريوهات الفشل ذات الصلة، مثل:

- Database unavailable قبل Commit.
- توقف Worker أثناء المعالجة.
- Queue غير متاحة أو فقدت إشارة Wake-up.
- تكرار معالجة الرسالة.
- انتهاء Lease أو وجود عمل متروك.
- Destination timeout أو connection reset أو 5xx.
- استنفاد المحاولات والانتقال إلى DLQ.
- Replay مع الحفاظ على التاريخ.

لا تدّع ضماناً مثل Durable أو At-least-once دون تعريف حدوده وإظهار اختبار مناسب له.

---

## 18. مقاييس نجاح MVP — T-005

> هذا القسم يحدد قواعد تصميم نظام القياس، ويقترح تعريفات أولية للمقاييس المطلوبة في خطة المرحلة 0. لا تصبح الأهداف أو التعريفات النهائية معتمدة إلا بعد استكمال T-005 وموافقة أصحاب الصلاحية. لا توجد في خط الأساس الحالي أرقام معتمدة لحدود Latency أو Throughput أو Success Rate؛ لا تخترعها.

### 18.1 مبادئ القياس

1. كل KPI يجب أن يجيب عن سؤال منتج أو تشغيل محدد.
2. يجب تعريف البسط والمقام والنافذة الزمنية ووحدة القياس.
3. يجب تحديد مصدر بيانات واحد موثوق، مثل Database أو Metrics Instrumentation.
4. افصل بين عدد الطلبات وعدد الأحداث المحفوظة وعدد Deliveries وعدد Attempts.
5. افصل بين نجاح المحاولة الأولى والنجاح النهائي بعد إعادة المحاولة.
6. لا تخلط Delivery غير المحسوم مع Delivery فاشل نهائياً.
7. استخدم UTC للتخزين والتجميع، واذكر المنطقة الزمنية في التقارير.
8. اعرض حجم العينة إلى جانب النسبة؛ نسبة 100% على عينة صغيرة ليست دليلاً كافياً.
9. لا تحوّل KPI داخلياً إلى SLA تعاقدي دون موافقة والتزامات مستقلة.
10. سجّل تعريف القياس وإصدار معادلته؛ تغيير الصيغة قد يجعل المقارنة التاريخية غير صالحة.

### 18.2 قاموس المقاييس الأولي

| KPI | تعريف أولي | طريقة القياس / المعادلة | مصدر البيانات المقترح | ملاحظات واعتماد |
|---|---|---|---|---|
| Active Pilot Companies | عدد Organizations المشاركة في Pilot وتحقق تعريف النشاط المعتمد | Count distinct `organization_id` التي تحقق شرط Active خلال نافذة القياس | سجل Pilot + Organizations + Usage Events | الهدف المصدرّي 3–5 شركات. تعريف Active والنافذة يعتمدان في T-005 |
| Ingestion Requests | عدد طلبات HTTP التي وصلت إلى نقطة الاستقبال | Count للطلبات حسب النتيجة والحالة | HTTP server metrics / ingress logs | افصل Accepted وRejected وDuplicate إن كان كشف التكرار معتمداً |
| Durably Accepted Events | عدد Events التي تم Commit لها بنجاح وفق عقد Durable Acceptance | Count distinct event IDs ذات Commit ناجح خلال الفترة | PostgreSQL event records / transaction outcome | لا تستخدم عدد HTTP 2xx وحده بديلاً عن مصدر الحدث الدائم |
| Ingestion Response Latency | الزمن من بدء استقبال الطلب إلى إرسال الاستجابة | Histogram وP50/P95/P99 بالمللي ثانية؛ اذكر هل تشمل Commit | HTTP instrumentation + tracing | يجب أن يتأكد التصميم أن 2xx لا يصدر قبل Commit |
| First-Attempt Delivery Success Rate | نسبة Deliveries التي نجحت في أول Attempt | `first_attempt_successes / deliveries_with_first_attempt_outcome × 100` | Delivery + Attempt records | يقيس نجاح المحاولة الأولى ولا يمثل النجاح النهائي |
| Eventual Delivery Success Rate | نسبة Deliveries التي انتهت بنجاح من بين Deliveries ذات نتيجة نهائية | `succeeded_deliveries / (succeeded_deliveries + terminal_failed_deliveries) × 100` | Delivery state and attempts | اعرض عدد Deliveries غير المحسومة منفصلاً ولا تخلطها بالمقام |
| Retry Rate | نسبة Deliveries التي احتاجت أكثر من محاولة واحدة | `deliveries_with_attempt_count > 1 / deliveries_with_at_least_one_attempt × 100` | Delivery Attempts | Retry ليس بالضرورة Duplicate Event؛ يجب الفصل بينهما |
| Duplicate Ingestion Rate | نسبة الطلبات التي تم التعرف عليها كتكرار وفق عقد Idempotency المعتمد | `recognized_duplicate_requests / eligible_ingestion_requests × 100` | Idempotency records / ingestion instrumentation | لا يعتمد نهائياً قبل حسم GAP-006؛ لا تخترع تعريف Deduplication |
| DLQ Entry Rate | نسبة Deliveries التي انتقلت إلى DLQ كحالة نهائية ضمن Cohort محدد | `deliveries_entered_dlq / deliveries_created_in_same_mature_cohort × 100` | Delivery state transition history | يجب تعريف نضج Cohort ونافذة الرصد؛ اعرض Count الحالي في DLQ أيضاً |
| DLQ Backlog | عدد Deliveries الموجودة حالياً في DLQ | Count at measurement time + oldest age | Delivery state store | مقياس لحظي وليس معدل فشل تاريخي |
| Event-to-Delivery Latency | الزمن من قبول Event إلى النتيجة النهائية للتسليم | قياس cohort-based مع P50/P95/P99 | Event timestamps + Delivery outcomes | افصل Deliveries الناجحة عن النهائية الفاشلة وغير المحسومة |
| Outbox Lag | عمر أقدم Outbox record قابل للمعالجة ولم ينجز | `now - oldest_pending_created_at` + backlog count | Outbox table / worker metrics | مقياس تشغيلي لاستمرارية dispatch |
| Delivery Attempts per Delivery | متوسط أو توزيع عدد المحاولات لكل Delivery | `total_attempts / deliveries_with_attempts` + histogram | Delivery Attempt records | لا تكتفِ بالمتوسط؛ اعرض التوزيع وP95 عند الحاجة |

### 18.3 تعريف Active Pilot Company

الهدف الموجود في Charter هو **3–5 شركات Pilot نشطة**. لكن كلمة `Active` تحتاج تعريفاً تشغيلياً قبل استخدامها في تقرير النجاح.

على T-005 وProduct Owner اعتماد ما يلي:

- هل الشركة نشطة بمجرد إكمال Onboarding؟ أم بعد إرسال أحداث حقيقية؟
- هل يشترط نجاح Delivery واحد على الأقل؟ أم نشاط متكرر خلال فترة محددة؟
- هل تُحتسب Organization التي أرسلت بيانات اختبار فقط؟
- ما نافذة النشاط: أسبوعية أم شهرية أم مدة Pilot كاملة؟
- هل تُستبعد الشركة التي أوقفت التجربة أو لم تعد تستخدم الخدمة؟

**اقتراح أولي للمناقشة فقط:** احتساب الشركة عند وجود استخدام فعلي موثق لحالة استخدام Pilot وإرسال أحداث ذات معنى مع نجاح تدفق التسليم، خلال نافذة نشاط يوافق عليها Product Owner. لا تعتمد هذه الصيغة قبل القرار.

### 18.4 التمييز بين أنواع التكرار

يجب عدم استخدام كلمة Duplicate لوصف ظواهر مختلفة:

- **Duplicate HTTP Request:** إعادة إرسال نفس طلب الاستقبال من العميل أو المزود.
- **Duplicate Event:** إنشاء أكثر من Event لنفس الحدث المنطقي وفق عقد Deduplication محدد.
- **Duplicate Delivery:** إنشاء أكثر من Delivery غير مقصود للوجهة نفسها لنفس Event.
- **Retry Attempt:** محاولة تسليم إضافية لنفس Delivery ID؛ هذه آلية متوقعة في At-least-once وليست Delivery جديدة بحد ذاتها.
- **Replay:** إنشاء Delivery جديد عمداً مع الاحتفاظ بتاريخ Delivery السابق وفق Invariant.

لا تدمجها في KPI واحد.

### 18.5 الأهداف الأولية

- احفظ الهدف `3–5 Active Pilot Companies` كما ورد في Charter.
- لبقية المقاييس، استخدم إحدى طريقتين فقط:
  1. هدف رقمي مستند إلى PRD أو اتفاق Pilot أو اختبار سعة أو baseline موثق.
  2. طريقة محددة لاشتقاق الهدف عبر قياس baseline واختبارات وفترة Pilot وموافقة Product Owner.
- لا تضع عتبة Latency أو Delivery Success أو DLQ أو Throughput من دون قياس أو مرجع.
- يمكن تحديد أهداف داخلية مؤقتة، لكن يجب وسمها `Provisional` وتحديد موعد مراجعتها وعدم تقديمها كالتزام تعاقدي.

### 18.6 تقرير القياس

يجب أن يحتوي كل تقرير أسبوعي أو Pilot report على:

- الفترة الزمنية والمنطقة الزمنية.
- إصدار Metric Definitions المستخدم.
- القيمة والبسط والمقام وحجم العينة.
- التقسيم حسب Organization/Source/Destination عند الحاجة وبما لا يكشف بيانات حساسة.
- القيم P50/P95/P99 عند كون التوزيع مهماً.
- عدد الحالات غير المحسومة والـ Backlog.
- مقارنة بالهدف المعتمد أو توضيح أن الهدف لم يعتمد بعد.
- تفسير الانحرافات، وقرار أو Action Item عند الحاجة.

---

## 19. خطة Pilot

### 19.1 هدف Pilot

اختبار القيمة الأساسية للمنتج مع شركات حقيقية أو فرق مناسبة قبل توسيع الاستثمار في الميزات. Pilot ليست اختباراً تقنياً فقط؛ يجب أن تتحقق من:

- هل المشكلة موجودة بما يكفي لدى الفريق؟
- هل تقلل المنصة العمل الذي كان العميل يبنيه ويديره بنفسه؟
- هل فهم Developer تجربة الدمج بسرعة؟
- هل يمكن استقبال الأحداث وحفظها وتسليمها واستعادتها بوضوح؟
- هل يستطيع العميل فهم حالات Delivery وRetries وDLQ وReplay؟
- هل يمكن تشغيل الخدمة ومراقبتها ومعالجة أعطالها دون مخاطر غير مقبولة؟

### 19.2 اختيار المشاركين

الهدف الأولي في Charter هو 3–5 شركات Pilot نشطة. عند الاختيار، سجّل:

- نوع الشركة وحجم/طبيعة التكامل دون جمع بيانات غير لازمة.
- حالة استخدام واضحة وذات قيمة.
- مصدر الحدث والوجهات المستهدفة.
- حجم الاستخدام المتوقع أو طريقة تقديره.
- متطلبات Security / Privacy / Retention.
- استعداد الفريق لتوفير Feedback ومراجعة نتائج التجربة.
- متطلبات لا يدعمها MVP، حتى لا تتحول إلى Scope Creep.

لا تختَر الشركات فقط لأنها قريبة أو متاحة؛ يجب أن تمثل حالات استخدام تساعد على اختبار الفرضية الأساسية.

### 19.3 بوابة الجاهزية قبل Pilot

لا يبدأ Pilot إنتاجي قبل تحقق عناصر الجاهزية ذات الصلة:

**Product & Scope**

- [ ] MVP Scope معتمد.
- [ ] حالة الاستخدام لكل مشارك موثقة.
- [ ] التوقعات والحدود المعروفة موضحة للمشارك.
- [ ] لا يوجد وعد بميزة Deferred أو Out of Scope.

**Reliability & Recovery**

- [ ] Durable Acceptance مفهوم ومختبر.
- [ ] Outbox/Worker Recovery مختبر بالسيناريوهات ذات الصلة.
- [ ] Retry وDLQ وReplay سلوكها موثق.
- [ ] النسخ الاحتياطي والاسترداد جرى التحقق منهما.
- [ ] حدود الحمل والـ Rate Limits معروفة أو توجد حماية تشغيلية آمنة.

**Security & Privacy**

- [ ] Organization isolation وAuthorization خضعا للاختبار.
- [ ] API Keys وHMAC Secrets محمية وفق القرار المعتمد.
- [ ] Destination SSRF controls مطبقة ومختبرة.
- [ ] Logs لا تكشف Tokens أو أسراراً أو Payloads حساسة.
- [ ] سياسة Retention/Deletion مناسبة ومعلنة للمشاركين.

**Operations & Observability**

- [ ] Health checks وLogs وMetrics الأساسية تعمل.
- [ ] توجد طريقة لرصد Outbox Lag وDelivery failures وDLQ.
- [ ] يوجد Runbook أو خطوات استجابة للأعطال الحرجة.
- [ ] يوجد Owner لمتابعة Pilot والتواصل مع المشاركين.
- [ ] توجد طريقة لتعطيل أو إيقاف الاستخدام عند ظهور خطر.

**Legal / Commercial Readiness**

- [ ] شروط المشاركة والخصوصية والبيانات موضحة بمراجعة مناسبة.
- [ ] لا يوجد ادعاء SLA تعاقدي غير معتمد.

### 19.4 مراحل Pilot

1. **Preparation:** تعريف المشاركين وحالات الاستخدام ومقاييس baseline ومخاطر البيانات.
2. **Sandbox / Controlled Test:** تجربة محدودة ببيانات غير حساسة أو بيانات اختبار والتحقق من التكامل.
3. **Limited Real Traffic:** بدء استخدام إنتاجي محدود بعد اجتياز بوابة الجاهزية، مع مراقبة مكثفة.
4. **Operational Observation:** مراجعة الاستقبال والتسليم والتكرار وRetry وDLQ وFeedback.
5. **Evaluation:** مقارنة النتائج بالأهداف المعتمدة ومراجعة القيمة والجهد والمخاطر.
6. **Decision:** قرار واضح: Continue / Expand / Iterate / Pause / Stop.

### 19.5 المراجعة أثناء Pilot

راجع دورياً:

- عدد Organizations النشطة وفق التعريف المعتمد.
- عدد Events المقبولة بشكل دائم.
- Ingestion latency.
- First-attempt وEventual Delivery Success.
- Retry Rate وDLQ Count/Rate.
- Outbox Lag وBacklog Age.
- الحوادث الأمنية أو حالات Tenant Isolation.
- صعوبات تجربة المطور ووقت التكامل.
- ملاحظات المشاركين والميزات التي طلبوها.

كل ملاحظة تتحول إلى Bug أو Task أو Change Request حسب طبيعتها، ولا تدخل مباشرة إلى MVP دون تقييم نطاق.

### 19.6 شروط الإيقاف أو الإيقاف المؤقت

أوقف أو علّق Pilot المتأثر عند ظهور خطر جوهري مثل:

- تسرب بيانات بين Organizations.
- كشف Secret أو Credential.
- فقدان بيانات مقبولة خلافاً لعقد النظام.
- إرسال Webhook إلى وجهة غير مصرح بها أو تجاوز حماية Destination.
- خلل يسبب تكرار آثار جانبية بصورة لا يمكن احتواؤها.
- غياب القدرة على استرداد الخدمة أو البيانات بطريقة آمنة.

يجب توثيق الحادث ومالكه والإجراء الفوري وقرار استئناف Pilot. لا تنتظر اكتمال KPI أسبوعي لمعالجة حادث أمني أو فقد بيانات.

### 19.7 قرار ما بعد Pilot

يجب أن يستند قرار الاستمرار أو التوسع إلى:

- دليل على وجود المشكلة وقيمة الحل.
- الاستخدام الفعلي وليس التسجيل فقط.
- نتائج القياس مع حجم العينة.
- قابلية التشغيل والأمن والاسترداد.
- تكلفة دعم المشاركين وتشغيل المنصة.
- الفجوات التي ظهرت، وهل هي MVP essentials أم ميزات مستقبلية.

لا يعتبر عدد التسجيلات وحده دليلاً كافياً على Product-Market Fit.

---

## 20. إدارة العمل اليومية والأسبوعية

### 20.1 بداية جلسة العمل

1. افتح Engineering Board.
2. راجع `Blocked` و`In Progress` أولاً.
3. اختر أعلى عمل جاهز حسب الأولوية والتبعيات.
4. اقرأ Issue والروابط إلى Requirements/ADR قبل التنفيذ.
5. تحقق أن البطاقة ما زالت داخل النطاق وأن معاييرها لا تزال صحيحة.
6. ابدأ العمل بعد التأكد من عدم وجود مانع.

### 20.2 نهاية جلسة العمل

1. حدّث Status حسب الواقع.
2. اكتب ما أنجز وما تبقى.
3. حدّث Next Action.
4. اربط Commit/PR/Document/Test Evidence.
5. اذكر المعلومة أو القرار الجديد إذا أثر في التصميم.
6. انقل إلى Blocked إذا ظهر مانع فعلي.
7. لا تترك `In Progress` بلا تقدم أو خطوة تالية مفهومة.

### 20.3 المراجعة الأسبوعية

مرة كل أسبوع أو عند اكتمال مرحلة واضحة:

- راجع P0/P1 وأسباب ترتيبها.
- راجع Blocked Work ومالك كل مانع.
- نظف Backlog من التكرار والعمل الذي فقد مبرره.
- افحص Ready وتأكد أن عناصره اجتازت DoR.
- راجع Issues التي بقيت In Progress دون تغير.
- راجع القرارات التي تأخرت أو بقيت Proposed.
- تحقق من عدم تغير MVP Scope دون Change Request معتمد.
- راجع KPI والـ Pilot عند بدء جمع البيانات.
- أنشئ Action Items عند اكتشاف مشكلة في نظام الإدارة نفسه.

في المشروع الفردي لا حاجة لاجتماعات شكلية؛ يكفي تنفيذ المراجعة وتسجيل نتائجها في GitHub.

### 20.4 المراجعة عند نهاية مرحلة

عند نهاية مرحلة مثل Discovery أو Design أو Pilot Gate:

- تحقق من كل مخرجات المرحلة.
- راجع التبعيات التي يمكن تحريرها.
- أغلق الأعمال المكتملة وفق DoD.
- أعد جدولة الأعمال غير المكتملة مع سبب واضح.
- حدّث المخاطر والافتراضات والقرارات.
- لا تبدأ المرحلة التالية إذا كان هناك Critical Decision يمنع تصميمها أو إطلاقها.

---

## 21. العمل الجاري والتأخير والمخاطر

### 21.1 حدود العمل الجاري (WIP)

لعمل فردي أو فريق صغير، ابدأ بقاعدة بسيطة:

- Task تنفيذية أساسية واحدة في `In Progress` لكل مالك.
- يمكن فتح مهمة ثانية عند وجود انتظار خارجي أو سبب واضح للتوازي.
- لا تبدأ أعمالاً كثيرة لمجرد أنها P1.
- إذا زاد WIP، أوقف بدء عمل جديد وأكمل أو أغلق أو احجب الأعمال المفتوحة بصدق.

يمكن تغيير حد WIP بناءً على بيانات التدفق، لا بناءً على الرغبة في إظهار نشاط أكبر.

### 21.2 معالجة التأخير

عند تجاوز Target Date أو توقف التقدم:

1. حدّث التاريخ والواقع، ولا تُبقِ موعداً مضللاً.
2. حدد السبب: تقدير، تبعية، غموض متطلبات، قرار متأخر، نقص خبرة، مشكلة تقنية، أو Scope Change.
3. إذا كان هناك مانع، استخدم Blocked وسجل المالك والخطوة التالية.
4. إذا اتضح أن المهمة أوسع، قسّمها إلى نتائج قابلة للقبول.
5. إذا تغير النطاق، افتح Change Request.
6. لا تخفِ التأخير بتغيير الأولوية أو نقل البطاقة إلى Backlog دون تفسير.
7. لا تقيس الأداء بعدد البطاقات المغلقة وحده؛ قد يكون تقسيم العمل مضللاً.

### 21.3 سجل المخاطر

عندما يؤثر خطر على أمن أو بيانات أو التزام MVP أو الاعتمادية، سجله في Issue أو Risk Register مرتبط بالمهمة. يتضمن:

- Risk ID عند وجود سجل مخاطر مركزي.
- وصف الخطر والسبب.
- الاحتمال والأثر مع تعريف التصنيف المستخدم.
- الجزء المتأثر من المنتج.
- الإجراء الوقائي أو خطة التخفيف.
- مالك الخطر.
- Trigger أو علامة تفعيل الخطر.
- الحالة وموعد المراجعة.

لا تخلط Risk مع Bug: الخطر احتمال مستقبلي، والـ Bug فشل تحقق بالفعل.

---

## 22. الأتمتة والصلاحيات وحماية المعلومات

### 22.1 مبدأ الأتمتة

ابدأ بأقل قدر من الأتمتة الذي يخفض العمل اليدوي دون إضعاف التحكم الهندسي.

يمكن أتمتة:

- إضافة Issues الجديدة تلقائياً إلى Project.
- إعداد قيم افتراضية لا تسبب تصنيفاً مضللاً.
- قواعد واضحة لنقل Status عند أحداث GitHub المحددة، بعد اختبارها.
- تذكير بمراجعة العناصر الراكدة أو Blocked.
- قوالب PR وIssue.

لا تؤتمت:

- اعتماد Product Scope أو ADR.
- نقل Issue إلى Done لمجرد دمج PR دون تحقق Acceptance Criteria.
- تغيير Priority أو Phase دون قاعدة معتمدة.
- اعتبار توصية مكتوبة موافقة نهائية.
- إغلاق Decision قبل تسجيل Approver وOutcome.

كل Automation يجب أن يكون موثقاً وقابلاً للاختبار وسهل التعطيل عند ظهور أثر جانبي.

### 22.2 الصلاحيات

- طبّق Least Privilege على Repository وProject.
- لا تفتح المستودع أو اللوحة للعامة لمجرد سهولة العرض.
- قيد صلاحيات تعديل Branch أو حماية الأسرار حسب حاجة الدور.
- لا تستخدم Issues أو PR comments لتبادل بيانات اعتماد.
- لا تُخزن Customer Payloads الحقيقية أو بيانات شخصية غير لازمة في وثائق المشروع.

### 22.3 إدارة الأسرار والبيانات

يمنع إدراج التالي في Issue أو PR أو Commit أو Log غير محمي:

- API Keys أو HMAC Secrets أو Database URLs أو Access Tokens.
- Authorization Headers أو Cookies.
- بيانات شخصية أو بيانات مالية أو Payloads حساسة حقيقية.
- مفاتيح تشفير أو Recovery Codes.

عند الحاجة إلى مثال، استخدم Synthetic Data. عند كشف Secret بالخطأ:

1. اعتبره مكشوفاً ولا تعتمد على حذف النص وحده.
2. نفذ Revocation/Rotation وفق نوع السر.
3. راجع Logs وPRs وArtifacts المتأثرة.
4. افتح Security Incident إذا كان الأثر جوهرياً.
5. وثق الإجراء دون إعادة نشر السر.

---

## 23. خطة تطبيق نظام الإدارة — T-004

هذه خطة تطبيق السياسة وليست بديلاً عنها. إغلاق T-004 يتطلب إعداد GitHub فعلياً واختباره، وليس مجرد وجود هذا الملف.

### الخطوة 1 — اعتماد المرجع

- [ ] مراجعة الوثيقة واعتمادها.
- [ ] استبدال الإصدار السابق في المسار الرسمي عبر Pull Request أو Commit موثق.
- [ ] تسجيل الإصدار وتاريخ الاعتماد.
- [ ] تحديد مالك السياسة.

**شرط الانتقال:** يوجد إصدار معتمد واحد فقط في المسار الرسمي.

### الخطوة 2 — إنشاء GitHub Project

- [ ] إنشاء `Webhooks Platform — Engineering Board`.
- [ ] ربطه بـ `abdulazezalsofe/webhooks-platform`.
- [ ] ضبط الصلاحيات.
- [ ] إعداد قيم Status المحددة في القسم 6.

**شرط الانتقال:** يمكن إضافة Issue من المستودع وتظهر في Board بحالتها الصحيحة.

### الخطوة 3 — إعداد Fields وViews

- [ ] إعداد Estimate وTarget Date وBlocked Reason وPlan Reference عند الحاجة.
- [ ] عدم تكرار Assignee وLabels وMilestones والبيانات الأصلية.
- [ ] إنشاء Engineering Board وBacklog وBlocked Work وDecisions وBugs وMVP Delivery وT-001–T-005 وPilot & Metrics.
- [ ] اختبار الفلاتر والتجميع.

**شرط الانتقال:** تعرض كل View العناصر الصحيحة ولا تتعارض مصادر البيانات.

### الخطوة 4 — إعداد Labels وIssue Types

- [ ] إنشاء Priority Labels الأربعة.
- [ ] إنشاء Phase Labels المعتمدة.
- [ ] اختيار آلية واحدة لنوع العمل.
- [ ] إنشاء Area Labels المستخدمة فعلياً.
- [ ] إضافة `needs:*` و`scope:*` عند الحاجة فقط.
- [ ] التأكد من عدم وجود Labels تكرر Status أو Priority أو Phase.

**شرط الانتقال:** يمكن تصنيف Issue دون غموض أو ازدواجية.

### الخطوة 5 — إتاحة القوالب

- [ ] نشر Task Template.
- [ ] نشر Bug Template.
- [ ] نشر Decision Template.
- [ ] نشر Change Request وMetric/Pilot Template عند الحاجة.
- [ ] اختبار إنشاء البطاقات من GitHub.
- [ ] التأكد أن القوالب مجرد واجهة مطابقة لهذا المرجع وليست سياسة ثانية.

**شرط الانتقال:** يستطيع المستخدم إنشاء كل نوع بطاقة بالمعلومات اللازمة.

### الخطوة 6 — اختبار التتبع والتبعيات

- [ ] إنشاء Issue تجريبية لكل نوع مع تعليمها بوضوح أنها اختبار.
- [ ] اختبار Requirement/ADR Reference.
- [ ] اختبار Blocked by / Blocking.
- [ ] اختبار Blocked Work View.
- [ ] اختبار ربط PR بـ Issue.
- [ ] التأكد أن دمج PR لا يغلق Issue قبل استيفاء Acceptance Criteria.
- [ ] اختبار Done وCancelled بصورة منفصلة.

**شرط الانتقال:** يمكن فهم حالة العمل وتتبعه دون الرجوع إلى المحادثات.

### الخطوة 7 — توثيق الأدلة وإغلاق T-004

- [ ] تسجيل رابط Project.
- [ ] تسجيل Views والحقول والتصنيفات.
- [ ] تسجيل نتيجة اختبار القوالب والتبعيات.
- [ ] توثيق أي قيود في GitHub أو الحساب.
- [ ] إرفاق أدلة القبول في T-004.
- [ ] مراجعة DoD الخاص بـ T-004.

**شرط الإغلاق:** جميع الشروط المطلوبة مطبقة ومختبرة ومثبتة بروابط أو أدلة.

---

## 24. تغيير هذا المستند وحوكمته

### 24.1 آلية التغيير

هذا المستند هو المرجع الإداري الوحيد المعتمد. أي تعديل جوهري على Workflow أو Labels أو شروط Done أو طريقة التتبع أو المقاييس أو إدارة Pilot يجب أن يمر عبر:

1. Issue أو Decision تشرح الحاجة والمشكلة.
2. تقييم الأثر على البطاقات والقوالب وإعداد GitHub.
3. مراجعة مالك النظام والجهة المتأثرة.
4. Pull Request لتعديل المستند.
5. مراجعة واعتماد التغيير.
6. تطبيق إعدادات GitHub لتتطابق مع السياسة.
7. تحديث سجل الإصدارات.

لا تعدّل إعداد GitHub أولاً ثم تترك المستند متأخراً عن الواقع دون تسجيل انحراف.

### 24.2 سجل التطبيق

بعد تنفيذ T-004، حدّث الجدول التالي بأدلة حقيقية:

| العنصر | الحالة الابتدائية | رابط الدليل / الملاحظة |
|---|---|---|
| Engineering Project | Not verified | يُملأ بعد الإنشاء |
| Engineering Board | Not verified | يُملأ بعد الإعداد |
| Required Views | Not verified | يُملأ بعد الاختبار |
| Custom Fields | Not verified | يُملأ بعد الإعداد |
| Priority / Phase / Area Labels | Not verified | يُملأ بعد الإنشاء |
| Issue Types / Type Labels | Not verified | يُملأ بعد اختيار الآلية |
| Issue Templates | Not verified | يُملأ بعد الاختبار |
| Dependency Relationships | Not verified | يُملأ بعد الاختبار |
| PR Traceability | Not verified | يُملأ بعد الاختبار |
| Done / Cancelled behavior | Not verified | يُملأ بعد الاختبار |
| T-004 Validation | Not completed | يُملأ بعد مراجعة DoD |

لا تكتب `Configured` أو `Verified` قبل وجود دليل.

### 24.3 سجل الإصدارات

| الإصدار | التاريخ | التغيير | الحالة |
|---|---|---|---|
| 1.0 | 2026-12-14 | إنشاء المرجع الأول لنظام إدارة العمل الهندسي | Superseded by 2.0 |
| 2.0 | 2026-12-14 | توحيد إدارة T-001–T-005 وإضافة Change Control وMetrics وPilot وCancelled workflow وتوسيع DoR/DoD | Approved — Governing Reference on dev |

### 24.4 الانحراف عن السياسة

إذا اكتُشف أن GitHub Project أو بطاقة عمل لا تتوافق مع هذا المستند:

- سجل الانحراف.
- حدد هل هو خطأ تطبيق أم حاجة لتغيير السياسة.
- صحح الإعداد إذا كان خطأً.
- افتح Change/Decision إذا كان المطلوب تعديل السياسة.
- لا تعتمد الانحراف كقاعدة غير مكتوبة.

---

## 25. المراجع

تستخدم الروابط التالية لفهم إعدادات GitHub، ويظل هذا المستند هو مصدر قواعد إدارة العمل المعتمد. تحقق من التوفر الفعلي للميزات داخل حساب GitHub قبل الاعتماد على واجهة أو وظيفة محددة.

1. [GitHub Projects — Quickstart](https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/quickstart-for-projects)
2. [GitHub Projects — Best Practices](https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/best-practices-for-projects)
3. [Customizing Project Views](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project)
4. [Changing Project Layouts](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/changing-the-layout-of-a-view)
5. [Customizing the Board Layout](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-board-layout)
6. [Creating Issue Dependencies](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/creating-issue-dependencies)
7. [Issue and Pull Request Templates](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests)
8. [Syntax for Issue Forms](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms)
9. [Linking Pull Requests to Issues with Closing Keywords](https://docs.github.com/en/issues/tracking-your-work-with-issues/linking-a-pull-request-to-an-issue)
10. [Architecture Decision Records](https://adr.github.io/)
11. [MADR — Markdown Architectural Decision Records](https://adr.github.io/madr/)

### وثائق المشروع الداخلية

- [`docs/product/project-charter.md`](../product/project-charter.md)
- [`docs/product/requirements-gaps.md`](../product/requirements-gaps.md)
- [`docs/product/mvp-scope.md`](../product/mvp-scope.md)
- `docs/product/mvp-success-metrics.md` — مخرج T-005 المخطط لإنشائه، غير موجود في المستودع حاليًا.
- `Webhooks_Project_Task_Plan.md` — مصدر تعريف T-001 إلى T-005 والتبعيات ومعايير الإغلاق، إن كان متاحاً في مساحة المشروع.

---

## 26. القاعدة النهائية

**لا توجد إدارة للعمل الهندسي خارج هذا النظام.** أي عمل يحتاج متابعة يجب أن يكون Issue، وأي تقدم يجب أن يظهر في Status، وأي تأخير يجب أن يملك سبباً ومالك متابعة، وأي تغيير في MVP يجب أن يمر عبر Change Request، وأي قرار معماري مؤثر يجب أن يسجل في ADR، وأي إغلاق يجب أن يستند إلى Acceptance Criteria ودليل تحقق.

الهدف ليس إنتاج أكبر عدد من البطاقات أو الوثائق، بل بناء منتج صغير يحقق قيمة واضحة، ويمكن الوثوق به وتشغيله والتحقق من سلوكه، مع إبقاء كل قرار وكل التزام قابلاً للتتبع والمراجعة.

## Proposed execution mapping

The [WP task framework](implementation/README.md) provides local specifications and test plans. Reconcile its IDs with the authoritative Task Plan and existing GitHub work items before adopting it as the execution baseline. The existing governance and approval rules remain in force.
