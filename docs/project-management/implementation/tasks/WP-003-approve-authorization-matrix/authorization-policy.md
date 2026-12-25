# WP-003 — Authorization policy

Status — Accepted. Product Owner and Security Owner explicitly approved the matrix, tenant isolation and escalation controls in the conversation.

## Human roles

| Resource and action | Owner | Admin | Developer | Viewer |
|---|---|---|---|---|
| Organization read | Yes | Yes | Yes | Yes |
| Organization delete or transfer | Yes | No | No | No |
| Membership read | Yes | Yes | No | No |
| Membership manage | Yes | Non-owner only | No | No |
| Project read | Yes | Yes | Yes | Yes |
| Project create/update | Yes | Yes | Yes | No |
| Source, Destination, Rule read | Yes | Yes | Yes | Yes |
| Source, Destination, Rule write | Yes | Yes | Yes | No |
| API key create/revoke | Yes | Yes | Project scope only | No |
| Event, Delivery, Attempt read | Yes | Yes | Yes | Yes |
| Replay single/batch | Yes | Yes | Yes | No |
| Audit read | Yes | Yes | No | No |

Only Viewer read-only and role names are source-derived. The remaining grants were approved through WP-003. Unlisted actions are denied. Membership management cannot alter the actor's own role. Only Owners may grant or remove Owner status. Serialize Owner mutations to retain at least one active Owner.

## Scope and enforcement

Organization is the tenant boundary. Project is a child scope. Resolve the actor from authenticated membership or a verified API key. Load resources with organization and project constraints. Deny mismatched ownership on reads and writes. Recheck permissions inside mutation transactions.

Machine credentials require explicit organization, project and action scopes. They cannot manage memberships or elevate their own permissions. Grant only explicitly scoped actions. Revoked keys fail authentication.

Background jobs carry resource IDs and correlation metadata. Reload authoritative ownership from storage and validate relationships. Replay requires a currently authorized actor and records actor, scope and selected records in audit history. Reject forged tenant context and revoked authorization.

## Review

Cross-tenant requests must be denied for every action. Concurrent Owner removals must leave at least one Owner. Test all matrix cells, self-elevation, credential scope and forged job IDs in the authorized implementation tasks.
