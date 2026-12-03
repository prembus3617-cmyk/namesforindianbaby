import type { NameRecord } from '@/lib/nameRecord';
import { numerologyFor } from '@/lib/numerology';

/**
 * Popularity as a band. The stored ranks repeat (two names can both be #20), so an exact "#20" would claim more
 * precision than the data has.
 */
function popularityBand(rank: number): string {
    if (rank <= 10) return 'Top 10';
    if (rank <= 25) return 'Top 25';
    if (rank <= 50) return 'Top 50';
    return 'Top 100';
}

/**
 * Quick facts row: numerology number with its ruling planet, and popularity rank when the name has one.
 * `compact` is for the popup; the full version also shows origin and first letter (on the name page).
 */
export default function NameFacts({ data, compact = false }: { data: NameRecord; compact?: boolean }) {
    const num = numerologyFor(data.name, data.numerology);
    const facts: { label: string; value: string; note?: string }[] = [];
    if (!compact) facts.push({ label: 'Origin', value: data.origin });
    if (num) facts.push({ label: 'Numerology', value: `${num.number}, ${num.planetShort}`, note: compact ? undefined : `Ruled by ${num.planet}` });
    if (data.rank != null) facts.push({ label: 'Popularity', value: popularityBand(data.rank), note: compact ? undefined : 'Among the names parents pick most' });
    if (!compact) facts.push({ label: 'Starts with', value: `Letter ${data.letter}` });
    if (facts.length === 0) return null;

    return (
        <dl className={`grid gap-px overflow-hidden rounded-2xl border border-mist bg-mist ${compact ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-4'}`}>
            {facts.map((f) => (
                <div key={f.label} className={`bg-white ${compact ? 'px-4 py-3' : 'p-5'}`}>
                    <dt className="text-sm text-ink-faint">{f.label}</dt>
                    <dd className={`mt-0.5 font-display leading-tight text-ink ${compact ? 'text-lg' : 'text-xl'}`}>{f.value}</dd>
                    {f.note && <dd className="mt-1 text-sm text-ink-faint">{f.note}</dd>}
                </div>
            ))}
        </dl>
    );
}
