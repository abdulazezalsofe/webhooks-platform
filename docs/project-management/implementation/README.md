# Engineering execution framework

Start with the [task index](task-index.md), [Phase 1 backlog](phase-1-closure-backlog.md), [Phase 2 backlog](phase-2-implementation-backlog.md) and [traceability](requirements-to-task-traceability.md). The [execution standard](task-execution-standard.md) and [DoR/DoD](definition-of-ready-and-done.md) govern task execution. Each task has a specification and test plan.

This is a proposed WP execution map. The original Task Plan T-001–T-124 is external according to the audit. Do not replace its identifiers or treat WP mapping as approved until the source owner reconciles the plans. [Decision closure](../../architecture/22-decision-closure.md) records unresolved choices. [Work management policy](../ENGINEERING_WORK_MANAGEMENT.md) retains authority.

## Dependency graph

```mermaid
flowchart TD
WP001["WP-001"]
WP002["WP-002"]
WP003["WP-003"]
WP004["WP-004"]
WP005["WP-005"]
WP006["WP-006"]
WP007["WP-007"]
WP008["WP-008"]
WP009["WP-009"]
WP010["WP-010"]
WP011["WP-011"]
WP012["WP-012"]
WP013["WP-013"]
WP014["WP-014"]
WP015["WP-015"]
WP016["WP-016"]
WP017["WP-017"]
WP018["WP-018"]
WP019["WP-019"]
WP020["WP-020"]
WP021["WP-021"]
WP022["WP-022"]
WP023["WP-023"]
WP024["WP-024"]
WP025["WP-025"]
WP026["WP-026"]
WP027["WP-027"]
WP028["WP-028"]
WP029["WP-029"]
WP030["WP-030"]
WP031["WP-031"]
WP032["WP-032"]
WP033["WP-033"]
WP034["WP-034"]
WP035["WP-035"]
WP036["WP-036"]
WP037["WP-037"]
WP038["WP-038"]
WP039["WP-039"]
WP040["WP-040"]
WP041["WP-041"]
WP042["WP-042"]
WP043["WP-043"]
WP044["WP-044"]
WP045["WP-045"]
WP046["WP-046"]
WP047["WP-047"]
WP048["WP-048"]
WP049["WP-049"]
WP001 --> WP002
WP001 --> WP003
WP001 --> WP004
WP001 --> WP005
WP001 --> WP006
WP004 --> WP007
WP006 --> WP007
WP001 --> WP008
WP002 --> WP009
WP007 --> WP009
WP008 --> WP009
WP001 --> WP010
WP004 --> WP011
WP002 --> WP012
WP003 --> WP012
WP005 --> WP012
WP009 --> WP012
WP011 --> WP012
WP002 --> WP013
WP003 --> WP013
WP008 --> WP013
WP010 --> WP013
WP011 --> WP013
WP012 --> WP014
WP013 --> WP014
WP005 --> WP014
WP006 --> WP014
WP014 --> WP015
WP010 --> WP015
WP015 --> WP016
WP016 --> WP017
WP017 --> WP018
WP018 --> WP019
WP019 --> WP020
WP020 --> WP021
WP021 --> WP022
WP021 --> WP023
WP021 --> WP024
WP024 --> WP025
WP023 --> WP025
WP025 --> WP026
WP026 --> WP027
WP027 --> WP028
WP018 --> WP028
WP028 --> WP029
WP029 --> WP030
WP024 --> WP031
WP023 --> WP031
WP031 --> WP032
WP030 --> WP033
WP032 --> WP033
WP031 --> WP034
WP023 --> WP035
WP031 --> WP035
WP034 --> WP035
WP033 --> WP036
WP035 --> WP036
WP036 --> WP037
WP037 --> WP038
WP006 --> WP038
WP038 --> WP039
WP039 --> WP040
WP009 --> WP040
WP040 --> WP041
WP004 --> WP041
WP037 --> WP042
WP039 --> WP042
WP042 --> WP043
WP043 --> WP044
WP018 --> WP045
WP039 --> WP045
WP005 --> WP045
WP030 --> WP046
WP037 --> WP046
WP039 --> WP046
WP041 --> WP047
WP044 --> WP047
WP045 --> WP047
WP046 --> WP047
WP047 --> WP048
WP047 --> WP049
WP048 --> WP049
```

All Phase 2 tasks inherit WP-015 through WP-016. Independent branches may proceed only after their prerequisites and approvals.

## Invocations

“اعرض WP-001” opens its specification and test plan. “ما الذي يمنع تنفيذ WP-004؟” checks dependencies and approval evidence. “نفذ WP-001” runs only that task if ready. “راجع نتائج WP-001” reviews recorded evidence. “ما المهام الجاهزة التالية؟” evaluates DoR against current evidence. No command grants Phase 2 authorization by itself.
