import type { Metadata } from 'next';
import Link from 'next/link';
import NakshatraWheel from '@/components/NakshatraWheel';
import NameGrid from '@/components/NameGrid';
import ToolCard from '@/components/tools/ToolCard';
import { browsePath, exploreHref } from '@/lib/exploreUrls';
import { findNames, getFacetCounts, getLetterCounts } from '@/lib/names';
import { OG_BASE, SITE_DESCRIPTION, SITE_NAME, pageImage } from '@/lib/site';
import { NAME_LISTS } from '@/lib/lists';
import { TOOLS } from '@/lib/tools';
import { NAKSHATRAS, RASHIS, syllablesForRashi } from '@/lib/vedicAstrology';

export const metadata: Metadata = {
    alternates: { canonical: '/' },
    // A page's openGraph replaces the layout's whole object, so the title, description and picture are repeated here
    openGraph: { ...OG_BASE, type: 'website', url: '/', title: SITE_NAME, description: SITE_DESCRIPTION, images: pageImage() },
};

// Rebuilt in the background at most once a day, so popular names and letter counts stay current
export const revalidate = 86400;

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const GENDER_LINKS = [
    { gender: 'Boy', label: 'Boy names' },
    { gender: 'Girl', label: 'Girl names' },
    { gender: 'Unisex', label: 'Unisex names' },
] as const;

const RELIGION_LINKS = [
    { religion: 'hindu', label: 'Hindu' },
    { religion: 'muslim', label: 'Muslim' },
    { religion: 'sikh', label: 'Sikh' },
    { religion: 'christian', label: 'Christian' },
] as const;

const HERO_TOOLS = [
    { href: '/tools/nakshatra', label: 'Find your baby’s birth star' },
    { href: '/tools/match', label: 'Swipe with your partner' },
    { href: '/tools/blender', label: 'Blend parents’ names' },
    { href: '/tools/ideas', label: 'Name ideas by theme' },
    { href: '/names?theme=trending', label: 'Trending names' },
];

const FAQ = [
    {
        q: 'How do I choose a baby name by rashi and nakshatra?',
        a: 'Find your baby’s birth nakshatra and pada from the birth chart (a priest or astrologer can work it out from the date, time and place of birth). Each pada has a lucky starting syllable, so pick that nakshatra in the filters, or its rashi for a wider choice, and browse the names that begin with those sounds.',
    },
    {
        q: 'How is the rashi of a name worked out?',
        a: 'From the name’s first syllable. The traditional chart gives each of the 108 nakshatra padas a starting sound, and each pada belongs to one rashi. A name starting with “Shi”, for example, matches Shatabhisha nakshatra, which is in Kumbha rashi. Some sounds can be spelled more than one way in English, so check with your family priest.',
    },
    {
        q: 'What is name numerology?',
        a: 'Each letter of the name gets a number, the numbers are added up and reduced to a single digit from 1 to 9, and each digit is linked with a planet and with certain qualities. We use the Chaldean system, the one most used for names in India. You can filter names by their number under More filters.',
    },
    {
        q: 'Can I find names for my region or community?',
        a: 'Yes. Open More filters on any list of names to choose a region or language (such as Tamil, Bengali or Marathi), a religion or culture, or a root language. The naming traditions page also has popular names from each region.',
    },
    {
        q: 'How can I share my shortlist with family?',
        a: 'Tap the heart on any name to save it to your shortlist. Open Shortlist at the top of the page and choose Share on WhatsApp to send the whole list with meanings. To let the family vote, choose Create voting link: relatives tap 👍 or 👎 on each name, with no sign-up, and you see everyone’s votes on your shortlist page. Your list itself stays in your own browser until you start a vote.',
    },
];

const FAQ_JSON_LD = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
};

function SectionHeading({ id, title, children, dark = false }: { id: string; title: string; children?: React.ReactNode; dark?: boolean }) {
    return (
        <div className="mb-8">
            <h2 id={id} className={`font-display text-3xl leading-tight sm:text-4xl ${dark ? 'text-white' : 'text-ink'}`}>{title}</h2>
            {children && <p className={`mt-2 max-w-2xl ${dark ? 'text-night-100/80' : 'text-ink-soft'}`}>{children}</p>}
        </div>
    );
}

export default async function Home() {
    const [popular, letterCounts, facetCounts] = await Promise.all([findNames({}, 12), getLetterCounts(), getFacetCounts()]);
    const total = Object.values(letterCounts).reduce((a, b) => a + b, 0);

    return (
        <main className="flex-1">
            {/* Hero: the night sky of the naming ceremony */}
            <section className="starfield relative overflow-hidden text-white">
                <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 sm:pb-20 sm:pt-16 md:grid-cols-[1.25fr_1fr]">
                    <div>
                        {/* The small line says what the site is, for search engines and first-time visitors */}
                        <h1>
                            <span className="mb-3 block text-sm font-bold uppercase tracking-[0.14em] text-marigold-300">
                                Indian baby names with meanings, rashi &amp; nakshatra
                            </span>
                            <span className="text-gold-gradient block font-display text-[2.6rem] leading-[1.04] tracking-[-0.04em] sm:text-6xl">
                                A name to carry for a lifetime
                            </span>
                        </h1>
                        <p className="mt-5 max-w-xl text-lg text-night-100/85">
                            {total.toLocaleString('en-IN')} Indian baby names with meanings and origins. Search by sound or
                            meaning, or start from your baby&apos;s rashi (moon sign) and nakshatra (birth star).
                        </p>

                        {/* Plain GET form: works without JavaScript and lands on the Explore page with the search filled in */}
                        <form action="/names" method="get" role="search" className="mt-8 flex max-w-xl flex-col gap-2 rounded-[28px] bg-white p-2 shadow-[0_20px_50px_-20px_rgb(226_168_74/0.55)] focus-within:ring-4 focus-within:ring-marigold-300/45 sm:flex-row sm:rounded-full">
                            <label htmlFor="home-search" className="sr-only">Search names</label>
                            <input
                                id="home-search"
                                type="search"
                                name="q"
                                placeholder="Try “Aarav”, “light” or “Sanskrit”"
                                className="w-full flex-1 rounded-full bg-transparent px-4 py-3 text-base text-ink placeholder:text-ink-faint focus:outline-none"
                            />
                            <button type="submit" className="press rounded-full bg-ink px-6 py-3 font-semibold text-white hover:bg-black">
                                Search names
                            </button>
                        </form>

                        <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
                            <span className="w-full text-night-100/70 sm:mr-1 sm:w-auto">Or browse</span>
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

                        {/* Own row, so the four faiths stay together instead of one wrapping alone onto a new line */}
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                            <span className="w-full text-night-100/70 sm:mr-1 sm:w-auto">By faith</span>
                            {RELIGION_LINKS.map((r) => (
                                <Link
                                    key={r.religion}
                                    href={exploreHref({ religion: r.religion })}
                                    className="rounded-full border border-white/25 px-3.5 py-1.5 font-medium text-white hover:border-marigold-300 hover:text-marigold-300 sm:px-4"
                                >
                                    {r.label}
                                </Link>
                            ))}
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                            <span className="w-full text-night-100/70 sm:mr-1 sm:w-auto">Or try</span>
                            {HERO_TOOLS.map((t) => (
                                <Link
                                    key={t.href}
                                    href={t.href}
                                    className="rounded-full bg-white/10 px-4 py-1.5 font-medium text-marigold-100 hover:bg-white/20 hover:text-marigold-300"
                                >
                                    {t.label}
                                </Link>
                            ))}
                        </div>
                    </div>

                    <NakshatraWheel className="wheel-in mx-auto hidden w-full max-w-[400px] md:block" />
                </div>
            </section>

            {/* A–Z: a type-specimen grid of first letters */}
            <section aria-labelledby="a-z" className="mx-auto max-w-6xl px-4 pt-16">
                <SectionHeading id="a-z" title="Names A–Z">
                    Browse every name by its first letter.
                </SectionHeading>
                <ul className="grid grid-cols-4 gap-2 sm:grid-cols-7 lg:grid-cols-13">
                    {ALPHABET.map((l) => {
                        const count = letterCounts[l] ?? 0;
                        return (
                            <li key={l} className={count > 0 ? 'rounded-2xl bg-white shadow-[var(--shadow-card)]' : 'rounded-2xl'}>
                                {count > 0 ? (
                                    <Link
                                        href={browsePath({ letter: l })!}
                                        className="press group flex flex-col items-center rounded-2xl py-3 hover:bg-night-900"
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

            {/* The site's main promise: names matched to the baby's birth chart, each with the reason it fits */}
            <section aria-labelledby="birth-match" className="mx-auto max-w-6xl px-4 pt-16">
                <div className="starfield grid items-center gap-8 overflow-hidden rounded-[28px] p-6 text-white sm:p-10 md:grid-cols-[1.2fr_1fr]">
                    <div>
                        <p className="text-sm font-bold uppercase tracking-[0.14em] text-marigold-300">Birth chart name match</p>
                        <h2 id="birth-match" className="mt-2 font-display text-3xl leading-tight sm:text-4xl">
                            Names that fit your baby&apos;s stars, and the reason for each
                        </h2>
                        <p className="mt-3 max-w-xl text-night-100/85">
                            Enter the date, time and place of birth. We work out the birth nakshatra, pada and lucky first syllable,
                            then show names that suit them, with a line on why each one fits, including when its numerology number
                            matches the birth number.
                        </p>
                        <ol className="mt-5 grid gap-2 text-sm text-night-100/85 sm:grid-cols-3">
                            <li><span className="font-bold text-marigold-300">1.</span> Enter birth details</li>
                            <li><span className="font-bold text-marigold-300">2.</span> Get the birth star</li>
                            <li><span className="font-bold text-marigold-300">3.</span> See names and why they fit</li>
                        </ol>
                        <Link href="/tools/nakshatra" className="press mt-6 inline-block rounded-full bg-marigold-400 px-6 py-3 font-bold text-night-950 hover:bg-marigold-300">
                            Find names for my baby&apos;s birth star
                        </Link>
                        <p className="mt-3 text-xs text-night-100/60">Worked out on your device. Birth details are not sent or saved.</p>
                    </div>
                    {/* A sample of what each suggested name shows */}
                    <div aria-hidden className="rounded-[22px] bg-white p-5 text-ink shadow-[0_20px_50px_-20px_rgb(0_0_0/0.6)]">
                        <p className="text-sm text-ink-faint">Example · born on the 14th, Ashwini pada 2</p>
                        <p className="mt-1.5 font-display text-[1.9rem] leading-tight">Chetan</p>
                        <p className="text-ink-soft">Consciousness</p>
                        <p className="mt-3 flex gap-2 rounded-xl bg-marigold-50 px-3 py-2 text-sm leading-snug text-marigold-900">
                            <span className="text-marigold-600">✦</span>
                            <span>Starts with “Che”, the syllable of Ashwini pada 2, your baby’s own. Name number 5 matches the birth number.</span>
                        </p>
                    </div>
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
                        <Link href="/names" className="press inline-block rounded-full bg-ink px-6 py-3 font-semibold text-white shadow-[0_10px_24px_-12px_rgb(0_0_0/0.6)] hover:bg-black">
                            Explore all names
                        </Link>
                    </div>
                </section>
            )}

            {/* Curated lists: the themed pages families search for */}
            <section aria-labelledby="lists" className="mx-auto max-w-6xl px-4 pt-16">
                <SectionHeading id="lists" title="Name lists families love">
                    Hand-picked names from the epics, the gods and goddesses, festivals, twins and more.
                </SectionHeading>
                <ul className="flex flex-wrap gap-2">
                    {NAME_LISTS.map((l) => (
                        <li key={l.slug}>
                            <Link href={`/lists/${l.slug}`} className="block rounded-full border border-mist bg-white px-4 py-2 font-medium text-ink hover:border-marigold-400 hover:bg-marigold-50">
                                {l.title}
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>

            {/* Tools: what each one does, so visitors know what the site can do beyond the list */}
            <section aria-labelledby="tools" className="mx-auto max-w-6xl px-4 pt-16">
                <SectionHeading id="tools" title="Free tools to help you choose">
                    More than a list of names. Here&apos;s what each tool does for you.
                </SectionHeading>
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {TOOLS.map((t) => (
                        <li key={t.href}>
                            <ToolCard tool={t} />
                        </li>
                    ))}
                </ul>
                <p className="mt-6 text-sm text-ink-soft">
                    Tap any name to see a family monogram preview and check its domain in one place.{' '}
                    <Link href="/tools" className="inline-block py-1.5 font-medium text-marigold-700 underline-offset-4 hover:underline">All tools →</Link>
                </p>
            </section>

            {/* Rashi */}
            <section aria-labelledby="rashi" className="mx-auto max-w-6xl px-4 py-16">
                <SectionHeading id="rashi" title="Names by rashi">
                    Each rashi (moon sign) has traditional starting syllables. Pick your baby&apos;s rashi to see names that begin with them.
                </SectionHeading>
                <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-[28px] bg-black/[0.06] shadow-[var(--shadow-card)] sm:grid-cols-3 lg:grid-cols-4">
                    {RASHIS.map((r) => (
                        <li key={r.key} className="bg-white">
                            <Link
                                href={browsePath({ rashi: r.key })!}
                                className="group flex h-full items-start gap-3 p-4 transition-colors hover:bg-night-50 sm:p-5"
                            >
                                <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-gradient-to-br from-[#3a3a3c] to-black text-xl text-marigold-300 shadow-[inset_0_1px_0_rgb(255_255_255/0.15)] transition-transform duration-500 group-hover:scale-105">
                                    {r.symbol}
                                </span>
                                <span className="min-w-0">
                                    <span className="block font-display text-xl leading-tight text-ink">{r.key}</span>
                                    <span className="block text-sm text-ink-faint">
                                        {r.english}
                                        {facetCounts[`rashi|${r.key}`] ? `, ${facetCounts[`rashi|${r.key}`].toLocaleString('en-IN')} names` : ''}
                                    </span>
                                    <span className="mt-1.5 block text-sm text-ink-soft">
                                        {syllablesForRashi(r.key).join(', ')}
                                    </span>
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
                <p className="mt-5">
                    <Link href="/rashi" className="font-bold text-marigold-700 underline hover:text-marigold-800">
                        See the full rashi and nakshatra starting letters chart
                    </Link>
                </p>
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

            {/* How it works: a real three-step sequence, so it is numbered */}
            <section aria-labelledby="how" className="mx-auto max-w-6xl px-4 pb-4 pt-16">
                <div className="rounded-[28px] bg-white p-6 shadow-[var(--shadow-card)] sm:p-10">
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

            {/* Questions parents ask, also published as FAQ structured data for search engines */}
            <section aria-labelledby="faq" className="mx-auto max-w-3xl px-4 py-16">
                <SectionHeading id="faq" title="Questions parents ask" />
                <div className="divide-y divide-black/[0.06] overflow-hidden rounded-[22px] border border-mist bg-white">
                    {FAQ.map((f) => (
                        <details key={f.q} className="group">
                            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold text-ink hover:bg-night-50 [&::-webkit-details-marker]:hidden">
                                {f.q}
                                <span aria-hidden className="text-xl text-marigold-700 transition-transform group-open:rotate-45">+</span>
                            </summary>
                            <p className="px-5 pb-5 leading-relaxed text-ink-soft">{f.a}</p>
                        </details>
                    ))}
                </div>
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD).replace(/</g, '\\u003c') }}
                />
            </section>
        </main>
    );
}
