'use client';

import { useRouter } from 'next/navigation';
import { SlidersHorizontal } from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';
import { countExtraFilters, exploreHref, type NameFilters } from '@/lib/exploreUrls';
import { REGIONS, RELIGIONS, ROOTS, THEMES } from '@/lib/nameFacets';
import { NUMBER_PLANETS } from '@/lib/numerology';
import { GENDERS, type Gender } from '@/lib/nameRecord';
import {
    NAKSHATRA_KEYS, RASHIS, nakshatrasForRashi, normalizeNakshatra, normalizeRashi, rashisForNakshatra,
    type Nakshatra,
} from '@/lib/vedicAstrology';

const selectClass =
    'w-full rounded-xl border border-mist bg-white px-3 py-2.5 text-[0.95rem] text-ink focus:border-marigold-400 focus:outline-none focus:ring-2 focus:ring-marigold-300';
const labelClass = 'mb-1 block text-sm font-medium text-ink-soft';
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

interface Props {
    /** The filters of the page being shown (from its clean path or its query string). */
    filters: NameFilters;
    /** Search as you type (on the /names search page). Elsewhere a search starts when you press Enter. */
    liveSearch?: boolean;
    /** How many names have each filter value, keyed like "num|2" or "region|tamil". */
    counts?: Record<string, number>;
}

const LENGTHS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12];
const SOUNDS = ['aa', 'ka', 'ki', 'sha', 'shi', 'vi', 'ri', 'ma', 'na', 'pra', 'ha', 'di', 'an', 'ar', 'dev', 'sa', 'ta', 'ya'];
/** Common Indian name endings, offered as suggestions in the ends-with box */
const ENDINGS = ['a', 'i', 'an', 'av', 'esh', 'ika', 'ita', 'ini', 'ya', 'raj', 'deep', 'preet', 'veer', 'nath', 'dev'];

/**
 * Search box + Gender / Rashi / Nakshatra / Letter dropdowns. Every change navigates to the matching URL: a clean,
 * shareable path like /names/boy/rashi/mesha when possible, or the /names search page for searches.
 */
export default function ExploreFilters({ filters, liveSearch = false, counts = {} }: Props) {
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
        // Text typed in the search box but not yet entered goes along with a dropdown change, rather than being lost
        const typed = !('q' in changes) && q.trim() !== urlQ ? { q: q.trim() || undefined } : {};
        const next: NameFilters = { ...filters, ...typed, ...changes, page: undefined }; // any change goes back to page 1
        if ('q' in typed) setSyncedQ(typed.q ?? '');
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
    const extras = countExtraFilters(filters);
    const anyFilter = Boolean(filters.rashi || filters.nakshatra || filters.gender || filters.letter || filters.q || q || extras);
    const [moreOpen, setMoreOpen] = useState(extras > 0);
    // On phones only the search box shows until "Filters" is tapped, so names appear on the first screen
    const chosen = [filters.gender, filters.rashi, filters.nakshatra, filters.letter].filter(Boolean).length + extras;
    const [phoneOpen, setPhoneOpen] = useState(false);
    const phoneHide = phoneOpen ? '' : 'max-sm:hidden';
    const [sound, setSound] = useState(filters.sound ?? '');
    // Same for the sound box: follow the page when its sound changes from outside (back button, a link)
    const [syncedSound, setSyncedSound] = useState(filters.sound ?? '');
    if ((filters.sound ?? '') !== syncedSound) {
        setSyncedSound(filters.sound ?? '');
        setSound(filters.sound ?? '');
    }
    const [end, setEnd] = useState(filters.end ?? '');
    // And the ends-with box
    const [syncedEnd, setSyncedEnd] = useState(filters.end ?? '');
    if ((filters.end ?? '') !== syncedEnd) {
        setSyncedEnd(filters.end ?? '');
        setEnd(filters.end ?? '');
    }
    const applyEnd = () => {
        const v = end.toLowerCase().replace(/[^a-z]/g, '').slice(0, 5);
        if (v !== (filters.end ?? '')) go({ end: v || undefined });
    };
    const count = (key: string) => (counts[key] ? ` (${counts[key].toLocaleString('en-IN')})` : '');
    const applySound = () => {
        const v = sound.toLowerCase().replace(/[^a-z]/g, '').slice(0, 5);
        if (v !== (filters.sound ?? '')) go({ sound: v || undefined });
    };

    return (
        <form
            role="search"
            onSubmit={(e) => { e.preventDefault(); go({ q: q.trim() || undefined }); }}
            className="grid grid-cols-1 gap-3 rounded-2xl border border-mist bg-white p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1.4fr_1.4fr_0.8fr_auto]"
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

            <button
                type="button"
                onClick={() => setPhoneOpen((o) => !o)}
                aria-expanded={phoneOpen}
                aria-controls="name-filters"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-mist px-4 py-2.5 text-[0.95rem] font-bold text-ink-soft sm:hidden"
            >
                <SlidersHorizontal aria-hidden className="h-4 w-4" />
                {phoneOpen ? 'Hide filters' : 'Filters'}
                {chosen > 0 && <span className="rounded-full bg-marigold-400 px-2 text-xs text-night-950">{chosen}</span>}
            </button>

            <label id="name-filters" className={`block ${phoneHide}`}>
                <span className={labelClass}>Gender</span>
                <select value={filters.gender ?? ''} onChange={(e) => go({ gender: (e.target.value || undefined) as Gender | undefined })} className={selectClass}>
                    <option value="">All</option>
                    {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
            </label>

            <label className={`block ${phoneHide}`}>
                <span className={labelClass}>Rashi (moon sign)</span>
                <select value={filters.rashi ?? ''} onChange={(e) => onRashi(e.target.value)} className={selectClass}>
                    <option value="">All rashis</option>
                    {RASHIS.map((r) => (
                        <option key={r.key} value={r.key}>{r.symbol} {r.key} ({r.english})</option>
                    ))}
                </select>
            </label>

            <label className={`block ${phoneHide}`}>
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

            <label className={`block ${phoneHide}`}>
                <span className={labelClass}>Letter</span>
                <select value={filters.letter ?? ''} onChange={(e) => go({ letter: e.target.value || undefined })} className={selectClass}>
                    <option value="">Any</option>
                    {LETTERS.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
            </label>

            <div className={`flex items-end ${anyFilter ? phoneHide : 'invisible max-sm:hidden'}`}>
                <button
                    type="button"
                    disabled={!anyFilter}
                    onClick={() => { setQ(''); setSyncedQ(''); setSound(''); setEnd(''); startTransition(() => router.push('/names', { scroll: false })); }}
                    className="w-full rounded-xl px-4 py-2.5 text-[0.95rem] font-medium text-ink-soft hover:bg-night-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    Clear
                </button>
            </div>

            <div className={`col-span-full border-t border-mist pt-3 ${phoneHide}`}>
                <button
                    type="button"
                    onClick={() => setMoreOpen((o) => !o)}
                    aria-expanded={moreOpen}
                    aria-controls="more-filters"
                    className="inline-flex items-center gap-2 rounded-full border border-mist px-4 py-1.5 text-sm font-bold text-ink-soft hover:border-marigold-400 hover:text-ink"
                >
                    <SlidersHorizontal aria-hidden className="h-4 w-4" />
                    {moreOpen ? 'Fewer filters' : 'More filters'}
                    {extras > 0 && <span className="rounded-full bg-marigold-400 px-2 text-xs text-night-950">{extras}</span>}
                </button>
                <span className="ml-3 text-sm text-ink-faint">Numerology, theme, religion, region, starting sound, ending, length and sort order</span>
            </div>

            {moreOpen && (
                <div id="more-filters" className={`${phoneHide} col-span-full grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4`}>
                    <label className="block">
                        <span className={labelClass}>Sort by</span>
                        <select value={filters.sort ?? ''} onChange={(e) => go({ sort: e.target.value === 'az' ? 'az' : undefined })} className={selectClass}>
                            <option value="">Most popular first</option>
                            <option value="az">A to Z</option>
                        </select>
                    </label>
                    <label className="block">
                        <span className={labelClass}>Numerology number</span>
                        <select value={filters.num ?? ''} onChange={(e) => go({ num: Number(e.target.value) || undefined })} className={selectClass}>
                            <option value="">Any number</option>
                            {Object.entries(NUMBER_PLANETS).map(([n, p]) => <option key={n} value={n}>{n}, {p}{count(`num|${n}`)}</option>)}
                        </select>
                    </label>
                    <label className="block">
                        <span className={labelClass}>Theme</span>
                        <select value={filters.theme ?? ''} onChange={(e) => go({ theme: (e.target.value || undefined) as NameFilters['theme'] })} className={selectClass}>
                            <option value="">Any theme</option>
                            {THEMES.map((t) => <option key={t.key} value={t.key}>{t.label}{count(`theme|${t.key}`)}</option>)}
                        </select>
                    </label>
                    <label className="block">
                        <span className={labelClass}>Religion or culture</span>
                        <select value={filters.religion ?? ''} onChange={(e) => go({ religion: (e.target.value || undefined) as NameFilters['religion'] })} className={selectClass}>
                            <option value="">All cultures</option>
                            {RELIGIONS.map((r) => <option key={r.key} value={r.key}>{r.label}{count(`religion|${r.key}`)}</option>)}
                        </select>
                    </label>
                    <label className="block">
                        <span className={labelClass}>Region or language</span>
                        <select value={filters.region ?? ''} onChange={(e) => go({ region: (e.target.value || undefined) as NameFilters['region'] })} className={selectClass}>
                            <option value="">All regions</option>
                            {REGIONS.map((r) => <option key={r.key} value={r.key}>{r.label}{count(`region|${r.key}`)}</option>)}
                        </select>
                    </label>
                    <label className="block">
                        <span className={labelClass}>Root language</span>
                        <select value={filters.root ?? ''} onChange={(e) => go({ root: (e.target.value || undefined) as NameFilters['root'] })} className={selectClass}>
                            <option value="">All roots</option>
                            {ROOTS.filter((r) => counts[`root|${r}`]).map((r) => <option key={r} value={r}>{r}{count(`root|${r}`)}</option>)}
                        </select>
                    </label>
                    <fieldset className="block">
                        <legend className={labelClass}>Starts with / ends with</legend>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                aria-label="Starts with the sound"
                                list="sound-ideas"
                                value={sound}
                                onChange={(e) => setSound(e.target.value)}
                                onBlur={applySound}
                                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applySound(); } }}
                                maxLength={5}
                                autoComplete="off"
                                placeholder="Sha, Vi"
                                className={selectClass}
                            />
                            <input
                                type="text"
                                aria-label="Ends with"
                                list="end-ideas"
                                value={end}
                                onChange={(e) => setEnd(e.target.value)}
                                onBlur={applyEnd}
                                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyEnd(); } }}
                                maxLength={5}
                                autoComplete="off"
                                placeholder="ika, an"
                                className={selectClass}
                            />
                        </div>
                        <datalist id="sound-ideas">
                            {SOUNDS.map((s) => <option key={s} value={s.charAt(0).toUpperCase() + s.slice(1)} />)}
                        </datalist>
                        <datalist id="end-ideas">
                            {ENDINGS.map((s) => <option key={s} value={s} />)}
                        </datalist>
                    </fieldset>
                    <fieldset className="block">
                        <legend className={labelClass}>Number of letters</legend>
                        <div className="flex gap-2">
                            <select aria-label="At least" value={filters.minLen ?? ''} onChange={(e) => go({ minLen: Number(e.target.value) || undefined })} className={selectClass}>
                                <option value="">At least</option>
                                {LENGTHS.map((n) => <option key={n} value={n}>{n}+</option>)}
                            </select>
                            <select aria-label="At most" value={filters.maxLen ?? ''} onChange={(e) => go({ maxLen: Number(e.target.value) || undefined })} className={selectClass}>
                                <option value="">At most</option>
                                {LENGTHS.map((n) => <option key={n} value={n}>up to {n}</option>)}
                            </select>
                        </div>
                    </fieldset>
                </div>
            )}
        </form>
    );
}
