<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import type { ActionData } from './$types';

	let { form }: { form: ActionData } = $props();
</script>

<svelte:head><title>Iniciar sesión — Notecalla</title></svelte:head>

<div class="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-200">
	<h2 class="mb-6 text-xl font-semibold text-gray-900">Iniciar sesión</h2>

	{#if form?.error}
		<p role="alert" class="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
			{form.error}
		</p>
	{/if}

	<!-- novalidate: la validación la hace el servidor y su mensaje se muestra siempre.
	     Firefox no siempre muestra el aviso nativo de minlength y el envío se bloqueaba sin explicación (#17). -->
	<form method="POST" use:enhance novalidate class="space-y-4">
		<div>
			<label for="email" class="mb-1 block text-sm font-medium text-gray-700">Email</label>
			<input
				id="email"
				name="email"
				type="email"
				autocomplete="email"
				defaultValue={form?.email ?? ''}
				required
				class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
			/>
		</div>

		<div>
			<label for="password" class="mb-1 block text-sm font-medium text-gray-700">Contraseña</label>
			<input
				id="password"
				name="password"
				type="password"
				autocomplete="current-password"
				required
				class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
			/>
		</div>

		<button
			type="submit"
			class="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 active:scale-95"
		>
			Entrar
		</button>
	</form>

	<p class="mt-4 text-center text-sm text-gray-500">
		¿Sin cuenta?
		<a href={resolve('/register')} class="font-medium text-indigo-600 hover:underline">Regístrate</a
		>
	</p>
</div>
