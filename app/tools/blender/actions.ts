'use server';

import { blendNames, openingSound, syllables } from '@/lib/blend';
import { getAllNamesLite, type NameLite } from '@/lib/names';

export type BlendCard = Pick<NameLite, 'slug' | 'name' | 'gender' | 'meaning'>;
export interface BlendResult {
    /** New blends; `real` is set when the blend is already a name on the site. */
    blends: { text: string; real: BlendCard | null }[];
    /** Real names on the site that carry a sound from each parent. */
    related: BlendCard[];
    error?: string;
}

// Accents are read as the plain letter ("José" → Jose), rather than dropped
const clean = (v: unknown) => (typeof v === 'string'
    ? v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().slice(0, 30)
    : '');
const card = ({ slug, name, gender, meaning }: NameLite): BlendCard => ({ slug, name, gender, meaning });

/**
 * Blends two parents' names. Runs on the server (a POST), so the names never appear in a page address or analytics.
 * Nothing is stored.
 */
export async function blendParents(input: { a: string; b: string; gender: string }): Promise<BlendResult> {
    const a = clean(input.a);
    const b = clean(input.b);
    if (!/[a-z]{2}/i.test(a) || !/[a-z]{2}/i.test(b)) {
        return { blends: [], related: [], error: 'Type both names in English letters, at least two letters each.' };
    }
    if (a.toLowerCase().replace(/[^a-z]/g, '') === b.toLowerCase().replace(/[^a-z]/g, '')) {
        return { blends: [], related: [], error: 'Type two different names: one for each parent.' };
    }
    const gender = ['Boy', 'Girl'].includes(input.gender) ? input.gender : null;
    const fits = (n: NameLite) => !gender || n.gender === gender || n.gender === 'Unisex';

    const all = await getAllNamesLite();
    const byName = new Map(all.map((n) => [n.name.toLowerCase(), n]));

    const blends = blendNames(a, b)
        .map((text) => ({ text, hit: byName.get(text.toLowerCase()) }))
        // A blend that is already a real name for the other gender ("Sunil" when looking for girls) isn't a fit
        .filter(({ hit }) => !hit || fits(hit))
        .map(({ text, hit }) => ({ text, real: hit ? card(hit) : null }));

    // Real names that start with one parent's opening sound and carry the other parent's sound somewhere after it
    // A lone vowel ("A" from Anil) matches almost everything, so use at least the first two letters
    const opening = (s: string) => {
        const o = openingSound(s);
        return o.length >= 2 ? o : s.toLowerCase().replace(/[^a-z]/g, '').slice(0, 2);
    };
    const openA = opening(a);
    const openB = opening(b);
    const lastA = syllables(a).at(-1) ?? '';
    const lastB = syllables(b).at(-1) ?? '';
    const blendSlugs = new Set(blends.map((x) => x.real?.slug).filter(Boolean));
    const parents = new Set([a.toLowerCase(), b.toLowerCase()]);
    const related = all.filter((n) => {
        const s = n.name.toLowerCase();
        if (!fits(n) || parents.has(s) || blendSlugs.has(n.slug)) return false;
        return (s.startsWith(openA) && (s.slice(openA.length).includes(openB) || (lastB.length > 1 && s.endsWith(lastB))))
            || (s.startsWith(openB) && (s.slice(openB.length).includes(openA) || (lastA.length > 1 && s.endsWith(lastA))));
    }).slice(0, 12).map(card);

    return { blends, related };
}
