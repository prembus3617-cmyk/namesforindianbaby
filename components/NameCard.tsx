'use client';

import Link from 'next/link';
import type { MouseEvent } from 'react';
import { nameHref } from '@/lib/exploreUrls';
import type { NameRecord } from '@/lib/nameRecord';
import VedicBadges from './VedicBadges';

interface Props {
    name: NameRecord;
    onOpen: (name: NameRecord) => void;
}

/**
 * Compact card for the Explore grid. It is a real link to the name's own page, so search engines can follow it and
 * people can open it in a new tab. A plain left click opens the quick-view popup instead.
 */
export default function NameCard({ name, onOpen }: Props) {
    function handleClick(e: MouseEvent<HTMLAnchorElement>) {
        // Let Ctrl/Cmd/Shift/Alt-click and middle-click behave like a normal link (new tab, new window, etc.)
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        onOpen(name);
    }

    return (
        <Link
            href={nameHref(name.slug)}
            onClick={handleClick}
            prefetch={false}
            className="group flex h-full w-full flex-col rounded-2xl border border-stone-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        >
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                {name.gender} · {name.origin.split('/')[0].trim()}
            </span>
            <span className="mt-1 font-serif text-2xl text-stone-900 group-hover:text-amber-700">{name.name}</span>
            <span className="mt-1 line-clamp-2 text-sm text-stone-600">{name.meaning}</span>
            <span className="mt-auto pt-3">
                <VedicBadges variant="inline" rashi={name.rashi} nakshatra={name.nakshatra} />
            </span>
        </Link>
    );
}
