# Webhooks Platform — نظام إدارة العمل الهندسي

> **المرجع التشغيلي الرسمي لإدارة العمل الهندسي في Webhooks Platform**
>
> هذا المستند يعرّف طريقة تسجيل العمل، وتصنيفه، وترتيبه، وتنفيذه، ومراجعته، وربطه بالمتطلبات والقرارات والتنفيذ وأدلة التحقق. وهو المرجع الوحيد لقواعد إدارة العمل الهندسي في المشروع؛ لا تُنشأ وثائق منفصلة تكرر قواعده أو تناقضها.

| الحقل | القيمة |
|---|---|
| المشروع | Webhooks Platform |
| المستودع | `abdulazezalsofe/webhooks-platform` |
| أداة الإدارة | GitHub Projects V2 + GitHub Issues + Pull Requests |
| المسار المقترح | `docs/project-management/ENGINEERING_WORK_MANAGEMENT.md` |
| الإصدار | 1.0 |
| تاريخ الإعداد | 2026-12-14 |
| الحالة | **Proposed — pending adoption through T-004** |
| مالك النظام | Project Maintainer |
| النطاق | إدارة المهام والعيوب والقرارات والتبعيات والتقدم وأدلة الإنجاز |

---

## 1. الغرض والنطاق

### 1.1 الغرض

إنشاء نظام موحد يجعل حالة العمل الهندسي ومصدره وتبعياته ومخرجاته وأسباب تعطله قابلة للفهم من GitHub، دون الاعتماد على المحادثات أو الذاكرة الشخصية أو ملفات متابعة متفرقة.

يجب أن يستطيع عضو جديد في الفريق فتح بطاقة العمل ومعرفة:

1. ما العمل المطلوب، وما المشكلة التي يعالجها؟
2. لماذا نحتاج إلى هذا العمل، وما المتطلب أو الخطر المرتبط به؟
3. ما الأولوية والمرحلة الحالية؟
4. ما الذي يمنع البدء أو الاستمرار؟
5. ما القرار المعماري الذي يحكم التنفيذ، إن وجد؟
6. ما الناتج المتوقع، وما شروط قبوله؟
7. ما PR أو الوثيقة أو الاختبارات التي تثبت الإنجاز؟
8. لماذا تأخر العمل، وما الخطوة التالية، ومن المسؤول عنها؟

### 1.2 ما يدخل في النطاق

- إدارة Engineering Tasks وBugs وDecisions.
- Kanban workflow وحالات العمل.
- الأولويات والمراحل والتصنيفات (Labels).
- تعريف Ready وDone وقواعد الانتقال بين الحالات.
- تسجيل التبعيات والعوائق.
- ربط Requirements وADRs وIssues وPRs وأدلة التحقق.
- قوالب موحدة لإنشاء Task وBug وDecision.
- تنظيم GitHub Project Views ومراجعة العمل.
- توثيق الحد الأدنى من قواعد التشغيل والحوكمة.

### 1.3 ما لا يدخل في النطاق

- بناء تطبيق مخصص لإدارة المشاريع.
- إنشاء نظام مهام داخل Webhooks Platform نفسه.
- فرض Microservices أو أدوات تشغيل إضافية.
- استبدال PRD أو MVP Scope أو ADRs أو الكود أو تقارير الاختبار بهذا المستند.
- أتمتة كل انتقال أو قرار قبل إثبات الحاجة إليه.
- وضع التزامات زمنية أو SLA لا تفرضها متطلبات المشروع.

### 1.4 المبدأ: مرجع إداري واحد، ومصادر أدلة أصلية

هذا الملف هو **المصدر الوحيد لقواعد إدارة العمل الهندسي**: Workflow، وحقول الإدارة، والتصنيفات، وقواعد البطاقات، والتبعيات، والإغلاق والمراجعة.

لكن لا يعني ذلك نسخ كل محتوى المشروع داخله. يجب الرجوع إلى المصدر الأصلي لكل نوع من المعلومات:

| المعلومة | مصدر الحقيقة (Source of Truth) |
|---|---|
| قواعد إدارة العمل | هذا المستند فقط |
| حالة البطاقة الحية | `Status` في GitHub Project |
| تفاصيل العمل وسياقه ومعايير قبوله | GitHub Issue |
| الأولوية | Label واحدة من `priority:*` |
| المرحلة | Label واحدة من `phase:*` |
| نوع العمل | GitHub Issue Type إن كان متاحاً، وإلا `type:*` Label |
| المتطلبات والنطاق المنتجّي | وثائق المتطلبات وMVP المعتمدة في المستودع |
| القرار المعماري المعتمد | ADR المعني |
| التنفيذ | Source Code وPull Request |
| صحة التنفيذ | Tests وCI وVerification Evidence |
| التبعيات | GitHub Issue Relationships |

**قاعدة منع التكرار:** لا تنشئ حقلين أو Label وCustom Field يحملان المعلومة نفسها كمصدرين مستقلين. إذا تغيرت المعلومة، يجب معرفة المكان الوحيد الذي يجب تحديثه.

---

## 2. نموذج العمل الهندسي

### 2.1 وحدة العمل الأساسية

كل عمل قابل للتخطيط والمتابعة والإغلاق يمثّل GitHub Issue واحدة. لا يُستخدم نص في محادثة أو تعليق عابر باعتباره بديلاً عن Issue عندما يتطلب العمل متابعة أو مخرجاً أو قراراً.

أنواع العمل الأساسية:

| النوع | الاستخدام | مثال |
|---|---|---|
| Task | عمل مخطط له ينتج وثيقة أو تصميمًا أو تنفيذاً أو اختباراً | تصميم Delivery Retry Policy |
| Bug | سلوك قائم لا يطابق السلوك المتوقع | Delivery لا يعيد المحاولة بعد Timeout |
| Decision | سؤال يحتاج إلى تقييم بدائل واعتماد قرار | اختيار سياسة تخزين HMAC Secrets |

لا يُنشأ نوع رابع لمجرد أن المهمة بحثية أو توثيقية. يمكن تمثيل Research وDocumentation كـ Task مع `phase:*` المناسبة.

### 2.2 مستويات العمل

- **Project:** مساحة إدارة مشروع Webhooks Platform.
- **Requirement:** ما يجب أن يحققه المنتج أو النظام، ويظل معرفه ومحتواه في وثائق المتطلبات.
- **Issue:** وحدة العمل التنفيذية أو التحقيقية أو القرار المطلوب.
- **ADR:** سجل القرار المعماري النهائي عندما يكون القرار ذا أثر معماري.
- **Pull Request:** تغيير مقترح في المستودع يخضع للمراجعة.
- **Verification Evidence:** دليل أن المخرج حقق معايير القبول.

لا تُحوّل كل Requirement إلى Issue تلقائياً؛ أنشئ Issues للأعمال التي تحتاج تخطيطاً أو متابعة أو إسناداً أو تحققاً.

### 2.3 مبدأ عدم تجاوز النطاق

كل بطاقة يجب أن تحترم أحدث Product Requirements وMVP Scope المعتمدين. إذا ظهر اقتراح يضيف وظيفة خارج النطاق:

1. لا يُدرج مباشرة في التنفيذ.
2. يسجّل كـ Decision أو طلب تغيير Scope.
3. يوضح أثره على MVP والوقت والمخاطر والتبعيات.
4. يبقى `Proposed` حتى تتم الموافقة عليه من صاحب القرار.
5. لا يتحول إلى Ready قبل حسم الموافقة أو الرفض.

لا تُحوّل فجوات Requirements Audit إلى قرارات معتمدة تلقائياً. الفجوة قد تحتاج بحثاً أو توضيحاً أو قراراً، ويجب تصنيفها بدقة.

---

## 3. إعداد GitHub Project

### 3.1 اسم المشروع ووصفه

**اسم Project:** `Webhooks Platform — Engineering Board`

**الوصف المقترح:**

> Centralized engineering workspace for tracking requirements-related work, tasks, bugs, architectural decisions, dependencies, progress, and delivery evidence for the Webhooks Platform.

اربط Project بمستودع `abdulazezalsofe/webhooks-platform`، واجعل صلاحياته متوافقة مع صلاحيات المستودع. لا تنشئ لوحة بديلة في أداة أخرى ما دام GitHub كافياً.

### 3.2 الحقول (Fields)

استخدم الحقول التالية، مع الاستفادة من GitHub metadata المدمجة بدلاً من نسخها:

| الحقل | النوع | الاستخدام | مصدر الحقيقة |
|---|---|---|---|
| Status | Single select / built-in | حالة سير العمل | GitHub Project |
| Estimate | Number | تقدير الجهد بالساعات، عند الحاجة | Project Item |
| Target Date | Date | موعد مستهدف عند وجود التزام فعلي | Project Item |
| Blocked Reason | Text | سبب الحجب، إلزامي عملياً عند Status = Blocked | Project Item + Issue |
| Plan Reference | Text | مرجع البطاقة في خطة المشروع، مثل `T-004` | Issue body أو Project Item |

لا تنشئ Custom Fields للأمور التي يوفرها GitHub بالفعل:

- Assignees: استخدم حقل Assignees الأصلي.
- Labels: استخدم Labels الأصلية.
- Milestone: استخدم Milestones عند وجود مرحلة تسليم أو إصدار محدد.
- Issue Type: استخدم GitHub Issue Types إن كانت متاحة في نطاق المستودع/الحساب.
- Linked Pull Requests: استخدم روابط GitHub الأصلية.

**الأولوية والمرحلة:** تُداران عبر Labels كما هو محدد في القسم 5، ولا تُنشأ لهما Custom Fields موازية. هذا يمنع تعارض `priority:P1` مثلاً مع قيمة Priority منفصلة.

### 3.3 Views المطلوبة

أنشئ Views التالية داخل Project:

| اسم العرض | Layout | Filter / Grouping | الغرض |
|---|---|---|---|
| Engineering Board | Board | Columns by Status | متابعة حركة العمل |
| Engineering Backlog | Table | جميع العناصر غير المؤرشفة | مراجعة جميع الأعمال وبياناتها |
| Blocked Work | Table | `Status = Blocked` | مراقبة أسباب التعطل والإجراءات التالية |
| Decisions | Table | نوع Decision أو `type:decision` | متابعة القرارات المقترحة والمعتمدة |
| Bugs | Table | نوع Bug أو `type:bug` | مراجعة الأخطاء وأثرها |

يمكن إضافة View جديدة عند وجود حالة استخدام مستمرة وواضحة. لا تنشئ View لمجرد أنها ممكنة تقنياً.

### 3.4 Board columns

ترتيب الحالات:

1. Backlog
2. Ready
3. In Progress
4. In Review
5. Blocked
6. Done

يجب أن يعتمد Board على حقل Status. نقل البطاقة بين الأعمدة يغيّر قيمة Status، لذلك لا تستخدم الأعمدة كعناوين شكلية فقط.

### 3.5 Milestones وIterations

- استخدم Milestone لحد تسليم أو إصدار أو حزمة عمل لها هدف واضح.
- لا تستخدم Milestones بديلاً عن Phase Labels.
- لا تضف Iterations أو Sprints إذا لم تكن هناك دورة تخطيط متكررة تحتاجها فعلاً.
- لا تضف Target Date لكل Issue بشكل شكلي؛ الموعد يوضع عند وجود التزام أو سبب تخطيطي حقيقي.

---

## 4. سير العمل (Workflow)

### 4.1 تعريف الحالات

| الحالة | التعريف | متى تُستخدم؟ |
|---|---|---|
| Backlog | عمل مسجل لكنه غير جاهز للبدء أو لم يُرتب بعد | المتطلبات أو النطاق أو التبعيات غير مكتملة، أو لم يحن دوره |
| Ready | عمل واضح ومحدد ويمكن البدء به | اجتاز Definition of Ready ولا يوجد مانع يمنع البدء |
| In Progress | العمل قيد التنفيذ الفعلي | يوجد مسؤول يعمل على المخرج أو التحقيق |
| In Review | التنفيذ أو المخرج جاهز للمراجعة | يوجد PR أو وثيقة أو تصميم أو دليل ينتظر المراجعة |
| Blocked | العمل لا يستطيع التقدم بسبب مانع محدد | يوجد اعتماد أو قرار أو نقص أو مشكلة تمنع الاستمرار |
| Done | العمل حقق شروط الإغلاق | اجتازت Acceptance Criteria وتم تسجيل دليل الإنجاز |

### 4.2 قواعد الانتقال

| الانتقال | شروط السماح |
|---|---|
| Backlog → Ready | الهدف والنطاق والمخرج ومعايير القبول واضحة؛ التبعيات معروفة؛ لا يوجد قرار حاسم مجهول يمنع البدء |
| Ready → In Progress | تم تحديد المسؤول؛ بدأ العمل فعلياً؛ لا توجد تبعية مانعة غير محلولة |
| In Progress → In Review | اكتمل المخرج المقصود؛ أُرفقت روابط التنفيذ أو الوثيقة أو المخطط؛ أُجريت الاختبارات المناسبة؛ أصبحت المراجعة ممكنة |
| In Review → In Progress | طلبت المراجعة تعديلات أو فشل تحقق مطلوب |
| In Review → Done | تمت المراجعة؛ تحققت جميع Acceptance Criteria؛ دمج PR إذا كان مطلوباً؛ حُفظت أدلة التحقق |
| أي حالة غير نهائية → Blocked | يوجد مانع فعلي يمنع التقدم، مع تسجيل السبب والمرجع والإجراء التالي |
| Blocked → الحالة المناسبة | أزيل المانع؛ أُكد ذلك؛ تعاد البطاقة إلى الحالة التي تستأنف منها العمل، غالباً Ready أو In Progress |

### 4.3 قواعد الحالات المهمة

**Backlog** ليس مكاناً لدفن العمل المنسي. يجب أن يكون للعنصر عنوان وسبب تسجيل أولي على الأقل، ثم يُستكمل قبل Ready.

**Ready** تعني أن البطاقة قابلة للتنفيذ دون تخمين جوهري. لا تعني أن جميع تفاصيل التنفيذ محسومة، لكنها تعني أن الأسئلة التي تمنع البدء قد حُسمت.

**In Progress** لا تُستخدم لمجرد أن البطاقة أُنشئت أو أُسندت. يجب أن يكون هناك عمل فعلي جارٍ.

**In Review** لا تعني أن صاحب المهمة قرأ الكود بنفسه. يجب أن يوجد مخرج يمكن لمراجع آخر تقييمه.

**Blocked** ليست بديلاً عن Backlog أو In Review. استخدمها فقط عندما يوجد مانع يمنع التقدم. أضف سبباً محدداً ورابطاً للمانع إن وجد، واكتب الإجراء التالي.

**Done** لا تعني أن الكود يعمل على جهاز المطور فقط، ولا أن PR أُنشئت، ولا أن الملف كُتب. تعني أن شروط القبول تحققت وأُرفق الدليل.

### 4.4 Definition of Ready (DoR)

قبل نقل أي Task إلى Ready، تحقق من الآتي:

- [ ] عنوان محدد يصف نتيجة أو عملاً واضحاً.
- [ ] Objective يصف ما يجب تحقيقه.
- [ ] Context يوضح السبب أو المشكلة.
- [ ] Scope وOut of Scope محددان بالقدر اللازم.
- [ ] المخرج (Deliverable) قابل للتحديد.
- [ ] Acceptance Criteria قابلة للتحقق موضوعياً.
- [ ] المتطلبات السابقة والتبعيات معروفة.
- [ ] القرارات التي تمنع البدء محسومة أو مسجلة كاعتماد واضح.
- [ ] Priority Label وPhase Label موجودتان.
- [ ] نوع العمل محدد.
- [ ] Estimate موجود عند الحاجة إلى التخطيط، لا كشرط شكلي لكل بطاقة.

إذا كان جزء من المعلومات غير منطبق، اكتب `N/A` مع السبب بدلاً من ترك غموض غير مقصود.

### 4.5 Definition of Done (DoD)

لا تُغلق البطاقة إلا بعد تحقق ما ينطبق من الآتي:

- [ ] المخرج المطلوب موجود وقابل للمراجعة.
- [ ] جميع Acceptance Criteria مستوفاة.
- [ ] التغييرات البرمجية مدمجة في الفرع المستهدف عند انطباق ذلك.
- [ ] الاختبارات المناسبة أُضيفت أو نُفذت ونتائجها ناجحة.
- [ ] لا توجد Regression أو Security Issues معروفة تُبطل القبول.
- [ ] الوثائق والمخططات والعقود عُدلت عند تأثرها.
- [ ] الروابط إلى Requirement وADR وPR وأدلة التحقق مضافة عند انطباقها.
- [ ] التبعيات التابعة للمهمة عُدلت أو أُزيل الحجب عنها عند تحقق ذلك.
- [ ] أي عمل متبقٍ سُجل كبطاقة متابعة منفصلة، لا أُخفي داخل بطاقة Done.

إذا لم يتحقق شرط، تبقى البطاقة مفتوحة أو تعود إلى In Progress/Blocked حسب الحالة.

---

## 5. نظام التصنيفات (Labels Strategy)

### 5.1 قواعد عامة

- استخدم أسماء Labels بالإنجليزية وبصيغة ثابتة `category:value`.
- لا تنشئ Labels مترادفة مثل `urgent` و`very-important` و`critical-task`.
- يجب أن يكون لكل بطاقة **Priority Label واحدة فقط**.
- يجب أن يكون لكل بطاقة **Phase Label واحدة أساسية فقط** تمثل المرحلة الحالية/الرئيسية للعمل.
- يمكن أن تحمل البطاقة أكثر من Area Label إذا كانت تعبر فعلاً عن أكثر من مجال.
- لا تستخدم Labels لتكرار Status؛ الحالة مصدرها Project Status.
- لا تضع معلومات حساسة أو أسراراً أو بيانات عملاء داخل اسم Label أو وصفها.

### 5.2 الأولويات

| Label | المعنى | متى تستخدم؟ |
|---|---|---|
| `priority:P0` | Critical | خطر فوري على أمن النظام أو سلامة البيانات أو استمرارية خدمة أساسية، أو مانع حرج يمنع إطلاقاً معتمداً |
| `priority:P1` | High | عمل ضروري لتحقيق MVP أو معالجة خطر مرتفع أو اعتماد يمنع تقدماً أساسياً |
| `priority:P2` | Normal | عمل مهم ومخطط له لكنه لا يوقف المسار الأساسي حالياً |
| `priority:P3` | Low | تحسين أو عمل اختياري يمكن تأجيله دون كسر التزامات MVP |

**قواعد الأولوية:**

1. الأولوية تعبّر عن الأثر والاستعجال، لا عن صعوبة المهمة أو مدتها.
2. لا تمنح P0 لمجرد أن المهمة مزعجة أو متأخرة.
3. أي تغيير في الأولوية يجب أن يعكس سبباً واضحاً في Issue إذا كان التغيير مؤثراً.
4. لا تخلط بين Priority وبين Status؛ يمكن لمهمة P0 أن تكون Backlog إذا لم تكن جاهزة، لكن يجب توضيح سبب ذلك.

### 5.3 المراحل

استخدم Phase Label واحدة تمثل المرحلة الأساسية الحالية:

| Label | الاستخدام |
|---|---|
| `phase:discovery` | فهم المجال، الاستكشاف، جمع المعلومات |
| `phase:requirements` | تحليل المتطلبات وتثبيتها |
| `phase:design` | التصميم المعماري أو تصميم البيانات أو API |
| `phase:implementation` | بناء التغيير |
| `phase:testing` | إعداد أو تنفيذ التحقق والاختبارات |
| `phase:security` | تحليل التهديدات أو المراجعة الأمنية أو المعالجة الأمنية |
| `phase:documentation` | إعداد أو تحديث الوثائق |
| `phase:review` | مراجعة فنية أو معمارية أو قبول مخرج |

إذا انتقلت طبيعة العمل الأساسية إلى مرحلة مختلفة، حدّث Phase Label. لا تضف كل المراحل التي مرّت بها البطاقة؛ هذا الحقل يصف المرحلة الحالية أو الأساسية، وليس سجل التاريخ.

### 5.4 أنواع العمل

الأفضل استخدام GitHub Issue Types إذا كانت متاحة ومناسبة للمستودع. إن لم تكن متاحة، استخدم Labels التالية:

- `type:task`
- `type:bug`
- `type:decision`

**اختر آلية واحدة فقط:** Issue Type الأصلي أو Type Labels. لا تستخدم الاثنين كمصدرين مستقلين لنوع العمل.

### 5.5 مجالات النظام (Areas)

يمكن استخدام Labels المجال التالية عند انطباقها:

- `area:api`
- `area:auth`
- `area:database`
- `area:delivery`
- `area:events`
- `area:security`
- `area:observability`
- `area:infrastructure`
- `area:documentation`
- `area:product`

يمكن إضافة Area جديدة عند ظهور جزء معماري مستقل ومتكرر، وليس لمهمة واحدة عابرة.

### 5.6 احتياجات أو إشارات مساعدة

استخدم هذه Labels عند الحاجة فقط:

- `needs:research`
- `needs:decision`
- `needs:product-input`
- `needs:security-review`

هذه Labels تعني أن هناك مدخلاً أو مراجعة مطلوبة؛ ولا تستبدل Status أو Dependency Relationship. احذفها بعد تلبية الحاجة.

### 5.7 ما لا ننشئه

لا تنشئ Labels مثل:

- `status:blocked` لأن Status field هو المصدر الوحيد للحالة.
- `priority:high` بالتوازي مع `priority:P1`.
- `phase:backend` لأن Backend مجال/Area وليس مرحلة زمنية.
- `done` أو `in-progress` لأنها تكرر Status.

---

## 6. إنشاء البطاقات وإدارتها

### 6.1 قواعد العنوان

اجعل العنوان يصف العمل أو النتيجة، لا أن يكون عاماً.

أمثلة جيدة:

- `[TASK] Define delivery retry and backoff policy`
- `[BUG] Prevent duplicate delivery after worker retry`
- `[DECISION] Choose HMAC secret storage strategy`

أمثلة غير جيدة:

- `Important`
- `Fix issue`
- `Database`
- `Work on security`

لا تخترع معرفات يدوية تتنافس مع GitHub Issue Number. استخدم رقم GitHub Issue كمعرف تتبع أساسي، واحتفظ بمعرف بطاقة الخطة مثل `T-004` كـ Plan Reference عند الحاجة.

### 6.2 قواعد إنشاء Task

كل Task يجب أن توضح:

1. Objective.
2. Context & Motivation.
3. Scope وOut of Scope.
4. Requirements/Invariant References عند الانطباق.
5. Dependencies وRequired Decisions.
6. Technical Preparation عند وجود تعلم مطلوب.
7. Implementation/Work Plan.
8. Deliverables.
9. Acceptance Criteria.
10. Verification Evidence.
11. Risks & Notes.

لا تضع خطوات تنفيذ تفصيلية وهمية إذا لم يتوفر التصميم أو لم تُحسم المتطلبات. سجّل ما يحتاج إلى بحث أو قرار أولاً، واجعل البطاقة في Backlog أو أنشئ Decision/Research Task مناسبة.

### 6.3 قواعد إنشاء Bug

كل Bug يجب أن يتيح فهم السلوك وإعادة إنتاجه قدر الإمكان:

- Expected Behavior.
- Actual Behavior.
- Steps to Reproduce.
- Environment/Version.
- Impact.
- Evidence: logs, trace, request/response, screenshots عند الحاجة.
- Regression Test أو خطة تحقق.

لا تضع Secrets أو Tokens أو بيانات حساسة في Issue أو Logs مرفقة. نظّف البيانات أو استخدم قيمًا اصطناعية.

### 6.4 قواعد إنشاء Decision

استخدم Decision Issue عندما توجد مسألة تحتاج مقارنة بدائل أو اعتماد موقف واضح.

يجب أن تتضمن:

- Problem Statement.
- Context & Constraints.
- Decision Drivers.
- Considered Alternatives.
- Trade-offs.
- Proposed Recommendation.
- Affected Requirements/Tasks.
- Decision Owner.
- Final Outcome.

لا تُعتبر التوصية قراراً معتمداً. يجب أن يكون Status صريحاً: Proposed أو Accepted أو Rejected أو Superseded.

إذا كان القرار معمارياً ومؤثراً على بنية النظام أو حدوده أو نموذج بياناته أو عقود API أو الأمن أو الاتساق أو الاعتمادية أو التشغيل، فأنشئ/حدّث ADR. Decision Issue وسيلة لتتبع النقاش والموافقة، أما ADR فهو سجل القرار المعماري المعتمد.

---

## 7. التبعيات والعوائق (Dependencies & Blockers)

### 7.1 تسجيل التبعيات

استخدم GitHub Issue Relationships:

- `Blocked by`: هذه البطاقة لا تستطيع التقدم قبل اكتمال Issue أخرى.
- `Blocking`: هذه البطاقة تمنع Issue أخرى من التقدم.

لا تكتفِ بكتابة "يعتمد على المهمة X" في الوصف إذا كانت العلاقة قابلة للتسجيل كـ Dependency.

### 7.2 قواعد التبعيات

1. سجّل التبعية عند وجود علاقة فعلية تمنع البدء أو الإكمال، لا لمجرد وجود ارتباط موضوعي.
2. اربط البطاقة بالـ Issue السابقة الصحيحة.
3. افحص عدم وجود Dependency Cycle.
4. وضح في الوصف ما الذي يجب أن توفره المهمة السابقة كي يُرفع الحجب.
5. عند اكتمال المهمة السابقة، أعد تقييم البطاقة التابعة؛ لا تفترض أنها أصبحت Ready تلقائياً دون مراجعة شروطها.
6. إذا كانت التبعية خارجية، أنشئ Issue أو سجّل مرجعها ومالك متابعتها وموعد المراجعة عند الحاجة.

### 7.3 متطلبات بطاقة Blocked

عند نقل بطاقة إلى Blocked، يجب تسجيل:

- **Blocked Reason:** وصف مباشر ومحدد للمانع.
- **Blocked By:** رابط Issue أو ADR أو اعتماد خارجي إن وجد.
- **Next Action:** ما الإجراء المطلوب لإزالة المانع؟
- **Owner:** من يتولى متابعة إزالة المانع؟
- **Review Date:** موعد إعادة تقييم المانع إذا كان ذلك مفيداً.

لا تكتب أسباباً عامة مثل "Waiting" أو "Pending" فقط.

### 7.4 إزالة الحجب

عند إزالة السبب:

1. تحقق من أن المانع أُزيل فعلاً.
2. حدّث Blocked Reason أو امسحه بعد معالجة المانع.
3. حدّث Dependency Relationship إذا انتهت التبعية.
4. أعد البطاقة إلى Ready أو In Progress وفق حالتها الحقيقية.
5. أضف تعليقاً موجزاً يوضح ما تغير إذا كان لذلك أثر على سجل العمل.

---

## 8. ربط المتطلبات والقرارات والتنفيذ والتحقق (Traceability)

### 8.1 نموذج التتبع

```text
Requirement / Invariant
        │
        ├───────────────┐
        ▼               ▼
  Decision Issue     Engineering Task / Bug
        │               │
        ▼               ├───────────────┐
   ADR (if needed)      ▼               ▼
                    Pull Request     Document / Diagram
                        │               │
                        ▼               ▼
                  CI / Test Report / Review Evidence
                        │
                        ▼
                       Done
```

العلاقات ليست واحداً إلى واحد:

- قد تغطي Task أكثر من Requirement.
- قد تنفذ عدة Tasks قرار ADR واحداً.
- قد تحتوي PR واحدة على أكثر من Issue عند وجود سبب واضح، لكن يجب ألا يؤدي ذلك إلى إغلاق Issue لم تكتمل معايير قبولها.
- قد يكون المخرج وثيقة أو ERD أو ADR أو Test Report ولا يحتاج إلى PR برمجية منفصلة إذا لم يتغير الكود.

### 8.2 ربط Requirement

عندما تكون البطاقة مرتبطة بمتطلب أو Invariant:

1. اكتب معرف المتطلب كما هو في المصدر المعتمد، مثل `FR-xx` أو `NFR-xx` أو `INV-xx`.
2. أضف رابطاً إلى الوثيقة/القسم إذا كان ذلك متاحاً.
3. لا تعِد صياغة المتطلب بما يغير معناه.
4. إذا لم يكن هناك Requirement مباشر، اكتب `N/A` مع سبب مثل: `Engineering maintenance task not directly tied to a product requirement`.
5. إذا اكتشفت تعارضاً أو نقصاً، لا تخترع معرفاً؛ افتح Decision/Requirements clarification حسب الحاجة.

### 8.3 ربط ADR

أضف ADR Reference عندما:

- تعتمد المهمة على قرار معماري قائم.
- تنتج المهمة قراراً معمارياً يجب حفظه.
- يتغير التنفيذ بسبب استبدال قرار سابق.

إذا لم ينطبق ADR، اكتب `N/A`؛ ليس كل قرار تقني بسيط يحتاج ADR.

### 8.4 متى يكون ADR مطلوباً؟

أنشئ ADR عند وجود أثر جوهري على واحد أو أكثر من الآتي:

- حدود الوحدات أو المسؤوليات المعمارية.
- نموذج البيانات أو ملكية البيانات أو استراتيجية التخزين.
- API/External Contract أو التوافق الخلفي.
- Security Model أو Tenant Isolation أو Secret Management.
- Reliability Guarantees أو Delivery Semantics أو Consistency.
- استراتيجية Retry أو Idempotency أو Ordering ذات أثر عام.
- Deployment/Operational Architecture أو اعتماد تقني يصعب تغييره.
- قرار طويل الأثر يتضمن Trade-offs مهمة.

لا تنشئ ADR لكل اسم متغير أو اختيار تنفيذي محلي أو تعديل منخفض الأثر.

### 8.5 ربط Pull Request

كل PR تنفذ Issue يجب أن تشير إلى رقم Issue.

- استخدم `Closes #123` أو `Fixes #123` فقط عندما يؤدي دمج PR فعلاً إلى إكمال Issue واستيفاء معاييرها.
- استخدم `Refs #123` أو رابطاً عادياً عندما تكون PR جزءاً من العمل ولا تكمله وحدها.
- لا تستخدم Closing Keyword لإغلاق Task أكبر لمجرد دمج جزء منها.
- أضف نتائج الاختبارات وCI والوثائق المتأثرة إلى وصف PR.

### 8.6 أدلة التحقق المقبولة

بحسب طبيعة المخرج، قد يكون الدليل:

- Merged Pull Request.
- Passing Unit/Integration/E2E Tests.
- CI Run.
- Architecture Diagram أو ERD معتمد.
- API Specification أو Contract Tests.
- ADR بحالة Accepted.
- Security Assessment أو Threat Model أو نتائج معالجة.
- Benchmark أو Load Test عند وجود متطلب أداء.
- Deployment Evidence أو Operational Check عند انطباق ذلك.
- وثيقة مراجعة أو قرار قبول واضح.

لا تطلب Benchmark أو Security Assessment أو Deployment لكل Task بشكل آلي؛ استخدم الدليل الذي يتناسب مع المخاطر وطبيعة التغيير.

---

## 9. القوالب الرسمية (Templates)

> القوالب التالية هي القوالب المرجعية. عند إعداد GitHub Issue Forms لاحقاً، تُحوّل هذه الحقول إلى واجهة YAML دون تغيير السياسة أو اختراع حقول متعارضة. تبقى هذه الأقسام مصدر صياغة القوالب، وتكون ملفات YAML مجرد واجهة إدخال تنفيذية.

### 9.1 قالب Task Card

انسخ القالب التالي عند إنشاء Task:

```markdown
# [TASK] — [Clear, Outcome-Oriented Title]

## Metadata
- **Type:** Task
- **Plan Reference:** T-XXX / N/A
- **Priority:** P0 / P1 / P2 / P3
- **Phase:** discovery / requirements / design / implementation / testing / security / documentation / review
- **Area:**
- **Assignee:**
- **Estimate (hours):**
- **Target Date:** N/A / YYYY-MM-DD

## Objective
What outcome must be achieved?

## Context & Motivation
Why is this work necessary? What problem or risk does it address?

## Scope
### In Scope
- 

### Out of Scope
- 

## Requirement References
- FR / NFR / INV:
- Source document/link:
- If N/A, explain why:

## ADR & Decisions
- Related ADR:
- Required decisions:
- Decision status:

## Prerequisites & Dependencies
- Blocked by:
- Blocking:
- External dependencies:

## Technical Preparation
- Concepts to understand:
- Required research:
- What must be understood before implementation:

## Work Plan
1. 
2. 
3. 

## Deliverables
- [ ] Document / Specification
- [ ] Diagram / ERD
- [ ] Implementation
- [ ] Tests / Verification
- [ ] Other:

## Acceptance Criteria
- [ ] Observable, objective criterion 1
- [ ] Observable, objective criterion 2
- [ ] Observable, objective criterion 3

## Verification Plan & Evidence
- Tests/checks required:
- Expected evidence:
- PR/document/report links:

## Risks & Engineering Notes
- 

## Completion Summary
- Result:
- Evidence:
- Follow-up Issues:
```

**قواعد استخدام Task Template:**

- لا تجعل Estimate شرطاً لعمل لا يمكن تقديره بعد؛ اتركه فارغاً أو استخدم `N/A` مع السبب.
- لا تضع PR قبل إنشائها.
- لا تضع ADR غير موجود على أنه معتمد.
- يجب أن تكون Acceptance Criteria قابلة للإثبات، لا عبارات عامة مثل "الكود جيد".
- يجب تحويل العمل المتبقي إلى Follow-up Issue قبل الإغلاق إذا كان خارج نطاق البطاقة الحالية.

### 9.2 قالب Bug Report

```markdown
# [BUG] — [Observable Failure]

## Metadata
- **Type:** Bug
- **Priority:** P0 / P1 / P2 / P3
- **Area:**
- **Affected Version/Commit:**
- **Environment:**
- **Assignee:**
- **Related Requirement:**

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
- [ ] Always
- [ ] Intermittent
- [ ] Once / Not yet reproducible

## Impact
- User/system impact:
- Data integrity impact:
- Security impact:
- Availability/reliability impact:
- Workaround, if any:

## Evidence
- Logs/trace/correlation ID:
- Request/response (sanitized):
- Screenshot/recording:
- Relevant commit/version:

## Investigation
- Current hypothesis:
- Root cause (once established):
- Related Issues/ADRs:

## Proposed Fix

## Regression Verification
- [ ] Reproduction test added or reason documented
- [ ] Regression test passes
- [ ] Relevant unit/integration tests pass
- [ ] CI passes

## Acceptance Criteria
- [ ] The failure is no longer reproducible under the stated conditions
- [ ] The relevant regression test passes
- [ ] No unintended behavior was introduced
- [ ] Documentation/operational notes updated when applicable

## Related PRs & Evidence
- PR:
- Test/CI run:
- Follow-up Issues:
```

**قواعد Bug Template:**

- افصل Expected Behavior عن Actual Behavior.
- اكتب خطوات إعادة إنتاج محددة، ولا تكتب "يحدث أحياناً" فقط.
- لا ترفق Tokens أو Passwords أو HMAC Secrets أو بيانات عميل حقيقية.
- لا تدّعِ Root Cause قبل التحقق منه؛ استخدم Hypothesis حتى يثبت السبب.
- إذا لم يمكن إعادة الإنتاج، وثّق ذلك والأدلة التي جُمعت، ولا تغلق Bug على أساس التخمين.

### 9.3 قالب Decision Record / Decision Issue

```markdown
# [DECISION] — [Question That Requires a Decision]

## Metadata
- **Type:** Decision
- **Status:** Proposed / Accepted / Rejected / Superseded
- **Decision Owner:**
- **Related Requirements:**
- **Related Tasks:**
- **Related ADR:** Pending / ADR-XXXX / N/A
- **Target Decision Date:** N/A / YYYY-MM-DD

## Problem Statement
What question must be decided, and why now?

## Context & Constraints
- Product/MVP constraints:
- Technical constraints:
- Security/privacy constraints:
- Reliability/operational constraints:
- Existing decisions or invariants:

## Decision Drivers
- Reliability:
- Scalability:
- Security:
- Maintainability:
- Performance:
- Operational complexity:
- Cost/reversibility:

## Considered Alternatives
### Option A
- Description:
- Advantages:
- Disadvantages:
- Risks:

### Option B
- Description:
- Advantages:
- Disadvantages:
- Risks:

### Other viable options

## Comparison & Trade-offs
Compare only criteria relevant to this decision. Explain the consequences rather than scoring alternatives without evidence.

## Recommendation
Which option is recommended, and why?

## Approval & Outcome
- **Final status:** Proposed / Accepted / Rejected / Superseded
- **Approved by:**
- **Decision date:**
- **Reason for outcome:**

## ADR
- ADR required? Yes / No
- ADR link:
- If no ADR, explain why:

## Impacted Work
- Requirements to update:
- Tasks to create/update:
- Existing ADRs to supersede:
- Documentation/API/data model affected:

## Follow-up Actions
- [ ]
```

**قواعد Decision Template:**

- Proposed لا تعني Accepted.
- يجب ذكر البدائل الواقعية، بما فيها خيار عدم التغيير عند انطباقه.
- يجب توضيح Trade-offs والآثار السلبية، لا الإيجابيات فقط.
- القرار المعماري المعتمد يُوثّق في ADR.
- إذا غيّر القرار متطلباً أو MVP Scope، يجب تحديث مصدر المتطلب بعد الموافقة؛ لا يكفي تعديل Issue.

### 9.4 قالب وصف Pull Request المقترح

```markdown
## Summary
What changed and why?

## Related Issues
Refs #123

## Requirements / Invariants
- FR / NFR / INV:

## Design & Decision References
- ADR:
- Relevant design/documentation:

## Verification
- [ ] Unit tests
- [ ] Integration tests
- [ ] E2E tests (when applicable)
- [ ] CI passed
- Other evidence:

## Security & Operational Impact
- Security impact:
- Observability/logging impact:
- Migration/configuration impact:

## Documentation
- [ ] Updated
- [ ] Not applicable (explain)

## Completion
Use `Closes #123` only if this PR completes the entire Issue and all its Acceptance Criteria.
```

---

## 10. مراجعة العمل وإدارة التدفق

### 10.1 إدارة العمل اليومية

عند بدء جلسة العمل:

1. افتح Engineering Board.
2. راجع In Progress وBlocked.
3. اختر العمل الجاهز الأعلى أولوية والمتوافق مع التبعيات.
4. تأكد من أن البطاقة ما زالت تعكس الواقع.
5. إذا تغير النطاق أو ظهر مانع، حدّث Issue وStatus في وقت حدوثه.

عند نهاية جلسة العمل:

1. حدّث Status وفق العمل المنجز فعلياً.
2. أضف تعليقاً قصيراً إذا تغيرت نتيجة التحقيق أو ظهرت معلومة مهمة.
3. حدّث Next Action.
4. اربط Commit/PR/Document إن وجد.
5. لا تترك بطاقة In Progress بلا خطوة تالية مفهومة.

### 10.2 مراجعة أسبوعية خفيفة

مرة كل أسبوع أو عند نهاية دورة عمل واضحة:

- راجع P0 وP1 وأسباب ترتيبها.
- راجع Blocked Work وحدد مالك كل مانع والإجراء التالي.
- نظّف Backlog من العناصر المكررة أو التي فقدت مبررها.
- راجع Ready وتأكد أن عناصرها ما زالت جاهزة.
- راجع Issues التي بقيت In Progress دون تحديث أو تقدم واضح.
- تأكد أن Decisions المهمة وصلت إلى نتيجة واضحة أو أن سبب التأجيل موثق.
- تحقق من أن MVP Scope لم يتغير دون موافقة.

لا حاجة إلى اجتماعات شكلية إذا كان المشروع يعمل عليه مهندس واحد؛ يكفي تنفيذ المراجعة وتسجيل التغييرات في GitHub.

### 10.3 حدود العمل الجاري (WIP)

لعمل فردي، ابدأ بقاعدة بسيطة:

- مهمة تنفيذية أساسية واحدة في In Progress في الوقت نفسه.
- يمكن وجود مهمة ثانية فقط إذا كانت الأولى تنتظر مراجعة خارجية أو يوجد سبب موثق للتوازي.
- لا تفتح عدداً كبيراً من المهام لمجرد أنها P1.
- إذا زاد العمل الجاري، أوقف بدء مهام جديدة وأكمل أو أغلق أو احجب الأعمال المفتوحة بوضوح.

هذه قاعدة تنظيمية قابلة للتعديل حسب واقع الفريق، وليست قيداً تقنياً يفرضه GitHub.

### 10.4 معالجة المهام المتأخرة

عند تجاوز Target Date أو بقاء المهمة بلا تقدم:

1. حدّث الواقع ولا تُبقِ تاريخاً مضللاً.
2. حدد هل السبب تقدير غير دقيق أو تبعية أو غموض متطلبات أو قرار متأخر أو مشكلة تقنية.
3. إذا كان هناك مانع، استخدم Blocked وسجل تفاصيله.
4. إذا تغير النطاق، أنشئ/حدّث Decision أو Change Request.
5. قسّم المهمة إذا اتضح أنها أكبر من أن تُدار كبطاقة واحدة.
6. لا تخفِ التأخير بتغيير الأولوية أو نقل البطاقة إلى Backlog دون تفسير.

---

## 11. الأتمتة والصلاحيات

### 11.1 مبدأ الأتمتة

ابدأ بأقل قدر من الأتمتة الذي يقلل العمل اليدوي دون إضعاف التحكم الهندسي.

مسموح ومفيد عند الحاجة:

- إضافة Issues الجديدة تلقائياً إلى Project.
- إعداد قيم افتراضية لا تسبب تصنيفاً مضللاً.
- استخدام قواعد GitHub Project المدمجة لتحديثات واضحة وقابلة للتنبؤ.
- استخدام قالب PR لطلب معلومات المراجعة.

لا تؤتمت ما يلي في البداية:

- تحويل كل PR مدمجة إلى Done دون تحقق من Acceptance Criteria.
- اعتماد قرارات معمارية تلقائياً.
- تغيير Priority أو Phase دون مراجعة بشرية.
- إغلاق Issues بسبب وجود Commit أو PR غير مكتملة.

أي Automation يجب أن يكون موثق السلوك، وقابلاً للاختبار، وسهل التعطيل عند ظهور أثر جانبي.

### 11.2 الصلاحيات

- امنح صلاحيات Project وRepository بحسب أقل صلاحية لازمة.
- لا توسع الوصول العام للمشروع أو المستودع لأسباب تتعلق بسهولة الإدارة فقط.
- لا تضع أسراراً أو بيانات اعتماد أو معلومات عميل حساسة في Issues أو Projects أو ADRs.
- التغييرات على قواعد هذا المستند تمر عبر Pull Request ومراجعة.

---

## 12. تغيير قواعد النظام

هذا المستند هو المرجع الإداري الوحيد. عند الرغبة في تعديل Workflow أو Labels أو شروط Done أو طريقة التتبع:

1. افتح Decision Issue إذا كان التغيير مؤثراً أو يحتاج مقارنة بدائل.
2. وضح المشكلة الحالية والأثر المتوقع.
3. لا تعدّل GitHub Project بطريقة تجعل الإعداد الفعلي مخالفاً لهذا المستند قبل اعتماد التغيير.
4. عدّل هذا الملف عبر Pull Request.
5. راجع أثر التغيير على القوالب والبطاقات القائمة.
6. بعد اعتماد التغيير، طبّق الإعدادات الفعلية في GitHub Project.
7. حدّث رقم الإصدار وسجل التغيير أدناه.

إذا اختلف إعداد GitHub عن هذا المستند، فلا تفترض أن الإعداد هو السياسة الصحيحة؛ سجّل الانحراف وصححه أو اعتمد تعديلاً موثقاً لهذا المستند.

### 12.1 ترتيب الأولوية عند التعارض

- متطلبات المنتج المعتمدة تحكم ما يجب أن يفعله المنتج.
- ADR Accepted يحكم القرار المعماري الذي يسجله، ما لم يُستبدل بقرار أحدث.
- هذا المستند يحكم كيفية إدارة وتتبع العمل.
- GitHub Project يعرض الحالة التشغيلية الحية، لكنه لا يغيّر المتطلبات أو القرارات المعمارية من تلقاء نفسه.
- المحادثات والملاحظات المؤقتة ليست مصادر اعتماد بديلة.

---

## 13. خطة تطبيق هذا النظام (T-004 Rollout)

هذه الخطة هي تسلسل تطبيق السياسة، وليست بديلاً عنها.

### الخطوة 1 — اعتماد هذا المستند

- [ ] مراجعة أسماء الحالات والحقول والتصنيفات.
- [ ] اعتماد هذا الملف باعتباره المرجع الإداري الوحيد.
- [ ] حفظه في `docs/project-management/ENGINEERING_WORK_MANAGEMENT.md`.
- [ ] دمجه في الفرع المعتمد عبر PR.

**شرط الانتقال:** أصبح الملف موجوداً في المستودع على الفرع المعتمد، وحالته معروفة.

### الخطوة 2 — إنشاء GitHub Project

- [ ] إنشاء `Webhooks Platform — Engineering Board`.
- [ ] ربطه بالمستودع الصحيح.
- [ ] ضبط الصلاحيات.
- [ ] إعداد Status values بالترتيب المحدد.

**شرط الانتقال:** يمكن إضافة Issue من المستودع إلى Project وتظهر ضمن Board.
### الخطوة 3 — إعداد Fields وViews

- [ ] إعداد Estimate وTarget Date وBlocked Reason وPlan Reference عند الحاجة.
- [ ] عدم تكرار Assignees وLabels وMilestones والبيانات الأصلية.
- [ ] إنشاء Engineering Board.
- [ ] إنشاء Engineering Backlog.
- [ ] إنشاء Blocked Work وDecisions وBugs.

**شرط الانتقال:** تعمل جميع Views وتعرض العناصر وفق فلاترها.

### الخطوة 4 — إعداد Labels وIssue Types

- [ ] إنشاء Priority Labels الأربعة.
- [ ] إنشاء Phase Labels.
- [ ] تحديد آلية واحدة لنوع العمل: GitHub Issue Types أو `type:*` Labels.
- [ ] إنشاء Area Labels المستخدمة فعلياً.
- [ ] إنشاء `needs:*` عند الحاجة فقط.
- [ ] إزالة التصنيفات المتكررة أو المتعارضة.

**شرط الانتقال:** يمكن تصنيف كل Issue دون لبس أو ازدواجية.

### الخطوة 5 — إتاحة القوالب

- [ ] اعتماد القوالب الثلاثة الواردة في هذا الملف.
- [ ] تحويلها إلى GitHub Issue Forms أو Markdown Issue Templates بحسب الحاجة.
- [ ] إذا استُخدمت Issue Forms، تحفظ ملفات YAML في `.github/ISSUE_TEMPLATE/` على الفرع الافتراضي كي تظهر للمستخدمين.
- [ ] اختبار إنشاء Task وBug وDecision من واجهة GitHub.
- [ ] التأكد أن ملفات YAML مجرد واجهة مطابقة لهذا المرجع، وليست سياسة ثانية.

**شرط الانتقال:** يستطيع المستخدم إنشاء كل نوع بطاقة من GitHub بالقالب الصحيح.

### الخطوة 6 — اختبار التتبع والتبعيات

- [ ] إنشاء Issue اختبار لكل نوع.
- [ ] ربط Requirement Reference تجريبي واضح بأنه اختبار.
- [ ] اختبار Blocked by / Blocking.
- [ ] اختبار ظهور بطاقة Blocked في View الصحيح.
- [ ] اختبار ربط PR تجريبية أو PR فعلية ببطاقتها وفق القاعدة.
- [ ] التأكد أن الإغلاق لا يحدث قبل استيفاء Acceptance Criteria.

**شرط الانتقال:** تعمل علاقات التتبع ويمكن فهم حالة كل بطاقة دون الرجوع إلى المحادثات.

### الخطوة 7 — توثيق دليل القبول وإغلاق T-004

- [ ] تسجيل رابط Project.
- [ ] تسجيل Views والحقول والتصنيفات المعتمدة.
- [ ] تسجيل نتيجة اختبار القوالب والتبعيات.
- [ ] تسجيل أي قيود أو ميزات لم تتوفر في خطة GitHub الحالية.
- [ ] مراجعة Definition of Done في القسم 14.
- [ ] إغلاق T-004 فقط بعد استيفاء الشروط.

---

## 14. Definition of Done — إغلاق نظام الإدارة

لا تعتبر T-004 مكتملة إلا عند تحقق كل ما ينطبق من البنود التالية:

### GitHub Project

- [ ] يوجد Project باسم `Webhooks Platform — Engineering Board`.
- [ ] Project مرتبط بمستودع `abdulazezalsofe/webhooks-platform`.
- [ ] Board يعمل بالحالات الست المعرفة في هذا المستند.
- [ ] الحقول الإضافية مضبوطة دون تكرار بيانات GitHub الأصلية.
- [ ] Views المطلوبة موجودة وتعمل.

### Classification

- [ ] Priority Labels `P0`–`P3` موجودة.
- [ ] Phase Labels موجودة وفق القائمة المعتمدة.
- [ ] تم اختيار مصدر حقيقة واحد لنوع العمل.
- [ ] Area Labels مفهومة ولا تتكرر.
- [ ] لا توجد Labels تكرر Status أو Priority أو Phase دون مبرر.

### Templates

- [ ] Task Template متاح ويجمع الحقول المطلوبة.
- [ ] Bug Template متاح ويدعم إعادة الإنتاج والتحقق من الإصلاح.
- [ ] Decision Template متاح ويفصل Proposed عن Accepted.
- [ ] يمكن إنشاء البطاقات من GitHub دون تخمين بنية الوصف.

### Traceability & Workflow

- [ ] يمكن ربط Issue بمتطلب أو توثيق سبب عدم انطباقه.
- [ ] يمكن ربط Decision بـ ADR عند الحاجة.
- [ ] يمكن ربط Issue بـ PR وأدلة التحقق.
- [ ] تعمل علاقات Blocked by / Blocking.
- [ ] لكل بطاقة Blocked سبب ومرجع أو تفسير وإجراء تالٍ.
- [ ] Done يتطلب استيفاء Acceptance Criteria وليس مجرد دمج PR.

### Documentation & Validation

- [ ] هذا الملف محفوظ في المسار المعتمد.
- [ ] إعداد GitHub الفعلي لا يتعارض معه.
- [ ] اختُبرت حالات Task وBug وDecision.
- [ ] اختُبر سيناريو Blocked ثم إزالة الحجب.
- [ ] اختُبر سيناريو ربط PR والتحقق قبل Done.
- [ ] توجد أدلة وروابط كافية لمراجعة T-004.

---

## 15. سجل التطبيق والتغييرات

### 15.1 حالة التطبيق

حدّث هذا القسم عند تطبيق النظام فعلياً:

| العنصر | الحالة | الرابط / الملاحظة |
|---|---|---|
| Engineering Project | Not configured | يُملأ بعد الإنشاء |
| Engineering Board | Not configured | يُملأ بعد الإنشاء |
| Required Views | Not configured | يُملأ بعد الإنشاء |
| Fields | Not configured | يُملأ بعد الإنشاء |
| Labels | Not configured | يُملأ بعد الإنشاء |
| Issue Templates | Not configured | يُملأ بعد الاختبار |
| Dependencies | Not verified | يُملأ بعد الاختبار |
| T-004 Validation | Not completed | يُملأ بعد التحقق |

### 15.2 سجل الإصدارات

| الإصدار | التاريخ | التغيير |
|---|---|---|
| 1.0 | 2026-12-14 | إنشاء المرجع الموحد لنظام إدارة العمل الهندسي المقترح لـ T-004. |

---

## 16. المراجع الرسمية للتقنيات المستخدمة

هذه الروابط مراجع لفهم وظائف GitHub وتطبيق الإعدادات. **قواعد الإدارة نفسها موجودة في هذا الملف، ولا تحتاج إلى الرجوع إلى مقالات خارجية لتحديد سياسة المشروع.** راجع التوثيق الرسمي عند تنفيذ إعدادات واجهة GitHub لأن خصائص المنتج قد تتغير.

1. [GitHub Projects — Quickstart](https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/quickstart-for-projects)
2. [GitHub Projects — Best Practices](https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/best-practices-for-projects)
3. [Customizing Project Views](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project)
4. [Changing Project Layouts](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/changing-the-layout-of-a-view)
5. [Customizing the Board Layout](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-board-layout)
6. [Creating Issue Dependencies](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/creating-issue-dependencies)
7. [Issue and Pull Request Templates](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests)
8. [Syntax for Issue Forms](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms)
9. [Linking Pull Requests to Issues with Closing Keywords](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/using-keywords-in-issues-and-pull-requests)
10. [Architecture Decision Records — ADR GitHub](https://adr.github.io/)
11. [MADR — Markdown Architectural Decision Records](https://adr.github.io/madr/)

> **تنبيه تنفيذي:** قد تتغير واجهة GitHub أو خصائص بعض الميزات، كما أن Issue Forms موصوفة في توثيق GitHub الحالي بأنها Public Preview. تحقق من التوفر الفعلي في الحساب قبل الاعتماد عليها، ولا تجعل توفر واجهة معينة شرطاً لفهم قواعد الإدارة أو تطبيقها يدوياً.

---

## القاعدة النهائية

**لا توجد إدارة للعمل الهندسي خارج هذا النظام.** أي عمل يحتاج متابعة يجب أن يكون Issue، وأي تقدم يجب أن يظهر في Status، وأي تأخير يجب أن يكون له سبب واضح، وأي قرار معماري مؤثر يجب أن يكون له ADR، وأي إغلاق يجب أن يستند إلى Acceptance Criteria ودليل تحقق.

هذا المستند هو المرجع الوحيد لسياسة إدارة العمل الهندسي في Webhooks Platform. وعند تغييره، تُعتمد التغييرات عبر Pull Request وتُحدّث إعدادات GitHub لتتطابق معه.