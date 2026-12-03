'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { exploreHref, type NameFilters } from '@/lib/exploreUrls';
import { GENDERS, type Gender } from '@/lib/nameRecord';
import {
    NAKSHATRA_KEYS, RASHIS, nakshatrasForRashi, normalizeNakshatra, normalizeRashi, rashisForNakshatra,
    type Nakshatra,
} from '@/lib/vedicAstrology';

const selectClass =
    'w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500';
const labelClass = 'mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500';
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

interface Props {
    /** The filters of the page being shown (from its clean path or its query string). */
    filters: NameFilters;
    /** Search as you type (on the /names search page). Elsewhere a search starts when you press Enter. */
    liveSearch?: boolean;
}

/**
 * Search box + Gender / Rashi / Nakshatra / Letter dropdowns. Every change navigates to the matching URL: a clean,
 * shareable path like /names/boy/rashi/mesha when possible, or the /names search page for searches.
 */
export default function ExploreFilters({ filters, liveSearch = false }: Props) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const urlQ = filters.q ?? '';
    const [q, setQ] = useState(urlQ);
    // When the page's search text changes from outside (back button, Clear, a link), show it in the box. Our own
    // searches already match, so text typed since then isn't overwritten.
    const [syncedQ, setSyncedQ] = useState(urlQ);
    if (urlQ !== syncedQ) {
        setSyncedQ(urlQ);
        setQ(urlQ);
    }

    function go(changes: Partial<NameFilters>, mode: 'push' | 'replace' = 'push') {
        const next: NameFilters = { ...filters, ...changes, page: undefined }; // any change goes back to page 1
        if (changes.q !== undefined) setSyncedQ(changes.q ?? '');
        const href = exploreHref(next);
        startTransition(() => (mode === 'push' ? router.push(href, { scroll: false }) : router.replace(href, { scroll: false })));
    }

    // On the search page, typing searches after a short pause
    useEffect(() => {
        if (!liveSearch || q.trim() === urlQ) return;
        const t = setTimeout(() => go({ q: q.trim() || undefined }, 'replace'), 350);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [q, liveSearch]);

    function onRashi(value: string) {
        const r = normalizeRashi(value) ?? undefined;
        // Drop a nakshatra that doesn't belong to the newly chosen rashi
        const keepNak = r && filters.nakshatra && rashisForNakshatra(filters.nakshatra).includes(r);
        go({ rashi: r, nakshatra: keepNak ? filters.nakshatra : undefined });
    }

    const nakOptions: readonly Nakshatra[] = filters.rashi ? nakshatrasForRashi(filters.rashi) : NAKSHATRA_KEYS;
    const anyFilter = Boolean(filters.rashi || filters.nakshatra || filters.gender || filters.letter || filters.q || q);

    return (
        <form
            role="search"
            onSubmit={(e) => { e.preventDefault(); go({ q: q.trim() || undefined }); }}
            className="grid grid-cols-1 gap-3 rounded-2xl border border-stone-200 bg-[#FAF7F2] p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1.4fr_1.4fr_0.8fr_auto]"
            aria-busy={isPending}
        >
            <label className="block">
                <span className={labelClass}>Search</span>
                <input
                    type="search"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder={liveSearch ? 'Name, meaning or origin' : 'Name, meaning or origin – press Enter'}
                    enterKeyHint="search"
                    className={selectClass}
                />
            </label>

            <label className="block">
                <span className={labelClass}>Gender</span>
                <select value={filters.gender ?? ''} onChange={(e) => go({ gender: (e.target.value || undefined) as Gender | undefined })} className={selectClass}>
                    <option value="">All</option>
                    {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
            </label>

            <label className="block">
                <span className={labelClass}>Rashi (moon sign)</span>
                <select value={filters.rashi ?? ''} onChange={(e) => onRashi(e.target.value)} className={selectClass}>
                    <option value="">All rashis</option>
                    {RASHIS.map((r) => (
                        <option key={r.key} value={r.key}>{r.symbol} {r.key} ({r.english})</option>
                    ))}
                </select>
            </label>

            <label className="block">
                <span className={labelClass}>Nakshatra (birth star)</span>
                <select
                    value={filters.nakshatra ?? ''}
                    onChange={(e) => go({ nakshatra: normalizeNakshatra(e.target.value) ?? undefined })}
                    className={selectClass}
                >
                    <option value="">{filters.rashi ? `All in ${filters.rashi}` : 'All nakshatras'}</option>
                    {nakOptions.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
            </label>

            <label className="block">
                <span className={labelClass}>Letter</span>
                <select value={filters.letter ?? ''} onChange={(e) => go({ letter: e.target.value || undefined })} className={selectClass}>
                    <option value="">Any</option>
                    {LETTERS.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
            </label>

            <div className="flex items-end">
                <button
                    type="button"
                    disabled={!anyFilter}
                    onClick={() => { setQ(''); setSyncedQ(''); startTransition(() => router.push('/names', { scroll: false })); }}
                    className="w-full rounded-xl px-4 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-200 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    Clear
                </button>
            </div>
        </form>
    );
}
