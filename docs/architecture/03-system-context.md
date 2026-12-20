# System Context

| Field | Value |
|---|---|
| Status | Proposed target context |
| View | C4-style System Context |
| Implementation status | No implementation verified |

## 1. Purpose

Webhooks Platform is a multi-tenant service that accepts HTTP webhook events, verifies configured source signatures, records accepted events durably, evaluates customer routing rules and independently delivers events to customer-owned HTTP destinations. It exposes event and delivery history, retry status, DLQ and replay controls.

A 2xx response is meaningful: the Event and its durable dispatch intent have committed. It does not mean that the customer Destination has received or processed the event.

## 2. People and external systems

| Actor / system | Interaction | Trust relationship |
|---|---|---|
| Organization Owner | Manages organization, members and critical settings | Authenticated human; high privilege |
| Admin | Manages allowed resources and views operations per approved RBAC | Authenticated human |
| Developer | Configures Projects, Sources, Destinations and routing per approved RBAC | Authenticated human |
| Viewer | Reads monitoring information without mutation | Authenticated read-only user |
| External Provider | Sends HTTP POST webhook to Source endpoint | Untrusted network caller; source-specific signature may authenticate payload |
| Customer Destination | Receives signed HTTP POST deliveries | Untrusted customer-controlled host; outbound SSRF boundary |
| DNS infrastructure | Resolves customer hostnames | External input; resolution must not be blindly trusted |
| Hosting / DB / Queue / KMS providers | Run infrastructure or protect key material | Infrastructure trust boundary; providers not selected yet |

Provider examples such as payment, source-control or commerce systems are use cases, not prebuilt integrations unless separately delivered.

## 3. Context diagram

~~~mermaid
flowchart LR
  Owner["Organization Owner / Admin"]
  Dev["Developer / Viewer"]
  Provider["External Webhook Provider"]
  Platform["Webhooks Platform"]
  Destination["Customer HTTP Destination"]
  DNS["Public DNS"]
  Infra["Hosting, PostgreSQL, Queue, KMS"]
  Owner -->|"Management HTTPS"| Platform
  Dev -->|"Management HTTPS"| Platform
  Provider -->|"Webhook POST"| Platform
  Platform -->|"Signed HTTP POST"| Destination
  Platform -->|"Resolve host"| DNS
  Platform <-->|"Infrastructure operations"| Infra
~~~

The diagram shows logical interactions. It does not imply that the platform or its providers have already been deployed.

## 4. System responsibilities

The platform owns:
- tenant-aware identity and access checks;
- Source and Destination configuration;
- accepted Event records and receipt metadata;
- durable dispatch intent;
- routing evaluation and per-Destination Delivery lifecycle;
- attempt history, retry and terminal DLQ state;
- replay lineage and audit records;
- API and operational visibility.

The platform does not own:
- business processing inside a customer's Destination;
- exactly-once side effects at the recipient;
- ordering across providers or Destinations;
- arbitrary customer scripts or transformations;
- availability of third-party providers, DNS or customer hosts;
- retention commitments before policy approval.

## 5. Trust boundaries

1. **Public Ingestion:** Requests and headers originate outside the platform. Validate limits, Source identity and optional signature against exact raw bytes.
2. **Management API:** Browser/client is untrusted. Resolve Organization context from authenticated principal and membership; never trust tenant ID supplied by client alone.
3. **Worker to Destination:** URLs and DNS are attacker-influenced. Enforce SSRF controls at connection time and egress network boundary.
4. **Application to data stores:** Secrets and payloads require least privilege, encryption and redaction.
5. **Queue messages:** Treat job payloads as untrusted hints. Reload authoritative state from DB and validate tenant/resource references.
6. **Operations plane:** Logs, metrics, CI secrets and deployment identity are sensitive; no customer payload or credential should be logged by default.

## 6. Explicit exclusions

End-customer portal, non-HTTP delivery, customer code execution, full workflow engine, enterprise SSO, AI routing, multi-region delivery, complex billing, Kafka and full microservices are not assumed in MVP.

## 7. Open context questions

- Which authentication method and session lifecycle are approved for human users?
- Is invitation lifecycle in MVP? It appears in US-06 but is not a detailed FR.
- What is the approved role/action matrix and Project boundary?
- Which provider signature formats are supported first?
- Which Destination protocols/schemes are accepted? The source NFR says TLS-only; HTTP vs HTTPS needs explicit confirmation.
- What regional/data-residency requirements apply?

## 8. Related views

- [Container architecture](04-container-architecture.md)
- [Deployment and infrastructure](15-deployment-and-infrastructure.md)
- [Security architecture](11-security-and-privacy-architecture.md)
- Diagram source: [System Context](diagrams/01-system-context.mmd)
