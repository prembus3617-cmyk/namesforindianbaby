import type { MetadataRoute } from 'next';
import { getLetterCounts, getNameSitemapEntries } from '@/lib/names';
import { SITE_URL } from '@/lib/site';
import { NAKSHATRA_KEYS, RASHI_KEYS } from '@/lib/vedicAstrology';

// Rebuild at most once a day so newly added names show up without a redeploy.
export const revalidate = 86400;

/**
 * Home, the Explore pages for each gender / rashi / nakshatra / letter, and every name page.
 * ~5,000 URLs today; one sitemap holds up to 50,000, so split it with generateSitemaps() only past that.
 *
 * lastModified is a real date, never "now": each name uses its own updatedAt from MongoDB, and listing pages use the
 * newest name's date (they change when any name does). Google ignores lastmod values that change on every fetch,
 * so when no real date is known (the JSON fallback has none) the field is left out instead.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [names, letterCounts] = await Promise.all([getNameSitemapEntries(), getLetterCounts()]);

    const newest = names.reduce<Date | undefined>(
        (max, n) => (n.updatedAt && (!max || n.updatedAt > max) ? n.updatedAt : max),
        undefined,
    );
    const listing = (path: string, priority: number, changeFrequency: 'daily' | 'weekly' = 'weekly') => ({
        url: `${SITE_URL}${path}`,
        ...(newest && { lastModified: newest }),
        changeFrequency,
        priority,
    });

    return [
        listing('/', 1, 'daily'),
        listing('/names', 0.9, 'daily'),
        ...['Boy', 'Girl', 'Unisex'].map((g) => listing(`/names?gender=${g}`, 0.9)),
        ...RASHI_KEYS.map((r) => listing(`/names?rashi=${r}`, 0.8)),
        ...NAKSHATRA_KEYS.map((n) => listing(`/names?nakshatra=${encodeURIComponent(n)}`, 0.8)),
        ...Object.keys(letterCounts).map((l) => listing(`/names?letter=${l}`, 0.7)),
        ...names.map((n) => ({
            url: `${SITE_URL}/names/${n.slug}`,
            ...(n.updatedAt && { lastModified: n.updatedAt }),
            changeFrequency: 'monthly' as const,
            priority: 0.6,
        })),
    ];
}
