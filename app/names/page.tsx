import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import ExploreFilters from '@/components/ExploreFilters';
import NameGrid from '@/components/NameGrid';
import { PAGE_SIZE, findNames, parseNameFilters, type NameFilters } from '@/lib/names';
import { OG_BASE } from '@/lib/site';
import { getNakshatraInfo, getRashiInfo, syllablesForNakshatra, syllablesForRashi } from '@/lib/vedicAstrology';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function headingFor(f: NameFilters) {
    const who = f.gender ? `${f.gender} names` : 'baby names';
    if (f.nakshatra && f.rashi) return `${f.nakshatra} nakshatra ${who} in ${f.rashi} rashi`;
    if (f.nakshatra) return `${f.nakshatra} nakshatra ${who}`;
    if (f.rashi) return `${f.rashi} rashi ${who}`;
    if (f.letter) return `Indian ${who} starting with ${f.letter}`;
    return `Explore Indian ${who}`;
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
    const f = parseNameFilters(await searchParams);
    const title = headingFor(f).replace(/^./, (c) => c.toUpperCase());
    const syllables = f.nakshatra ? syllablesForNakshatra(f.nakshatra) : f.rashi ? syllablesForRashi(f.rashi) : [];
    const description = syllables.length
        ? `${title} with meanings. Traditional starting syllables: ${syllables.join(', ')}.`
        : 'Browse Indian baby names with meanings, filtered by gender, rashi (moon sign) and nakshatra (birth star).';

    // Canonical = the filter combination only. Search text and page numbers point back to it, and search results
    // stay out of the index so Google doesn't crawl endless near-duplicate pages.
    const qs = new URLSearchParams();
    if (f.gender) qs.set('gender', f.gender);
    if (f.letter) qs.set('letter', f.letter);
    if (f.rashi) qs.set('rashi', f.rashi);
    if (f.nakshatra) qs.set('nakshatra', f.nakshatra);
    // %20 for spaces ("Purva%20Phalguni"), matching the site's links and the sitemap
    const url = qs.size ? `/names?${qs.toString().replace(/\+/g, '%20')}` : '/names';

    return {
        title,
        description,
        alternates: { canonical: url },
        robots: f.q ? { index: false, follow: true } : undefined,
        openGraph: { ...OG_BASE, type: 'website', url, title, description },
        twitter: { title, description },
    };
}

export default async function ExploreNamesPage({ searchParams }: { searchParams: SearchParams }) {
    const raw = await searchParams;
    const filters = parseNameFilters(raw);
    const { items, total, page, pages } = await findNames(filters);

    const rashiInfo = filters.rashi ? getRashiInfo(filters.rashi) : null;
    const hintSyllables = filters.nakshatra ? syllablesForNakshatra(filters.nakshatra) : filters.rashi ? syllablesForRashi(filters.rashi) : null;
    const hintLabel = filters.nakshatra
        ? `${filters.nakshatra} nakshatra (lord: ${getNakshatraInfo(filters.nakshatra).lord})`
        : rashiInfo ? `${rashiInfo.symbol} ${rashiInfo.key} rashi (${rashiInfo.english}, lord: ${rashiInfo.lord})` : '';

    const pageHref = (p: number) => {
        const qs = new URLSearchParams();
        for (const [k, v] of Object.entries(raw)) if (typeof v === 'string' && v && k !== 'page') qs.set(k, v);
        if (p > 1) qs.set('page', String(p));
        const s = qs.toString();
        return s ? `/names?${s}` : '/names';
    };

    return (
        <main className="mx-auto w-full flex-1 max-w-6xl px-4 py-10">
            <nav className="mb-4 text-sm text-stone-500"><Link href="/" className="hover:underline">Home</Link> &gt; <span className="text-stone-800">Explore names</span></nav>
            <h1 className="font-serif text-3xl capitalize text-stone-900 sm:text-4xl">{headingFor(filters)}</h1>

            <div className="mt-6">
                <Suspense fallback={<div className="h-24 rounded-2xl border border-stone-200 bg-[#FAF7F2]" />}>
                    <ExploreFilters />
                </Suspense>
            </div>

            {hintSyllables && (
                <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 text-sm text-amber-900">
                    <span className="font-semibold">{hintLabel}:</span> names traditionally start with{' '}
                    {hintSyllables.map((s, i) => (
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
                    {page > 1 ? <Link href={pageHref(page - 1)} className="rounded-xl border border-stone-200 px-4 py-2 hover:bg-stone-100">← Previous</Link> : <span className="px-4 py-2 text-stone-300">← Previous</span>}
                    <span className="text-stone-500">Page {page} of {pages}</span>
                    {page < pages ? <Link href={pageHref(page + 1)} className="rounded-xl border border-stone-200 px-4 py-2 hover:bg-stone-100">Next →</Link> : <span className="px-4 py-2 text-stone-300">Next →</span>}
                </nav>
            )}
        </main>
    );
}
