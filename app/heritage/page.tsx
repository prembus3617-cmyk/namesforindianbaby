import type { Metadata } from 'next';
import Link from 'next/link';
import { exploreHref, nameHref, type NameFilters } from '@/lib/exploreUrls';
import { getNameIndex, indexMatches } from '@/lib/names';
import { pageMeta } from '@/lib/site';

export const metadata: Metadata = {
    ...pageMeta(
        '/heritage',
        'Indian naming traditions by region and language',
        'How families across India choose names, from Sanskrit and Vedic roots to Tamil, Punjabi, Bengali, Telugu, Kannada, Marathi and Malayalam traditions, plus Sikh, Muslim and Christian names, with popular names from each.',
    ),
};

export const revalidate = 86400;

const TRADITIONS: { title: string; filters: NameFilters; text: string }[] = [
    {
        title: 'Sanskrit and Vedic',
        filters: { root: 'Sanskrit' },
        text: 'Most Indian names trace back to Sanskrit. Many come from the Vedas, the epics and the names of gods, and they are used across every region of India.',
    },
    {
        title: 'Tamil',
        filters: { region: 'tamil' },
        text: 'Tamil names often draw on classical Tamil poetry and the natural world, with gentle sounds and many names for Murugan, the most loved Tamil deity.',
    },
    {
        title: 'Punjabi and Sikh',
        filters: { religion: 'sikh' },
        text: 'Sikh names usually come from the Guru Granth Sahib and are often shared by boys and girls, with Singh or Kaur added after the first name.',
    },
    {
        title: 'Bengali',
        filters: { region: 'bengali' },
        text: 'Bengali names lean towards poetry, music and learning, shaped by Tagore and a long literary tradition, and often have a soft, lyrical sound.',
    },
    {
        title: 'Telugu',
        filters: { region: 'telugu' },
        text: 'Telugu families often choose names linked to temple deities such as Venkateswara, and traditionally put the family or house name before the given name.',
    },
    {
        title: 'Kannada',
        filters: { region: 'kannada' },
        text: 'Kannada names draw on Sanskrit and on Karnataka’s own saints, poets and temple deities.',
    },
    {
        title: 'Marathi',
        filters: { region: 'marathi' },
        text: 'Marathi names honour saints, Maratha history and the rivers and hills of the Deccan, and the father’s name traditionally follows the child’s.',
    },
    {
        title: 'Malayalam',
        filters: { region: 'malayalam' },
        text: 'Malayali names mix Sanskrit roots with Kerala’s own traditions, and many families name a child after a grandparent.',
    },
    {
        title: 'Muslim and Urdu',
        filters: { religion: 'muslim' },
        text: 'Muslim names in India come mostly from Arabic, Persian and Urdu, often chosen for a meaning from the Quran or after a prophet or companion.',
    },
    {
        title: 'Christian',
        filters: { religion: 'christian' },
        text: 'Indian Christian families often choose biblical and saints’ names, and Kerala, Goa and Tamil Nadu each have their own forms, such as Chacko for Jacob or Varghese for George.',
    },
];

/** Naming traditions by region and language, each with popular names and a link to the filtered list. */
export default async function HeritagePage() {
    const index = await getNameIndex();

    return (
        <main className="flex-1">
            <div className="starfield text-white">
                <div className="mx-auto max-w-6xl px-4 pb-12 pt-8">
                    <nav aria-label="Breadcrumb" className="mb-3 text-sm text-night-300">
                        <Link href="/" className="hover:text-marigold-300">Home</Link> / <span className="text-night-100">Naming traditions</span>
                    </nav>
                    <h1 className="font-display text-4xl leading-tight sm:text-5xl">Naming traditions across India</h1>
                    <p className="mt-3 max-w-2xl text-night-100/80">
                        Every language and community in India has its own way of choosing a name. Start from your family&apos;s roots.
                    </p>
                </div>
            </div>

            <div className="mx-auto max-w-6xl px-4 py-12">
                <ul className="grid gap-5 md:grid-cols-2">
                    {TRADITIONS.map((t) => {
                        const matches = index.filter((n) => indexMatches(n, t.filters));
                        const featured = matches.slice(0, 6);
                        return (
                            <li key={t.title} className="flex flex-col rounded-2xl border border-mist bg-white p-6">
                                <h2 className="font-display text-2xl text-ink">{t.title}</h2>
                                <p className="mt-2 leading-relaxed text-ink-soft">{t.text}</p>
                                {featured.length > 0 && (
                                    <ul className="mt-4 flex flex-wrap gap-2" aria-label={`Popular ${t.title} names`}>
                                        {featured.map((n) => (
                                            <li key={n.slug}>
                                                <Link href={nameHref(n.slug)} className="block rounded-full border border-mist px-3 py-1 text-ink hover:border-marigold-400 hover:bg-marigold-50">
                                                    <span className="font-display">{n.name}</span>
                                                    <span className="sr-only">: {n.meaning}</span>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                <div className="mt-auto pt-5">
                                    <Link href={exploreHref(t.filters)} className="inline-block rounded-full bg-marigold-400 px-4 py-1.5 font-bold text-night-950 hover:bg-marigold-300">
                                        See all {matches.length.toLocaleString('en-IN')} names
                                    </Link>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </main>
    );
}
