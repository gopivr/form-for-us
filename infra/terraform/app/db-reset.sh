# Deletes all databases and logins of this app, and leaves it with an empty
# database, as the platform had created it. Safe to run again.
set -euo pipefail

psql -v ON_ERROR_STOP=1 -v "app=$APP" -v "login=$PGUSER" <<'SQL'
SELECT format('DROP DATABASE %I WITH (FORCE)', datname)
FROM pg_database
WHERE pg_get_userbyid(datdba) = :'login' OR starts_with(pg_get_userbyid(datdba), :'app' || '_') \gexec

SELECT format('DROP ROLE %I', rolname)
FROM pg_roles
WHERE starts_with(rolname, :'app' || '_') AND rolname <> :'login' \gexec

CREATE DATABASE :"app";
SQL
