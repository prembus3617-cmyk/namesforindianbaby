import type { NameRecord } from '@/lib/nameRecord';
import { NUMBER_TRAITS, numerologyFor } from '@/lib/numerology';
import { chartLetterSwap, getNakshatraInfo, getRashiInfo, syllablesForRashi } from '@/lib/vedicAstrology';

/**
 * Plain-language explanation of a name: its roots, how its rashi and nakshatra come from its first syllable, the
 * rashi's lucky starting syllables and what its numerology number stands for. Works from the record alone.
 */
export default function NameStory({ data, compact = false }: { data: NameRecord; compact?: boolean }) {
    const rashi = data.rashi ? getRashiInfo(data.rashi) : null;
    const padaSyllable = data.nakshatra && data.pada ? getNakshatraInfo(data.nakshatra).padas[data.pada - 1]?.syllable : null;
    const num = numerologyFor(data.name, data.numerology);
    const swap = chartLetterSwap(data.name, data.startingSyllable);
    const roots = data.origin.split('/').map((s) => s.trim()).join(' and ');

    const sentences = [
        `${data.name} has ${roots} roots and is understood as “${data.meaning}”.`,
        data.nakshatra && padaSyllable && rashi
            ? `${swap ? `Its first letter “${swap.said}” is read as “${swap.chart}”, so its` : 'Its'} opening sound “${data.startingSyllable}” matches the “${padaSyllable}” syllable of ${data.nakshatra} nakshatra${data.pada ? ` (pada ${data.pada})` : ''}, which belongs to ${rashi.key} rashi in the traditional naming chart.`
            : null,
    ].filter(Boolean);

    const heading = compact ? 'font-bold text-ink' : 'font-display text-2xl text-ink';
    return (
        <section aria-labelledby={`story-${data.slug}`} className="space-y-4">
            <h2 id={`story-${data.slug}`} className={heading}>Meaning and roots</h2>
            <p className={`leading-relaxed text-ink-soft ${compact ? '' : 'max-w-2xl text-lg'}`}>{sentences.join(' ')}</p>

            {rashi && (
                <div className="rounded-2xl bg-marigold-50 p-4 ring-1 ring-marigold-100">
                    <p className="text-sm font-bold text-marigold-800">
                        Lucky starting syllables for {rashi.symbol} {rashi.key} ({rashi.english})
                    </p>
                    <p className="mt-2 flex flex-wrap gap-1.5">
                        {syllablesForRashi(rashi.key).map((s, i) => (
                            <span
                                key={s + i}
                                className={`rounded-md px-2 py-0.5 text-sm font-bold ring-1 ${s === padaSyllable ? 'bg-night-900 text-white ring-night-900' : 'bg-white text-ink ring-marigold-100'}`}
                            >
                                {s}
                            </span>
                        ))}
                    </p>
                </div>
            )}

            {num && (
                <p className="text-ink-soft">
                    <span className="font-bold text-ink">Numerology {num.number}</span>, ruled by {num.planet}: {NUMBER_TRAITS[num.number].toLowerCase()}.
                    <span className="block text-sm text-ink-faint">Chaldean system, the one most used for names in India.</span>
                </p>
            )}
        </section>
    );
}
