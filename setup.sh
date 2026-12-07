#!/bin/bash
set -eu
umask 077
if [ -e .env ]; then echo '.env já existe; não alterado'; exit 1; fi
printf 'HOST_PORT=3002\nMYSQL_ROOT_PASSWORD=%s\nMYSQL_PASSWORD=%s\nMIGRATION_PASSWORD=%s\nSESSION_SECRET=%s\n' "$(openssl rand -hex 32)" "$(openssl rand -hex 32)" "$(openssl rand -hex 32)" "$(openssl rand -hex 32)" > .env
