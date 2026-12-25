# Phase 1 semantic review

## Scope and authority

Review of the derived [inventory](../../architecture/01-requirements-and-architecture-drivers.md), [design trace](../../architecture/16-requirements-traceability.md), [task trace](requirements-to-task-traceability.md), approved policies and task specifications. Source authority and historical revision limitations remain in WP-001. This is design verification, not evidence that future application tests pass.

The owner authorized engineering decisions and Phase 2 implementation in the conversation. The following choices apply to the local MVP design. Production service levels, provider procurement, data residency and legal obligations require separate operational review.

## Functional coverage

| Requirement | Design / implementation task | Acceptance to exercise |
|---|---|---|
| FR-ING-01 | Sources, WP-025/026 | Unique public ID, disabled and unknown source rejected |
| FR-ING-02 | WP-026 | Preserve raw bytes, allowlisted headers, no sensitive logs |
| FR-ING-03 | WP-026/028 | Persist server UTC and source ownership |
| FR-ING-04 | WP-027, ADR-0006 | Verify raw bytes, reject invalid required signatures |
| FR-ING-05 | WP-026 | Reject malformed and oversized requests before persistence |
| FR-ING-06 | WP-028/029/030, ADR-0004 | Abort cannot return 2xx; committed intent survives queue loss |
| FR-ROU-01 | WP-032/033, WP-004 | Unique destination per event; record no-match completion |
| FR-ROU-02 | WP-032/033 | Disabled rules excluded from new evaluation; existing deliveries unchanged |
| FR-ROU-03 | WP-031/034, ADR-0009 | Reject unsafe targets at save and at connection |
| FR-DEL-01 | WP-035/036, ADR-0006/0007 | Sign exact bytes with referenced active key version |
| FR-DEL-02 | WP-036/038 | Bound time; retain unknown outcomes after uncertain sends |
| FR-DEL-03 | WP-037 | Record status and elapsed time or sanitized network class |
| FR-DEL-04 | WP-037 | Append start/result facts with stable attempt numbering |
| FR-RET-01 | WP-038, WP-006 | Persist jittered due time atomically with dispatch intent |
| FR-RET-02 | WP-006/038 | Apply approved global policy; no project customization |
| FR-RET-03 | WP-039 | Exhaustion enters terminal DLQ with no automatic retry |
| FR-RET-04 | WP-042 | Tenant-scoped DLQ query includes last safe failure |
| FR-RPL-01 | WP-040 | Authorized replay creates new delivery with parent lineage |
| FR-RPL-02 | WP-041, WP-007 | Freeze bounded selection, report partial outcomes |
| FR-RPL-03 | WP-040/041 | Preserve original attempts; repeated key returns stored result |
| FR-IAM-01 | WP-019 | Roll back user, organization and owner together |
| FR-IAM-02 | WP-021/022, WP-003 | Test every permission and last-owner protection |
| FR-IAM-03 | WP-023, WP-002 | Show raw key once, revoke immediately, store verifier only |
| FR-DSH-01 | WP-043 | Label UTC window and denominator, test empty and mixed outcomes |
| FR-DSH-02 | WP-042 | Tenant-scoped filters and deterministic cursor ordering |
| FR-DSH-03 | WP-042 | Order attempt history by timestamp and stable ID |

For dashboard design use terminal delivery outcomes in the selected UTC window, count replay as a new delivery, and expose numerator, denominator and null ratio for an empty denominator. For routing, evaluate enabled matching rules at processing time and deduplicate by destination. Rule edits do not alter an existing Delivery. Destination disable and key revocation prevent new sends under WP-009. These are delegated project design choices for WP-033/043, with tests required there.

## Invariants and quality domains

| Domain | Verification owner task and scenario |
|---|---|
| INV-01 | WP-028/047, transaction abort and queue outage cannot acknowledge an uncommitted event |
| INV-02 | WP-036/047, crash after send can duplicate remote effects |
| INV-03 | WP-033/047, independent status per destination |
| INV-04 | WP-037/045, immutable attempt facts until controlled expiry |
| INV-05 | WP-040/041, replay leaves original history unchanged |
| INV-06 | WP-021/049, cross-tenant queries, mutations and jobs denied |
| INV-07 | WP-023/027/035, verifier and envelope-encrypted secret controls |
| INV-08 | WP-039/047, scheduler excludes terminal DLQ |
| Reliability / recovery | WP-030/047/048, expire leases, reconcile and restore isolated backups |
| Delivery guarantee / idempotency | WP-028/033/036/041, concurrent duplicate and unknown outcome tests |
| Scalability / rate limiting | WP-041/049, measure latency, pool saturation and bounded abuse under recorded workload |
| Security / tenant isolation | WP-021/034/049, adversarial authorization, SSRF and secret redaction tests |
| Observability | WP-046/048, correlate stages without payloads or credentials |

Quality targets for production depend on measured workload and deployment. Use local bounded tests for implementation and retain production capacity, restore and egress evidence as release requirements. No production SLA or legal certification is asserted.
