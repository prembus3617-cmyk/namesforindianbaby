'use client';

import Link from 'next/link';
import { useId, useState } from 'react';
import { browsePath } from '@/lib/exploreUrls';
import {
    NAKSHATRA_KEYS, normalizeNakshatra, rashisForNakshatra, syllablesForNakshatra,
    type Nakshatra, type Rashi,
} from '@/lib/vedicAstrology';

/**
 * "Does this name suit my baby's birth star?" Pick the nakshatra from the baby's birth chart and see whether the
 * name's first syllable matches it, matches only its rashi, or doesn't match.
 */
export default function NakshatraCheck({ name, nakshatra, rashi, bare = false }: { name: string; nakshatra: Nakshatra | null; rashi: Rashi | null; bare?: boolean }) {
    const [birth, setBirth] = useState<Nakshatra | null>(null);
    const id = useId();

    let verdict: { tone: 'good' | 'ok' | 'no'; text: string } | null = null;
    if (birth) {
        if (birth === nakshatra) verdict = { tone: 'good', text: `${name} starts with a ${birth} syllable, a traditional match.` };
        else if (rashi && rashisForNakshatra(birth).includes(rashi)) verdict = { tone: 'ok', text: `${name} is in the same rashi (${rashi}) as ${birth}, but starts with another nakshatra's syllable. Many families accept this.` };
        else verdict = { tone: 'no', text: `${name} isn't a traditional match for ${birth}.` };
    }
    const tones = { good: 'bg-[#e8f5ec] text-[#1a6b3c] ring-[#bfe3cb]', ok: 'bg-marigold-50 text-marigold-800 ring-marigold-100', no: 'bg-kumkum-50 text-kumkum-700 ring-kumkum-500/25' };

    return (
        <div className={bare ? '' : 'rounded-2xl border border-mist bg-white p-4 sm:p-5'}>
            <label htmlFor={id} className={bare ? 'sr-only' : 'font-bold text-ink'}>Check against your baby&apos;s birth nakshatra</label>
            <select
                id={id}
                value={birth ?? ''}
                onChange={(e) => setBirth(normalizeNakshatra(e.target.value))}
                className={`${bare ? '' : 'mt-2 '}w-full rounded-xl border border-mist bg-white px-3 py-2.5 text-ink focus:border-marigold-400 focus:outline-none focus:ring-2 focus:ring-marigold-300`}
            >
                <option value="">Choose the birth nakshatra</option>
                {NAKSHATRA_KEYS.map((n) => <option key={n} value={n}>{n} ({rashisForNakshatra(n).join(' / ')})</option>)}
            </select>

            {birth && verdict && (
                <div aria-live="polite" className={`mt-3 rounded-xl p-3 ring-1 ${tones[verdict.tone]}`}>
                    <p className="font-medium">{verdict.text}</p>
                    {verdict.tone !== 'good' && (
                        <p className="mt-1 text-sm">
                            Names for {birth} start with {syllablesForNakshatra(birth).join(', ')}.{' '}
                            <Link href={browsePath({ nakshatra: birth })!} className="font-bold underline">See {birth} names</Link>
                        </p>
                    )}
                </div>
            )}
            <p className="mt-2 text-sm text-ink-faint">
                Don&apos;t know it? <Link href="/tools/nakshatra" className="font-medium text-marigold-700 underline">Find it from the date and time of birth</Link>.
            </p>
        </div>
    );
}
