// Aplica las migraciones pendientes de ./drizzle sin drizzle-kit.
// Lo usa el contenedor al arrancar (docker-entrypoint.sh); en desarrollo
// sigue valiendo `bun run db:migrate`.
import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set');

const migrationsFolder = process.env.MIGRATIONS_DIR ?? './drizzle';

const client = postgres(url, { max: 1, onnotice: () => {} });

migrate(drizzle(client), { migrationsFolder })
	.then(async () => {
		console.log('✅ Migraciones aplicadas.');
		await client.end();
	})
	.catch(async (e) => {
		console.error(e);
		await client.end();
		process.exit(1);
	});
