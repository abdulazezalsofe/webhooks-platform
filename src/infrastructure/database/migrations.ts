import { createHash } from 'node:crypto';
import { Database } from './database.js';

export interface Migration {
  id: string;
  sql: string;
}

// Business schema migrations are added by their owning tasks.
export const migrations: readonly Migration[] = [
  {
    id: '0001_identity_organizations',
    sql: `
      CREATE TABLE users (
        id uuid PRIMARY KEY,
        normalized_email text NOT NULL CONSTRAINT users_email_unique UNIQUE,
        password_hash text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE organizations (
        id uuid PRIMARY KEY,
        name text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE memberships (
        organization_id uuid NOT NULL REFERENCES organizations(id),
        user_id uuid NOT NULL REFERENCES users(id),
        role text NOT NULL CHECK (role IN ('Owner', 'Admin', 'Developer', 'Viewer')),
        PRIMARY KEY (organization_id, user_id)
      );
    `,
  },
  {
    id: '0002_management_sessions',
    sql: `
      CREATE TABLE sessions (
        token_hash text PRIMARY KEY,
        user_id uuid NOT NULL REFERENCES users(id),
        csrf_hash text NOT NULL,
        expires_at timestamptz NOT NULL,
        revoked_at timestamptz
      );
      CREATE INDEX sessions_user_idx ON sessions(user_id);
      CREATE TABLE auth_throttle (
        key text PRIMARY KEY,
        attempts integer NOT NULL,
        expires_at timestamptz NOT NULL
      );
      CREATE INDEX auth_throttle_expiry_idx ON auth_throttle(expires_at);
    `,
  },
  {
    id: '0003_audit_records',
    sql: `
      CREATE TABLE audit_records (
        id uuid PRIMARY KEY,
        organization_id uuid NOT NULL REFERENCES organizations(id),
        actor_id uuid NOT NULL,
        action text NOT NULL,
        resource_id uuid NOT NULL,
        occurred_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX audit_organization_time_idx ON audit_records(organization_id, occurred_at, id);
    `,
  },
  {
    id: '0004_projects_api_keys',
    sql: `
      CREATE TABLE projects (
        id uuid PRIMARY KEY,
        organization_id uuid NOT NULL REFERENCES organizations(id),
        name text NOT NULL,
        status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
        created_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (organization_id, id)
      );
      CREATE TABLE api_keys (
        id uuid PRIMARY KEY,
        organization_id uuid NOT NULL,
        project_id uuid NOT NULL,
        prefix text NOT NULL UNIQUE,
        verifier text NOT NULL,
        scopes text[] NOT NULL,
        revoked_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now(),
        FOREIGN KEY (organization_id, project_id) REFERENCES projects(organization_id, id)
      );
      CREATE INDEX api_keys_project_idx ON api_keys(organization_id, project_id);
    `,
  },
  {
    id: '0005_source_credentials',
    sql: `
      ALTER TABLE audit_records ADD COLUMN actor_type text NOT NULL DEFAULT 'user' CHECK (actor_type IN ('user', 'api_key'));
      CREATE TABLE sources (
        id uuid PRIMARY KEY,
        organization_id uuid NOT NULL,
        project_id uuid NOT NULL,
        public_id text NOT NULL UNIQUE,
        name text NOT NULL,
        signature_required boolean NOT NULL DEFAULT true,
        status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
        created_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (organization_id, id),
        FOREIGN KEY (organization_id, project_id) REFERENCES projects(organization_id, id)
      );
      CREATE TABLE source_secret_versions (
        id uuid PRIMARY KEY,
        organization_id uuid NOT NULL,
        source_id uuid NOT NULL,
        version integer NOT NULL,
        status text NOT NULL CHECK (status IN ('active', 'overlap', 'revoked')),
        valid_until timestamptz,
        ciphertext bytea NOT NULL,
        nonce bytea NOT NULL,
        tag bytea NOT NULL,
        wrapped_key bytea NOT NULL,
        key_ref text NOT NULL,
        algorithm text NOT NULL CHECK (algorithm = 'aes-256-gcm-v1'),
        UNIQUE (source_id, version),
        FOREIGN KEY (organization_id, source_id) REFERENCES sources(organization_id, id)
      );
      CREATE UNIQUE INDEX source_one_active_key ON source_secret_versions(source_id) WHERE status = 'active';
    `,
  },
  {
    id: '0006_event_acceptance',
    sql: `
      ALTER TABLE sources ADD UNIQUE (organization_id, project_id, id);
      ALTER TABLE source_secret_versions ADD UNIQUE (organization_id, source_id, id);
      CREATE TABLE events (
        id uuid PRIMARY KEY, organization_id uuid NOT NULL, project_id uuid NOT NULL,
        source_id uuid NOT NULL, received_at timestamptz NOT NULL,
        provider_event_id text, payload bytea, payload_hash text NOT NULL,
        signature_version_id uuid, created_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (organization_id, id),
        FOREIGN KEY (organization_id, project_id) REFERENCES projects(organization_id, id),
        FOREIGN KEY (organization_id, project_id, source_id) REFERENCES sources(organization_id, project_id, id),
        FOREIGN KEY (organization_id, source_id, signature_version_id) REFERENCES source_secret_versions(organization_id, source_id, id)
      );
      CREATE UNIQUE INDEX event_provider_identity ON events(organization_id, source_id, provider_event_id) WHERE provider_event_id IS NOT NULL;
      CREATE INDEX event_tenant_time ON events(organization_id, received_at DESC, id DESC);
      CREATE TABLE ingress_requests (
        organization_id uuid NOT NULL, source_id uuid NOT NULL, request_key text NOT NULL,
        fingerprint text NOT NULL, event_id uuid NOT NULL, expires_at timestamptz NOT NULL,
        PRIMARY KEY (organization_id, source_id, request_key),
        FOREIGN KEY (organization_id, source_id) REFERENCES sources(organization_id, id),
        FOREIGN KEY (organization_id, event_id) REFERENCES events(organization_id, id)
      );
      CREATE TABLE outbox_messages (
        id uuid PRIMARY KEY, organization_id uuid NOT NULL REFERENCES organizations(id),
        message_type text NOT NULL, schema_version integer NOT NULL DEFAULT 1,
        event_id uuid, delivery_id uuid, available_at timestamptz NOT NULL DEFAULT now(),
        created_at timestamptz NOT NULL DEFAULT now(), published_at timestamptz,
        lease_token uuid, lease_until timestamptz, quarantined_at timestamptz,
        CHECK ((event_id IS NOT NULL)::int + (delivery_id IS NOT NULL)::int = 1),
        FOREIGN KEY (organization_id, event_id) REFERENCES events(organization_id, id)
      );
      CREATE INDEX outbox_due ON outbox_messages(available_at, created_at, id) WHERE published_at IS NULL AND quarantined_at IS NULL;
    `,
  },
  {
    id: '0007_dispatch_reconciliation',
    sql: `
      ALTER TABLE events ADD COLUMN routed_at timestamptz;
      ALTER TABLE outbox_messages ADD COLUMN repair_reason text;
      CREATE INDEX event_unrouted ON events(created_at,id) WHERE routed_at IS NULL;
      CREATE INDEX outbox_event_history ON outbox_messages(event_id,created_at DESC) WHERE event_id IS NOT NULL;
    `,
  },
  {
    id: '0008_destination_versions',
    sql: `
      CREATE TABLE destinations (
        id uuid PRIMARY KEY, organization_id uuid NOT NULL, project_id uuid NOT NULL,
        name text NOT NULL, status text NOT NULL DEFAULT 'active' CHECK(status IN ('active','disabled')),
        current_version_id uuid, created_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE(organization_id,id), UNIQUE(organization_id,project_id,id),
        FOREIGN KEY(organization_id,project_id) REFERENCES projects(organization_id,id)
      );
      CREATE TABLE destination_secret_versions (
        id uuid PRIMARY KEY, organization_id uuid NOT NULL, destination_id uuid NOT NULL,
        status text NOT NULL CHECK(status IN ('active','overlap','revoked')), valid_until timestamptz,
        ciphertext bytea NOT NULL, nonce bytea NOT NULL, tag bytea NOT NULL, wrapped_key bytea NOT NULL,
        key_ref text NOT NULL, algorithm text NOT NULL CHECK(algorithm='aes-256-gcm-v1'),
        UNIQUE(organization_id,destination_id,id),
        FOREIGN KEY(organization_id,destination_id) REFERENCES destinations(organization_id,id)
      );
      CREATE UNIQUE INDEX destination_active_key ON destination_secret_versions(destination_id) WHERE status='active';
      CREATE TABLE destination_versions (
        id uuid PRIMARY KEY, organization_id uuid NOT NULL, destination_id uuid NOT NULL, version integer NOT NULL,
        url text NOT NULL, headers jsonb NOT NULL, connect_timeout_ms integer NOT NULL,
        total_timeout_ms integer NOT NULL, retry_policy jsonb NOT NULL, secret_version_id uuid NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(destination_id,version), UNIQUE(organization_id,destination_id,id),
        FOREIGN KEY(organization_id,destination_id) REFERENCES destinations(organization_id,id),
        FOREIGN KEY(organization_id,destination_id,secret_version_id) REFERENCES destination_secret_versions(organization_id,destination_id,id)
      );
      ALTER TABLE destinations ADD FOREIGN KEY(organization_id,id,current_version_id) REFERENCES destination_versions(organization_id,destination_id,id);
    `,
  },
  {
    id: '0009_routing_rules',
    sql: `
      ALTER TABLE events ADD COLUMN event_type text;
      CREATE TABLE routing_rules (
        id uuid PRIMARY KEY, organization_id uuid NOT NULL, project_id uuid NOT NULL,
        destination_id uuid NOT NULL, event_type text NOT NULL, enabled boolean NOT NULL DEFAULT true,
        created_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE(organization_id,project_id,destination_id,event_type),
        FOREIGN KEY(organization_id,project_id,destination_id) REFERENCES destinations(organization_id,project_id,id)
      );
      CREATE INDEX routing_match ON routing_rules(organization_id,project_id,event_type) WHERE enabled;
    `,
  },
  {
    id: '0010_delivery_fanout',
    sql: `
      ALTER TABLE events ADD UNIQUE(organization_id,project_id,id);
      CREATE TABLE deliveries (
        id uuid PRIMARY KEY, organization_id uuid NOT NULL, project_id uuid NOT NULL,
        event_id uuid NOT NULL, destination_id uuid NOT NULL, config_version_id uuid NOT NULL,
        status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','processing','retry_wait','succeeded','failed_final','dlq')),
        attempt_count integer NOT NULL DEFAULT 0 CHECK(attempt_count>=0), next_attempt_at timestamptz NOT NULL DEFAULT now(),
        lease_token uuid, lease_until timestamptz, replay_of uuid, created_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE(organization_id,id),
        FOREIGN KEY(organization_id,project_id,event_id) REFERENCES events(organization_id,project_id,id),
        FOREIGN KEY(organization_id,project_id,destination_id) REFERENCES destinations(organization_id,project_id,id),
        FOREIGN KEY(organization_id,destination_id,config_version_id) REFERENCES destination_versions(organization_id,destination_id,id),
        FOREIGN KEY(organization_id,replay_of) REFERENCES deliveries(organization_id,id)
      );
      CREATE UNIQUE INDEX original_delivery_identity ON deliveries(organization_id,event_id,destination_id) WHERE replay_of IS NULL;
      ALTER TABLE outbox_messages ADD FOREIGN KEY(organization_id,delivery_id) REFERENCES deliveries(organization_id,id);
      CREATE INDEX delivery_due ON deliveries(next_attempt_at,id) WHERE status IN ('pending','retry_wait');
    `,
  },
  {
    id: '0011_attempt_evidence',
    sql: `
      CREATE TABLE delivery_attempt_evidence (
        organization_id uuid NOT NULL, delivery_id uuid NOT NULL, attempt_no integer NOT NULL CHECK(attempt_no>0),
        stage text NOT NULL CHECK(stage IN ('start','result')), occurred_at timestamptz NOT NULL DEFAULT now(),
        status_code integer, error_class text, latency_ms integer, outcome text,
        PRIMARY KEY(delivery_id,attempt_no,stage),
        FOREIGN KEY(organization_id,delivery_id) REFERENCES deliveries(organization_id,id)
      );
      CREATE FUNCTION reject_attempt_update() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN RAISE EXCEPTION 'Attempt evidence is append only'; END $$;
      CREATE TRIGGER attempt_no_update BEFORE UPDATE ON delivery_attempt_evidence FOR EACH ROW EXECUTE FUNCTION reject_attempt_update();
    `,
  },
  {
    id: '0012_replay_requests',
    sql: `
      CREATE TABLE replay_requests (
        id uuid PRIMARY KEY, organization_id uuid NOT NULL, project_id uuid NOT NULL, actor_id uuid NOT NULL,
        actor_type text NOT NULL CHECK(actor_type IN ('user','api_key')), reason text NOT NULL,
        fingerprint text NOT NULL, kind text NOT NULL CHECK(kind IN ('single','batch')),
        status text NOT NULL DEFAULT 'processing' CHECK(status IN ('processing','completed','cancelled')),
        created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(organization_id,id),
        FOREIGN KEY(organization_id,project_id) REFERENCES projects(organization_id,id)
      );
      CREATE TABLE replay_request_keys (
        organization_id uuid NOT NULL, actor_id uuid NOT NULL, actor_type text NOT NULL, request_key text NOT NULL,
        request_id uuid NOT NULL, expires_at timestamptz NOT NULL,
        PRIMARY KEY(organization_id,actor_id,actor_type,request_key),
        FOREIGN KEY(organization_id,request_id) REFERENCES replay_requests(organization_id,id)
      );
      CREATE TABLE replay_items (
        organization_id uuid NOT NULL, request_id uuid NOT NULL, original_id uuid NOT NULL,
        config_version_id uuid NOT NULL, destination_id uuid NOT NULL, new_delivery_id uuid,
        status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','created','rejected','cancelled')),
        error_code text, PRIMARY KEY(request_id,original_id),
        FOREIGN KEY(organization_id,request_id) REFERENCES replay_requests(organization_id,id),
        FOREIGN KEY(organization_id,original_id) REFERENCES deliveries(organization_id,id),
        FOREIGN KEY(organization_id,new_delivery_id) REFERENCES deliveries(organization_id,id),
        FOREIGN KEY(organization_id,destination_id,config_version_id) REFERENCES destination_versions(organization_id,destination_id,id)
      );
      ALTER TABLE deliveries ADD COLUMN replay_request_id uuid;
      ALTER TABLE deliveries ADD FOREIGN KEY(organization_id,replay_request_id) REFERENCES replay_requests(organization_id,id);
      CREATE UNIQUE INDEX replay_delivery_identity ON deliveries(organization_id,replay_request_id,replay_of) WHERE replay_request_id IS NOT NULL;
      CREATE INDEX replay_rate_window ON replay_requests(organization_id,created_at) WHERE kind='batch';
    `,
  },
];

export async function applyMigrations(
  database: Database,
  plan: readonly Migration[] = migrations,
  schema = 'webhooks_platform',
): Promise<void> {
  if (!/^[a-z][a-z0-9_]{0,62}$/.test(schema))
    throw new Error('Invalid migration schema');
  const ids = plan.map((migration) => migration.id);
  if (
    ids.some(
      (id, index) =>
        !/^\d{4}_[a-z0-9_]+$/.test(id) || (index > 0 && id <= ids[index - 1]),
    )
  ) {
    throw new Error('Invalid migration order');
  }
  const checksums = plan.map((migration) =>
    createHash('sha256').update(migration.sql).digest('hex'),
  );
  await database.transaction(async (client) => {
    // Serialize migration runners for this database until commit or rollback.
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [
      `webhooks_migrations_${schema}`,
    ]);
    await client.query(`CREATE SCHEMA IF NOT EXISTS "${schema}"`);
    await client.query(`SET LOCAL search_path TO "${schema}", pg_catalog`);
    await client.query(
      'CREATE TABLE IF NOT EXISTS schema_migrations (id text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())',
    );
    const applied = await client.query<{ id: string; checksum: string }>(
      'SELECT id, checksum FROM schema_migrations ORDER BY id',
    );
    for (const [index, row] of applied.rows.entries()) {
      if (row.id !== ids[index] || row.checksum !== checksums[index])
        throw new Error('Migration history mismatch');
    }
    for (let index = applied.rows.length; index < plan.length; index++) {
      await client.query(plan[index].sql);
      await client.query(
        'INSERT INTO schema_migrations (id, checksum) VALUES ($1, $2)',
        [ids[index], checksums[index]],
      );
    }
  });
}
