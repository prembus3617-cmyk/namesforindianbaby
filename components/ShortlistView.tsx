'use client';

import Link from 'next/link';
import { Heart, X } from 'lucide-react';
import { nameHref } from '@/lib/exploreUrls';
import { GENDER_DOT } from '@/lib/genderStyle';
import { useShortlist } from '@/lib/shortlist';
import { SITE_URL } from '@/lib/site';
import FamilyVotePanel from './FamilyVotePanel';
import { whatsAppHref } from './WhatsAppShare';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { currentShortlistDetails } from '@/app/shortlist/actions';

const noop = () => () => {};

/** The visitor's saved names, with remove buttons and a way to send the whole list on WhatsApp. */
export default function ShortlistView() {
    const { items, remove, refresh } = useShortlist();
    // The list lives in this browser, so the server can't know it; show nothing until it's read rather than flash "empty"
    const hydrated = useSyncExternalStore(noop, () => true, () => false);

    // Once per visit, update saved names whose meaning has since been corrected on the site
    const refreshed = useRef(false);
    useEffect(() => {
        if (!hydrated || refreshed.current || items.length === 0) return;
        refreshed.current = true;
        currentShortlistDetails(items.map((i) => i.slug)).then(refresh).catch(() => { /* offline: keep what's saved */ });
    }, [hydrated, items, refresh]);
    if (!hydrated) return <div aria-hidden className="h-40" />;

    if (items.length === 0) {
        return (
            <div className="rounded-2xl border border-dashed border-mist bg-white p-10 text-center">
                <Heart aria-hidden className="mx-auto h-8 w-8 text-kumkum-500" />
                <p className="mt-3 text-lg text-ink">Your shortlist is empty.</p>
                <p className="mt-1 text-ink-soft">Open any name and choose Add to shortlist to keep it here.</p>
                <Link href="/names" className="mt-5 inline-block rounded-xl bg-marigold-400 px-5 py-2.5 font-bold text-night-950 hover:bg-marigold-300">
                    Explore names
                </Link>
            </div>
        );
    }

    const shareText = [
        'Our baby name shortlist:',
        ...items.map((i) => `• ${i.name}: ${i.meaning}`),
        '',
        `Made on Names for Indian Baby: ${SITE_URL}`,
    ].join('\n');

    return (
        <>
            <FamilyVotePanel slugs={items.map((i) => i.slug)} />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <p className="text-ink-soft" aria-live="polite">{items.length} {items.length === 1 ? 'name' : 'names'} saved in this browser</p>
                <a
                    href={whatsAppHref(shareText)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#1f8f4e] px-4 py-2 font-bold text-white hover:bg-[#187a41]"
                >
                    Share list on WhatsApp
                </a>
            </div>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((i) => (
                    <li key={i.slug} className="relative rounded-2xl border border-mist bg-white p-5 hover:border-marigold-400">
                        <span className="flex items-center gap-2 text-sm text-ink-faint">
                            <span aria-hidden className={`h-2 w-2 rounded-full ${GENDER_DOT[i.gender] ?? 'bg-ink-faint'}`} />
                            {i.gender}
                        </span>
                        <Link href={nameHref(i.slug)} className="mt-1.5 block font-display text-[1.9rem] leading-tight text-ink hover:text-marigold-700">
                            {i.name}
                        </Link>
                        <p className="mt-1 text-[0.95rem] leading-snug text-ink-soft">{i.meaning}</p>
                        <button
                            type="button"
                            onClick={() => remove(i.slug)}
                            aria-label={`Remove ${i.name} from shortlist`}
                            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-ink-faint hover:bg-kumkum-50 hover:text-kumkum-700"
                        >
                            <X aria-hidden className="h-5 w-5" />
                        </button>
                    </li>
                ))}
            </ul>
        </>
    );
}
