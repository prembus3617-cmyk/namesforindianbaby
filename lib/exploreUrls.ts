/**
 * Clean, crawlable URLs for browsing names, shared by every link, the filter controls, redirects and the sitemap,
 * so they can never drift apart. Safe to import from client components (no database code).
 *
 *   /names/boy                          gender
 *   /names/rashi/mesha                  rashi            (also /names/girl/rashi/mesha)
 *   /names/nakshatra/purva-phalguni     nakshatra        (also /names/boy/nakshatra/...)
 *   /names/letter/a                     first letter     (also /names/unisex/letter/a)
 *   .../page/2                          later pages      (/names/page/2 for all names)
 *   /names/<slug>                       a single name, e.g. /names/aadhya
 *
 * Anything a clean path can't express (a search, or rashi + nakshatra together) uses the /names search page with
 * query parameters, which is kept out of Google's index.
 */
import type { RegionKey, ReligionKey, Root, ThemeKey } from './nameFacets';
import { GENDERS, type Gender } from './nameRecord';
import {
    NAKSHATRA_KEYS, RASHI_KEYS, getNakshatraInfo, getRashiInfo, syllablesForNakshatra, syllablesForRashi,
    type Nakshatra, type Rashi,
} from './vedicAstrology';

export interface NameFilters {
    q?: string;
    gender?: Gender;
    rashi?: Rashi;
    nakshatra?: Nakshatra;
    /** Single upper-case letter, e.g. "A" */
    letter?: string;
    page?: number;
    /** Numerology number, 1–9 */
    num?: number;
    religion?: ReligionKey;
    region?: RegionKey;
    root?: Root;
    theme?: ThemeKey;
    /** The sound a name starts with, e.g. "sha" (lower case, letters only) */
    sound?: string;
    /** The letters a name ends with, e.g. "ika" (lower case, letters only) */
    end?: string;
    minLen?: number;
    maxLen?: number;
    /** Default order is most popular first */
    sort?: 'az';
}

/** The filters beyond gender, rashi, nakshatra and letter. Any of them sends a browse to the search page. */
export const EXTRA_FILTER_KEYS = ['num', 'religion', 'region', 'root', 'theme', 'sound', 'end', 'minLen', 'maxLen', 'sort'] as const;
export const countExtraFilters = (f: NameFilters) => EXTRA_FILTER_KEYS.filter((k) => f[k] != null && f[k] !== '').length;

const toUrlSlug = (s: string) => s.toLowerCase().replace(/\s+/g, '-');
const GENDER_BY_SLUG = new Map<string, Gender>(GENDERS.map((g) => [toUrlSlug(g), g]));
const RASHI_BY_SLUG = new Map<string, Rashi>(RASHI_KEYS.map((r) => [toUrlSlug(r), r]));
const NAKSHATRA_BY_SLUG = new Map<string, Nakshatra>(NAKSHATRA_KEYS.map((n) => [toUrlSlug(n), n]));

export const GENDER_SLUGS = [...GENDER_BY_SLUG.keys()];
export const rashiSlug = (r: Rashi) => toUrlSlug(r);
export const nakshatraSlug = (n: Nakshatra) => toUrlSlug(n);

/** URL of one name's page. */
export const nameHref = (slug: string) => `/names/${slug}`;

/** Clean path for these filters, or null when they need the search page (a search, or rashi and nakshatra together). */
export function browsePath(f: NameFilters): string | null {
    if (f.q || countExtraFilters(f) > 0) return null;
    if ([f.rashi, f.nakshatra, f.letter].filter(Boolean).length > 1) return null;
    const parts = ['/names'];
    if (f.gender) parts.push(toUrlSlug(f.gender));
    if (f.rashi) parts.push('rashi', rashiSlug(f.rashi));
    else if (f.nakshatra) parts.push('nakshatra', nakshatraSlug(f.nakshatra));
    else if (f.letter) parts.push('letter', f.letter.toLowerCase());
    if (f.page && f.page > 1) parts.push('page', String(f.page));
    return parts.join('/');
}

/** The search page URL: /names with query parameters. */
export function searchHref(f: NameFilters): string {
    const qs = new URLSearchParams();
    if (f.q) qs.set('q', f.q);
    if (f.gender) qs.set('gender', f.gender);
    if (f.rashi) qs.set('rashi', f.rashi);
    if (f.nakshatra) qs.set('nakshatra', f.nakshatra);
    if (f.letter) qs.set('letter', f.letter);
    for (const k of EXTRA_FILTER_KEYS) if (f[k] != null && f[k] !== '') qs.set(k, String(f[k]));
    if (f.page && f.page > 1) qs.set('page', String(f.page));
    const s = qs.toString().replace(/\+/g, '%20');
    return s ? `/names?${s}` : '/names';
}

/** Best URL for these filters: the clean path when there is one, otherwise the search page. */
export const exploreHref = (f: NameFilters): string => browsePath(f) ?? searchHref(f);

export type ParsedNamesPath =
    | { kind: 'name'; slug: string }
    | { kind: 'browse'; filters: NameFilters };

/**
 * Reads the segments after /names/. One segment that isn't a gender is a name's slug ("rashi" alone is the name
 * Rashi; the rashi filter always has a value after it). Returns null for anything malformed or non-canonical
 * (wrong case, "page/1", leftovers), which the route turns into a 404.
 */
export function parseNamesPath(segments: string[]): ParsedNamesPath | null {
    if (segments.length === 1 && !GENDER_BY_SLUG.has(segments[0])) {
        return /^[a-z0-9-]+$/.test(segments[0]) ? { kind: 'name', slug: segments[0] } : null;
    }
    const filters: NameFilters = {};
    let i = 0;
    const gender = GENDER_BY_SLUG.get(segments[0]);
    if (gender) { filters.gender = gender; i = 1; }

    const [key, value] = [segments[i], segments[i + 1]];
    if (key === 'rashi' && value && RASHI_BY_SLUG.has(value)) { filters.rashi = RASHI_BY_SLUG.get(value); i += 2; }
    else if (key === 'nakshatra' && value && NAKSHATRA_BY_SLUG.has(value)) { filters.nakshatra = NAKSHATRA_BY_SLUG.get(value); i += 2; }
    else if (key === 'letter' && value && /^[a-z]$/.test(value)) { filters.letter = value.toUpperCase(); i += 2; }

    if (segments[i] === 'page') {
        const n = Number(segments[i + 1]);
        if (!Number.isInteger(n) || n < 2 || String(n) !== segments[i + 1]) return null;
        filters.page = n;
        i += 2;
    }
    if (i === 0 || i !== segments.length) return null;
    return { kind: 'browse', filters };
}

// ------------------------------------------------------------------ headings and descriptions for browse pages

export function browseHeading(f: NameFilters): string {
    const who = f.gender ? `baby ${f.gender.toLowerCase()} names` : 'baby names';
    let h: string;
    if (f.nakshatra && f.rashi) h = `${f.nakshatra} nakshatra ${who} in ${f.rashi} rashi`;
    else if (f.nakshatra) h = `${f.nakshatra} nakshatra ${who}`;
    else if (f.rashi) h = `${f.rashi} rashi ${who}`;
    else if (f.letter) h = `Indian ${who} starting with ${f.letter}`;
    else if (f.gender) h = `Indian ${who}`;
    else h = `Explore Indian ${who}`;
    return h.charAt(0).toUpperCase() + h.slice(1);
}

export function browseSyllables(f: NameFilters): string[] {
    return f.nakshatra ? syllablesForNakshatra(f.nakshatra) : f.rashi ? syllablesForRashi(f.rashi) : [];
}

/** e.g. "Mesha rashi (Aries, lord: Mangal (Mars))", for the starting-syllable hint. */
export function browseHintLabel(f: NameFilters): string {
    if (f.nakshatra) return `${f.nakshatra} nakshatra (lord: ${getNakshatraInfo(f.nakshatra).lord})`;
    if (f.rashi) {
        const r = getRashiInfo(f.rashi);
        return `${r.symbol} ${r.key} rashi (${r.english}, lord: ${r.lord})`;
    }
    return '';
}

export function browseDescription(f: NameFilters): string {
    const heading = browseHeading(f);
    const syllables = browseSyllables(f);
    if (syllables.length) return `${heading} with meanings. Traditional starting syllables: ${syllables.join(', ')}.`;
    if (f.letter || f.gender) return `${heading}, with meanings, origins, rashi (moon sign) and nakshatra (birth star).`;
    return 'Browse Indian baby names with meanings, filtered by gender, rashi (moon sign) and nakshatra (birth star).';
}
