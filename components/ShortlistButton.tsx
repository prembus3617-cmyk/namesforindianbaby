'use client';

import { Heart } from 'lucide-react';
import type { NameRecord } from '@/lib/nameRecord';
import { useShortlist } from '@/lib/shortlist';

/** Adds the name to (or removes it from) the shortlist saved in this browser. */
export default function ShortlistButton({ data, tone = 'light' }: { data: NameRecord; tone?: 'dark' | 'light' }) {
    const { has, toggle } = useShortlist();
    const saved = has(data.slug);

    const colours = tone === 'dark'
        ? 'border-white/30 text-white hover:border-marigold-300'
        : 'border-mist bg-white text-ink hover:border-marigold-400';

    return (
        <button
            type="button"
            onClick={() => toggle(data)}
            aria-pressed={saved}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-bold ${colours}`}
        >
            <Heart aria-hidden className={`h-5 w-5 ${saved ? 'fill-kumkum-500 text-kumkum-500' : ''}`} />
            {saved ? 'Shortlisted' : 'Add to shortlist'}
        </button>
    );
}
