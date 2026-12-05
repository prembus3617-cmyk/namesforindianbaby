import type { MetadataRoute } from 'next';
import { browsePath, nameHref, type NameFilters } from '@/lib/exploreUrls';
import { GENDERS } from '@/lib/nameRecord';
import { NAME_LISTS } from '@/lib/lists';
import { TOOLS } from '@/lib/tools';
import { getGenderFacetCounts, getLetterCounts, getNameSitemapEntries } from '@/lib/names';
import { MIN_INDEXED_NAMES, SITE_URL } from '@/lib/site';
import { NAKSHATRA_KEYS, RASHI_KEYS } from '@/lib/vedicAstrology';

// Rebuild at most once a day so newly added names show up without a redeploy.
export const revalidate = 86400;

/**
 * Home, every clean browse page (gender, rashi, nakshatra, letter, and each gender combined with those) and every
 * name page. Only page 1 of each browse page is listed; Google follows the "Next" links from there. Combinations with
 * fewer than MIN_INDEXED_NAMES names are left out. ~5,200 URLs today; one sitemap holds up to 50,000, so split it with generateSitemaps() only
 * past that.
 *
 * lastModified is a real date, never "now": each name uses its own updatedAt from MongoDB, and browse pages use the
 * newest name's date (they change when any name does). Google ignores lastmod values that change on every fetch,
 * so when no real date is known (the JSON fallback has none) the field is left out instead.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [names, letterCounts, genderCounts] = await Promise.all([
        getNameSitemapEntries(),
        getLetterCounts(),
        getGenderFacetCounts(),
    ]);

    const newest = names.reduce<Date | undefined>(
        (max, n) => (n.updatedAt && (!max || n.updatedAt > max) ? n.updatedAt : max),
        undefined,
    );
    const page = (path: string, priority: number, changeFrequency: 'daily' | 'weekly' = 'weekly') => ({
        url: `${SITE_URL}${path}`,
        ...(newest && { lastModified: newest }),
        changeFrequency,
        priority,
    });
    const browse = (f: NameFilters, priority: number) => page(browsePath(f)!, priority);
    // Pages with only a handful of names are noindex (see the names page), so they stay out of the sitemap too.
    // Boy and girl counts include unisex names, so a facet's total counts them once.
    const n = (gender: string, kind: string, value: string) => genderCounts[`${gender}|${kind}|${value}`] ?? 0;
    const has = (gender: string, kind: string, value: string) => n(gender, kind, value) >= MIN_INDEXED_NAMES;
    const hasAny = (kind: string, value: string) => n('Boy', kind, value) + n('Girl', kind, value) - n('Unisex', kind, value) >= MIN_INDEXED_NAMES;
    const letters = Object.keys(letterCounts);

    return [
        page('/', 1, 'daily'),
        page('/names', 0.9, 'daily'),
        // Tool pages don't change with the name data, so they carry no lastModified
        ...['/tools', ...TOOLS.map((t) => t.href), '/rashi', '/heritage', '/lists', ...NAME_LISTS.map((l) => `/lists/${l.slug}`), '/about', '/contact', '/privacy-policy', '/terms', '/disclaimer'].map((path) => ({ url: `${SITE_URL}${path}`, changeFrequency: 'monthly' as const, priority: 0.7 })),
        ...GENDERS.map((gender) => browse({ gender }, 0.9)),
        ...RASHI_KEYS.filter((r) => hasAny('rashi', r)).map((rashi) => browse({ rashi }, 0.8)),
        ...NAKSHATRA_KEYS.filter((k) => hasAny('nakshatra', k)).map((nakshatra) => browse({ nakshatra }, 0.8)),
        ...letters.filter((l) => letterCounts[l] >= MIN_INDEXED_NAMES).map((letter) => browse({ letter }, 0.8)),
        ...GENDERS.flatMap((gender) => [
            ...letters.filter((l) => has(gender, 'letter', l)).map((letter) => browse({ gender, letter }, 0.7)),
            ...RASHI_KEYS.filter((r) => has(gender, 'rashi', r)).map((rashi) => browse({ gender, rashi }, 0.7)),
            ...NAKSHATRA_KEYS.filter((n) => has(gender, 'nakshatra', n)).map((nakshatra) => browse({ gender, nakshatra }, 0.7)),
        ]),
        ...names.map((n) => ({
            url: `${SITE_URL}${nameHref(n.slug)}`,
            ...(n.updatedAt && { lastModified: n.updatedAt }),
            changeFrequency: 'monthly' as const,
            priority: 0.6,
        })),
    ];
}
