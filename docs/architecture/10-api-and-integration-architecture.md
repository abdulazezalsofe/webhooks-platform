# API and Integration Architecture

Status: Proposed API design principles and route examples. No controllers, DTOs or OpenAPI spec were found.

## 1. API surfaces

Separate two trust surfaces:
1. **Public Ingestion API:** source-addressed webhook endpoint; provider signature and per-Source abuse limits; no human session.
2. **Management API:** authenticated user or scoped API credential; Organization/Project authorization; manages configuration and reads Events/Deliveries.

Dashboard must not access database directly.

## 2. Source-defined ingestion endpoint

The PRD defines:

~~~http
POST /v1/ingest/{source_public_id}
Content-Type: application/json
~~~

This is source-defined, not implemented. Specify accepted content types, raw body behavior, size limits, headers, signature scheme and duplicate semantics. Return success only after Event + Outbox commit.

## 3. Proposed management route families

Examples only; not approved or implemented endpoints.

| Resource | Example routes | Notes |
|---|---|---|
| Registration / Session | POST /v1/auth/register, POST /v1/auth/login, POST /v1/auth/logout | Auth/session policy pending |
| Current principal | GET /v1/me | Memberships and context |
| Organization | GET /v1/organizations/current | Resolve from principal |
| Projects | GET/POST /v1/projects, GET/PATCH /v1/projects/{id} | Project boundary pending |
| Sources | GET/POST /v1/sources, GET/PATCH/DELETE /v1/sources/{id} | Secret display/rotation pending |
| Destinations | GET/POST /v1/destinations, GET/PATCH/DELETE /v1/destinations/{id} | SSRF checks on create and send |
| Routing Rules | GET/POST /v1/routing-rules, PATCH/DELETE /v1/routing-rules/{id} | Match semantics pending |
| Events | GET /v1/events, GET /v1/events/{id} | Tenant-scoped cursor pagination |
| Deliveries | GET /v1/deliveries, GET /v1/deliveries/{id} | Per-Destination |
| DLQ | GET /v1/dlq | Terminal Delivery view |
| Replay | POST /v1/deliveries/{id}/replay; batch route TBD | FR-RPL-01/02; auth/bounds pending |
| Statistics | GET /v1/statistics | Formula/time window pending |
| API Keys | POST /v1/api-keys, DELETE /v1/api-keys/{id} | Raw key shown once; revocation pending |

## 4. HTTP conventions

- JSON management requests/responses with explicit Content-Type.
- Major breaking contract changes via /v1; additive changes backward-compatible.
- Standard HTTP status semantics and stable machine-readable error codes.
- Cursor pagination for high-volume Event/Delivery streams; stable sort tuple (created_at, id).
- Allowlisted sort/filter fields; never interpolate user SQL fragments.
- List views return metadata only; payload retrieval explicit, authorized and audited.
- Bound body, header, pagination and batch replay sizes; numeric values await T-024.
- Correlate request_id and propagate event_id/delivery_id/attempt_id.

## 5. Error envelope proposal

~~~json
{
  "error": {
    "code": "validation_failed",
    "message": "The request is invalid.",
    "request_id": "server-generated-correlation-id",
    "details": []
  }
}
~~~

Do not expose stack traces, internal hostnames, SQL errors, KMS details, secrets or raw payload. Envelope needs API review.

## 6. Authentication and authorization

Management endpoints require authenticated principal. Public ingestion uses Source-specific signature or approved source credential. Machine API Keys differ from HMAC secrets. Organization context is resolved from principal and Membership. Every query/mutation uses tenant-scoped resolution. Viewer is read-only per US-05; full role/action matrix pending GAP-003. Replay and credential changes require explicit permission and audit.

## 7. Idempotency

Idempotency exists at multiple boundaries:
- Source request deduplication: provider ID / customer key / no platform dedupe? GAP-006 pending.
- Management write requests: optional keys for create/replay.
- Outbox publication: stable Outbox message ID.
- Worker processing: conditional DB state transition and unique Delivery creation.
- Replay: stable replay request key and new Delivery lineage.

An idempotency key does not make external HTTP effects exactly-once. Retention window and conflict behavior belong in approved contract.

## 8. Signature contracts

Source verification preserves original raw bytes. Destination signatures need versioned canonicalization and key ID. Timestamp/nonce/message identifier supports replay mitigation where the selected provider contract requires it. Providers may use different HMAC header formats.

## 9. OpenAPI / Swagger strategy

No OpenAPI document exists. After endpoints/auth are approved:
- define schemas, errors, security schemes, pagination, rate-limit headers and examples;
- generate or validate OpenAPI from implementation framework;
- fail CI on breaking changes unless explicitly approved;
- redact real secrets and payloads from examples;
- document at-least-once and duplicate behavior.

## 10. Integration boundaries

Use adapters for inbound signature verification, outbound safe HTTP, KMS/key protection, queue publishing/consumption and telemetry exporters. Domain must not import provider SDKs. Avoid multiplying retries across layers.

## 11. Contract gaps

GAP-001, GAP-003, GAP-004, GAP-006, GAP-009, GAP-012, GAP-013, GAP-014, GAP-016, GAP-018 and GAP-019 affect API shape or behavior. API is not implementation-ready until related decisions are resolved and OpenAPI is created under T-045/T-046.

## 12. Related documents

- [Requirements](01-requirements-and-architecture-drivers.md)
- [Security](11-security-and-privacy-architecture.md)
- [Runtime flows](06-runtime-and-event-flows.md)
