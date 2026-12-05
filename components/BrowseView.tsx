import Link from 'next/link';
import ExploreFilters from '@/components/ExploreFilters';
import NameGrid from '@/components/NameGrid';
import { CONTACT_EMAIL } from '@/lib/contact';
import { browseHeading, browseHintLabel, browseSyllables, exploreHref, nameHref, type NameFilters } from '@/lib/exploreUrls';
import { PAGE_SIZE, getFacetCountsFor, type NameResults } from '@/lib/names';
import { syllablesForNakshatra } from '@/lib/vedicAstrology';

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

/** One-tap ways out of an empty result: each chosen filter with a link that drops just that one. */
function removableFilters(f: NameFilters): { label: string; href: string }[] {
    const drop = (changes: Partial<NameFilters>) => exploreHref({ ...f, ...changes, page: undefined });
    const out: { label: string; href: string }[] = [];
    if (f.q) out.push({ label: `search “${f.q}”`, href: drop({ q: undefined }) });
    if (f.gender) out.push({ label: `${f.gender.toLowerCase()} only`, href: drop({ gender: undefined }) });
    if (f.letter) out.push({ label: `letter ${f.letter}`, href: drop({ letter: undefined }) });
    if (f.sound) out.push({ label: `sound “${f.sound}”`, href: drop({ sound: undefined }) });
    if (f.end) out.push({ label: `ends with “${f.end}”`, href: drop({ end: undefined }) });
    if (f.nakshatra) out.push({ label: `${f.nakshatra} nakshatra`, href: drop({ nakshatra: undefined }) });
    if (f.rashi) out.push({ label: `${f.rashi} rashi`, href: drop({ rashi: undefined }) });
    if (f.religion) out.push({ label: 'religion', href: drop({ religion: undefined }) });
    if (f.region) out.push({ label: 'region', href: drop({ region: undefined }) });
    if (f.root) out.push({ label: 'root language', href: drop({ root: undefined }) });
    if (f.theme) out.push({ label: 'theme', href: drop({ theme: undefined }) });
    if (f.num) out.push({ label: `number ${f.num}`, href: drop({ num: undefined }) });
    if (f.minLen || f.maxLen) out.push({ label: 'length', href: drop({ minLen: undefined, maxLen: undefined }) });
    return out;
}

export default async function BrowseView({ filters, results, liveSearch = false }: Props) {
    const counts = await getFacetCountsFor(filters);
    const { items, total, page, pages, searchedFor, suggestions } = results;
    const removable = total === 0 ? removableFilters(filters) : [];
    // A letter that none of the chosen nakshatra's syllables start with can never match
    const nakSyllables = filters.nakshatra ? syllablesForNakshatra(filters.nakshatra) : [];
    const letterClash = filters.letter && nakSyllables.length > 0
        && !nakSyllables.some((s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().startsWith(filters.letter!));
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

            {searchedFor && (
                <p className="mt-6 rounded-2xl bg-marigold-50 p-4 text-[0.95rem] text-marigold-800 ring-1 ring-marigold-100">
                    No names match “{filters.q}” as typed, so these are names matching “{searchedFor}”.
                </p>
            )}

            <p className="mt-6 text-sm text-ink-faint" aria-live="polite">
                {total === 0
                    ? 'No names match these filters yet.'
                    : `Showing ${(page - 1) * PAGE_SIZE + 1}–${(page - 1) * PAGE_SIZE + items.length} of ${total.toLocaleString('en-IN')} ${total === 1 ? 'name' : 'names'}`}
            </p>

            <div className="mt-4">
                {items.length > 0 ? (
                    <NameGrid names={items} />
                ) : (
                    <div className="rounded-2xl border border-dashed border-mist bg-white p-8 text-center text-ink-soft sm:p-10">
                        {suggestions && suggestions.length > 0 && (
                            <p className="text-lg text-ink">
                                Did you mean{' '}
                                {suggestions.map((s, i) => (
                                    <span key={s.slug}>
                                        {i > 0 && (i === suggestions.length - 1 ? ' or ' : ', ')}
                                        <Link href={nameHref(s.slug)} className="font-bold text-marigold-700 underline">{s.name}</Link>
                                    </span>
                                ))}?
                            </p>
                        )}
                        {letterClash && (
                            <p className="mt-2">
                                {filters.nakshatra} names start with {nakSyllables.join(', ')}, so none start with {filters.letter}.
                            </p>
                        )}
                        {removable.length > 0 && (
                            <p className="mt-3">
                                Try without:{' '}
                                {removable.map((r, i) => (
                                    <span key={r.label}>
                                        {i > 0 && ' · '}
                                        <Link href={r.href} className="font-bold text-marigold-700 underline">{r.label}</Link>
                                    </span>
                                ))}
                                {removable.length > 1 && <> · <Link href="/names" className="font-bold text-marigold-700 underline">clear all</Link></>}
                            </p>
                        )}
                        {filters.q && /\p{L}/u.test(filters.q) && (
                            <p className="mt-4 text-sm">
                                Know a name we&apos;re missing?{' '}
                                <a
                                    href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Name suggestion: ${filters.q}`)}`}
                                    className="font-medium text-marigold-700 underline"
                                >
                                    Suggest “{filters.q}”
                                </a>
                            </p>
                        )}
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
