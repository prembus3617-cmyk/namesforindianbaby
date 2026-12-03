import Link from 'next/link';
import VedicBadges from '@/components/VedicBadges';
import { browsePath } from '@/lib/exploreUrls';
import type { NameRecord } from '@/lib/nameRecord';

/** Full page for one name: meaning, rashi / nakshatra and quick facts. */
export default function NameProfile({ data }: { data: NameRecord }) {
    const letterHref = browsePath({ letter: data.letter })!;
    return (
        <main className="mx-auto w-full flex-1 max-w-4xl px-4 py-10">
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-stone-500">
                <Link href="/" className="hover:underline">Home</Link> &gt;
                <Link href={letterHref} className="mx-1 hover:underline">Letter {data.letter}</Link> &gt;
                <span className="ml-1 font-medium text-stone-800">{data.name}</span>
            </nav>

            <div className="rounded-2xl border border-stone-200 bg-[#FAF7F2] p-8 shadow-sm">
                <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
                    <div>
                        <span className="mb-3 inline-block rounded-full bg-stone-200 px-3 py-1 text-xs uppercase tracking-wider text-stone-700">
                            {data.gender} • {data.origin}
                        </span>
                        <h1 className="mb-2 font-serif text-4xl text-stone-900 md:text-5xl">{data.name}</h1>
                        {data.pronunciation && <p className="text-stone-500">{data.pronunciation}</p>}
                    </div>
                </div>

                <div className="mt-8 border-t border-stone-200 pt-6">
                    <h2 className="mb-2 text-lg font-semibold text-stone-800">Meaning &amp; Significance</h2>
                    <p className="text-lg leading-relaxed text-stone-600">{data.meaning}</p>
                    {data.etymology && <p className="mt-3 leading-relaxed text-stone-600">{data.etymology}</p>}
                </div>

                <div className="mt-8 border-t border-stone-200 pt-6">
                    <h2 className="mb-3 text-lg font-semibold text-stone-800">Rashi &amp; Nakshatra</h2>
                    <VedicBadges
                        rashi={data.rashi}
                        nakshatra={data.nakshatra}
                        pada={data.pada}
                        startingSyllable={data.startingSyllable}
                        astroSource={data.astroSource}
                    />
                    <div className="mt-4 flex flex-wrap gap-2 text-sm">
                        {data.rashi && (
                            <Link href={browsePath({ rashi: data.rashi })!} className="rounded-xl bg-amber-100 px-3 py-1.5 font-medium text-amber-800 hover:bg-amber-200">
                                More {data.rashi} rashi names
                            </Link>
                        )}
                        {data.nakshatra && (
                            <Link href={browsePath({ nakshatra: data.nakshatra })!} className="rounded-xl bg-indigo-100 px-3 py-1.5 font-medium text-indigo-800 hover:bg-indigo-200">
                                More {data.nakshatra} names
                            </Link>
                        )}
                        <Link href={browsePath({ gender: data.gender, letter: data.letter })!} className="rounded-xl bg-stone-200 px-3 py-1.5 font-medium text-stone-700 hover:bg-stone-300">
                            {data.gender} names starting with {data.letter}
                        </Link>
                    </div>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-6 border-t border-stone-200 pt-6 text-sm md:grid-cols-3">
                    <div>
                        <span className="block text-stone-400">Origin / Culture</span>
                        <span className="text-base font-medium text-stone-800">{data.origin}</span>
                    </div>
                    <div>
                        <span className="block text-stone-400">Starts With</span>
                        <span className="text-base font-medium text-stone-800">Letter {data.letter}</span>
                    </div>
                    {data.rank != null && (
                        <div>
                            <span className="block text-stone-400">Popularity Rank</span>
                            <span className="text-base font-medium text-stone-800">#{data.rank}</span>
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
