import type { NameRecord } from '@/lib/nameRecord';
import VedicBadges from './VedicBadges';

interface Props {
    name: NameRecord;
    onOpen: (name: NameRecord) => void;
}

/** Compact card for the Explore grid. Rashi/Nakshatra sit on one quiet line at the bottom so the card stays clean. */
export default function NameCard({ name, onOpen }: Props) {
    return (
        <button
            type="button"
            onClick={() => onOpen(name)}
            className="group flex h-full w-full flex-col rounded-2xl border border-stone-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            aria-label={`${name.name}: ${name.meaning}. Open details`}
        >
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                {name.gender} · {name.origin.split('/')[0].trim()}
            </span>
            <span className="mt-1 font-serif text-2xl text-stone-900 group-hover:text-amber-700">{name.name}</span>
            <span className="mt-1 line-clamp-2 text-sm text-stone-600">{name.meaning}</span>
            <span className="mt-auto pt-3">
                <VedicBadges variant="inline" rashi={name.rashi} nakshatra={name.nakshatra} />
            </span>
        </button>
    );
}
