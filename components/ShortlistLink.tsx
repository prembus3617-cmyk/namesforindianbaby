'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useShortlist } from '@/lib/shortlist';

/** Header link to the shortlist, with how many names are saved. Compact: the heart and count only, for phones. */
export default function ShortlistLink({ compact = false }: { compact?: boolean }) {
    const { items } = useShortlist();
    return (
        <Link
            href="/shortlist"
            aria-label={compact ? `Shortlist${items.length ? `, ${items.length} saved` : ''}` : undefined}
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 font-medium text-night-100 hover:bg-white/10 hover:text-marigold-300"
        >
            <Heart aria-hidden className={`${compact ? 'h-5 w-5' : 'h-4 w-4'} ${items.length ? 'fill-kumkum-500 text-kumkum-500' : ''}`} />
            {!compact && 'Shortlist'}
            {items.length > 0 && (
                <span className="rounded-full bg-marigold-400 px-1.5 text-xs font-bold leading-5 text-night-950">
                    {items.length}
                    <span className="sr-only"> saved</span>
                </span>
            )}
        </Link>
    );
}
