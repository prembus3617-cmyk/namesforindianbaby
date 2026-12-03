/** Site-wide settings used by metadata, and later by the sitemap and share images. */
export const SITE_NAME = 'Names for Indian Baby';

export const SITE_DESCRIPTION =
    'Find the perfect Indian baby name. Thousands of boy and girl names with meanings, origin, rashi (moon sign) and nakshatra (birth star).';

/** Public address of the site. Set NEXT_PUBLIC_SITE_URL in production; falls back to localhost in development. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');

/**
 * Open Graph fields every page shares. A page that sets its own `openGraph` replaces the layout's whole object
 * (Next.js merges metadata shallowly), so spread this in to keep the site name and locale.
 */
export const OG_BASE = { siteName: SITE_NAME, locale: 'en_IN' } as const;
