import { test, expect } from '@playwright/test';
import { gotoHydrated, PASSWORD, register, uniqueEmail } from './helpers';

test.describe('Autenticación', () => {
	test('registro → logout → login', async ({ page }) => {
		const EMAIL = uniqueEmail('test');
		await register(page, EMAIL, PASSWORD);
		// El enlace: el anunciador de rutas de Svelte también contiene "Estudiar — Notecalla".
		await expect(page.getByRole('link', { name: 'Estudiar' })).toBeVisible();

		// Logout
		await page.getByRole('button', { name: 'Salir' }).click();
		await expect(page).toHaveURL('/login');

		// Login
		await page.getByLabel('Email').fill(EMAIL);
		await page.getByLabel('Contraseña').fill(PASSWORD);
		await page.getByRole('button', { name: 'Entrar' }).click();
		await expect(page).toHaveURL('/study');
	});

	test('login con credenciales incorrectas muestra error', async ({ page }) => {
		await gotoHydrated(page, '/login');
		await page.getByLabel('Email').fill('noexiste@example.com');
		await page.getByLabel('Contraseña').fill('claveErronea');
		await page.getByRole('button', { name: 'Entrar' }).click();

		await expect(page).toHaveURL('/login');
		await expect(page.locator('.text-red-700')).toBeVisible();
	});

	// La hidratación pisaba el email escrito antes de que cargara el JS: el
	// navegador bloqueaba el envío (email vacío y required) sin avisar (#11).
	for (const path of ['/register', '/login']) {
		test(`${path}: el email escrito antes de la hidratación no se pierde`, async ({ page }) => {
			let releaseJs!: () => void;
			const jsBlocked = new Promise<void>((resolve) => (releaseJs = resolve));
			await page.route('**/_app/immutable/**/*.js', async (route) => {
				await jsBlocked;
				await route.continue();
			});

			// 'commit': con el JS retenido, el documento no llega a DOMContentLoaded.
			await page.goto(path, { waitUntil: 'commit' });
			await page.getByLabel('Email').fill('antes@example.com');
			releaseJs();

			await expect(page.locator('html[data-hydrated]')).toBeAttached();
			await expect(page.getByLabel('Email')).toHaveValue('antes@example.com');
		});
	}

	// El aviso de la app se ve en cualquier navegador: Firefox no mostraba el de
	// minlength y el formulario no se enviaba sin explicar por qué (#17).
	test('registro con contraseña corta muestra el requisito', async ({ page }) => {
		await gotoHydrated(page, '/register');
		await expect(page.getByText('Mínimo 8 caracteres.')).toBeVisible();

		const email = uniqueEmail('short');
		await page.getByLabel('Email').fill(email);
		await page.getByLabel('Contraseña').first().fill('abc');
		await page.getByLabel('Repetir contraseña').fill('abc');
		await page.getByRole('button', { name: 'Crear cuenta' }).click();

		await expect(page.getByRole('alert')).toHaveText(
			'La contraseña debe tener al menos 8 caracteres.'
		);
		await expect(page).toHaveURL('/register');
		await expect(page.getByLabel('Email')).toHaveValue(email);
	});

	test('login sin rellenar muestra error', async ({ page }) => {
		await gotoHydrated(page, '/login');
		await page.getByRole('button', { name: 'Entrar' }).click();

		await expect(page.getByRole('alert')).toHaveText('Introduce tu email y tu contraseña.');
		await expect(page).toHaveURL('/login');
	});

	test('rutas protegidas redirigen a login sin sesión', async ({ page }) => {
		await page.goto('/study');
		await expect(page).toHaveURL('/login');
	});
});
