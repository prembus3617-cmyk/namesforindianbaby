'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, useTransition } from 'react';
import { blendParents, type BlendResult } from '@/app/tools/blender/actions';
import { nameHref } from '@/lib/exploreUrls';
import { scrollBehaviour } from '@/lib/motion';

const inputClass =
    'w-full rounded-xl border border-mist bg-white px-4 py-3 text-ink placeholder:text-ink-faint focus:border-marigold-400 focus:outline-none focus:ring-2 focus:ring-marigold-300';

/** Form for the two parents' names, then the blends and related real names. */
export default function NameBlender() {
    const [result, setResult] = useState<BlendResult | null>(null);
    const [pending, startTransition] = useTransition();
    const form = useRef<HTMLFormElement>(null);
    const results = useRef<HTMLDivElement>(null);

    // On phones the results start below the screen, so bring them into view when they arrive
    useEffect(() => {
        if (result) results.current?.scrollIntoView({ behavior: scrollBehaviour(), block: 'start' });
    }, [result]);

    function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        startTransition(async () => {
            setResult(await blendParents({ a: String(f.get('a') ?? ''), b: String(f.get('b') ?? ''), gender: String(f.get('gender') ?? '') }));
        });
    }

    /** Fills in two sample names and blends them, so a visitor can see what the tool does before typing. */
    function tryExample() {
        const el = form.current;
        if (!el) return;
        (el.elements.namedItem('a') as HTMLInputElement).value = 'Rajesh';
        (el.elements.namedItem('b') as HTMLInputElement).value = 'Priya';
        el.requestSubmit();
    }

    return (
        <>
            <form ref={form} onSubmit={onSubmit} className="grid gap-4 rounded-2xl border border-mist bg-white p-5 sm:grid-cols-2 sm:p-6">
                <label className="block">
                    <span className="mb-1 block font-medium text-ink-soft">Father&apos;s name</span>
                    <input name="a" required maxLength={30} autoComplete="off" placeholder="e.g. Rajesh" className={inputClass} />
                </label>
                <label className="block">
                    <span className="mb-1 block font-medium text-ink-soft">Mother&apos;s name</span>
                    <input name="b" required maxLength={30} autoComplete="off" placeholder="e.g. Priya" className={inputClass} />
                </label>
                <fieldset className="sm:col-span-2">
                    <legend className="mb-1 font-medium text-ink-soft">Names for a</legend>
                    <div className="flex flex-wrap gap-2">
                        {[['', 'Boy or girl'], ['Boy', 'Boy'], ['Girl', 'Girl']].map(([value, label]) => (
                            <label key={label} className="cursor-pointer">
                                <input type="radio" name="gender" value={value} defaultChecked={value === ''} aria-label={label} className="peer sr-only" />
                                <span className="block rounded-full border border-mist px-4 py-1.5 text-ink-soft peer-checked:border-night-900 peer-checked:bg-night-900 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-marigold-400">
                                    {label}
                                </span>
                            </label>
                        ))}
                    </div>
                </fieldset>
                <div className="sm:col-span-2">
                    <div className="flex flex-wrap items-center gap-3">
                        <button type="submit" disabled={pending} className="rounded-xl bg-marigold-400 px-6 py-3 font-bold text-night-950 hover:bg-marigold-300 disabled:opacity-60">
                            {pending ? 'Blending…' : 'Blend names'}
                        </button>
                        <button type="button" onClick={tryExample} disabled={pending} className="rounded-xl px-3 py-3 font-medium text-ink-soft underline hover:text-ink disabled:opacity-60">
                            Try an example
                        </button>
                    </div>
                    <p className="mt-2 text-sm text-ink-faint">The names you type aren&apos;t saved anywhere.</p>
                </div>
            </form>

            {result?.error && <p role="alert" className="mt-6 rounded-xl bg-kumkum-50 p-4 text-kumkum-700">{result.error}</p>}

            {result && !result.error && (
                <div ref={results} aria-live="polite" className="mt-10 scroll-mt-32 lg:scroll-mt-24 space-y-10">
                    <section>
                        <h2 className="font-display text-3xl text-ink">Blended names</h2>
                        <p className="mt-1 text-ink-soft">New names made from both of yours. Ones marked <span className="font-bold text-marigold-700">real name</span> are already in our list.</p>
                        {result.blends.length === 0 ? (
                            <p className="mt-4 text-ink-soft">These two names don&apos;t blend easily. Try a nickname or a shorter form.</p>
                        ) : (
                            <ul className="mt-5 flex flex-wrap gap-3">
                                {result.blends.map((b) => (
                                    <li key={b.text}>
                                        {b.real ? (
                                            <Link href={nameHref(b.real.slug)} className="block rounded-2xl border border-marigold-300 bg-marigold-50 px-5 py-3 hover:bg-marigold-100">
                                                <span className="block font-display text-2xl text-ink">{b.text}</span>
                                                <span className="block text-sm font-bold text-marigold-700">Real name: {b.real.meaning}</span>
                                            </Link>
                                        ) : (
                                            <span className="block rounded-2xl border border-mist bg-white px-5 py-3 font-display text-2xl text-ink">{b.text}</span>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    {result.related.length > 0 && (
                        <section>
                            <h2 className="font-display text-3xl text-ink">Real names with a sound from each of you</h2>
                            <p className="mt-1 text-ink-soft">Traditional names that begin with one parent&apos;s sound and carry the other&apos;s.</p>
                            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {result.related.map((n) => (
                                    <li key={n.slug}>
                                        <Link href={nameHref(n.slug)} className="block h-full rounded-2xl border border-mist bg-white p-4 hover:border-marigold-400">
                                            <span className="block font-display text-2xl text-ink">{n.name}</span>
                                            <span className="block text-sm text-ink-soft">{n.gender}, {n.meaning}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                </div>
            )}
        </>
    );
}
