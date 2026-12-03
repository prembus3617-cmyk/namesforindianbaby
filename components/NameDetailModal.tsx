'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { browsePath, nameHref } from '@/lib/exploreUrls';
import type { NameRecord } from '@/lib/nameRecord';
import { GENDER_DOT } from '@/lib/genderStyle';
import FamilyMonogram from './FamilyMonogram';
import ListenButton from './ListenButton';
import NakshatraCheck from './NakshatraCheck';
import NameFacts from './NameFacts';
import NameStory from './NameStory';
import ShortlistButton from './ShortlistButton';
import VedicBadges from './VedicBadges';
import WhatsAppShare from './WhatsAppShare';

interface Props {
    name: NameRecord | null;
    onClose: () => void;
}

/** Accessible detail popup: Escape or the backdrop closes it, focus moves into it, the page behind doesn't scroll. */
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
                    className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full text-2xl text-night-100 hover:bg-white/10"
                    aria-label="Close"
                >
                    ×
                </button>

                <div className="starfield px-6 pb-6 pt-8 text-white sm:px-8">
                    <span className="flex items-center gap-2 text-sm text-night-100/80">
                        <span aria-hidden className={`h-2 w-2 rounded-full ${GENDER_DOT[name.gender] ?? 'bg-night-300'}`} />
                        {name.gender}, {name.origin}
                    </span>
                    <h2 id="name-modal-title" className="mt-2 font-display text-5xl leading-tight">{name.name}</h2>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                        {name.pronunciation && <p className="text-lg text-night-300">{name.pronunciation}</p>}
                        <ListenButton name={name.name} />
                    </div>
                </div>

                <div className="p-6 sm:p-8">
                <p className="text-lg leading-relaxed text-ink">{name.meaning}</p>

                <div className="mt-5">
                    <NameFacts data={name} compact />
                </div>

                <section className="mt-6 border-t border-mist pt-5" aria-label="Rashi and Nakshatra">
                    <h3 className="mb-3 font-bold text-ink">Rashi and nakshatra</h3>
                    <VedicBadges
                        rashi={name.rashi}
                        nakshatra={name.nakshatra}
                        pada={name.pada}
                        startingSyllable={name.startingSyllable}
                        astroSource={name.astroSource}
                    />
                </section>

                <div className="mt-5">
                    <NakshatraCheck name={name.name} nakshatra={name.nakshatra} rashi={name.rashi} />
                </div>

                <div className="mt-6 border-t border-mist pt-5">
                    <NameStory data={name} compact />
                </div>

                <div className="mt-6">
                    <FamilyMonogram name={name.name} />
                </div>

                <Link href={'/tools/domain?name=' + name.slug} className="mt-4 block rounded-2xl border border-mist p-4 hover:border-marigold-400">
                    <span className="block font-bold text-ink">Is {name.name} free online?</span>
                    <span className="block text-sm text-ink-soft">Check .com and .in addresses and social handles</span>
                </Link>

                <div className="mt-6 flex flex-wrap gap-3 border-t border-mist pt-5">
                    <Link href={nameHref(name.slug)} className="rounded-xl bg-marigold-400 px-4 py-2 font-bold text-night-950 hover:bg-marigold-300">
                        Open full page
                    </Link>
                    {name.rashi && (
                        <Link href={browsePath({ rashi: name.rashi })!} onClick={onClose} className="rounded-xl border border-mist px-4 py-2 font-medium text-ink hover:border-marigold-400">
                            More {name.rashi} names
                        </Link>
                    )}
                </div>
                </div>

                {/* Actions stay in reach at the bottom while the popup scrolls */}
                <div className="sticky bottom-0 flex flex-wrap gap-2 border-t border-mist bg-white/95 px-6 py-3 backdrop-blur sm:px-8">
                    <ShortlistButton data={name} />
                    <WhatsAppShare name={name.name} meaning={name.meaning} slug={name.slug} />
                </div>
            </div>
        </div>
    );
}
