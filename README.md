# Notecalla

Aplicación web de aprendizaje de idiomas mediante tarjetas de memoria (flashcards) con repaso espaciado (SM-2). Soporta japonés y coreano. Multiusuario, autosuficiente, sin dependencias de servicios externos.

## Stack

- **Framework**: SvelteKit 2 + Svelte 5 (runes mode), TypeScript estricto
- **Styling**: Tailwind CSS v4
- **ORM**: Drizzle ORM
- **Base de datos**: PostgreSQL (Podman/Docker en local, cualquier servidor PG en producción)
- **Auth**: Lucia v3 (email/contraseña)
- **Testing**: Vitest (unit) + Playwright (e2e)
- **Runtime**: Node.js 26 (`adapter-node`)
- **Package manager**: Bun

## Requisitos

- [Bun](https://bun.sh) ≥ 1.0
- [Podman](https://podman.io) o [Docker](https://www.docker.com) (para PostgreSQL local)

## Configuración local

Forma rápida: `./scripts/dev.sh` instala dependencias, crea `.env`, levanta PostgreSQL, aplica migraciones, puebla datos en el primer arranque y lanza `bun dev`. Ver `./scripts/dev.sh --help` para las opciones.

Pasos manuales (lo que hace el script por debajo):

```bash
# 1. Instalar dependencias
bun install

# 2. Copiar variables de entorno
cp .env.example .env

# 3. Levantar PostgreSQL
podman compose up postgres -d   # o: docker compose up postgres -d

# 4. Generar y aplicar migraciones
bun run db:generate
bun run db:migrate

# 5. Poblar datos iniciales (mazos de hiragana, katakana, jamo...)
bun run db:seed

# 6. Servidor de desarrollo
bun dev
```

La app queda disponible en `http://localhost:5173`.

## Variables de entorno

```
DATABASE_URL   # postgresql://user:password@host:5432/db
```

Ver `.env.example` para la plantilla.

## Comandos

```bash
./scripts/dev.sh      # setup + servidor de desarrollo en un paso (--help para opciones)

bun dev               # servidor de desarrollo (localhost:5173)
bun build             # build de producción
bun preview           # previsualizar el build de producción
bun check             # svelte-check + tsc
bun lint              # prettier --check + eslint
bun format            # prettier --write
bun test              # vitest --run (una sola pasada)
bun test:unit         # vitest (watch mode)
bun test:e2e          # playwright test

bun run db:generate   # generar migración desde schema
bun run db:migrate    # aplicar migraciones pendientes
bun run db:push       # push directo al schema (dev)
bun run db:studio     # Drizzle Studio UI
```

## Contenedores (Podman / Docker)

```bash
# Solo base de datos (para desarrollo local)
podman compose up postgres -d   # o: docker compose up postgres -d

# App completa (build + PostgreSQL)
podman compose up --build       # o: docker compose up --build
```

La app completa queda en `http://localhost:3000`.

## Despliegue en producción

La app genera un servidor Node.js estándar en `build/`. Cualquier plataforma que soporte contenedores OCI/Docker o procesos Node.js es compatible: Fly.io, Railway, VPS, etc.

Requisito: proporcionar `DATABASE_URL` apuntando a un servidor PostgreSQL accesible.

### Imagen Docker

Al etiquetar una release (`git tag v1.2.0 && git push origin v1.2.0`) el workflow `docker-publish` publica la imagen en `ghcr.io/srioboo/notecalla` con las etiquetas `1.2.0`, `1.2` y `latest`.

Al arrancar, el contenedor aplica las migraciones pendientes y, si la base de datos no tiene mazos del sistema, carga los datos iniciales (`docker-entrypoint.sh`). Después arranca la app en el puerto 3000.

| Variable          | Uso                                                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`    | Obligatoria. `postgresql://user:password@host:5432/db`                                                              |
| `COOKIE_SECURE`   | `false` si se sirve por HTTP sin TLS (p. ej. en una LAN). Por defecto la cookie de sesión exige HTTPS en producción |
| `PROTOCOL_HEADER` | Detrás de un proxy: `x-forwarded-proto`, para que SvelteKit acepte los formularios (protección CSRF)                |
| `ORIGIN`          | Alternativa a `PROTOCOL_HEADER` con un único dominio fijo: `https://notecalla.example.com`                          |
| `SKIP_DB_SETUP`   | `true` para no ejecutar migraciones ni seed al arrancar                                                             |

## Licencia

MIT
