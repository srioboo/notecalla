#!/bin/sh
# Antes de arrancar la app: migraciones pendientes y seed inicial.
# SKIP_DB_SETUP=true para saltarlo (p. ej. si las migraciones se lanzan aparte).
set -e

if [ "${SKIP_DB_SETUP:-false}" != "true" ]; then
	node dist-db/migrate.js
	node dist-db/seed.js
fi

exec "$@"
