'use server';

import type { NameRecord } from '@/lib/nameRecord';
import { findNames, getAllNamesLite, getNameBySlug } from '@/lib/names';
import { isNakshatra, syllablesForNakshatra } from '@/lib/vedicAstrology';

export interface StarNames {
    /** Names for the birth pada first, then the rest of the nakshatra. */
    items: NameRecord[];
    /** How many names start with this pada's syllable, and how many with any syllable of the nakshatra. */
    padaCount: number;
    total: number;
    /**
     * Names added because the star has very few of its own: they start with the plain spelling of its syllables
     * (Ashlesha's retroflex Ḍi, Ḍu, Ḍe, Ḍo, for example, read as Di, Du, De, Do). Listed after the star's own names.
     */
    soundAlike: number;
}

export interface BoyAndGirlNames {
    boy: StarNames;
    girl: StarNames;
}

const SHOW_EACH = 12;
/** Below this many names of its own, a star's list is topped up with sound-alike names. */
const FEW = 12;

const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/**
 * Boy and girl names that suit a birth nakshatra and pada (unisex names suit both lists). Only the star reaches
 * the server: the birth date, time and city stay in the parent's browser, where the star was worked out.
 */
export async function namesForStar(nakshatra: string, pada: number): Promise<BoyAndGirlNames> {
    const empty: StarNames = { items: [], padaCount: 0, total: 0, soundAlike: 0 };
    if (!isNakshatra(nakshatra) || ![1, 2, 3, 4].includes(pada)) return { boy: empty, girl: empty };

    // A nakshatra has a few hundred names at most, so one large page holds them all
    const { items } = await findNames({ nakshatra }, 1000);
    // The birth pada's sound first, then the star's other syllables
    const syllables = syllablesForNakshatra(nakshatra);
    const sounds = [syllables[pada - 1], ...syllables.filter((_, i) => i !== pada - 1)].map(plain);

    const pick = async (gender: 'Boy' | 'Girl'): Promise<StarNames> => {
        const fits = items.filter((n) => n.gender === gender || n.gender === 'Unisex');
        const exact = fits.filter((n) => n.pada === pada);
        const rest = fits.filter((n) => n.pada !== pada);
        const own = [...exact, ...rest].slice(0, SHOW_EACH);

        let extra: NameRecord[] = [];
        if (fits.length < FEW) {
            const taken = new Set(fits.map((n) => n.slug));
            const lite = (await getAllNamesLite()).filter((n) => !taken.has(n.slug) && (n.gender === gender || n.gender === 'Unisex'));
            const alike = sounds.flatMap((s) => lite.filter((n) => n.name.toLowerCase().startsWith(s)));
            const slugs = [...new Set(alike.map((n) => n.slug))].slice(0, SHOW_EACH - own.length);
            extra = (await Promise.all(slugs.map((s) => getNameBySlug(s)))).filter((r): r is NameRecord => !!r);
        }
        return { items: [...own, ...extra], padaCount: exact.length, total: fits.length, soundAlike: extra.length };
    };
    const [boy, girl] = await Promise.all([pick('Boy'), pick('Girl')]);
    return { boy, girl };
}
