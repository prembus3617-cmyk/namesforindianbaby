'use client';

import Link from 'next/link';
import type { MouseEvent } from 'react';
import { nameHref } from '@/lib/exploreUrls';
import type { NameRecord } from '@/lib/nameRecord';
import { GENDER_DOT } from '@/lib/genderStyle';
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
            className="group flex h-full w-full flex-col rounded-2xl border border-mist bg-white p-5 text-left transition-colors hover:border-marigold-400 hover:bg-marigold-50/40"
        >
            <span className="flex items-center gap-2 text-sm text-ink-faint">
                <span aria-hidden className={`h-2 w-2 rounded-full ${GENDER_DOT[name.gender] ?? 'bg-ink-faint'}`} />
                {name.gender}, {name.origin.split('/')[0].trim()}
            </span>
            <span className="mt-1.5 font-display text-[1.9rem] leading-tight text-ink">{name.name}</span>
            <span className="mt-1 line-clamp-2 text-[0.95rem] leading-snug text-ink-soft">{name.meaning}</span>
            <span className="mt-auto border-t border-mist pt-3 group-hover:border-marigold-100">
                <VedicBadges variant="inline" rashi={name.rashi} nakshatra={name.nakshatra} />
            </span>
        </Link>
    );
}
