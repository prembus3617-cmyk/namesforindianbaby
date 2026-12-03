import Link from 'next/link';
import ExploreFilters from '@/components/ExploreFilters';
import NameGrid from '@/components/NameGrid';
import { browseHeading, browseHintLabel, browseSyllables, exploreHref, type NameFilters } from '@/lib/exploreUrls';
import { PAGE_SIZE, getFacetCounts, type NameResults } from '@/lib/names';

interface Props {
    filters: NameFilters;
    results: NameResults;
    /** True on the /names search page: typing searches as you go. Elsewhere a search starts on Enter. */
    liveSearch?: boolean;
}

/** Name listing with filters, starting-syllable hint, grid and pagination. Used by clean browse pages and search. */
/** "Girl names matching “moon”" for a search; other filters show in the filter bar below. */
function searchHeading(f: NameFilters): string {
    return `${f.gender ? `${f.gender} names` : 'Names'} matching “${f.q}”`;
}

export default async function BrowseView({ filters, results, liveSearch = false }: Props) {
    const counts = await getFacetCounts();
    const { items, total, page, pages } = results;
    const syllables = browseSyllables(filters);
    const pageHref = (p: number) => exploreHref({ ...filters, page: p });

    return (
        <main className="flex-1">
            <div className="starfield text-white">
                <div className="mx-auto max-w-6xl px-4 pb-20 pt-8">
                    <nav aria-label="Breadcrumb" className="mb-3 text-sm text-night-300">
                        <Link href="/" className="hover:text-marigold-300">Home</Link> /{' '}
                        <Link href="/names" className="hover:text-marigold-300">Explore names</Link>
                    </nav>
                    <h1 className="font-display text-4xl leading-tight sm:text-5xl">{filters.q ? searchHeading(filters) : browseHeading(filters)}</h1>
                </div>
            </div>

            <div className="mx-auto w-full max-w-6xl px-4 pb-10">
            <div className="-mt-12 shadow-[0_12px_40px_-20px_rgb(30_27_69/0.45)] rounded-2xl">
                <ExploreFilters filters={filters} liveSearch={liveSearch} counts={counts} />
            </div>

            {syllables.length > 0 && (
                <div className="mt-4 rounded-2xl bg-marigold-50 p-4 text-[0.95rem] text-marigold-800 ring-1 ring-marigold-100">
                    <span className="font-semibold">{browseHintLabel(filters)}:</span> names traditionally start with{' '}
                    {syllables.map((s, i) => (
                        <span key={s + i} className="mx-0.5 inline-block rounded-md bg-white px-2 py-0.5 font-bold text-ink ring-1 ring-marigold-100">{s}</span>
                    ))}
                </div>
            )}

            <p className="mt-6 text-sm text-ink-faint" aria-live="polite">
                {total === 0
                    ? 'No names match these filters yet.'
                    : `Showing ${(page - 1) * PAGE_SIZE + 1}–${(page - 1) * PAGE_SIZE + items.length} of ${total} ${total === 1 ? 'name' : 'names'}`}
            </p>

            <div className="mt-4">
                {items.length > 0 ? (
                    <NameGrid names={items} />
                ) : (
                    <div className="rounded-2xl border border-dashed border-mist bg-white p-10 text-center text-ink-soft">
                        Try another rashi or nakshatra, or <Link href="/names" className="font-bold text-marigold-700 underline">clear all filters</Link>.
                    </div>
                )}
            </div>

            {pages > 1 && (
                <nav className="mt-8 flex items-center justify-center gap-3 text-sm" aria-label="Pages">
                    {page > 1 ? <Link href={pageHref(page - 1)} rel="prev" className="rounded-xl border border-mist bg-white px-4 py-2 font-medium text-ink hover:border-marigold-400">Previous</Link> : <span className="px-4 py-2 text-ink-faint/50">Previous</span>}
                    <span className="text-ink-faint">Page {page} of {pages}</span>
                    {page < pages ? <Link href={pageHref(page + 1)} rel="next" className="rounded-xl border border-mist bg-white px-4 py-2 font-medium text-ink hover:border-marigold-400">Next</Link> : <span className="px-4 py-2 text-ink-faint/50">Next</span>}
                </nav>
            )}
            </div>
        </main>
    );
}
