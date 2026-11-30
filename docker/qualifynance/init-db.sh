#!/bin/sh
set -eu

psql -v ON_ERROR_STOP=1 \
  --username "$POSTGRES_USER" \
  --dbname "$POSTGRES_DB" \
  --set=app_password="$QF_DB_PASSWORD" <<'SQL'

CREATE ROLE qualifynance
  LOGIN
  PASSWORD :'app_password'
  NOSUPERUSER
  NOCREATEDB
  NOCREATEROLE;

ALTER DATABASE qualibra OWNER TO qualifynance;

SQL