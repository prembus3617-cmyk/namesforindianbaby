import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BrowseView from '@/components/BrowseView';
import NameProfile from '@/components/NameProfile';
import {
    GENDER_SLUGS, browseDescription, browseHeading, browsePath, nameHref, nakshatraSlug, parseNamesPath, rashiSlug,
} from '@/lib/exploreUrls';
import { findNames, getLetterCounts, getNameBySlug } from '@/lib/names';
import { MIN_INDEXED_NAMES, OG_BASE, fitTitle, nameImage, pageImage } from '@/lib/site';
import { NAKSHATRA_KEYS, RASHI_KEYS } from '@/lib/vedicAstrology';

/**
 * Every clean /names/... URL: a single name (/names/aadhya) or a browse page (/names/boy, /names/rashi/mesha,
 * /names/girl/letter/a, /names/boy/page/2, ...). See lib/exploreUrls.ts for the URL scheme.
 *
 * Cached with Incremental Static Regeneration: the main browse pages are built at deploy time, every other page is
 * built on its first visit, and all of them are served from cache and refreshed in the background once a day.
 * Nothing here reads search params or cookies, which is what keeps these pages cacheable.
 */
export const revalidate = 86400;

type Params = Promise<{ path: string[] }>;

/** Pre-build page 1 of each gender, rashi, nakshatra and letter page. Name pages are built on first visit. */
export async function generateStaticParams(): Promise<{ path: string[] }[]> {
    const letters = Object.keys(await getLetterCounts()).map((l) => l.toLowerCase());
    return [
        ...GENDER_SLUGS.map((g) => [g]),
        ...RASHI_KEYS.map((r) => ['rashi', rashiSlug(r)]),
        ...NAKSHATRA_KEYS.map((n) => ['nakshatra', nakshatraSlug(n)]),
        ...letters.map((l) => ['letter', l]),
    ].map((path) => ({ path }));
}

async function resolve(params: Params) {
    const { path } = await params;
    return parseNamesPath(path);
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
    const parsed = await resolve(params);
    if (!parsed) return { title: 'Page not found', robots: { index: false, follow: true } };

    if (parsed.kind === 'name') {
        const data = await getNameBySlug(parsed.slug);
        if (!data) {
            return {
                title: 'Name not found',
                description: 'The baby name you are looking for does not exist in our directory.',
                robots: { index: false, follow: true },
            };
        }
        const astro = [data.rashi && `${data.rashi} rashi`, data.nakshatra && `${data.nakshatra} nakshatra`].filter(Boolean).join(', ');
        const title = `${data.name}: Meaning, Origin, Rashi & Nakshatra`;
        const description = `${data.name} means "${data.meaning}". ${data.gender} name of ${data.origin.split('/')[0].trim()} origin${astro ? `, ${astro}` : ''}.`;
        const url = nameHref(data.slug);
        return {
            title: fitTitle(title),
            description,
            alternates: { canonical: url },
            openGraph: { ...OG_BASE, type: 'article', url, title: `${data.name} – ${data.meaning}`, description, images: nameImage(data.slug, data.name) },
            twitter: { card: 'summary_large_image', title: `${data.name} – ${data.meaning}`, description, images: nameImage(data.slug, data.name) },
        };
    }

    const f = parsed.filters;
    const heading = browseHeading(f);
    const title = f.page && f.page > 1 ? `${heading} – Page ${f.page}` : heading;
    const description = browseDescription(f);
    const url = browsePath(f)!; // each page (including page 2, 3, ...) is its own canonical URL
    const { total } = await findNames(f); // same cached query the page runs
    return {
        title: fitTitle(title),
        description,
        alternates: { canonical: url },
        // A combination with only a handful of names (e.g. unisex names starting with O) stays usable but out of the
        // index: such thin pages count against the site in search. The sitemap leaves out the same pages.
        robots: total < MIN_INDEXED_NAMES ? { index: false, follow: true } : undefined,
        openGraph: { ...OG_BASE, type: 'website', url, title, description, images: pageImage(heading, description) },
        twitter: { card: 'summary_large_image', title, description, images: pageImage(heading, description) },
    };
}

export default async function NamesPathPage({ params }: { params: Params }) {
    const parsed = await resolve(params);
    if (!parsed) notFound();

    if (parsed.kind === 'name') {
        const data = await getNameBySlug(parsed.slug);
        if (!data) notFound();
        return <NameProfile data={data} />;
    }

    const results = await findNames(parsed.filters);
    // A page number past the end (e.g. /names/boy/page/99) doesn't exist
    if (parsed.filters.page && parsed.filters.page > results.pages) notFound();
    return <BrowseView filters={parsed.filters} results={results} />;
}
