import type { MetadataRoute } from 'next';
import { getAllNameSlugs, getLetterCounts } from '@/lib/names';
import { SITE_URL } from '@/lib/site';
import { NAKSHATRA_KEYS, RASHI_KEYS } from '@/lib/vedicAstrology';

// Rebuild at most once a day so newly added names show up without a redeploy.
export const revalidate = 86400;

/**
 * Home, the Explore pages for each gender / rashi / nakshatra / letter, and every name page.
 * ~5,000 URLs today; one sitemap holds up to 50,000, so split it with generateSitemaps() only past that.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [slugs, letterCounts] = await Promise.all([getAllNameSlugs(), getLetterCounts()]);
    const now = new Date();
    const explore = (query: string, priority: number): MetadataRoute.Sitemap[number] => ({
        url: `${SITE_URL}/names?${query}`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority,
    });

    return [
        { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'daily', priority: 1 },
        { url: `${SITE_URL}/names`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
        ...['Boy', 'Girl', 'Unisex'].map((g) => explore(`gender=${g}`, 0.9)),
        ...RASHI_KEYS.map((r) => explore(`rashi=${r}`, 0.8)),
        ...NAKSHATRA_KEYS.map((n) => explore(`nakshatra=${encodeURIComponent(n)}`, 0.8)),
        ...Object.keys(letterCounts).map((l) => explore(`letter=${l}`, 0.7)),
        ...slugs.map((slug) => ({
            url: `${SITE_URL}/names/${slug}`,
            lastModified: now,
            changeFrequency: 'monthly' as const,
            priority: 0.6,
        })),
    ];
}
