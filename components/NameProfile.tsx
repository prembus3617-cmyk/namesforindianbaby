import Link from 'next/link';
import VedicBadges from '@/components/VedicBadges';
import { browsePath } from '@/lib/exploreUrls';
import { GENDER_DOT } from '@/lib/genderStyle';
import type { NameRecord } from '@/lib/nameRecord';

const chipClass = 'rounded-xl border border-mist bg-white px-3.5 py-2 font-medium text-ink hover:border-marigold-400 hover:bg-marigold-50';

/** Full page for one name: the name set large on the night sky, then meaning, rashi / nakshatra and quick facts. */
export default function NameProfile({ data }: { data: NameRecord }) {
    const letterHref = browsePath({ letter: data.letter })!;
    return (
        <main className="flex-1">
            <div className="starfield text-white">
                <div className="mx-auto max-w-4xl px-4 pb-14 pt-8 sm:pb-16">
                    <nav aria-label="Breadcrumb" className="mb-8 text-sm text-night-300">
                        <Link href="/" className="hover:text-marigold-300">Home</Link> /{' '}
                        <Link href={letterHref} className="hover:text-marigold-300">Letter {data.letter}</Link> /{' '}
                        <span className="text-night-100">{data.name}</span>
                    </nav>
                    <p className="flex items-center gap-2 text-night-100/80">
                        <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${GENDER_DOT[data.gender] ?? 'bg-night-300'}`} />
                        {data.gender} name, {data.origin}
                    </p>
                    <h1 className="mt-2 break-words font-display text-6xl leading-[1.05] sm:text-8xl">{data.name}</h1>
                    {data.pronunciation && <p className="mt-3 text-lg text-night-300">{data.pronunciation}</p>}
                    <p className="mt-6 max-w-2xl text-xl leading-relaxed text-marigold-100 sm:text-2xl">{data.meaning}</p>
                </div>
            </div>

            <div className="mx-auto max-w-4xl space-y-10 px-4 py-12">
                {data.etymology && (
                    <section>
                        <h2 className="font-display text-2xl text-ink">Meaning and significance</h2>
                        <p className="mt-2 max-w-2xl text-lg leading-relaxed text-ink-soft">{data.etymology}</p>
                    </section>
                )}

                <section>
                    <h2 className="font-display text-2xl text-ink">Rashi and nakshatra</h2>
                    <div className="mt-3">
                        <VedicBadges
                            rashi={data.rashi}
                            nakshatra={data.nakshatra}
                            pada={data.pada}
                            startingSyllable={data.startingSyllable}
                            astroSource={data.astroSource}
                        />
                    </div>
                    <div className="mt-5 flex flex-wrap gap-2">
                        {data.rashi && (
                            <Link href={browsePath({ rashi: data.rashi })!} className={chipClass}>
                                More {data.rashi} rashi names
                            </Link>
                        )}
                        {data.nakshatra && (
                            <Link href={browsePath({ nakshatra: data.nakshatra })!} className={chipClass}>
                                More {data.nakshatra} names
                            </Link>
                        )}
                        <Link href={browsePath({ gender: data.gender, letter: data.letter })!} className={chipClass}>
                            {data.gender} names starting with {data.letter}
                        </Link>
                    </div>
                </section>

                <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-mist bg-mist md:grid-cols-3">
                    <div className="bg-white p-5">
                        <dt className="text-sm text-ink-faint">Origin</dt>
                        <dd className="mt-0.5 font-display text-xl text-ink">{data.origin}</dd>
                    </div>
                    <div className="bg-white p-5">
                        <dt className="text-sm text-ink-faint">Starts with</dt>
                        <dd className="mt-0.5 font-display text-xl text-ink">Letter {data.letter}</dd>
                    </div>
                    {data.rank != null && (
                        <div className="bg-white p-5">
                            <dt className="text-sm text-ink-faint">Popularity rank</dt>
                            <dd className="mt-0.5 font-display text-xl text-ink">#{data.rank}</dd>
                        </div>
                    )}
                </dl>
            </div>
        </main>
    );
}
