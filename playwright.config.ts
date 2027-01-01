import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	webServer: {
		command: 'bun run build && bun run preview',
		port: 4173,
		reuseExistingServer: !process.env.CI
	},
	testMatch: '**/*.e2e.{ts,js}',
	// Solo para los tests que fallan: quedan en test-results/ (el CI lo sube como artifact).
	use: { screenshot: 'only-on-failure', trace: 'retain-on-failure' },
	projects: [
		{
			name: 'chromium',
			use: { ...devices['Desktop Chrome'] }
		},
		// Firefox valida y muestra los formularios de forma distinta (#17).
		{
			name: 'firefox',
			use: { ...devices['Desktop Firefox'] }
		}
	],
	reporter: process.env.CI ? 'github' : 'list'
});
