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

const SHOW = 24;

/**
 * Names that suit a birth nakshatra and pada. Only the star reaches the server: the birth date and time stay in
 * the parent's browser, where the star was worked out.
 */
export async function namesForStar(nakshatra: string, pada: number, gender: string): Promise<StarNames> {
    if (!isNakshatra(nakshatra) || ![1, 2, 3, 4].includes(pada)) return { items: [], padaCount: 0, total: 0 };
    const wanted = gender === 'Boy' || gender === 'Girl' ? gender : null;

    // A nakshatra has a few hundred names at most, so one large page holds them all
    const { items } = await findNames({ nakshatra }, 1000);
    const fits = items.filter((n) => !wanted || n.gender === wanted || n.gender === 'Unisex');
    const exact = fits.filter((n) => n.pada === pada);
    const rest = fits.filter((n) => n.pada !== pada);
    return { items: [...exact, ...rest].slice(0, SHOW), padaCount: exact.length, total: fits.length };
}
