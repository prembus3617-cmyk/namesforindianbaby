'use server';

import type { NameRecord } from '@/lib/nameRecord';
import { findNames } from '@/lib/names';
import { isNakshatra } from '@/lib/vedicAstrology';

export interface StarNames {
    /** Names for the birth pada first, then the rest of the nakshatra. */
    items: NameRecord[];
    /** How many names start with this pada's syllable, and how many with any syllable of the nakshatra. */
    padaCount: number;
    total: number;
}

export interface BoyAndGirlNames {
    boy: StarNames;
    girl: StarNames;
}

const SHOW_EACH = 12;

/**
 * Boy and girl names that suit a birth nakshatra and pada (unisex names suit both lists). Only the star reaches
 * the server: the birth date, time and city stay in the parent's browser, where the star was worked out.
 */
export async function namesForStar(nakshatra: string, pada: number): Promise<BoyAndGirlNames> {
    const empty: StarNames = { items: [], padaCount: 0, total: 0 };
    if (!isNakshatra(nakshatra) || ![1, 2, 3, 4].includes(pada)) return { boy: empty, girl: empty };

    // A nakshatra has a few hundred names at most, so one large page holds them all
    const { items } = await findNames({ nakshatra }, 1000);
    const pick = (gender: 'Boy' | 'Girl'): StarNames => {
        const fits = items.filter((n) => n.gender === gender || n.gender === 'Unisex');
        const exact = fits.filter((n) => n.pada === pada);
        const rest = fits.filter((n) => n.pada !== pada);
        return { items: [...exact, ...rest].slice(0, SHOW_EACH), padaCount: exact.length, total: fits.length };
    };
    return { boy: pick('Boy'), girl: pick('Girl') };
}
