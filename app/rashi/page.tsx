import type { Metadata } from 'next';
import Link from 'next/link';
import { browsePath } from '@/lib/exploreUrls';
import { getGenderFacetCounts } from '@/lib/names';
import { pageMeta } from '@/lib/site';
import { NAKSHATRAS, RASHIS, getRashiInfo, nakshatrasForRashi, syllablesForRashi } from '@/lib/vedicAstrology';

export const metadata: Metadata = {
    ...pageMeta(
        '/rashi',
        'Baby names by rashi: starting letters chart for all 12 rashis',
        'The traditional starting syllables for each rashi (moon sign) and nakshatra pada, with its ruling planet and the number of boy and girl names that fit.',
    ),
};

export const revalidate = 86400;

/** All 12 rashis with their syllables, nakshatras and name counts, then the full 27 × 4 pada chart. */
export default async function RashiChartPage() {
    const counts = await getGenderFacetCounts();
    const count = (gender: string, rashi: string) => counts[`${gender}|rashi|${rashi}`] ?? 0;

    return (
        <main className="flex-1">
            <div className="starfield text-white">
                <div className="mx-auto max-w-6xl px-4 pb-12 pt-8">
                    <nav aria-label="Breadcrumb" className="mb-3 text-sm text-night-300">
                        <Link href="/" className="hover:text-marigold-300">Home</Link> / <span className="text-night-100">Rashi chart</span>
                    </nav>
                    <h1 className="font-display text-4xl leading-tight sm:text-5xl">Baby names by rashi</h1>
                    <p className="mt-3 max-w-2xl text-night-100/80">
                        Many families choose a name whose first syllable matches the baby&apos;s rashi (moon sign) and birth nakshatra.
                        Find your baby&apos;s rashi below to see its lucky starting syllables and the names that fit.
                    </p>
                </div>
            </div>

            <div className="mx-auto max-w-6xl px-4 py-12">
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {RASHIS.map((r) => {
                        // Boy and girl counts already include unisex names (as the names list does), so count them once in All
                        const boys = count('Boy', r.key);
                        const girls = count('Girl', r.key);
                        const all = boys + girls - count('Unisex', r.key);
                        return (
                            <li key={r.key} className="flex flex-col rounded-2xl border border-mist bg-white p-5">
                                <div className="flex items-center gap-3">
                                    <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-night-900 text-2xl text-marigold-300">{r.symbol}</span>
                                    <div>
                                        <h2 className="font-display text-2xl leading-tight text-ink">{r.key}</h2>
                                        <p className="text-sm text-ink-faint">{r.english}, ruled by {r.lord}</p>
                                    </div>
                                </div>
                                <p className="mt-4 text-sm font-medium text-ink-soft">Starting syllables</p>
                                <p className="mt-1 flex flex-wrap gap-1.5">
                                    {syllablesForRashi(r.key).map((s, i) => (
                                        <span key={s + i} className="rounded-md bg-marigold-50 px-2 py-0.5 text-sm font-bold text-ink ring-1 ring-marigold-100">{s}</span>
                                    ))}
                                </p>
                                <p className="mt-3 text-sm text-ink-soft">
                                    Nakshatras: {nakshatrasForRashi(r.key).join(', ')}
                                </p>
                                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                                    <Link href={browsePath({ rashi: r.key })!} className="rounded-full bg-marigold-400 px-3.5 py-1.5 text-sm font-bold text-night-950 hover:bg-marigold-300">
                                        All {all}
                                    </Link>
                                    <Link href={browsePath({ gender: 'Boy', rashi: r.key })!} className="rounded-full border border-mist px-3.5 py-1.5 text-sm font-medium text-ink hover:border-marigold-400">
                                        Boys {boys}
                                    </Link>
                                    <Link href={browsePath({ gender: 'Girl', rashi: r.key })!} className="rounded-full border border-mist px-3.5 py-1.5 text-sm font-medium text-ink hover:border-marigold-400">
                                        Girls {girls}
                                    </Link>
                                </div>
                            </li>
                        );
                    })}
                </ul>

                <section aria-labelledby="pada-chart" className="mt-16">
                    <h2 id="pada-chart" className="font-display text-3xl text-ink">Nakshatra and pada starting letters chart</h2>
                    <p className="mt-2 max-w-2xl text-ink-soft">
                        Each nakshatra has four padas (quarters), and each pada has its own starting sound. Syllables with a dot
                        (Ḍa, Ṭa, Ṇa) are retroflex sounds, usually spelled the same as the plain ones in English.
                    </p>
                    <div className="mt-6 overflow-x-auto rounded-2xl border border-mist bg-white">
                        <table className="w-full min-w-[40rem] text-left">
                            <caption className="sr-only">Starting syllable for each pada of the 27 nakshatras</caption>
                            <thead className="bg-night-900 text-sm text-white">
                                <tr>
                                    <th scope="col" className="px-4 py-3 font-bold">Nakshatra</th>
                                    {[1, 2, 3, 4].map((p) => <th key={p} scope="col" className="px-4 py-3 font-bold">Pada {p}</th>)}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-mist">
                                {NAKSHATRAS.map((n) => (
                                    <tr key={n.key} className="hover:bg-marigold-50/50">
                                        <th scope="row" className="px-4 py-2.5 font-medium">
                                            <Link href={browsePath({ nakshatra: n.key })!} className="text-ink hover:text-marigold-700 hover:underline">{n.key}</Link>
                                        </th>
                                        {n.padas.map((p) => (
                                            <td key={p.pada} className="px-4 py-2.5">
                                                <span className="font-bold text-ink">{p.syllable}</span>
                                                <span className="ml-1.5 text-sm text-ink-faint" title={getRashiInfo(p.rashi).english}>{getRashiInfo(p.rashi).symbol} {p.rashi}</span>
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </main>
    );
}
