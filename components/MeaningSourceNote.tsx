import { BadgeCheck } from 'lucide-react';
import { meaningSourceFor } from '@/lib/meaningSources';

/**
 * "Meaning verified" panel: the root words and the source behind a name's meaning. Shows nothing for names whose
 * source hasn't been checked yet.
 */
export default function MeaningSourceNote({ slug, compact = false }: { slug: string; compact?: boolean }) {
    const src = meaningSourceFor(slug);
    if (!src) return null;
    return (
        <section aria-label="Where the meaning comes from" className={`rounded-2xl border border-marigold-100 bg-marigold-50 ${compact ? 'p-4' : 'p-5'}`}>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm font-bold text-marigold-800 ring-1 ring-marigold-100">
                <BadgeCheck aria-hidden className="h-4 w-4 text-marigold-600" />
                Meaning verified
            </p>
            <dl className={`mt-3 grid gap-2 ${compact ? 'text-sm' : ''}`}>
                <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-ink-faint">Root words</dt>
                    <dd className="text-ink">{src.root}</dd>
                </div>
                <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-ink-faint">Source</dt>
                    <dd className="text-ink-soft">{src.source}{src.checkedBy ? `. Checked by ${src.checkedBy}` : ''}</dd>
                </div>
            </dl>
        </section>
    );
}
