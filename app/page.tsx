import type { Metadata } from 'next';
import Link from 'next/link';
import NameGrid from '@/components/NameGrid';
import { browsePath } from '@/lib/exploreUrls';
import { findNames, getLetterCounts } from '@/lib/names';
import { OG_BASE } from '@/lib/site';
import { NAKSHATRAS, RASHIS, syllablesForRashi } from '@/lib/vedicAstrology';

export const metadata: Metadata = {
    alternates: { canonical: '/' },
    openGraph: { ...OG_BASE, type: 'website', url: '/' },
};

// Rebuilt in the background at most once a day, so popular names and letter counts stay current
export const revalidate = 86400;

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const GENDER_LINKS = [
    { gender: 'Boy', label: 'Boy names', className: 'bg-sky-50 text-sky-800 ring-sky-200 hover:bg-sky-100' },
    { gender: 'Girl', label: 'Girl names', className: 'bg-rose-50 text-rose-800 ring-rose-200 hover:bg-rose-100' },
    { gender: 'Unisex', label: 'Unisex names', className: 'bg-violet-50 text-violet-800 ring-violet-200 hover:bg-violet-100' },
] as const;

function SectionHeading({ id, title, children }: { id: string; title: string; children?: React.ReactNode }) {
    return (
        <div className="mb-6">
            <h2 id={id} className="font-serif text-2xl text-stone-900 sm:text-3xl">{title}</h2>
            {children && <p className="mt-2 max-w-2xl text-stone-600">{children}</p>}
        </div>
    );
}

export default async function Home() {
    const [popular, letterCounts] = await Promise.all([findNames({}, 12), getLetterCounts()]);
    const total = Object.values(letterCounts).reduce((a, b) => a + b, 0);

    return (
        <main className="flex-1">
            {/* Hero */}
            <section className="border-b border-stone-200 bg-gradient-to-b from-amber-50 to-[#FFFDF9]">
                <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
                    <p className="text-sm font-semibold uppercase tracking-wider text-amber-700">
                        {total.toLocaleString('en-IN')} Indian baby names
                    </p>
                    <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-tight text-stone-900 sm:text-5xl">
                        Find a meaningful name for your little one
                    </h1>
                    <p className="mt-4 max-w-2xl text-lg text-stone-600">
                        Search by meaning, origin or first letter, or find names that suit your baby&apos;s rashi (moon sign)
                        and nakshatra (birth star).
                    </p>

                    {/* Plain GET form: works without JavaScript and lands on the Explore page with the search filled in */}
                    <form action="/names" method="get" role="search" className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row">
                        <label htmlFor="home-search" className="sr-only">Search names</label>
                        <input
                            id="home-search"
                            type="search"
                            name="q"
                            placeholder="Try “Aarav”, “light” or “Sanskrit”"
                            className="w-full flex-1 rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                        <button type="submit" className="rounded-xl bg-amber-600 px-6 py-3 font-medium text-white shadow-sm hover:bg-amber-700">
                            Search names
                        </button>
                    </form>

                    <div className="mt-5 flex flex-wrap gap-2">
                        {GENDER_LINKS.map((g) => (
                            <Link key={g.gender} href={browsePath({ gender: g.gender })!} className={`rounded-full px-4 py-1.5 text-sm font-medium ring-1 ${g.className}`}>
                                {g.label}
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            <div className="mx-auto max-w-6xl space-y-16 px-4 py-14">
                {/* Popular names */}
                {popular.items.length > 0 && (
                    <section aria-labelledby="popular">
                        <SectionHeading id="popular" title="Popular names right now">
                            Loved by parents across India. Tap a name for its meaning, rashi and nakshatra.
                        </SectionHeading>
                        <NameGrid names={popular.items} />
                        <div className="mt-6">
                            <Link href="/names" className="font-medium text-amber-700 hover:underline">Explore all names →</Link>
                        </div>
                    </section>
                )}

                {/* Rashi */}
                <section aria-labelledby="rashi">
                    <SectionHeading id="rashi" title="Names by rashi (moon sign)">
                        Each rashi has traditional starting syllables. Pick your baby&apos;s rashi to see names that begin with them.
                    </SectionHeading>
                    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                        {RASHIS.map((r) => (
                            <li key={r.key}>
                                <Link
                                    href={browsePath({ rashi: r.key })!}
                                    className="flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md"
                                >
                                    <span className="flex items-baseline gap-2">
                                        <span aria-hidden className="text-2xl text-amber-700">{r.symbol}</span>
                                        <span className="font-serif text-xl text-stone-900">{r.key}</span>
                                    </span>
                                    <span className="text-sm text-stone-500">{r.english}</span>
                                    <span className="mt-2 text-xs text-stone-500">
                                        Starts with: <span className="font-medium text-stone-700">{syllablesForRashi(r.key).join(', ')}</span>
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>

                {/* Nakshatra */}
                <section aria-labelledby="nakshatra">
                    <SectionHeading id="nakshatra" title="Names by nakshatra (birth star)">
                        Each of the 27 nakshatras has four padas, and each pada has its own starting syllable.
                    </SectionHeading>
                    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                        {NAKSHATRAS.map((n) => (
                            <li key={n.key}>
                                <Link
                                    href={browsePath({ nakshatra: n.key })!}
                                    className="block rounded-xl border border-stone-200 bg-white px-3 py-2.5 hover:border-indigo-300 hover:bg-indigo-50"
                                >
                                    <span className="block font-medium text-stone-800">{n.key}</span>
                                    <span className="block text-xs text-stone-500">{n.padas.map((p) => p.syllable).join(' · ')}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>

                {/* A–Z */}
                <section aria-labelledby="a-z">
                    <SectionHeading id="a-z" title="Names A–Z">
                        Browse every name by its first letter.
                    </SectionHeading>
                    <ul className="grid grid-cols-6 gap-2 sm:grid-cols-9 lg:grid-cols-13">
                        {ALPHABET.map((l) => {
                            const count = letterCounts[l] ?? 0;
                            return (
                                <li key={l}>
                                    {count > 0 ? (
                                        <Link
                                            href={browsePath({ letter: l })!}
                                            className="flex flex-col items-center rounded-xl border border-stone-200 bg-white py-2.5 hover:border-amber-300 hover:bg-amber-50"
                                            aria-label={`Names starting with ${l} (${count})`}
                                        >
                                            <span className="font-serif text-xl text-stone-900">{l}</span>
                                            <span className="text-[11px] text-stone-400">{count}</span>
                                        </Link>
                                    ) : (
                                        <span className="flex flex-col items-center rounded-xl border border-dashed border-stone-200 py-2.5 text-stone-300" aria-label={`No names starting with ${l} yet`}>
                                            <span className="font-serif text-xl">{l}</span>
                                            <span className="text-[11px]">0</span>
                                        </span>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </section>

                {/* How it works */}
                <section aria-labelledby="how" className="rounded-3xl border border-amber-200 bg-amber-50/60 p-6 sm:p-10">
                    <SectionHeading id="how" title="How names are matched to rashi and nakshatra" />
                    <ol className="grid gap-6 text-stone-700 sm:grid-cols-3">
                        <li>
                            <p className="font-semibold text-stone-900">1. Birth star</p>
                            <p className="mt-1 text-sm leading-relaxed">Your baby&apos;s nakshatra and pada come from the moon&apos;s position at the time of birth.</p>
                        </li>
                        <li>
                            <p className="font-semibold text-stone-900">2. Starting syllable</p>
                            <p className="mt-1 text-sm leading-relaxed">Tradition gives each pada a starting sound, such as &ldquo;Chu&rdquo;, &ldquo;Che&rdquo; or &ldquo;La&rdquo;.</p>
                        </li>
                        <li>
                            <p className="font-semibold text-stone-900">3. Matching names</p>
                            <p className="mt-1 text-sm leading-relaxed">We match every name by its first syllable, so you can browse names that suit that sound.</p>
                        </li>
                    </ol>
                </section>
            </div>
        </main>
    );
}
