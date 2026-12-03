'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useShortlist } from '@/lib/shortlist';

/** Header link to the shortlist, with how many names are saved. */
export default function ShortlistLink() {
    const { items } = useShortlist();
    return (
        <Link
            href="/shortlist"
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium text-night-100 hover:bg-white/10 hover:text-marigold-300"
        >
            <Heart aria-hidden className={`h-4 w-4 ${items.length ? 'fill-kumkum-500 text-kumkum-500' : ''}`} />
            Shortlist
            {items.length > 0 && (
                <span className="rounded-full bg-marigold-400 px-1.5 text-xs font-bold leading-5 text-night-950">
                    {items.length}
                    <span className="sr-only"> saved</span>
                </span>
            )}
        </Link>
    );
}
