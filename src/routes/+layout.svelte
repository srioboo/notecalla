<script lang="ts">
	import { onMount } from 'svelte';
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';

	let { children } = $props();

	// Marca que la app ya está hidratada: los tests E2E lo esperan antes de
	// interactuar, porque un clic o un texto anterior puede perderse (#11).
	onMount(() => {
		document.documentElement.dataset.hydrated = '';
	});
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>
{@render children()}
