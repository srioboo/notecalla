# Stage 1: build
FROM node:26-alpine AS builder
WORKDIR /app

COPY package.json bun.lock ./
# La misma versión de Bun que el CI: la del campo packageManager de package.json.
RUN npm install -g "bun@$(node -p "require('./package.json').packageManager.split('@')[1]")"
RUN bun install --frozen-lockfile

COPY . .
# db/index.ts exige DATABASE_URL al importarse y el build de SvelteKit lo importa;
# el cliente no conecta hasta la primera consulta, asi que basta una URL ficticia.
RUN DATABASE_URL=postgresql://build:build@localhost:5432/build bun run build
# Migraciones y seed compilados a JS para node (el runtime no tiene bun ni drizzle-kit).
RUN bun build src/lib/server/db/migrate.ts src/lib/server/db/seed.ts --target=node --outdir=dist-db

# Stage 2: runtime
FROM node:26-alpine
WORKDIR /app

COPY --from=builder /app/build ./build
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist-db ./dist-db
COPY --from=builder /app/drizzle ./drizzle
COPY package.json docker-entrypoint.sh ./

EXPOSE 3000
ENV NODE_ENV=production

# Aplica migraciones y el seed inicial (solo si no hay mazos del sistema) y arranca.
ENTRYPOINT ["/bin/sh", "./docker-entrypoint.sh"]
CMD ["node", "build"]
