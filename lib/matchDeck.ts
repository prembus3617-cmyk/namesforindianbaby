/**
 * Baby Name Match deck. Both partners must see the same names in the same order, so the deck is built from a short
 * seed that travels in the share link. Likes travel as positions in the deck ("3.7.12"), which keeps links short.
 */
import type { NameLite } from './names';

export const DECK_SIZE = 40;
export const MATCH_GENDERS = { boy: 'Boy', girl: 'Girl', any: null } as const;
export type MatchGender = keyof typeof MATCH_GENDERS;

export type DeckCard = Pick<NameLite, 'slug' | 'name' | 'gender' | 'meaning' | 'origin'>;

export const isSeed = (s: unknown): s is string => typeof s === 'string' && /^[a-z0-9]{6,16}$/.test(s);
export const isMatchGender = (g: unknown): g is MatchGender => typeof g === 'string' && g in MATCH_GENDERS;

export function newSeed(): string {
    return crypto.randomUUID().replace(/-/g, '').slice(0, 10);
}

/** mulberry32: a tiny repeatable random-number generator, seeded from a string hash. */
function seededRandom(seed: string) {
    let h = 1779033703 ^ seed.length;
    for (let i = 0; i < seed.length; i++) {
        h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
        h = (h << 13) | (h >>> 19);
    }
    let a = h >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function shuffle<T>(items: T[], rand: () => number): T[] {
    const a = [...items];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

/** The same 40 names for the same seed: about a third well-loved (ranked) names, the rest from the whole list. */
export function buildDeck(all: NameLite[], gender: MatchGender, seed: string): DeckCard[] {
    const want = MATCH_GENDERS[gender];
    const pool = all.filter((n) => !want || n.gender === want || n.gender === 'Unisex');
    const rand = seededRandom(seed);
    const popular = shuffle(pool.filter((n) => n.rank != null), rand).slice(0, 14);
    const rest = shuffle(pool.filter((n) => n.rank == null), rand).slice(0, DECK_SIZE - popular.length);
    return shuffle([...popular, ...rest], rand).map(({ slug, name, gender, meaning, origin }) => ({ slug, name, gender, meaning, origin }));
}

/** "3.7.12" → [3, 7, 12], dropping anything that isn't a valid position. */
export function parseLikes(raw: unknown, deckLength: number): number[] | null {
    if (typeof raw !== 'string') return null;
    if (raw === '' || raw === '-') return [];
    const nums = raw.split('.').map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < deckLength);
    return [...new Set(nums)];
}

export const formatLikes = (likes: number[]) => (likes.length ? likes.join('.') : '-');
