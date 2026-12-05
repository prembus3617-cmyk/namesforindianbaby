import { chartLetterSwap, getRashiInfo, type Nakshatra, type Rashi } from '@/lib/vedicAstrology';
import type { AstroSource } from '@/lib/vedicAstrology';

interface Props {
    rashi: Rashi | null;
    nakshatra: Nakshatra | null;
    pada?: 1 | 2 | 3 | 4 | null;
    startingSyllable?: string;
    /** The name itself, to explain when the chart spells its first letter differently (B read as V). */
    name?: string;
    astroSource?: AstroSource;
    /** "inline": one quiet line for cards. "full": badges for the detail popup and name page. */
    variant?: 'inline' | 'full';
    className?: string;
}

/** Rashi / Nakshatra / starting-syllable badges. Renders nothing if neither rashi nor nakshatra is known. */
export default function VedicBadges({ rashi, nakshatra, pada, startingSyllable, name, astroSource, variant = 'full', className = '' }: Props) {
    if (!rashi && !nakshatra) return null;
    const info = rashi ? getRashiInfo(rashi) : null;

    if (variant === 'inline') {
        return (
            <p className={`flex items-center gap-1.5 text-sm text-ink-faint ${className}`} aria-label={`Rashi ${rashi ?? 'unknown'}, nakshatra ${nakshatra ?? 'unknown'}`}>
                {info && <span aria-hidden className="text-marigold-700">{info.symbol}</span>}
                <span className="truncate">{[rashi, nakshatra].filter(Boolean).join(', ')}</span>
            </p>
        );
    }

    return (
        <div className={className}>
            <ul className="flex flex-wrap gap-2" aria-label="Vedic naming details">
                {info && (
                    <li className="inline-flex items-center gap-1.5 rounded-full border border-marigold-100 bg-marigold-50 px-3 py-1 text-sm text-marigold-800">
                        <span aria-hidden className="text-base leading-none">{info.symbol}</span>
                        <span><span className="font-semibold">{info.key}</span> Rashi <span className="text-marigold-700">({info.english})</span></span>
                    </li>
                )}
                {nakshatra && (
                    <li className="inline-flex items-center gap-1.5 rounded-full border border-night-100 bg-night-50 px-3 py-1 text-sm text-night-800">
                        <span aria-hidden className="leading-none text-marigold-500">✦</span>
                        <span><span className="font-semibold">{nakshatra}</span> Nakshatra{pada ? <span className="text-night-700">, pada {pada}</span> : null}</span>
                    </li>
                )}
                {startingSyllable && (
                    <li className="inline-flex items-center gap-1.5 rounded-full border border-mist bg-white px-3 py-1 text-sm text-ink-soft">
                        Starts with <span className="font-bold text-ink">“{startingSyllable}”</span>
                        <SwapNote name={name} syllable={startingSyllable} />
                    </li>
                )}
            </ul>
            {astroSource && astroSource !== 'manual' && (
                <p className="mt-3 text-sm text-ink-faint">
                    Worked out from the name&apos;s first syllable using the traditional naming chart. Confirm with your family priest or astrologer.
                </p>
            )}
        </div>
    );
}

/** "(B read as V)" after a starting syllable whose letter differs from the name's own first letter. */
export function SwapNote({ name, syllable }: { name?: string; syllable?: string | null }) {
    const swap = name ? chartLetterSwap(name, syllable) : null;
    return swap ? <span className="text-ink-soft">({swap.said} read as {swap.chart})</span> : null;
}
