'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { browsePath, nameHref } from '@/lib/exploreUrls';
import type { NameRecord } from '@/lib/nameRecord';
import { GENDER_DOT } from '@/lib/genderStyle';
import { scriptLang } from '@/lib/nameScript';
import { numerologyFor } from '@/lib/numerology';
import { getNakshatraInfo, getRashiInfo, syllablesForRashi } from '@/lib/vedicAstrology';
import Accordion from './Accordion';
import FamilyMonogram from './FamilyMonogram';
import ListenButton from './ListenButton';
import MeaningSourceNote from './MeaningSourceNote';
import ShortlistButton from './ShortlistButton';
import { SwapNote } from './VedicBadges';
import DomainCheck from './tools/DomainCheck';
import WhatsAppShare from './WhatsAppShare';

interface Props {
    name: NameRecord | null;
    onClose: () => void;
}

/** One cell of the quick facts grid. */
function Fact({ label, children, note, wide = false }: { label: string; children: React.ReactNode; note?: React.ReactNode; wide?: boolean }) {
    return (
        <div className={`bg-white px-3.5 py-3 ${wide ? 'col-span-2' : ''}`}>
            <dt className="text-xs font-medium uppercase tracking-wide text-ink-faint">{label}</dt>
            <dd className="mt-0.5 font-display text-lg leading-tight text-ink">{children}</dd>
            {note && <dd className="mt-0.5 text-xs text-ink-faint">{note}</dd>}
        </div>
    );
}

/**
 * Accessible detail popup, kept short for phones: name with its Listen button and meaning, a facts grid of
 * rashi / numerology / lucky syllables, the best suited nakshatra as badges (each detail shown once), the
 * other tools folded into accordions, and shortlist + share pinned at the bottom.
 * Escape or the backdrop closes it, focus moves into it, the page behind doesn't scroll.
 */
export default function NameDetailModal({ name, onClose }: Props) {
    const closeRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!name) return;
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        document.addEventListener('keydown', onKey);
        closeRef.current?.focus();
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = prevOverflow;
        };
    }, [name, onClose]);

    if (!name) return null;

    const rashi = name.rashi ? getRashiInfo(name.rashi) : null;
    const padaSyllable = name.nakshatra && name.pada ? getNakshatraInfo(name.nakshatra).padas[name.pada - 1]?.syllable : null;
    const num = numerologyFor(name.name, name.numerology);
    const hasFacts = Boolean(rashi || num);

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="presentation">
            <div className="absolute inset-0 bg-night-950/60 backdrop-blur-sm" onClick={onClose} aria-hidden />
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="name-modal-title"
                className="relative max-h-[90vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-xl sm:max-w-lg sm:rounded-3xl"
            >
                <button
                    ref={closeRef}
                    type="button"
                    onClick={onClose}
                    className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full text-2xl text-night-100 hover:bg-white/10"
                    aria-label="Close"
                >
                    ×
                </button>

                {/* Compact header: name with Listen beside it, meaning right below */}
                <div className="starfield px-5 pb-5 pt-6 text-white sm:px-7">
                    <span className="flex items-center gap-2 pr-10 text-sm text-night-100/80">
                        <span aria-hidden className={`h-2 w-2 rounded-full ${GENDER_DOT[name.gender] ?? 'bg-night-300'}`} />
                        {name.gender}, {name.origin}
                    </span>
                    <div className="mt-1 flex items-center gap-3">
                        <h2 id="name-modal-title" className="break-words font-display text-4xl leading-tight sm:text-5xl">{name.name}</h2>
                        <ListenButton name={name.name} compact />
                    </div>
                    {name.script && <p {...scriptLang(name.script)} className="text-2xl leading-snug text-marigold-300">{name.script}</p>}
                    {name.pronunciation && <p className="text-night-300">{name.pronunciation}</p>}
                    <p className="mt-2 text-lg leading-snug text-marigold-100">{name.meaning}</p>
                </div>

                <div className="px-5 pt-5 sm:px-7">
                    <div className="mb-4 empty:hidden"><MeaningSourceNote slug={name.slug} compact /></div>
                    {hasFacts && (
                        <>
                            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-mist bg-mist">
                                <Fact label="Rashi" note={rashi?.english}>
                                    {rashi ? <><span aria-hidden className="text-marigold-600">{rashi.symbol}</span> {rashi.key}</> : '–'}
                                </Fact>
                                <Fact label="Numerology" note={num ? `Ruled by ${num.planet}` : undefined}>
                                    {num ? num.number : '–'}
                                </Fact>
                                <Fact label={rashi ? `Lucky syllables for ${rashi.key}` : 'Lucky syllables'} wide>
                                    {rashi ? (
                                        <span className="flex flex-wrap gap-x-1.5 font-sans text-sm leading-6">
                                            {syllablesForRashi(rashi.key).map((s, i) => (
                                                <span key={s + i} className={s === padaSyllable ? 'rounded bg-night-900 px-1 font-bold text-white' : 'text-ink-soft'}>
                                                    {s}
                                                </span>
                                            ))}
                                        </span>
                                    ) : '–'}
                                </Fact>
                            </dl>
                            <p className="mt-2 text-xs text-ink-faint">
                                From the name&apos;s first syllable (traditional chart) and Chaldean numerology. Confirm with your family priest.
                            </p>
                        </>
                    )}

                    {/* Tools: the domain check stays folded away until tapped */}
                    <div className="mt-4 border-t border-mist">
                        {/* Read-only: the star this name's first syllable belongs to, worked out from the chart */}
                        <section aria-labelledby="best-nakshatra" className="border-b border-mist py-3.5">
                            <h3 id="best-nakshatra" className="font-bold text-ink">Best suited birth nakshatras</h3>
                            {name.nakshatra ? (
                                <ul className="mt-2 flex flex-wrap gap-2 text-sm">
                                    <li className="inline-flex items-center gap-1.5 rounded-full bg-night-900 px-3 py-1 font-medium text-white">
                                        <span aria-hidden className="text-marigold-300">✦</span>
                                        {name.nakshatra}{name.pada ? <span className="text-night-100/80">· Pada {name.pada}</span> : null}
                                    </li>
                                    {name.startingSyllable && (
                                        <li className="inline-flex items-center gap-1 rounded-full bg-marigold-50 px-3 py-1 text-marigold-800 ring-1 ring-marigold-100">
                                            Starts with “{name.startingSyllable}” <SwapNote name={name.name} syllable={name.startingSyllable} />
                                        </li>
                                    )}
                                </ul>
                            ) : (
                                <p className="mt-1 text-sm text-ink-soft">This name&apos;s first sound isn&apos;t in the traditional naming chart.</p>
                            )}
                            <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium">
                                <Link href="/#nakshatra" onClick={onClose} className="text-marigold-700 underline-offset-4 hover:underline">
                                    Browse names by Nakshatra →
                                </Link>
                                <Link href="/tools/nakshatra" onClick={onClose} className="text-marigold-700 underline-offset-4 hover:underline">
                                    Find Nakshatra from birth date &amp; time →
                                </Link>
                            </p>
                        </section>
                        {/* Always open: parents enjoy trying their initials, so it shouldn't hide behind a tap */}
                        <section aria-labelledby="family-monogram" className="border-b border-mist pt-3.5 pb-4">
                            <h3 id="family-monogram" className="font-bold text-ink">Family monogram</h3>
                            <p className="mb-3 text-sm text-ink-faint">{name.name}&apos;s initials with your family&apos;s</p>
                            <FamilyMonogram name={name.name} bare />
                        </section>
                        <Accordion title={`Is ${name.name} free online?`} hint=".com, .in and social handles">
                            <DomainCheck initialName={name.name} compact />
                        </Accordion>
                    </div>

                    {/* Secondary links: quiet text, not buttons */}
                    <p className="flex flex-wrap gap-x-5 gap-y-1 py-4 text-sm font-medium">
                        <Link href={nameHref(name.slug)} className="text-marigold-700 underline-offset-4 hover:underline">
                            Open full page →
                        </Link>
                        {name.rashi && (
                            <Link href={browsePath({ rashi: name.rashi })!} onClick={onClose} className="text-marigold-700 underline-offset-4 hover:underline">
                                More {name.rashi} names →
                            </Link>
                        )}
                    </p>
                </div>

                {/* Only the two main actions stay pinned at the bottom */}
                <div className="sticky bottom-0 grid grid-cols-2 gap-2 border-t border-mist bg-white/95 px-5 py-3 backdrop-blur sm:px-7 [&>*]:justify-center [&>*]:whitespace-nowrap [&>*]:px-3 [&>*]:text-sm sm:[&>*]:text-base">
                    <ShortlistButton data={name} />
                    <WhatsAppShare name={name.name} meaning={name.meaning} slug={name.slug} />
                </div>
            </div>
        </div>
    );
}
