import type { Metadata } from 'next';
import Link from 'next/link';
import NakshatraWheel from '@/components/NakshatraWheel';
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
    { gender: 'Boy', label: 'Boy names' },
    { gender: 'Girl', label: 'Girl names' },
    { gender: 'Unisex', label: 'Unisex names' },
] as const;

function SectionHeading({ id, title, children, dark = false }: { id: string; title: string; children?: React.ReactNode; dark?: boolean }) {
    return (
        <div className="mb-8">
            <h2 id={id} className={`font-display text-3xl leading-tight sm:text-4xl ${dark ? 'text-white' : 'text-ink'}`}>{title}</h2>
            {children && <p className={`mt-2 max-w-2xl ${dark ? 'text-night-100/80' : 'text-ink-soft'}`}>{children}</p>}
        </div>
    );
}

export default async function Home() {
    const [popular, letterCounts] = await Promise.all([findNames({}, 12), getLetterCounts()]);
    const total = Object.values(letterCounts).reduce((a, b) => a + b, 0);

    return (
        <main className="flex-1">
            {/* Hero: the night sky of the naming ceremony */}
            <section className="starfield relative overflow-hidden text-white">
                <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 sm:pb-20 sm:pt-16 md:grid-cols-[1.25fr_1fr]">
                    <div>
                        <h1 className="font-display text-[2.6rem] leading-[1.08] sm:text-6xl">
                            A name to carry for a lifetime
                        </h1>
                        <p className="mt-5 max-w-xl text-lg text-night-100/85">
                            {total.toLocaleString('en-IN')} Indian baby names with meanings and origins. Search by sound or
                            meaning, or start from your baby&apos;s rashi (moon sign) and nakshatra (birth star).
                        </p>

                        {/* Plain GET form: works without JavaScript and lands on the Explore page with the search filled in */}
                        <form action="/names" method="get" role="search" className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-[0_10px_40px_-12px_rgb(0_0_0/0.5)] sm:flex-row">
                            <label htmlFor="home-search" className="sr-only">Search names</label>
                            <input
                                id="home-search"
                                type="search"
                                name="q"
                                placeholder="Try “Aarav”, “light” or “Sanskrit”"
                                className="w-full flex-1 rounded-xl bg-transparent px-4 py-3 text-base text-ink placeholder:text-ink-faint focus:outline-none"
                            />
                            <button type="submit" className="rounded-xl bg-marigold-400 px-6 py-3 font-bold text-night-950 hover:bg-marigold-300">
                                Search names
                            </button>
                        </form>

                        <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
                            <span className="mr-1 text-night-100/70">Or browse</span>
                            {GENDER_LINKS.map((g) => (
                                <Link
                                    key={g.gender}
                                    href={browsePath({ gender: g.gender })!}
                                    className="rounded-full border border-white/25 px-4 py-1.5 font-medium text-white hover:border-marigold-300 hover:text-marigold-300"
                                >
                                    {g.label}
                                </Link>
                            ))}
                        </div>
                    </div>

                    <NakshatraWheel className="wheel-in mx-auto hidden w-full max-w-[400px] md:block" />
                </div>
            </section>

            {/* Popular names */}
            {popular.items.length > 0 && (
                <section aria-labelledby="popular" className="mx-auto max-w-6xl px-4 pt-16">
                    <SectionHeading id="popular" title="Popular names right now">
                        Loved by parents across India. Tap a name for its meaning, rashi and nakshatra.
                    </SectionHeading>
                    <NameGrid names={popular.items} />
                    <div className="mt-8">
                        <Link href="/names" className="inline-block rounded-xl border-2 border-ink px-5 py-2.5 font-bold text-ink hover:bg-ink hover:text-white">
                            Explore all names
                        </Link>
                    </div>
                </section>
            )}

            {/* Rashi */}
            <section aria-labelledby="rashi" className="mx-auto max-w-6xl px-4 py-16">
                <SectionHeading id="rashi" title="Names by rashi">
                    Each rashi (moon sign) has traditional starting syllables. Pick your baby&apos;s rashi to see names that begin with them.
                </SectionHeading>
                <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-mist bg-mist sm:grid-cols-3 lg:grid-cols-4">
                    {RASHIS.map((r) => (
                        <li key={r.key} className="bg-white">
                            <Link
                                href={browsePath({ rashi: r.key })!}
                                className="group flex h-full items-start gap-3 p-4 hover:bg-marigold-50 sm:p-5"
                            >
                                <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-night-900 text-xl text-marigold-300 group-hover:bg-marigold-400 group-hover:text-night-950">
                                    {r.symbol}
                                </span>
                                <span className="min-w-0">
                                    <span className="block font-display text-xl leading-tight text-ink">{r.key}</span>
                                    <span className="block text-sm text-ink-faint">{r.english}</span>
                                    <span className="mt-1.5 block text-sm text-ink-soft">
                                        {syllablesForRashi(r.key).join(', ')}
                                    </span>
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>

            {/* Nakshatra: the 27 birth stars on the night sky */}
            <section aria-labelledby="nakshatra" className="starfield text-white">
                <div className="mx-auto max-w-6xl px-4 py-16">
                    <SectionHeading id="nakshatra" title="Names by nakshatra" dark>
                        Each of the 27 nakshatras (birth stars) has four padas, and each pada has its own starting syllable.
                    </SectionHeading>
                    <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-3 lg:grid-cols-4">
                        {NAKSHATRAS.map((n) => (
                            <li key={n.key} className="border-t border-white/10">
                                <Link
                                    href={browsePath({ nakshatra: n.key })!}
                                    className="group flex items-baseline gap-2.5 rounded-md py-2.5 hover:bg-white/5"
                                >
                                    <span aria-hidden className="text-sm text-marigold-300/70 group-hover:text-marigold-300">✦</span>
                                    <span className="min-w-0">
                                        <span className="block font-medium text-white group-hover:text-marigold-300">{n.key}</span>
                                        <span className="block text-sm text-night-300">{n.padas.map((p) => p.syllable).join(', ')}</span>
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* A–Z: a type-specimen grid of first letters */}
            <section aria-labelledby="a-z" className="mx-auto max-w-6xl px-4 py-16">
                <SectionHeading id="a-z" title="Names A–Z">
                    Browse every name by its first letter.
                </SectionHeading>
                <ul className="grid grid-cols-4 gap-px overflow-hidden rounded-2xl border border-mist bg-mist sm:grid-cols-7 lg:grid-cols-13">
                    {ALPHABET.map((l) => {
                        const count = letterCounts[l] ?? 0;
                        return (
                            <li key={l} className="bg-white">
                                {count > 0 ? (
                                    <Link
                                        href={browsePath({ letter: l })!}
                                        className="group flex flex-col items-center py-3 hover:bg-night-900"
                                        aria-label={`Names starting with ${l} (${count})`}
                                    >
                                        <span className="font-display text-3xl leading-none text-ink group-hover:text-marigold-300">{l}</span>
                                        <span className="mt-1 text-xs text-ink-faint group-hover:text-night-300">{count}</span>
                                    </Link>
                                ) : (
                                    <span className="flex flex-col items-center py-3 text-ink-faint/50" aria-label={`No names starting with ${l} yet`}>
                                        <span className="font-display text-3xl leading-none">{l}</span>
                                        <span className="mt-1 text-xs">0</span>
                                    </span>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </section>

            {/* How it works: a real three-step sequence, so it is numbered */}
            <section aria-labelledby="how" className="mx-auto max-w-6xl px-4 pb-4">
                <div className="rounded-3xl bg-marigold-50 p-6 ring-1 ring-marigold-100 sm:p-10">
                    <SectionHeading id="how" title="How names are matched to rashi and nakshatra" />
                    <ol className="grid gap-8 text-ink-soft sm:grid-cols-3">
                        <li>
                            <span aria-hidden className="font-display text-4xl leading-none text-marigold-700">1</span>
                            <p className="mt-2 font-bold text-ink">Birth star</p>
                            <p className="mt-1 leading-relaxed">Your baby&apos;s nakshatra and pada come from the moon&apos;s position at the time of birth.</p>
                        </li>
                        <li>
                            <span aria-hidden className="font-display text-4xl leading-none text-marigold-700">2</span>
                            <p className="mt-2 font-bold text-ink">Starting syllable</p>
                            <p className="mt-1 leading-relaxed">Tradition gives each pada a starting sound, such as &ldquo;Chu&rdquo;, &ldquo;Che&rdquo; or &ldquo;La&rdquo;.</p>
                        </li>
                        <li>
                            <span aria-hidden className="font-display text-4xl leading-none text-marigold-700">3</span>
                            <p className="mt-2 font-bold text-ink">Matching names</p>
                            <p className="mt-1 leading-relaxed">We match every name by its first syllable, so you can browse names that suit that sound.</p>
                        </li>
                    </ol>
                </div>
            </section>
        </main>
    );
}
