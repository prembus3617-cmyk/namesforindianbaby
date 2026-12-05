/** Site-wide settings used by metadata, and later by the sitemap and share images. */
export const SITE_NAME = 'Names for Indian Baby';

export const SITE_DESCRIPTION =
    'Find the perfect Indian baby name. Thousands of boy and girl names with meanings, origin, rashi (moon sign) and nakshatra (birth star).';

/** The live production address, used when NEXT_PUBLIC_SITE_URL is not set. Change it if you add a custom domain. */
export const PRODUCTION_URL = 'https://www.namesforindianbaby.com';

/**
 * Public address of the site, used for canonical links, Open Graph URLs, the sitemap and robots.txt.
 * Set NEXT_PUBLIC_SITE_URL to override it (for example, with a custom domain).
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || PRODUCTION_URL).replace(/\/+$/, '');

/**
 * Open Graph fields every page shares. A page that sets its own `openGraph` replaces the layout's whole object
 * (Next.js merges metadata shallowly), so spread this in to keep the site name and locale.
 */
export const OG_BASE = { siteName: SITE_NAME, locale: 'en_IN' } as const;

/** The share picture for a page (see app/og): 1200×630, shown by WhatsApp, Facebook, X and others. */
export function pageImage(title?: string, description?: string) {
    const q = new URLSearchParams();
    if (title) q.set('t', title);
    if (description) q.set('d', description);
    const qs = q.toString();
    return [{ url: `/og/page${qs ? `?${qs}` : ''}`, width: 1200, height: 630, alt: title ?? SITE_NAME }];
}

/** The share picture for one name page. */
export function nameImage(slug: string, name: string) {
    return [{ url: `/og/name/${slug}`, width: 1200, height: 630, alt: `${name}: meaning, rashi and nakshatra` }];
}

/** Search results cut titles at about 60 characters. Under that, the layout adds " | Names for Indian Baby"; past it
 * the page's own title is used alone, as Google shows the site name separately anyway. */
export function fitTitle(title: string): string | { absolute: string } {
    return `${title} | ${SITE_NAME}`.length <= 60 ? title : { absolute: title };
}

/** Browse pages with fewer names than this are kept out of search results and the sitemap (too thin to be useful). */
export const MIN_INDEXED_NAMES = 6;

/**
 * Title, description, canonical, Open Graph and Twitter fields for a simple page, so a shared link shows the page's
 * own title instead of the site-wide one.
 */
export function pageMeta(path: string, title: string, description: string) {
    return {
        title: fitTitle(title),
        description,
        alternates: { canonical: path },
        openGraph: { ...OG_BASE, type: 'website' as const, url: path, title, description, images: pageImage(title, description) },
        twitter: { card: 'summary_large_image' as const, title, description, images: pageImage(title, description) },
    };
}
