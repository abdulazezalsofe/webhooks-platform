# Definition of Ready and Done

## Ready

- Objective, scope, exclusions and expected artifacts are clear.
- Source requirements and relevant decisions are linked.
- Dependencies are DONE with evidence and blocking approvals recorded.
- Acceptance criteria and a dedicated test plan are reviewable.
- No unresolved critical decision must be invented.
- Phase 2 additionally requires formal Phase 1 signoff and explicit implementation authorization.

Otherwise use PROPOSED or BLOCKED and record the reason.

## Done

- Acceptance criteria met and implementation follows approved decisions.
- Relevant automated tests exist and actually pass; existing tests do not regress.
- Type, lint, migration and security checks pass where applicable.
- Documentation, traceability and operational implications reviewed.
- Commands, results, deviations and residual risks recorded.
- Required owners approve; no blocking issue remains.

For documentation tasks substitute source review, link checks and recorded decision evidence for code tests. A proposal alone cannot close an approval task.
