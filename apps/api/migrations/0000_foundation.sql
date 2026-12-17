-- Run as app_owner after infra/roles.sql (admin). Only app_user serves requests/jobs.
-- app_owner owns DDL, never grants its role or database CREATE to app_user.
CREATE SCHEMA identity;
CREATE SCHEMA company;
CREATE SCHEMA billing;
CREATE SCHEMA channels;
CREATE SCHEMA conversation;
CREATE SCHEMA knowledge;
CREATE SCHEMA ai;
CREATE SCHEMA crm;
CREATE SCHEMA automation;
CREATE SCHEMA analytics;
CREATE SCHEMA notifications;
CREATE SCHEMA ops;

CREATE TABLE company.companies (
  company_id uuid PRIMARY KEY,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TYPE company.service AS ENUM (
  'website_chat','messenger','instagram','whatsapp','facebook_comment','crm','automation','analytics'
);
CREATE TABLE company.company_services (
  company_id uuid NOT NULL REFERENCES company.companies,
  service company.service NOT NULL,
  enabled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (company_id, service)
);
CREATE TABLE ops.outbox_events (
  company_id uuid NOT NULL REFERENCES company.companies,
  event_id uuid NOT NULL DEFAULT gen_random_uuid(),
  topic text NOT NULL,
  payload jsonb NOT NULL,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (company_id, event_id)
);
CREATE INDEX outbox_pending ON ops.outbox_events (created_at, company_id)
  WHERE published_at IS NULL;
CREATE TABLE ops.inbox_events (
  company_id uuid NOT NULL REFERENCES company.companies,
  event_id uuid NOT NULL,
  consumer text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (company_id, event_id, consumer)
);
CREATE TABLE ops.dead_letter_jobs (
  company_id uuid NOT NULL REFERENCES company.companies,
  event_id uuid NOT NULL,
  attempts integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (company_id, event_id)
);
CREATE TABLE ops.audit_logs (
  company_id uuid NOT NULL REFERENCES company.companies,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  action text NOT NULL,
  actor_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (company_id, id)
);
--> statement-breakpoint
GRANT USAGE ON SCHEMA company, ops TO app_user;
DO $$
DECLARE t regclass;
BEGIN
  FOREACH t IN ARRAY ARRAY['company.companies','company.company_services',
    'ops.outbox_events','ops.inbox_events','ops.dead_letter_jobs','ops.audit_logs']::regclass[]
  LOOP
    EXECUTE format('ALTER TABLE %s ENABLE ROW LEVEL SECURITY',t);
    EXECUTE format('ALTER TABLE %s FORCE ROW LEVEL SECURITY',t);
    EXECUTE format($policy$
      CREATE POLICY tenant ON %s FOR ALL TO app_user
        USING (company_id = nullif(current_setting('app.current_company_id', true), '')::uuid)
        WITH CHECK (company_id = nullif(current_setting('app.current_company_id', true), '')::uuid)
    $policy$,t);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON %s TO app_user',t);
  END LOOP;
END $$;
REVOKE UPDATE, DELETE, TRUNCATE ON ops.audit_logs FROM app_user;
REVOKE UPDATE, DELETE ON ops.inbox_events FROM app_user;
--> statement-breakpoint
-- Platform metadata only. No schema access for app_user. Only the poller
-- receives the random capability needed to discover pending tenant IDs.
CREATE TABLE drizzle.dispatch_auth (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  key_hash bytea NOT NULL
);
CREATE POLICY pending_dispatch ON ops.outbox_events FOR SELECT TO app_owner
  USING (published_at IS NULL);
CREATE FUNCTION ops.pending_tenants(capability text) RETURNS SETOF uuid
LANGUAGE sql SECURITY DEFINER SET search_path = pg_catalog AS $$
  SELECT e.company_id FROM ops.outbox_events e
  WHERE e.published_at IS NULL AND EXISTS (
    SELECT FROM drizzle.dispatch_auth WHERE key_hash=sha256(convert_to(capability,'UTF8'))
  )
  GROUP BY e.company_id ORDER BY min(e.created_at) LIMIT 100
$$;
REVOKE ALL ON FUNCTION ops.pending_tenants(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION ops.pending_tenants(text) TO app_user;
