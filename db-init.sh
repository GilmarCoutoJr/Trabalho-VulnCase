#!/bin/bash

set -e

# Valida o formato da senha utilizada nas migrações
if [[ ! "$MIGRATION_PASSWORD" =~ ^[a-f0-9]{64}$ ]]; then
    echo 'MIGRATION_PASSWORD inválida'
    exit 1
fi

# Configura os usuários e privilégios do banco de dados
mysql -uroot -p"$MYSQL_ROOT_PASSWORD" <<SQL

-- Criação do usuário responsável pelas migrações
CREATE USER 'vulncase_migrate'@'%'
    IDENTIFIED BY '$MIGRATION_PASSWORD';

GRANT ALL PRIVILEGES ON vulncase.*
    TO 'vulncase_migrate'@'%';

-- Remoção dos privilégios originais do usuário da aplicação
REVOKE ALL PRIVILEGES, GRANT OPTION
    FROM 'vulncase'@'%';

-- Concessão apenas dos privilégios necessários para o CRUD
GRANT SELECT, INSERT, UPDATE, DELETE ON vulncase.*
    TO 'vulncase'@'%';

SQL
