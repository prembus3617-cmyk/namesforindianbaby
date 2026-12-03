import type { Metadata } from 'next';
import Link from 'next/link';
import { Search } from 'lucide-react';

export const metadata: Metadata = {
    title: 'Page not found',
    robots: { index: false, follow: true },
};

/** Shown for unknown addresses and for names, rashis or pages that don't exist. */
export default function NotFound() {
    return (
        <main className="flex-1">
            <div className="starfield text-white">
                <div className="mx-auto max-w-6xl px-4 pb-14 pt-12">
                    <h1 className="font-display text-4xl leading-tight sm:text-5xl">This page isn&apos;t here</h1>
                    <p className="mt-3 max-w-xl text-night-100/80">
                        The address may be mistyped, or the name may not be in our list yet. Search for it instead.
                    </p>
                    <form action="/names" className="mt-6 flex max-w-xl gap-2 rounded-2xl bg-white p-2">
                        <label htmlFor="nf-search" className="sr-only">Search names</label>
                        <input
                            id="nf-search"
                            name="q"
                            autoComplete="off"
                            placeholder="Search a name or meaning"
                            className="w-full flex-1 rounded-xl px-4 py-3 text-ink placeholder:text-ink-faint focus:outline-none"
                        />
                        <button type="submit" className="flex items-center gap-2 rounded-xl bg-marigold-400 px-5 py-3 font-bold text-night-950 hover:bg-marigold-300">
                            <Search aria-hidden className="h-5 w-5" />
                            Search
                        </button>
                    </form>
                </div>
            </div>
            <div className="mx-auto max-w-6xl px-4 py-10">
                <ul className="flex flex-wrap gap-3">
                    {[
                        ['/names/boy', 'Boy names'],
                        ['/names/girl', 'Girl names'],
                        ['/names', 'All names'],
                        ['/tools', 'Baby name tools'],
                        ['/', 'Home'],
                    ].map(([href, label]) => (
                        <li key={href}>
                            <Link href={href} className="block rounded-full border border-mist bg-white px-5 py-2 font-medium text-ink hover:border-marigold-400">
                                {label}
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </main>
    );
}
