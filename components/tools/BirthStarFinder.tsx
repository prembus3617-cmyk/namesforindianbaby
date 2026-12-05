'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, useTransition } from 'react';
import { namesForStar, type BoyAndGirlNames, type StarNames } from '@/app/tools/nakshatra/actions';
import NameGrid from '@/components/NameGrid';
import BirthCityField, { type BirthPlace } from '@/components/tools/BirthCityField';
import { BIRTH_PLACES, birthStar, localToUtc, type BirthStar, type BirthStarResult } from '@/lib/birthStar';
import { browsePath } from '@/lib/exploreUrls';
import { scrollBehaviour } from '@/lib/motion';
import type { NameRecord } from '@/lib/nameRecord';
import { nameNumber } from '@/lib/numerology';
import { getRashiInfo, syllablesForNakshatra } from '@/lib/vedicAstrology';

const field = 'w-full rounded-xl border border-mist bg-white px-3 py-2.5 text-ink focus:border-marigold-400 focus:outline-none focus:ring-2 focus:ring-marigold-300';

/** A stretch of the birth day spent in one pada, for when the birth time isn't known. */
interface Segment { star: BirthStar; from: string; to: string }

/** Which padas the Moon passes through on a day, with the local times of each (checked every minute). */
function daySegments(date: string, zone: string): Segment[] {
    const start = localToUtc(date, '00:00', zone);
    if (!start) return [];
    const local = (ms: number) => new Intl.DateTimeFormat('en-IN', { timeZone: zone, hour: 'numeric', minute: '2-digit' }).format(new Date(ms));
    const segments: Segment[] = [];
    for (let m = 0; m < 24 * 60; m++) {
        const t = start.getTime() + m * 60_000;
        const star = birthStar(new Date(t), 0);
        const last = segments.at(-1);
        if (last && last.star.nakshatra === star.nakshatra && last.star.pada === star.pada) last.to = local(t + 60_000);
        else segments.push({ star, from: m === 0 ? 'midnight' : local(t), to: local(t + 60_000) });
    }
    segments.at(-1)!.to = 'midnight';
    return segments;
}

const INDIA: BirthPlace = { label: 'India', zone: 'Asia/Kolkata' };

/** The birth number (moolank): the day of the month reduced to one digit, e.g. the 23rd → 5. */
function birthNumber(date: string): number | null {
    let day = Number(date.slice(8, 10));
    if (!day) return null;
    while (day > 9) day = String(day).split('').reduce((a, d) => a + Number(d), 0);
    return day;
}

const plainSyllable = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/**
 * One line on why a name suits the baby's chart: how its first sound matches the birth star, and whether the
 * name's numerology number is the same as the birth number. Shown on each suggested name.
 */
function whyItFits(n: NameRecord, star: BirthStar, moolank: number | null): string {
    const syllables = syllablesForNakshatra(star.nakshatra);
    let why: string;
    if (n.nakshatra === star.nakshatra && n.pada === star.pada) {
        why = `Starts with “${star.syllable}”, the syllable of ${star.nakshatra} pada ${star.pada}, your baby’s own`;
    } else if (n.nakshatra === star.nakshatra && n.pada) {
        why = `Starts with “${syllables[n.pada - 1]}”, from pada ${n.pada} of the same birth star, ${star.nakshatra}`;
    } else if (n.nakshatra === star.nakshatra) {
        why = `Its first sound belongs to ${star.nakshatra}, your baby’s birth star`;
    } else {
        // A chart entry can hold two spellings ("Ju / Khi"): try each
        const like = syllables.flatMap((s) => s.split('/').map((x) => x.trim()))
            .find((s) => n.name.toLowerCase().startsWith(plainSyllable(s).toLowerCase()));
        why = like
            ? `Sounds like “${like}”, a ${star.nakshatra} syllable`
            : `A similar sound to ${star.nakshatra}’s syllables`;
    }
    const num = nameNumber(n.name, n.numerology);
    if (moolank && num === moolank) why += `. Name number ${num} matches the birth number`;
    return why + '.';
}

/** What an empty city box means: the visitor's own time zone when it's one we list (most visitors are in India). */
function guessPlace(): BirthPlace {
    try {
        const own = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const listed = BIRTH_PLACES.find((p) => p.zone === own);
        return listed ? { label: listed.label, zone: listed.zone } : INDIA;
    } catch {
        return INDIA;
    }
}

/**
 * Birth nakshatra finder. Everything is worked out in the browser: the birth date and time are never sent
 * anywhere. Only the resulting nakshatra and pada go to the server, to fetch names that suit them.
 */
export default function BirthStarFinder() {
    const [place, setPlace] = useState<BirthPlace | null>(null);
    const [fallback, setFallback] = useState(INDIA);
    const [usedPlace, setUsedPlace] = useState<BirthPlace>(INDIA);
    const [error, setError] = useState('');
    const [star, setStar] = useState<BirthStarResult | null>(null);
    const [segments, setSegments] = useState<Segment[] | null>(null);
    const [names, setNames] = useState<BoyAndGirlNames | null>(null);
    const [birthDate, setBirthDate] = useState('');
    const [pending, startTransition] = useTransition();
    const resultRef = useRef<HTMLDivElement>(null);

    // Time zones are only known in the browser, so pick the default after the first render
    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => setFallback(guessPlace()), []);

    function loadNames(s: BirthStar) {
        startTransition(async () => setNames(await namesForStar(s.nakshatra, s.pada)));
    }

    function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const date = String(form.get('date') ?? '');
        const time = String(form.get('time') ?? '');
        setError('');
        setNames(null);
        setBirthDate(date);
        if (place && !place.zone) {
            setStar(null);
            setSegments(null);
            return setError(`We couldn’t find “${place.label}”. Pick it (or a nearby city) from the list as you type, or choose a time zone instead.`);
        }
        const zone = (place ?? fallback).zone;
        setUsedPlace(place ?? fallback);

        if (!time) {
            const segs = daySegments(date, zone);
            if (!segs.length) return setError('Please enter the date of birth.');
            setStar(null);
            setSegments(segs);
            if (segs.length === 1) {
                setStar({ ...segs[0].star, nearChange: null });
                setSegments(null);
                loadNames(segs[0].star);
            }
        } else {
            const utc = localToUtc(date, time, zone);
            if (!utc) return setError('Please check the date and time of birth.');
            const s = birthStar(utc);
            setSegments(null);
            setStar(s);
            loadNames(s);
        }
        requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: scrollBehaviour(), block: 'start' }));
    }

    function pick(s: BirthStar) {
        setStar({ ...s, nearChange: null });
        loadNames(s);
    }

    const rashi = star ? getRashiInfo(star.rashi) : null;

    return (
        <>
            <form onSubmit={onSubmit} className="rounded-2xl border border-mist bg-white p-5 sm:p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                        <span className="mb-1 block font-medium text-ink-soft">Date of birth</span>
                        <input type="date" name="date" required className={field} />
                    </label>
                    <label className="block">
                        <span className="mb-1 block font-medium text-ink-soft">Time of birth <span className="text-ink-faint">(leave empty if not known)</span></span>
                        <input type="time" name="time" className={field} />
                    </label>
                    <div className="sm:col-span-2">
                        <BirthCityField place={place} onChange={setPlace} fallbackLabel={fallback.label} fieldClass={field} />
                    </div>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <button type="submit" className="rounded-xl bg-marigold-400 px-6 py-3 font-bold text-night-950 hover:bg-marigold-300">
                        Find birth star
                    </button>
                    <span className="text-sm text-ink-faint">Worked out on your device. Birth details are not sent or saved.</span>
                </div>
                {error && <p role="alert" className="mt-4 rounded-xl bg-kumkum-50 p-3 text-kumkum-700">{error}</p>}
            </form>

            <div ref={resultRef} aria-live="polite" className="scroll-mt-28">
                {segments && (
                    <section className="mt-8 rounded-2xl border border-mist bg-white p-5 sm:p-6">
                        <h2 className="font-display text-2xl text-ink">Without the time, it’s one of these</h2>
                        <p className="mt-1 text-ink-soft">The Moon moved through {segments.length} padas that day. Pick the one that covers the birth time.</p>
                        <ul className="mt-4 grid gap-2">
                            {segments.map((s) => {
                                const active = star?.nakshatra === s.star.nakshatra && star.pada === s.star.pada;
                                return (
                                    <li key={s.star.nakshatra + s.star.pada}>
                                        <button
                                            type="button"
                                            onClick={() => pick(s.star)}
                                            aria-pressed={active}
                                            className={`flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl border px-4 py-3 text-left ${active ? 'border-night-900 bg-night-900 text-white' : 'border-mist hover:border-marigold-400'}`}
                                        >
                                            <span className="font-bold">{s.star.nakshatra}, pada {s.star.pada} <span className="font-normal opacity-75">· “{s.star.syllable}”</span></span>
                                            <span className="text-sm opacity-75">{s.from} – {s.to}</span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                )}

                {star && rashi && (
                    <section className="starfield mt-8 overflow-hidden rounded-3xl p-6 text-white sm:p-8">
                        <p className="text-sm text-night-100/80">Birth star (janma nakshatra) · born in {usedPlace.label}</p>
                        <h2 className="mt-1 font-display text-4xl leading-tight sm:text-5xl">{star.nakshatra}</h2>
                        <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                            <div><dt className="text-xs uppercase tracking-wide text-night-300">Pada</dt><dd className="font-display text-2xl">{star.pada}</dd></div>
                            <div><dt className="text-xs uppercase tracking-wide text-night-300">Rashi</dt><dd className="font-display text-2xl"><span aria-hidden className="text-marigold-300">{rashi.symbol}</span> {rashi.key}</dd><dd className="text-sm text-night-100/70">{rashi.english}</dd></div>
                            <div className="col-span-2">
                                <dt className="text-xs uppercase tracking-wide text-night-300">Lucky first syllable</dt>
                                <dd className="font-display text-2xl text-marigold-300">“{star.syllable}”</dd>
                                <dd className="text-sm text-night-100/70">{star.nakshatra} syllables: {syllablesForNakshatra(star.nakshatra).join(', ')}</dd>
                            </div>
                        </dl>
                        {star.nearChange && (
                            <p className="mt-5 rounded-xl bg-white/10 p-3 text-sm text-marigold-100">
                                The Moon moved into {star.nearChange.star.nakshatra} pada {star.nearChange.star.pada} (“{star.nearChange.star.syllable}”){' '}
                                {Math.abs(star.nearChange.minutes)} minutes {star.nearChange.minutes > 0 ? 'after' : 'before'} this time.
                                If the recorded time could be off by that much, check with your priest.
                            </p>
                        )}
                        <p className="mt-5 text-sm text-night-100/70">
                            Calculated with the Lahiri ayanamsa used by Indian panchangs. Confirm with your family priest or astrologer before the naming ceremony.
                        </p>
                    </section>
                )}

                {star && (pending || names) && (
                    <section aria-labelledby="star-names" className="mt-10">
                        <h2 id="star-names" className="font-display text-3xl text-ink">
                            {pending ? 'Finding names…' : `Names for “${star.syllable}” and ${star.nakshatra}`}
                        </h2>
                        {!pending && names && (
                            <>
                                <p className="mt-1 text-ink-soft">
                                    Names that start with “{star.syllable}” come first, then other {star.nakshatra} names, which many families also accept.
                                    Each name says why it fits{birthNumber(birthDate) ? `, and whether its numerology number matches the birth number, ${birthNumber(birthDate)}` : ''}.
                                </p>
                                <GenderNames title="Boy names" gender="Boy" names={names.boy} star={star} moolank={birthNumber(birthDate)} />
                                <GenderNames title="Girl names" gender="Girl" names={names.girl} star={star} moolank={birthNumber(birthDate)} />
                                <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-medium">
                                    <Link href={browsePath({ nakshatra: star.nakshatra })!} className="text-marigold-700 underline-offset-4 hover:underline">
                                        All {star.nakshatra} names →
                                    </Link>
                                    <Link href={browsePath({ rashi: star.rashi })!} className="text-marigold-700 underline-offset-4 hover:underline">
                                        All {star.rashi} rashi names →
                                    </Link>
                                </p>
                            </>
                        )}
                    </section>
                )}
            </div>
        </>
    );
}

/** One gender's names for the birth star, with how many start with the pada's syllable and a link to the rest. */
function GenderNames({ title, gender, names, star, moolank }: { title: string; gender: 'Boy' | 'Girl'; names: StarNames; star: BirthStar; moolank: number | null }) {
    const notes = Object.fromEntries(names.items.map((n) => [n.slug, whyItFits(n, star, moolank)]));
    return (
        <div className="mt-8">
            <h3 className="flex flex-wrap items-baseline gap-x-3 font-display text-2xl text-ink">
                {title}
                <span className="font-sans text-base font-normal text-ink-soft">
                    {names.padaCount > 0
                        ? `${names.padaCount} start with “${star.syllable}”`
                        : `none start with “${star.syllable}” yet`}
                </span>
            </h3>
            {names.soundAlike > 0 && (
                <p className="mt-2 text-ink-soft">
                    {star.nakshatra} has few names of its own, so {names.total > 0 ? 'after them come' : 'here are'} names that start with a
                    similar sound ({syllablesForNakshatra(star.nakshatra).map((s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')).join(', ')}),
                    which many families also accept.
                </p>
            )}
            {names.items.length > 0
                ? <div className="mt-4"><NameGrid names={names.items} notes={notes} /></div>
                : <p className="mt-2 text-ink-soft">No {gender.toLowerCase()} names for {star.nakshatra} yet.</p>}
            {names.total > names.items.length && (
                <Link href={browsePath({ gender, nakshatra: star.nakshatra })!} className="mt-4 inline-block font-medium text-marigold-700 underline-offset-4 hover:underline">
                    See all {names.total} {gender.toLowerCase()} names for {star.nakshatra} →
                </Link>
            )}
        </div>
    );
}
