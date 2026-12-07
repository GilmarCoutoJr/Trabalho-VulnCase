#!/bin/bash

set -eu

# Restringe as permissões dos arquivos criados
umask 077

# Impede a sobrescrita de credenciais existentes
if [ -e .env ]; then
    echo '.env já existe; não alterado'
    exit 1
fi

# Gera as credenciais e cria o arquivo de ambiente
printf 'HOST_PORT=3002\nMYSQL_ROOT_PASSWORD=%s\nMYSQL_PASSWORD=%s\nMIGRATION_PASSWORD=%s\nSESSION_SECRET=%s\n' \
    "$(openssl rand -hex 32)" \
    "$(openssl rand -hex 32)" \
    "$(openssl rand -hex 32)" \
    "$(openssl rand -hex 32)" \
    > .env
