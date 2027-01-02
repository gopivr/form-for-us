# Deletes all databases and logins of this app, and leaves it with an empty
# database, as the platform had created it. Safe to run again.
set -euo pipefail

psql -v ON_ERROR_STOP=1 -v "app=$APP" <<'SQL'
-- The logins that this app has created: it is their administrator.
CREATE TEMP TABLE logins AS
SELECT DISTINCT r.rolname
FROM pg_auth_members m JOIN pg_roles r ON r.oid = m.roleid
WHERE m.admin_option AND pg_get_userbyid(m.member) = CURRENT_USER;

SELECT format('DROP DATABASE %I WITH (FORCE)', datname)
FROM pg_database
WHERE pg_get_userbyid(datdba) = CURRENT_USER OR pg_get_userbyid(datdba) IN (SELECT rolname FROM logins) \gexec

SELECT format('DROP ROLE %I', rolname) FROM logins \gexec

CREATE DATABASE :"app" TEMPLATE template0;
SQL
