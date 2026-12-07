#!/bin/bash
set -e
[[ "$MIGRATION_PASSWORD" =~ ^[a-f0-9]{64}$ ]] || { echo 'MIGRATION_PASSWORD inválida'; exit 1; }
mysql -uroot -p"$MYSQL_ROOT_PASSWORD" <<SQL
CREATE USER 'vulncase_migrate'@'%' IDENTIFIED BY '$MIGRATION_PASSWORD';
GRANT ALL PRIVILEGES ON vulncase.* TO 'vulncase_migrate'@'%';
REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'vulncase'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON vulncase.* TO 'vulncase'@'%';
SQL
