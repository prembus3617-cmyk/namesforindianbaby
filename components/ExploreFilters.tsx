'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import {
    NAKSHATRA_KEYS, RASHIS, nakshatrasForRashi, normalizeNakshatra, normalizeRashi, rashisForNakshatra,
    type Nakshatra, type Rashi,
} from '@/lib/vedicAstrology';

const selectClass =
    'w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500';

/** Search box + Gender / Rashi / Nakshatra dropdowns. All state lives in the URL, so results are shareable. */
export default function ExploreFilters() {
    const router = useRouter();
    const pathname = usePathname();
    const params = useSearchParams();
    const [isPending, startTransition] = useTransition();

    const rashi = normalizeRashi(params.get('rashi'));
    const nakshatra = normalizeNakshatra(params.get('nakshatra'));
    const gender = params.get('gender') ?? '';
    const [q, setQ] = useState(params.get('q') ?? '');

    // Keep the text box in sync when the URL changes from elsewhere (back button, "Clear")
    useEffect(() => { setQ(params.get('q') ?? ''); }, [params]);

    function update(changes: Record<string, string | null>) {
        const next = new URLSearchParams(params.toString());
        for (const [k, v] of Object.entries(changes)) {
            if (v) next.set(k, v); else next.delete(k);
        }
        next.delete('page'); // any filter change goes back to page 1
        const qs = next.toString();
        startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
    }

    // Typing searches after a short pause
    useEffect(() => {
        const current = params.get('q') ?? '';
        if (q.trim() === current) return;
        const t = setTimeout(() => update({ q: q.trim() || null }), 350);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [q]);

    function onRashi(value: string) {
        const r = normalizeRashi(value);
        // Drop a nakshatra that doesn't belong to the newly chosen rashi
        const keepNak = r && nakshatra && rashisForNakshatra(nakshatra).includes(r);
        update({ rashi: r, nakshatra: keepNak ? nakshatra : null });
    }

    const nakOptions: readonly Nakshatra[] = rashi ? nakshatrasForRashi(rashi as Rashi) : NAKSHATRA_KEYS;
    const anyFilter = Boolean(rashi || nakshatra || gender || q);

    return (
        <form
            role="search"
            onSubmit={(e) => { e.preventDefault(); update({ q: q.trim() || null }); }}
            className="grid grid-cols-1 gap-3 rounded-2xl border border-stone-200 bg-[#FAF7F2] p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1.4fr_1.4fr_auto]"
            aria-busy={isPending}
        >
            <label className="block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Search</span>
                <input
                    type="search"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Name, meaning or origin"
                    className={selectClass}
                />
            </label>

            <label className="block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Gender</span>
                <select value={gender} onChange={(e) => update({ gender: e.target.value || null })} className={selectClass}>
                    <option value="">All</option>
                    <option value="Boy">Boy</option>
                    <option value="Girl">Girl</option>
                    <option value="Unisex">Unisex</option>
                </select>
            </label>

            <label className="block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Rashi (moon sign)</span>
                <select value={rashi ?? ''} onChange={(e) => onRashi(e.target.value)} className={selectClass}>
                    <option value="">All rashis</option>
                    {RASHIS.map((r) => (
                        <option key={r.key} value={r.key}>{r.symbol} {r.key} ({r.english})</option>
                    ))}
                </select>
            </label>

            <label className="block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-500">Nakshatra (birth star)</span>
                <select value={nakshatra ?? ''} onChange={(e) => update({ nakshatra: e.target.value || null })} className={selectClass}>
                    <option value="">{rashi ? `All in ${rashi}` : 'All nakshatras'}</option>
                    {nakOptions.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
            </label>

            <div className="flex items-end">
                <button
                    type="button"
                    disabled={!anyFilter}
                    onClick={() => { setQ(''); update({ q: null, gender: null, rashi: null, nakshatra: null, letter: null }); }}
                    className="w-full rounded-xl px-4 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-200 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    Clear
                </button>
            </div>
        </form>
    );
}
