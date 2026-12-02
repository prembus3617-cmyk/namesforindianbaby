/**
 * Server-side data access for names. Uses MongoDB when MONGODB_URI is set; otherwise falls back to
 * data/names.json (prepared with the same rules), so the pages work before the database is set up.
 * Only import this from server components, route handlers or scripts.
 */
import namesJson from '@/data/names.json';
import { connectToDatabase, hasDatabase } from '@/lib/mongodb';
import { GENDERS, prepareNameRecord, type Gender, type NameInput, type NameRecord } from '@/lib/nameRecord';
import { normalizeNakshatra, normalizeRashi, type Nakshatra, type Rashi } from '@/lib/vedicAstrology';

export const PAGE_SIZE = 48;

export interface NameFilters {
    q?: string;
    gender?: Gender;
    rashi?: Rashi;
    nakshatra?: Nakshatra;
    letter?: string;
    page?: number;
}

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
    return {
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

function matchesQuery(n: NameRecord, q: string) {
    const s = q.toLowerCase();
    return n.name.toLowerCase().includes(s) || n.meaning.toLowerCase().includes(s) || n.origin.toLowerCase().includes(s);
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

export async function findNames(filters: NameFilters, pageSize = PAGE_SIZE): Promise<NameResults> {
    const page = filters.page ?? 1;

    if (!hasDatabase()) {
        const all = jsonNames().filter((n) =>
            (!filters.gender || n.gender === filters.gender) &&
            (!filters.rashi || n.rashi === filters.rashi) &&
            (!filters.nakshatra || n.nakshatra === filters.nakshatra) &&
            (!filters.letter || n.letter === filters.letter) &&
            (!filters.q || matchesQuery(n, filters.q)));
        const pages = Math.max(1, Math.ceil(all.length / pageSize));
        return { items: all.slice((page - 1) * pageSize, page * pageSize), total: all.length, page, pages };
    }

    await connectToDatabase();
    const { NameModel } = await import('@/models/Name');
    const query: Record<string, unknown> = {};
    if (filters.gender) query.gender = filters.gender;
    if (filters.rashi) query.rashi = filters.rashi;
    if (filters.nakshatra) query.nakshatra = filters.nakshatra;
    if (filters.letter) query.letter = filters.letter;
    if (filters.q) {
        const rx = new RegExp(escapeRegex(filters.q), 'i');
        query.$or = [{ name: rx }, { meaning: rx }, { origin: rx }];
    }
    const [docs, total] = await Promise.all([
        NameModel.find(query).sort({ rank: 1, name: 1 }).skip((page - 1) * pageSize).limit(pageSize).lean(),
        NameModel.countDocuments(query),
    ]);
    return { items: (docs as unknown[]).map((d) => clean(d as Record<string, unknown>)), total, page, pages: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getNameBySlug(slug: string): Promise<NameRecord | null> {
    const s = String(slug).toLowerCase();
    if (!hasDatabase()) return jsonNames().find((n) => n.slug === s) ?? null;
    await connectToDatabase();
    const { NameModel } = await import('@/models/Name');
    const doc = await NameModel.findOne({ slug: s }).lean();
    return doc ? clean(doc as unknown as Record<string, unknown>) : null;
}
