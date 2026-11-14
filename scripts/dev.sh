#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

SKIP_DB=false

usage() {
	cat <<'EOF'
Uso: ./scripts/dev.sh [opciones]

Levanta notecalla en modo desarrollo sin tener que seguir los pasos
manuales del README: instala dependencias si faltan, crea .env si no
existe, levanta Postgres (Podman o Docker), aplica migraciones, puebla
datos iniciales en el primer arranque, y finalmente lanza `bun dev`.

Opciones:
  --skip-db     No gestiona el contenedor de Postgres (útil si ya lo
                tienes corriendo por tu cuenta). El resto del flujo
                (dependencias, .env, migraciones, bun dev) se ejecuta igual.
  -h, --help    Muestra esta ayuda.
EOF
}

for arg in "$@"; do
	case "$arg" in
		-h | --help)
			usage
			exit 0
			;;
		--skip-db)
			SKIP_DB=true
			;;
		*)
			echo "Opción desconocida: $arg" >&2
			usage >&2
			exit 1
			;;
	esac
done

FIRST_RUN=false

if [ ! -d node_modules ]; then
	echo "==> Instalando dependencias…"
	bun install
fi

if [ ! -f .env ]; then
	echo "==> Creando .env a partir de .env.example…"
	cp .env.example .env
	FIRST_RUN=true
fi

if [ "$SKIP_DB" = false ]; then
	if command -v podman >/dev/null 2>&1; then
		ENGINE=podman
	elif command -v docker >/dev/null 2>&1; then
		ENGINE=docker
	else
		echo "No se ha encontrado ni podman ni docker en el PATH." >&2
		echo "Instala uno de los dos, o usa --skip-db si ya gestionas Postgres por tu cuenta." >&2
		exit 1
	fi

	echo "==> Levantando Postgres con ${ENGINE}…"
	"$ENGINE" compose up postgres -d

	echo "==> Esperando a que Postgres esté listo…"
	ready=false
	for _ in $(seq 1 30); do
		container_id="$("$ENGINE" compose ps -q postgres 2>/dev/null || true)"
		status="$("$ENGINE" inspect --format '{{.State.Health.Status}}' "$container_id" 2>/dev/null || true)"
		if [ "$status" = "healthy" ]; then
			ready=true
			break
		fi
		sleep 1
	done

	if [ "$ready" != true ]; then
		echo "Postgres no respondió a tiempo." >&2
		echo "Revisa los logs con: $ENGINE compose logs postgres" >&2
		exit 1
	fi
fi

echo "==> Aplicando migraciones…"
bun run db:migrate

if [ "$FIRST_RUN" = true ]; then
	echo "==> Poblando datos iniciales…"
	bun run db:seed
fi

echo "==> Arrancando servidor de desarrollo…"
exec bun dev
