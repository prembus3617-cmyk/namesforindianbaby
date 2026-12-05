import type { Metadata } from 'next';
import Link from 'next/link';
import { NAME_LISTS } from '@/lib/lists';
import { pageMeta } from '@/lib/site';

export const metadata: Metadata = {
    ...pageMeta('/lists', 'Baby name lists', 'Hand-picked lists of Indian baby names: popular names, names from the Ramayana and Mahabharata, names of Krishna, Shiva and the goddesses, twin names and more.'),
};

export default function ListsPage() {
    return (
        <main className="flex-1">
            <div className="starfield text-white">
                <div className="mx-auto max-w-6xl px-4 pb-12 pt-8">
                    <nav aria-label="Breadcrumb" className="mb-3 text-sm text-night-300">
                        <Link href="/" className="hover:text-marigold-300">Home</Link> / <span className="text-night-100">Name lists</span>
                    </nav>
                    <h1 className="font-display text-4xl leading-tight sm:text-5xl">Baby name lists</h1>
                    <p className="mt-3 max-w-2xl text-night-100/80">Hand-picked names for the things families care about: the epics, a favourite god, a festival, twins, or simply what&apos;s popular now.</p>
                </div>
            </div>
            <div className="mx-auto max-w-6xl px-4 py-12">
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {NAME_LISTS.map((l) => (
                        <li key={l.slug}>
                            <Link href={`/lists/${l.slug}`} className="flex h-full flex-col rounded-2xl border border-mist bg-white p-5 hover:border-marigold-400 hover:bg-marigold-50/40">
                                <h2 className="font-display text-2xl leading-tight text-ink">{l.title}</h2>
                                <p className="mt-2 flex-1 text-ink-soft">{l.description}</p>
                                <span className="mt-4 text-sm font-bold text-marigold-700">See the names →</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </main>
    );
}
