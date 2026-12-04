'use client';

import { CircleCheck, CircleHelp, CircleX, ExternalLink } from 'lucide-react';
import { useEffect, useRef, useState, useTransition } from 'react';
import { checkDomains, type DomainResult, type DomainStatus } from '@/app/tools/domain/actions';
import { scrollBehaviour } from '@/lib/motion';

const STATUS: Record<DomainStatus, { label: string; className: string; Icon: typeof CircleCheck }> = {
    available: { label: 'Available', className: 'text-[#1f8f4e]', Icon: CircleCheck },
    taken: { label: 'Taken', className: 'text-kumkum-700', Icon: CircleX },
    unknown: { label: 'Couldn’t check, try again', className: 'text-ink-faint', Icon: CircleHelp },
};

/** Social sites have no public lookup, so these open the profile address: "page not found" there means it's free. */
const SOCIAL = [
    { site: 'Instagram', url: (h: string) => `https://www.instagram.com/${h}/` },
    { site: 'YouTube', url: (h: string) => `https://www.youtube.com/@${h}` },
    { site: 'X (Twitter)', url: (h: string) => `https://x.com/${h}` },
    { site: 'Facebook', url: (h: string) => `https://www.facebook.com/${h}` },
];

export default function DomainCheck({ initialName = '', compact = false }: { initialName?: string; compact?: boolean }) {
    const [result, setResult] = useState<DomainResult | null>(null);
    const [pending, startTransition] = useTransition();
    const results = useRef<HTMLDivElement>(null);

    // On phones the results start below the screen, so bring them into view when they arrive
    useEffect(() => {
        if (result && !compact) results.current?.scrollIntoView({ behavior: scrollBehaviour(), block: 'start' });
    }, [result, compact]);

    // Opened from a name's page: check that name right away
    useEffect(() => {
        if (initialName) startTransition(async () => setResult(await checkDomains(initialName)));
    }, [initialName]);

    function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const name = String(new FormData(e.currentTarget).get('name') ?? '');
        startTransition(async () => setResult(await checkDomains(name)));
    }

    return (
        <>
            {!compact && <form onSubmit={onSubmit} className="flex flex-col gap-2 rounded-2xl border border-mist bg-white p-2 sm:flex-row">
                <label htmlFor="domain-name" className="sr-only">Baby name to check</label>
                <input
                    id="domain-name"
                    name="name"
                    required
                    maxLength={40}
                    autoComplete="off"
                    defaultValue={initialName}
                    placeholder="e.g. Shivansh"
                    className="w-full flex-1 rounded-xl px-4 py-3 text-ink placeholder:text-ink-faint focus:outline-none"
                />
                <button type="submit" disabled={pending} className="rounded-xl bg-marigold-400 px-6 py-3 font-bold text-night-950 hover:bg-marigold-300 disabled:opacity-60">
                    {pending ? 'Checking…' : 'Check availability'}
                </button>
            </form>}
            {compact && pending && <p className="text-sm text-ink-faint">Checking…</p>}

            {result?.error && <p role="alert" className="mt-6 rounded-xl bg-kumkum-50 p-4 text-kumkum-700">{result.error}</p>}

            {result && !result.error && (
                <div ref={results} aria-live="polite" className={compact ? 'grid gap-3' : 'mt-8 grid scroll-mt-32 lg:scroll-mt-24 gap-6 md:grid-cols-2'}>
                    <section className={compact ? 'rounded-xl border border-mist bg-white p-4' : 'rounded-2xl border border-mist bg-white p-5 sm:p-6'}>
                        <h2 className={compact ? 'font-bold text-ink' : 'font-display text-2xl text-ink'}>Web addresses</h2>
                        <p className="mt-1 text-sm text-ink-faint">Checked just now with the official .com and .in registries.</p>
                        <ul className="mt-4 divide-y divide-mist">
                            {result.domains.map((d) => {
                                const s = STATUS[d.status];
                                return (
                                    <li key={d.domain} className="flex items-center justify-between gap-3 py-3">
                                        <span className="break-all font-medium text-ink">{d.domain}</span>
                                        <span className={`flex shrink-0 items-center gap-1.5 font-bold ${s.className}`}>
                                            <s.Icon aria-hidden className="h-5 w-5" />
                                            {s.label}
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                        <p className="mt-3 text-sm text-ink-faint">An available address can be bought from any domain registrar.</p>
                    </section>

                    <section className={compact ? 'rounded-xl border border-mist bg-white p-4' : 'rounded-2xl border border-mist bg-white p-5 sm:p-6'}>
                        <h2 className={compact ? 'font-bold text-ink' : 'font-display text-2xl text-ink'}>Social handles</h2>
                        <p className="mt-1 text-sm text-ink-faint">
                            These sites don&apos;t let others look up handles, so open each one: if the page isn&apos;t found, @{result.handle} is probably free.
                        </p>
                        <ul className="mt-4 divide-y divide-mist">
                            {SOCIAL.map((s) => (
                                <li key={s.site}>
                                    <a href={s.url(result.handle)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 py-3 hover:text-marigold-700">
                                        <span className="font-medium text-ink">{s.site}: @{result.handle}</span>
                                        <span className="flex shrink-0 items-center gap-1.5 font-bold text-marigold-700">
                                            Open
                                            <ExternalLink aria-hidden className="h-4 w-4" />
                                            <span className="sr-only">(opens in a new tab)</span>
                                        </span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            )}
        </>
    );
}
