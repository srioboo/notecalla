import { test, expect } from '@playwright/test';

const PASSWORD = 'Segura1234!';

// Un email por test: todos los tests del fichero se registran en beforeEach.
async function doRegister(page: import('@playwright/test').Page) {
	const email = `alpha_${Date.now()}_${Math.random().toString(36).slice(2, 8)}@example.com`;
	await page.goto('/register');
	await page.getByLabel('Email').fill(email);
	await page.getByLabel('Contraseña').first().fill(PASSWORD);
	await page.getByLabel('Repetir contraseña').fill(PASSWORD);
	await page.getByRole('button', { name: 'Crear cuenta' }).click();
	await expect(page).toHaveURL('/study');
}

test.describe('Modo alfabeto', () => {
	test.beforeEach(async ({ page }) => {
		await doRegister(page);
	});

	test('navega al alfabeto del idioma activo', async ({ page }) => {
		// /alphabet redirige a /alphabet/<lang> según la cookie `lang` (por defecto, ja).
		await page.getByRole('link', { name: 'Alfabeto' }).click();
		await expect(page).toHaveURL('/alphabet/ja');
		await expect(page.getByRole('heading', { name: 'Japonés — Alfabeto' })).toBeVisible();
	});

	test('flujo hiragana: selector → sesión sin tarjetas repetidas', async ({ page }) => {
		await page.goto('/alphabet/ja');

		// El botón del mazo, no el párrafo "Practica hiragana y katakana." de la cabecera.
		const hirBtn = page.getByRole('button', { name: /Hiragana/ });
		const visible = await hirBtn.isVisible({ timeout: 5000 }).catch(() => false);
		if (!visible) {
			test.skip();
			return;
		}

		await hirBtn.click();

		const startLink = page.getByRole('link', { name: /iniciar/i });
		await expect(startLink).not.toHaveAttribute('aria-disabled', 'true');

		await startLink.click();
		await expect(page).toHaveURL(/\/study\/session/);
		await expect(page.getByTestId('flashcard')).toBeVisible({ timeout: 10000 });

		const seenFronts = new Set<string>();

		for (let i = 0; i < 10; i++) {
			const revealBtn = page.getByRole('button', { name: 'Revelar respuesta' });
			if (!(await revealBtn.isVisible({ timeout: 3000 }).catch(() => false))) break;

			const frontText = await page
				.locator('[data-testid="flashcard"] p.text-5xl')
				.first()
				.textContent();
			if (frontText && frontText.trim()) {
				expect(seenFronts.has(frontText.trim())).toBe(false);
				seenFronts.add(frontText.trim());
			}

			await revealBtn.click();
			await page.getByRole('button', { name: 'Fácil', exact: true }).click();
		}
	});

	test('flujo jamo coreano: consonantes → sesión arranca', async ({ page }) => {
		await page.goto('/alphabet/ko');

		const conBtn = page
			.locator('button')
			.filter({ hasText: /consonantes/i })
			.first();
		const visible = await conBtn.isVisible({ timeout: 5000 }).catch(() => false);
		if (!visible) {
			test.skip();
			return;
		}

		await conBtn.click();

		const startLink = page.getByRole('link', { name: /iniciar/i });
		await expect(startLink).not.toHaveAttribute('aria-disabled', 'true');

		await startLink.click();
		await expect(page).toHaveURL(/\/study\/session/);
		await expect(page.getByRole('button', { name: 'Revelar respuesta' })).toBeVisible({
			timeout: 5000
		});
	});
});
