import { expect, type Page } from '@playwright/test';

export const PASSWORD = 'Segura1234!';

/**
 * Email que no se repite entre tests ni entre navegadores: los proyectos de
 * Playwright (chromium y firefox) se ejecutan en paralelo contra la misma BD.
 */
export function uniqueEmail(prefix: string) {
	return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}@example.com`;
}

/**
 * Como `page.goto`, pero espera a que SvelteKit haya hidratado la página.
 * `goto` termina antes: un `fill` o un `click` anterior a la hidratación puede
 * perderse (handlers `onclick` aún sin enlazar, valores que la hidratación pisa; #11).
 */
export async function gotoHydrated(page: Page, url: string) {
	await page.goto(url);
	await expect(page.locator('html[data-hydrated]')).toBeAttached();
}

/** Registra una cuenta nueva y espera a llegar a /study. */
export async function register(page: Page, email: string, password = PASSWORD) {
	await gotoHydrated(page, '/register');
	await page.getByLabel('Email').fill(email);
	await page.getByLabel('Contraseña').first().fill(password);
	await page.getByLabel('Repetir contraseña').fill(password);
	await page.getByRole('button', { name: 'Crear cuenta' }).click();
	await expect(page).toHaveURL('/study');
}
