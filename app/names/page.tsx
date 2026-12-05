import type { Metadata } from 'next';
import { permanentRedirect, redirect } from 'next/navigation';
import BrowseView from '@/components/BrowseView';
import { browseDescription, browseHeading, browsePath, searchHref } from '@/lib/exploreUrls';
import { findNames, parseNameFilters } from '@/lib/names';
import { OG_BASE, pageImage } from '@/lib/site';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/**
 * /names – all names, plus the search page. Searches (?q=) and filter mixes a clean path can't express
 * (rashi + nakshatra together) are shown here and kept out of Google's index. Older links such as
 * /names?gender=Boy&letter=A redirect permanently to their clean URL (/names/boy/letter/a).
 */
export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
    const raw = await searchParams;
    const f = parseNameFilters(raw);
    const hasParams = Object.keys(raw).length > 0;
    const title = f.q ? `Search: ${f.q}` : browseHeading(f);
    const description = browseDescription(f);
    const url = hasParams ? searchHref(f) : '/names';
    return {
        title,
        description,
        alternates: { canonical: url },
        // Only the plain /names page is indexed; searches and filter mixes would be endless near-duplicates
        robots: hasParams ? { index: false, follow: true } : undefined,
        openGraph: { ...OG_BASE, type: 'website', url, title, description, images: pageImage(title, description) },
        twitter: { card: 'summary_large_image', title, description, images: pageImage(title, description) },
    };
}

export default async function ExploreNamesPage({ searchParams }: { searchParams: SearchParams }) {
    const raw = await searchParams;
    const filters = parseNameFilters(raw);

    // Old-style or shared links with a clean equivalent move there for good
    const clean = browsePath(filters);
    if (clean && Object.keys(raw).length > 0) permanentRedirect(clean);

    const results = await findNames(filters);
    // A page past the end of the results (an old link, or results that shrank) goes to the last real page
    if (filters.page && filters.page > results.pages) redirect(searchHref({ ...filters, page: results.pages > 1 ? results.pages : undefined }));
    return <BrowseView filters={filters} results={results} liveSearch />;
}
