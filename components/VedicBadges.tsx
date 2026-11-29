import { getRashiInfo, type Nakshatra, type Rashi } from '@/lib/vedicAstrology';
import type { AstroSource } from '@/lib/vedicAstrology';

interface Props {
    rashi: Rashi | null;
    nakshatra: Nakshatra | null;
    pada?: 1 | 2 | 3 | 4 | null;
    startingSyllable?: string;
    astroSource?: AstroSource;
    /** "inline": one quiet line for cards. "full": badges for the detail popup and name page. */
    variant?: 'inline' | 'full';
    className?: string;
}

/** Rashi / Nakshatra / starting-syllable badges. Renders nothing if neither rashi nor nakshatra is known. */
export default function VedicBadges({ rashi, nakshatra, pada, startingSyllable, astroSource, variant = 'full', className = '' }: Props) {
    if (!rashi && !nakshatra) return null;
    const info = rashi ? getRashiInfo(rashi) : null;

    if (variant === 'inline') {
        return (
            <p className={`flex items-center gap-1.5 text-xs text-stone-500 ${className}`} aria-label={`Rashi ${rashi ?? 'unknown'}, nakshatra ${nakshatra ?? 'unknown'}`}>
                {info && <span aria-hidden className="text-amber-700">{info.symbol}</span>}
                <span className="truncate">{[rashi, nakshatra].filter(Boolean).join(' · ')}</span>
            </p>
        );
    }

    return (
        <div className={className}>
            <ul className="flex flex-wrap gap-2" aria-label="Vedic naming details">
                {info && (
                    <li className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm text-amber-900">
                        <span aria-hidden className="text-base leading-none">{info.symbol}</span>
                        <span><span className="font-semibold">{info.key}</span> Rashi <span className="text-amber-700/80">· {info.english}</span></span>
                    </li>
                )}
                {nakshatra && (
                    <li className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-sm text-indigo-900">
                        <span aria-hidden className="leading-none">✦</span>
                        <span><span className="font-semibold">{nakshatra}</span> Nakshatra{pada ? <span className="text-indigo-700/80"> · Pada {pada}</span> : null}</span>
                    </li>
                )}
                {startingSyllable && (
                    <li className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1 text-sm text-stone-700">
                        Starts with <span className="font-semibold">“{startingSyllable}”</span>
                    </li>
                )}
            </ul>
            {astroSource && astroSource !== 'manual' && (
                <p className="mt-2 text-xs text-stone-500">
                    Worked out from the name&apos;s first syllable using the traditional naming chart. Confirm with your family priest or astrologer.
                </p>
            )}
        </div>
    );
}
