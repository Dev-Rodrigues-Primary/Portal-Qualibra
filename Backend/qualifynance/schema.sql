CREATE TABLE IF NOT EXISTS finance_state (
  owner text PRIMARY KEY,
  revision bigint NOT NULL CHECK(revision>0),
  snapshot text NOT NULL
    CHECK(jsonb_typeof(snapshot::jsonb)='object')
);

CREATE TABLE IF NOT EXISTS boleto_requests (
  owner text NOT NULL,
  entry text NOT NULL,
  mode text NOT NULL,
  status text NOT NULL,
  provider_id text,
  url text,
  line text,
  payment_status text,
  invoice_payload text,
  title_number text,
  detail text,
  updated bigint NOT NULL,
  PRIMARY KEY(owner,entry,mode)
);

CREATE UNIQUE INDEX IF NOT EXISTS qf_one_real_boleto
ON boleto_requests(owner,entry)
WHERE mode IN ('production','external');

CREATE TABLE IF NOT EXISTS finance_import (
  target text PRIMARY KEY,
  fingerprint text NOT NULL,
  payload text NOT NULL,
  imported_at text NOT NULL
);

CREATE TABLE IF NOT EXISTS taxhub_charges (
  id text PRIMARY KEY,
  source_id text NOT NULL,
  protocol_key text NOT NULL UNIQUE,
  revision bigint NOT NULL,
  active integer NOT NULL CHECK(active IN (0,1)),
  financial_hash text NOT NULL,
  payload text NOT NULL,
  review text NOT NULL,
  received_at text NOT NULL
);

CREATE TABLE IF NOT EXISTS qf_sessions (
  token_hash text PRIMARY KEY,
  expires_at timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS qf_sessions_expiry
ON qf_sessions(expires_at);