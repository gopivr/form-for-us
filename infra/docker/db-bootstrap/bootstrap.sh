#!/bin/sh
# Safe to run on every task start: each step only does what is still missing.
set -eu

export PGHOST PGUSER PGPASSWORD PGDATABASE
export PGSSLMODE="${PGSSLMODE:-verify-full}" PGSSLROOTCERT=/usr/local/share/rds.pem

# The login from the platform is not a superuser. Without this setting PostgreSQL 16+
# does not let it create schemas on behalf of the roles it has just created.
export PGOPTIONS="-c createrole_self_grant=set,inherit"

echo "Applying bootstrap changelog"
liquibase \
  --search-path=/workspace \
  --changelog-file=database/master/db.changelog-master.yaml \
  --url="jdbc:postgresql://${PGHOST}:5432/${PGDATABASE}?sslmode=${PGSSLMODE}&sslrootcert=${PGSSLROOTCERT}&options=-c%20createrole_self_grant=set,inherit" \
  --username="${PGUSER}" \
  --password="${PGPASSWORD}" \
  --default-schema-name=public \
  --liquibase-schema-name=public \
  --database-changelog-table-name=fresveg_bootstrap_changelog \
  --database-changelog-lock-table-name=fresveg_bootstrap_changelog_lock \
  update --contexts=bootstrap

echo "Preparing the marketplace database"
psql -v ON_ERROR_STOP=1 -q <<'SQL'
SELECT 'CREATE ROLE fresveg_web LOGIN'
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'fresveg_web') \gexec
GRANT fresveg_web TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;
-- template1, the default, cannot be copied while anything is connected to it.
SELECT 'CREATE DATABASE farmforus_db OWNER fresveg_web TEMPLATE template0'
WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = 'farmforus_db') \gexec
SQL

# ROLE_PW_account sets the password of fresveg_account, and so on.
echo "Setting role passwords"
for role in $(env | sed -n 's/^ROLE_PW_\([a-z_]*\)=.*/\1/p'); do
  psql -v ON_ERROR_STOP=1 -q -v role="fresveg_${role}" <<SQL
\\getenv pw ROLE_PW_${role}
ALTER ROLE :"role" PASSWORD :'pw';
SQL
done
echo "Database bootstrap finished"
