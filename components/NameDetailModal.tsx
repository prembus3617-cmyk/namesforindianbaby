'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { browsePath, nameHref } from '@/lib/exploreUrls';
import type { NameRecord } from '@/lib/nameRecord';
import VedicBadges from './VedicBadges';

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
            <div className="absolute inset-0 bg-stone-900/50 backdrop-blur-sm" onClick={onClose} aria-hidden />
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="name-modal-title"
                className="relative max-h-[90vh] w-full overflow-y-auto rounded-t-3xl bg-[#FAF7F2] p-6 shadow-xl sm:max-w-lg sm:rounded-3xl sm:p-8"
            >
                <button
                    ref={closeRef}
                    type="button"
                    onClick={onClose}
                    className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-xl text-stone-500 hover:bg-stone-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                    aria-label="Close"
                >
                    ×
                </button>

                <span className="inline-block rounded-full bg-stone-200 px-3 py-1 text-xs uppercase tracking-wider text-stone-700">
                    {name.gender} • {name.origin}
                </span>
                <h2 id="name-modal-title" className="mt-3 font-serif text-4xl text-stone-900">{name.name}</h2>
                {name.pronunciation && <p className="mt-1 text-sm text-stone-500">{name.pronunciation}</p>}

                <p className="mt-4 text-lg leading-relaxed text-stone-700">{name.meaning}</p>

                <section className="mt-6 border-t border-stone-200 pt-5" aria-label="Rashi and Nakshatra">
                    <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Rashi &amp; Nakshatra</h3>
                    <VedicBadges
                        rashi={name.rashi}
                        nakshatra={name.nakshatra}
                        pada={name.pada}
                        startingSyllable={name.startingSyllable}
                        astroSource={name.astroSource}
                    />
                </section>

                <div className="mt-6 flex flex-wrap gap-3 border-t border-stone-200 pt-5 text-sm">
                    <Link href={nameHref(name.slug)} className="rounded-xl bg-amber-600 px-4 py-2 font-medium text-white hover:bg-amber-700">
                        Open full page
                    </Link>
                    {name.rashi && (
                        <Link href={browsePath({ rashi: name.rashi })!} onClick={onClose} className="rounded-xl bg-amber-100 px-4 py-2 font-medium text-amber-800 hover:bg-amber-200">
                            More {name.rashi} names
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}
