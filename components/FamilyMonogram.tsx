'use client';

import { useId, useState } from 'react';
import { useStoredValue } from '@/lib/useStoredValue';

const FATHER_KEY = 'nfib-father-initial';

/** Keep only the first letter A–Z, upper-cased. */
const toInitial = (v: string) => (v.match(/[a-z]/i)?.[0] ?? '').toUpperCase();

/**
 * Family monogram preview: father's initial + the name's initial (+ an optional middle-name initial), the way
 * initials are written in many Indian families. The father's initial is remembered in this browser, so it
 * carries over as parents look through names.
 */
export default function FamilyMonogram({ name, bare = false }: { name: string; bare?: boolean }) {
    const id = useId();
    const [father, setFather] = useStoredValue(FATHER_KEY);
    const [middle, setMiddle] = useState('');
    const first = name.charAt(0).toUpperCase();
    const initials = [father ?? '', first, middle].filter(Boolean);

    const inputClass =
        'w-full rounded-xl border border-mist bg-white py-2.5 text-center font-display text-2xl uppercase text-ink placeholder:text-ink-faint/50 focus:border-marigold-400 focus:outline-none focus:ring-2 focus:ring-marigold-300';

    return (
        <section aria-labelledby={bare ? undefined : `${id}-title`} aria-label={bare ? 'Family monogram' : undefined} className={bare ? '' : 'rounded-2xl bg-marigold-50 p-5 ring-1 ring-marigold-100 sm:p-6'}>
            <div className={`flex items-start gap-4 ${bare ? 'justify-center' : 'justify-between'}`}>
                {/* In the popup the accordion row already gives the title and this hint */}
                {!bare && (
                    <div>
                        <h3 id={`${id}-title`} className="font-bold text-ink">Family monogram</h3>
                        <p className="mt-0.5 text-sm text-ink-soft">See how {name}&apos;s initials look with your family&apos;s.</p>
                    </div>
                )}
                {/* The seal: the initials as they would be engraved or embroidered */}
                <div
                    aria-live="polite"
                    aria-label={`Monogram: ${initials.join(' ')}`}
                    className="flex h-20 min-w-20 shrink-0 items-center justify-center rounded-full bg-night-900 px-4 font-display text-2xl text-marigold-300 ring-4 ring-marigold-100"
                >
                    {initials.join('·')}
                </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
                <label className="block">
                    <span className="mb-1 block text-sm font-medium text-ink-soft">Father&apos;s initial</span>
                    <input
                        value={father ?? ''}
                        onChange={(e) => setFather(toInitial(e.target.value) || null)}
                        maxLength={1}
                        placeholder="–"
                        autoComplete="off"
                        className={inputClass}
                    />
                </label>
                <label className="block">
                    <span className="mb-1 block text-sm font-medium text-ink-soft">First name</span>
                    <input value={first} readOnly aria-readonly className={`${inputClass} cursor-default bg-marigold-100/60`} />
                </label>
                <label className="block">
                    <span className="mb-1 block text-sm font-medium text-ink-soft">Middle <span className="text-ink-faint">(optional)</span></span>
                    <input
                        value={middle}
                        onChange={(e) => setMiddle(toInitial(e.target.value))}
                        maxLength={1}
                        placeholder="–"
                        autoComplete="off"
                        className={inputClass}
                    />
                </label>
            </div>
        </section>
    );
}
