/**
 * Server-side data access for names. Uses MongoDB when MONGODB_URI is set; otherwise falls back to
 * data/names.json (prepared with the same rules), so the pages work before the database is set up.
 * Only import this from server components, route handlers or scripts.
 */
import { unstable_cache } from 'next/cache';
import { cache } from 'react';
import namesJson from '@/data/names.json';
import { countExtraFilters, type NameFilters } from '@/lib/exploreUrls';
import { facetsFor, isRegion, isReligion, isRoot, isTheme, type NameFacetValues } from '@/lib/nameFacets';
import { connectToDatabase, hasDatabase } from '@/lib/mongodb';
import { GENDERS, prepareNameRecord, type NameInput, type NameRecord } from '@/lib/nameRecord';
import { normalizeNakshatra, normalizeRashi } from '@/lib/vedicAstrology';

export type { NameFilters };

export const PAGE_SIZE = 48;

/**
 * How long query results stay cached across requests (seconds). Pages are also cached by the routes themselves, so a
 * name edited in MongoDB appears within a day; call revalidateTag(NAMES_CACHE_TAG) to show it sooner.
 */
const CACHE_SECONDS = 86400;
export const NAMES_CACHE_TAG = 'names';

export interface NameResults {
    items: NameRecord[];
    total: number;
    page: number;
    pages: number;
}

type RawParams = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;

/** Turns URL search params into safe, validated filters (unknown values are dropped). */
export function parseNameFilters(params: RawParams): NameFilters {
    const gender = first(params.gender);
    const letter = first(params.letter);
    const page = Number(first(params.page));
    const int = (v: string | undefined, min: number, max: number) => {
        const n = Number(v);
        return Number.isInteger(n) && n >= min && n <= max ? n : undefined;
    };
    const sound = first(params.sound)?.toLowerCase().replace(/[^a-z]/g, '').slice(0, 5);
    return {
        num: int(first(params.num), 1, 9),
        religion: isReligion(first(params.religion)) ? (first(params.religion) as NameFilters['religion']) : undefined,
        region: isRegion(first(params.region)) ? (first(params.region) as NameFilters['region']) : undefined,
        root: isRoot(first(params.root)) ? (first(params.root) as NameFilters['root']) : undefined,
        theme: isTheme(first(params.theme)) ? (first(params.theme) as NameFilters['theme']) : undefined,
        sound: sound || undefined,
        minLen: int(first(params.minLen), 2, 15),
        maxLen: int(first(params.maxLen), 2, 15),
        sort: first(params.sort) === 'az' ? 'az' : undefined,
        q: first(params.q)?.slice(0, 60),
        gender: GENDERS.find((g) => g.toLowerCase() === gender?.toLowerCase()),
        rashi: normalizeRashi(first(params.rashi)) ?? undefined,
        nakshatra: normalizeNakshatra(first(params.nakshatra)) ?? undefined,
        letter: letter && /^[a-z]$/i.test(letter) ? letter.toUpperCase() : undefined,
        page: Number.isInteger(page) && page > 1 ? page : 1,
    };
}

// ------------------------------------------------------------------ JSON fallback

let jsonCache: NameRecord[] | null = null;
function jsonNames(): NameRecord[] {
    if (!jsonCache) {
        jsonCache = (namesJson as unknown as NameInput[]).map(prepareNameRecord)
            .sort((a, b) => (a.rank ?? 9999) - (b.rank ?? 9999) || a.name.localeCompare(b.name));
    }
    return jsonCache;
}

/**
 * Boy and Girl include unisex names (parents choosing for a boy want Harpreet too); Unisex means unisex only.
 * Every list, count and filter goes through this, so they always agree.
 */
export function genderMatches(nameGender: string, wanted: string | undefined): boolean {
    return !wanted || nameGender === wanted || (wanted !== 'Unisex' && nameGender === 'Unisex');
}

/**
 * How well a name matches a search, lower is better, or -1 for no match: the name itself, then names starting with
 * the search, then names containing it, then a word in the meaning or origin. Meanings only match at the start of
 * a word, so "son" finds "son of Rama" but not "person" or "season".
 */
export function queryScore(n: Pick<NameRecord, 'name' | 'meaning' | 'origin'>, q: string): number {
    const s = q.trim().toLowerCase();
    if (!s) return 0;
    const name = n.name.toLowerCase();
    if (name === s) return 0;
    if (name.startsWith(s)) return 1;
    if (name.includes(s)) return 2;
    const word = new RegExp(`(^|[^a-z])${escapeRegex(s)}`, 'i');
    if (word.test(n.meaning)) return 3;
    if (word.test(n.origin)) return 4;
    return -1;
}

// ------------------------------------------------------------------ MongoDB helpers

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Strips Mongo-only fields so records can be passed to client components. */
function clean<T extends Record<string, unknown>>(doc: T): NameRecord {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { _id, __v, createdAt, updatedAt, ...rest } = doc;
    return rest as unknown as NameRecord;
}

// ------------------------------------------------------------------ public API

async function findNamesUncached(filters: NameFilters, pageSize = PAGE_SIZE): Promise<NameResults> {
    const page = filters.page ?? 1;

    // The extra filters work on the in-memory index, which has the derived region, religion, theme and numerology.
    // Searches use it too, so the best matches can come first (the index is already most popular first).
    if (countExtraFilters(filters) > 0 || filters.q) {
        const hits = (await getNameIndex()).filter((n) => indexMatches(n, filters));
        if (filters.sort === 'az') hits.sort((a, b) => a.name.localeCompare(b.name));
        else if (filters.q) {
            const score = new Map(hits.map((n) => [n.slug, queryScore(n, filters.q!)]));
            hits.sort((a, b) => score.get(a.slug)! - score.get(b.slug)!); // stable: ties keep popularity order
        }
        const pages = Math.max(1, Math.ceil(hits.length / pageSize));
        const slice = hits.slice((page - 1) * pageSize, page * pageSize);
        const items = (await Promise.all(slice.map((n) => getNameBySlug(n.slug)))).filter((r): r is NameRecord => !!r);
        return { items, total: hits.length, page, pages };
    }

    if (!hasDatabase()) {
        const all = jsonNames().filter((n) =>
            genderMatches(n.gender, filters.gender) &&
            (!filters.rashi || n.rashi === filters.rashi) &&
            (!filters.nakshatra || n.nakshatra === filters.nakshatra) &&
            (!filters.letter || n.letter === filters.letter));
        const pages = Math.max(1, Math.ceil(all.length / pageSize));
        return { items: all.slice((page - 1) * pageSize, page * pageSize), total: all.length, page, pages };
    }

    await connectToDatabase();
    const { NameModel } = await import('@/models/Name');
    const query: Record<string, unknown> = {};
    if (filters.gender) query.gender = filters.gender === 'Unisex' ? 'Unisex' : { $in: [filters.gender, 'Unisex'] };
    if (filters.rashi) query.rashi = filters.rashi;
    if (filters.nakshatra) query.nakshatra = filters.nakshatra;
    if (filters.letter) query.letter = filters.letter;
    // MongoDB sorts missing values first, which would put the ~4,700 unranked names ahead of the ranked ones.
    // Sort on rank with "no rank" treated as last, matching the JSON fallback above.
    const [docs, total] = await Promise.all([
        NameModel.aggregate([
            { $match: query },
            { $addFields: { _rankSort: { $ifNull: ['$rank', 9999] } } },
            { $sort: { _rankSort: 1, name: 1 } },
            { $skip: (page - 1) * pageSize },
            { $limit: pageSize },
            { $project: { _rankSort: 0 } },
        ]),
        NameModel.countDocuments(query),
    ]);
    return { items: (docs as unknown[]).map((d) => clean(d as Record<string, unknown>)), total, page, pages: Math.max(1, Math.ceil(total / pageSize)) };
}

async function getNameBySlugUncached(slug: string): Promise<NameRecord | null> {
    const s = String(slug).toLowerCase();
    if (!hasDatabase()) return jsonNames().find((n) => n.slug === s) ?? null;
    await connectToDatabase();
    const { NameModel } = await import('@/models/Name');
    const doc = await NameModel.findOne({ slug: s }).lean();
    return doc ? clean(doc as unknown as Record<string, unknown>) : null;
}

/** One page of names matching the filters. Cached across requests for a day (the cache key includes the filters). */
export const findNames = unstable_cache(findNamesUncached, ['findNames-v1'], {
    revalidate: CACHE_SECONDS,
    tags: [NAMES_CACHE_TAG],
});

/**
 * One name by its slug. Cached across requests, and React's cache() makes the page and its generateMetadata share a
 * single lookup within one render.
 */
export const getNameBySlug = cache(
    unstable_cache(getNameBySlugUncached, ['getNameBySlug-v1'], { revalidate: CACHE_SECONDS, tags: [NAMES_CACHE_TAG] }),
);

export interface NameSitemapEntry {
    slug: string;
    /** When the record last changed in MongoDB. Missing for the JSON fallback, which has no real dates. */
    updatedAt?: Date;
}

/**
 * Every name's slug and last-change date, for the sitemap. Reads only those two fields, so it stays light even with
 * thousands of names.
 */
export async function getNameSitemapEntries(): Promise<NameSitemapEntry[]> {
    if (!hasDatabase()) return jsonNames().map((n) => ({ slug: n.slug }));
    await connectToDatabase();
    const { NameModel } = await import('@/models/Name');
    const docs = await NameModel.find({}, { slug: 1, updatedAt: 1, _id: 0 }).sort({ slug: 1 }).lean();
    return (docs as unknown as { slug: string; updatedAt?: Date | string }[]).map((d) => ({
        slug: d.slug,
        updatedAt: d.updatedAt ? new Date(d.updatedAt) : undefined,
    }));
}

/** How many names start with each letter (only letters that have names), e.g. { A: 512, B: 140, ... }. */
export const getLetterCounts = unstable_cache(getLetterCountsUncached, ['getLetterCounts-v1'], {
    revalidate: CACHE_SECONDS,
    tags: [NAMES_CACHE_TAG],
});

async function getLetterCountsUncached(): Promise<Record<string, number>> {
    const counts: Record<string, number> = {};
    if (!hasDatabase()) {
        for (const n of jsonNames()) counts[n.letter] = (counts[n.letter] ?? 0) + 1;
    } else {
        await connectToDatabase();
        const { NameModel } = await import('@/models/Name');
        const rows = await NameModel.aggregate<{ _id: string; n: number }>([{ $group: { _id: '$letter', n: { $sum: 1 } } }]);
        for (const r of rows) counts[r._id] = r.n;
    }
    return Object.fromEntries(Object.entries(counts).filter(([l]) => /^[A-Z]$/.test(l)).sort(([a], [b]) => a.localeCompare(b)));
}

/** Name counts for each gender combined with a letter, rashi or nakshatra, keyed like "Boy|letter|A". */
export const getGenderFacetCounts = unstable_cache(getGenderFacetCountsUncached, ['getGenderFacetCounts-v1'], {
    revalidate: CACHE_SECONDS,
    tags: [NAMES_CACHE_TAG],
});

async function getGenderFacetCountsUncached(): Promise<Record<string, number>> {
    const counts = await countByGender();
    // Unisex names appear in the boy and girl lists too (see genderMatches), so count them there as well
    for (const [key, n] of Object.entries(counts)) {
        if (!key.startsWith('Unisex|')) continue;
        const rest = key.slice('Unisex'.length);
        counts[`Boy${rest}`] = (counts[`Boy${rest}`] ?? 0) + n;
        counts[`Girl${rest}`] = (counts[`Girl${rest}`] ?? 0) + n;
    }
    return counts;
}

async function countByGender(): Promise<Record<string, number>> {
    const counts: Record<string, number> = {};
    const add = (key: string, n = 1) => { counts[key] = (counts[key] ?? 0) + n; };
    if (!hasDatabase()) {
        for (const n of jsonNames()) {
            add(`${n.gender}|letter|${n.letter}`);
            if (n.rashi) add(`${n.gender}|rashi|${n.rashi}`);
            if (n.nakshatra) add(`${n.gender}|nakshatra|${n.nakshatra}`);
        }
        return counts;
    }
    await connectToDatabase();
    const { NameModel } = await import('@/models/Name');
    type Row = { _id: { gender: string; v: string | null }; n: number };
    const [facets] = await NameModel.aggregate<{ letter: Row[]; rashi: Row[]; nakshatra: Row[] }>([
        {
            $facet: {
                letter: [{ $group: { _id: { gender: '$gender', v: '$letter' }, n: { $sum: 1 } } }],
                rashi: [{ $group: { _id: { gender: '$gender', v: '$rashi' }, n: { $sum: 1 } } }],
                nakshatra: [{ $group: { _id: { gender: '$gender', v: '$nakshatra' }, n: { $sum: 1 } } }],
            },
        },
    ]);
    for (const kind of ['letter', 'rashi', 'nakshatra'] as const) {
        for (const r of facets?.[kind] ?? []) if (r._id.v) add(`${r._id.gender}|${kind}|${r._id.v}`, r.n);
    }
    return counts;
}

/** The few fields the interactive tools need about every name. Small enough to hold all ~5,000 in memory. */
export interface NameLite {
    slug: string;
    name: string;
    gender: string;
    meaning: string;
    origin: string;
    rank?: number;
    nakshatra: string | null;
}

async function getAllNamesLiteUncached(): Promise<NameLite[]> {
    const pick = (n: NameLite): NameLite => ({
        slug: n.slug, name: n.name, gender: n.gender, meaning: n.meaning, origin: n.origin,
        ...(n.rank != null && { rank: n.rank }), nakshatra: n.nakshatra ?? null,
    });
    if (!hasDatabase()) return jsonNames().map(pick);
    await connectToDatabase();
    const { NameModel } = await import('@/models/Name');
    const docs = await NameModel.find({}, { slug: 1, name: 1, gender: 1, meaning: 1, origin: 1, rank: 1, nakshatra: 1, _id: 0 })
        .sort({ name: 1 }).lean();
    return (docs as unknown as NameLite[]).map(pick)
        .sort((a, b) => (a.rank ?? 9999) - (b.rank ?? 9999) || a.name.localeCompare(b.name));
}

/** Every name, most popular first, for the Match, Blender and Idea Finder tools. Cached for a day. */
export const getAllNamesLite = unstable_cache(getAllNamesLiteUncached, ['getAllNamesLite-v1'], {
    revalidate: CACHE_SECONDS,
    tags: [NAMES_CACHE_TAG],
});

// ------------------------------------------------------------------ index with derived facets

/** One row per name with what the filters, related-name lists and facet counts need. */
export interface NameIndexEntry extends NameFacetValues {
    slug: string;
    name: string;
    gender: string;
    meaning: string;
    origin: string;
    rank?: number;
    rashi: string | null;
    nakshatra: string | null;
    letter: string;
}

type IndexSource = Pick<NameRecord, 'slug' | 'name' | 'gender' | 'meaning' | 'origin' | 'rank' | 'rashi' | 'nakshatra' | 'letter'
    | 'vibe' | 'numerology' | 'regions' | 'religions' | 'newlyAdded'>;

function toIndexEntry(n: IndexSource): NameIndexEntry {
    return {
        slug: n.slug, name: n.name, gender: n.gender, meaning: n.meaning, origin: n.origin,
        ...(n.rank != null && { rank: n.rank }),
        rashi: n.rashi ?? null, nakshatra: n.nakshatra ?? null, letter: n.letter,
        ...facetsFor(n),
    };
}

async function getNameIndexUncached(): Promise<NameIndexEntry[]> {
    if (!hasDatabase()) return jsonNames().map(toIndexEntry);
    await connectToDatabase();
    const { NameModel } = await import('@/models/Name');
    const fields = { slug: 1, name: 1, gender: 1, meaning: 1, origin: 1, rank: 1, rashi: 1, nakshatra: 1, letter: 1, vibe: 1,
        numerology: 1, regions: 1, religions: 1, newlyAdded: 1, _id: 0 };
    const docs = await NameModel.find({}, fields).lean();
    return (docs as unknown as IndexSource[]).map(toIndexEntry)
        .sort((a, b) => (a.rank ?? 9999) - (b.rank ?? 9999) || a.name.localeCompare(b.name));
}

/** Every name with its derived facets, most popular first. Cached for a day. */
export const getNameIndex = unstable_cache(getNameIndexUncached, ['getNameIndex-v1'], {
    revalidate: CACHE_SECONDS,
    tags: [NAMES_CACHE_TAG],
});

export function indexMatches(n: NameIndexEntry, f: NameFilters): boolean {
    const len = n.name.replace(/[^a-z]/gi, '').length;
    return genderMatches(n.gender, f.gender)
        && (!f.rashi || n.rashi === f.rashi)
        && (!f.nakshatra || n.nakshatra === f.nakshatra)
        && (!f.letter || n.letter === f.letter)
        && (!f.q || queryScore(n, f.q) >= 0)
        && (!f.num || n.num === f.num)
        && (!f.religion || n.religion === f.religion)
        && (!f.region || n.region === f.region)
        && (!f.root || n.root === f.root)
        && (!f.theme || (f.theme === 'trending' ? n.trending : n.theme === f.theme))
        && (!f.sound || n.name.toLowerCase().startsWith(f.sound))
        && (!f.minLen || len >= Math.min(f.minLen, f.maxLen ?? f.minLen))
        && (!f.maxLen || len <= Math.max(f.maxLen, f.minLen ?? f.maxLen));
}

/** How many names have each value of each filter, e.g. { 'num|2': 556, 'region|tamil': 321 }, for the filter menus. */
export const getFacetCounts = unstable_cache(async (): Promise<Record<string, number>> => {
    const counts: Record<string, number> = {};
    const add = (k: string) => { counts[k] = (counts[k] ?? 0) + 1; };
    for (const n of await getNameIndex()) {
        if (n.num) add(`num|${n.num}`);
        add(`region|${n.region}`);
        add(`religion|${n.religion}`);
        if (n.root) add(`root|${n.root}`);
        add(`theme|${n.theme}`);
        if (n.trending) add('theme|trending');
        if (n.rashi) add(`rashi|${n.rashi}`);
        if (n.nakshatra) add(`nakshatra|${n.nakshatra}`);
    }
    return counts;
}, ['getFacetCounts-v1'], { revalidate: CACHE_SECONDS, tags: [NAMES_CACHE_TAG] });
