'use client';

import Link from 'next/link';
import { BadgeCheck, Heart } from 'lucide-react';
import type { MouseEvent } from 'react';
import { nameHref } from '@/lib/exploreUrls';
import type { NameRecord } from '@/lib/nameRecord';
import { GENDER_DOT } from '@/lib/genderStyle';
import { meaningSourceFor } from '@/lib/meaningSources';
import { numerologyFor } from '@/lib/numerology';
import { useShortlist } from '@/lib/shortlist';
import VedicBadges from './VedicBadges';

interface Props {
    name: NameRecord;
    onOpen: (name: NameRecord) => void;
    /** Why this name was suggested, e.g. how it fits a baby's birth star. */
    note?: string;
}

/**
 * Compact card for the Explore grid. It is a real link to the name's own page, so search engines can follow it and
 * people can open it in a new tab. A plain left click opens the quick-view popup instead.
 */
export default function NameCard({ name, onOpen, note }: Props) {
    function handleClick(e: MouseEvent<HTMLAnchorElement>) {
        // Let Ctrl/Cmd/Shift/Alt-click and middle-click behave like a normal link (new tab, new window, etc.)
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        onOpen(name);
    }

    const num = numerologyFor(name.name, name.numerology);
    // The card is a link, and a button can't sit inside a link, so the heart is a sibling laid over the corner
    return (
        <div className="relative h-full">
        <Link
            href={nameHref(name.slug)}
            onClick={handleClick}
            prefetch={false}
            className="lift group flex h-full w-full flex-col rounded-[22px] border border-mist bg-white p-5 text-left active:scale-[0.985]"
        >
            <span className="flex items-center gap-2 pr-9 text-sm text-ink-faint">
                <span aria-hidden className={`h-2 w-2 rounded-full ${GENDER_DOT[name.gender] ?? 'bg-ink-faint'}`} />
                {name.gender}, {name.origin.split('/')[0].trim()}
                {name.newlyAdded && <span className="ml-auto rounded-full bg-marigold-100 px-2 py-0.5 text-xs font-bold text-marigold-800">Trending</span>}
            </span>
            <span className="mt-1.5 flex items-center gap-1.5 font-display text-[1.9rem] leading-tight text-ink">
                {name.name}
                {meaningSourceFor(name.slug) && (
                    <span title="Meaning verified">
                        <BadgeCheck aria-hidden className="h-5 w-5 text-marigold-600" />
                        <span className="sr-only">, meaning verified</span>
                    </span>
                )}
            </span>
            {name.pronunciation && <span className="text-sm text-ink-faint">{name.pronunciation}</span>}
            <span className="mt-1 line-clamp-2 text-[0.95rem] leading-snug text-ink-soft">{name.meaning}</span>
            {note && (
                <span className="my-3 flex gap-2 rounded-xl bg-marigold-50 px-3 py-2 text-sm leading-snug text-marigold-900">
                    <span aria-hidden className="text-marigold-600">✦</span>
                    <span><span className="sr-only">Why it fits: </span>{note}</span>
                </span>
            )}
            <span className="mt-auto border-t border-black/[0.06] pt-3">
                <span className="flex items-center justify-between gap-2">
                    <VedicBadges variant="inline" rashi={name.rashi} nakshatra={name.nakshatra} className="min-w-0" />
                    {num && (
                        <span className="shrink-0 rounded-full bg-night-50 px-2 py-0.5 text-xs font-bold text-night-800" title={`Numerology ${num.number}, ruled by ${num.planet}`}>
                            <span className="sr-only">Numerology </span>{num.number}
                        </span>
                    )}
                </span>
            </span>
        </Link>
        <CardHeart name={name} />
        </div>
    );
}

/** Save or unsave the name straight from the card, without opening it. */
function CardHeart({ name }: { name: NameRecord }) {
    const { has, toggle } = useShortlist();
    const saved = has(name.slug);
    return (
        <button
            type="button"
            onClick={() => toggle(name)}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${name.name} from shortlist` : `Add ${name.name} to shortlist`}
            title={saved ? 'In your shortlist' : 'Add to shortlist'}
            className="absolute right-3 top-3 rounded-full p-2 text-ink-faint hover:bg-kumkum-50 hover:text-kumkum-500"
        >
            <Heart aria-hidden className={`h-5 w-5 ${saved ? 'fill-kumkum-500 text-kumkum-500' : ''}`} />
        </button>
    );
}
