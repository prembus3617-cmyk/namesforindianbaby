/**
 * Name record shape and the one function that fills in derived fields (slug, letter, rashi, nakshatra, pada,
 * startingSyllable). Used by the Mongoose model hook, the seed script and the JSON fallback, so every path
 * produces identical data. No database imports here, so it is safe in client components too.
 */
import { normalizeNakshatra, normalizeRashi, resolveVedicProfile, type AstroSource, type Nakshatra, type Rashi } from './vedicAstrology';

export const ASTRO_FIELDS = ['rashi', 'nakshatra', 'startingSyllable'] as const;
export type AstroField = (typeof ASTRO_FIELDS)[number];

export const GENDERS = ['Boy', 'Girl', 'Unisex'] as const;
export type Gender = (typeof GENDERS)[number];

/** What you write when adding a name. Only name, gender, meaning and origin are required. */
export interface NameInput {
    name: string;
    gender: Gender;
    meaning: string;
    origin: string;
    pronunciation?: string;
    vibe?: string;
    rank?: number;
    similar?: string[];
    symbol?: string;
    newlyAdded?: boolean;
    religions?: string[];
    regions?: string[];
    etymology?: string;
    /** The name in its own script: Devanagari for most Indian names, Gurmukhi for Sikh names, Urdu for Muslim names. */
    script?: string;
    numerology?: number;
    /** Optional overrides: any common spelling works ("Mesh", "Mesha", "Aries"). Leave out to derive. */
    rashi?: string | null;
    nakshatra?: string | null;
    startingSyllable?: string | null;
}

/** A complete record as stored in MongoDB / returned to pages. */
export interface NameRecord extends Omit<NameInput, 'rashi' | 'nakshatra' | 'startingSyllable'> {
    slug: string;
    letter: string;
    rashi: Rashi | null;
    nakshatra: Nakshatra | null;
    pada: 1 | 2 | 3 | 4 | null;
    startingSyllable: string;
    astroSource: AstroSource;
    /** Which of rashi / nakshatra / startingSyllable were set by hand (the rest are calculated). */
    astroOverrides: AstroField[];
}

/** Astro fields the input sets explicitly and validly (an unknown rashi such as "Banana" doesn't count). */
export function explicitAstroFields(input: Pick<NameInput, AstroField>): AstroField[] {
    return ASTRO_FIELDS.filter((f) =>
        f === 'rashi' ? !!normalizeRashi(input.rashi)
            : f === 'nakshatra' ? !!normalizeNakshatra(input.nakshatra)
                : typeof input.startingSyllable === 'string' && input.startingSyllable.trim() !== '');
}

export function toSlug(name: string): string {
    return String(name).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Fills every derived field. Stored rashi/nakshatra/startingSyllable win; missing ones come from the name's sound. */
export function prepareNameRecord(input: NameInput): NameRecord {
    const name = String(input.name ?? '').trim();
    if (!name) throw new Error('Name record is missing "name"');
    const vedic = resolveVedicProfile({ name, rashi: input.rashi, nakshatra: input.nakshatra, startingSyllable: input.startingSyllable });
    return {
        ...input,
        name,
        slug: toSlug(name),
        letter: name.charAt(0).toUpperCase(),
        rashi: vedic.rashi,
        nakshatra: vedic.nakshatra,
        pada: vedic.pada,
        startingSyllable: vedic.startingSyllable,
        astroSource: vedic.source,
        astroOverrides: explicitAstroFields(input),
    };
}
