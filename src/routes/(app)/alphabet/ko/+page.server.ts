import { db } from '$lib/server/db/index';
import { decks, languages } from '$lib/server/db/schema';
import { and, eq } from 'drizzle-orm';
import type { PageServerLoad } from './$types';

const ALPHABET_DECK_NAMES = ['Consonantes (자음)', 'Vocales (모음)'];

export const load: PageServerLoad = async () => {
	const alphabetDecks = await db
		.select({ id: decks.id, name: decks.name, description: decks.description })
		.from(decks)
		// languageId es el UUID de la fila de languages: se filtra por su código.
		.innerJoin(languages, eq(decks.languageId, languages.id))
		.where(and(eq(languages.code, 'ko'), eq(decks.isSystem, true)));

	const filtered = alphabetDecks.filter((d) => ALPHABET_DECK_NAMES.includes(d.name));

	return { decks: filtered };
};
