import Link from 'next/link';
import ExploreFilters from '@/components/ExploreFilters';
import NameGrid from '@/components/NameGrid';
import { browseHeading, browseHintLabel, browseSyllables, exploreHref, type NameFilters } from '@/lib/exploreUrls';
import { PAGE_SIZE, type NameResults } from '@/lib/names';

interface Props {
    filters: NameFilters;
    results: NameResults;
    /** True on the /names search page: typing searches as you go. Elsewhere a search starts on Enter. */
    liveSearch?: boolean;
}

/** Name listing with filters, starting-syllable hint, grid and pagination. Used by clean browse pages and search. */
export default function BrowseView({ filters, results, liveSearch = false }: Props) {
    const { items, total, page, pages } = results;
    const syllables = browseSyllables(filters);
    const pageHref = (p: number) => exploreHref({ ...filters, page: p });

    return (
        <main className="mx-auto w-full flex-1 max-w-6xl px-4 py-10">
            <nav aria-label="Breadcrumb" className="mb-4 text-sm text-stone-500">
                <Link href="/" className="hover:underline">Home</Link> &gt;{' '}
                <Link href="/names" className="hover:underline">Explore names</Link>
            </nav>
            <h1 className="font-serif text-3xl text-stone-900 sm:text-4xl">{browseHeading(filters)}</h1>

            <div className="mt-6">
                <ExploreFilters filters={filters} liveSearch={liveSearch} />
            </div>

            {syllables.length > 0 && (
                <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 text-sm text-amber-900">
                    <span className="font-semibold">{browseHintLabel(filters)}:</span> names traditionally start with{' '}
                    {syllables.map((s, i) => (
                        <span key={s + i} className="mx-0.5 inline-block rounded-md bg-white px-2 py-0.5 font-semibold text-amber-800 ring-1 ring-amber-200">{s}</span>
                    ))}
                </div>
            )}

            <p className="mt-6 text-sm text-stone-500" aria-live="polite">
                {total === 0
                    ? 'No names match these filters yet.'
                    : `Showing ${(page - 1) * PAGE_SIZE + 1}–${(page - 1) * PAGE_SIZE + items.length} of ${total} ${total === 1 ? 'name' : 'names'}`}
            </p>

            <div className="mt-4">
                {items.length > 0 ? (
                    <NameGrid names={items} />
                ) : (
                    <div className="rounded-2xl border border-dashed border-stone-300 p-10 text-center text-stone-600">
                        Try another rashi or nakshatra, or <Link href="/names" className="font-medium text-amber-700 underline">clear all filters</Link>.
                    </div>
                )}
            </div>

            {pages > 1 && (
                <nav className="mt-8 flex items-center justify-center gap-3 text-sm" aria-label="Pages">
                    {page > 1 ? <Link href={pageHref(page - 1)} rel="prev" className="rounded-xl border border-stone-200 px-4 py-2 hover:bg-stone-100">← Previous</Link> : <span className="px-4 py-2 text-stone-300">← Previous</span>}
                    <span className="text-stone-500">Page {page} of {pages}</span>
                    {page < pages ? <Link href={pageHref(page + 1)} rel="next" className="rounded-xl border border-stone-200 px-4 py-2 hover:bg-stone-100">Next →</Link> : <span className="px-4 py-2 text-stone-300">Next →</span>}
                </nav>
            )}
        </main>
    );
}
