import Link from 'next/link';
import FamilyMonogram from '@/components/FamilyMonogram';
import ListenButton from '@/components/ListenButton';
import MeaningSourceNote from '@/components/MeaningSourceNote';
import NakshatraCheck from '@/components/NakshatraCheck';
import NameFacts from '@/components/NameFacts';
import NameStory from '@/components/NameStory';
import RelatedNames from '@/components/RelatedNames';
import { scriptLang } from '@/lib/nameScript';
import ShortlistButton from '@/components/ShortlistButton';
import VedicBadges from '@/components/VedicBadges';
import WhatsAppShare from '@/components/WhatsAppShare';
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
                    {/* Long names get a smaller size so they fit on a phone without breaking inside the word */}
                    <h1 className={`mt-2 break-words font-display leading-[1.05] ${headingSize(data.name)}`}>{data.name}</h1>
                    {data.script && (
                        <p {...scriptLang(data.script)} className="mt-2 text-3xl leading-snug text-marigold-300 sm:text-4xl">
                            <span className="sr-only">Written as </span>{data.script}
                        </p>
                    )}
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                        {data.pronunciation && <p className="text-lg text-night-300">{data.pronunciation}</p>}
                        <ListenButton name={data.name} />
                    </div>
                    <p className="mt-6 max-w-2xl text-xl leading-relaxed text-marigold-100 sm:text-2xl">{data.meaning}</p>
                    <div className="mt-7 flex flex-wrap gap-2">
                        <ShortlistButton data={data} tone="dark" />
                        <WhatsAppShare name={data.name} meaning={data.meaning} slug={data.slug} />
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-4xl space-y-10 px-4 py-12">
                <NameStory data={data} />
                {data.etymology && <p className="-mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft">{data.etymology}</p>}
                <MeaningSourceNote slug={data.slug} />

                <section>
                    <h2 className="font-display text-2xl text-ink">Rashi and nakshatra</h2>
                    <div className="mt-3">
                        <VedicBadges
                            rashi={data.rashi}
                            nakshatra={data.nakshatra}
                            pada={data.pada}
                            startingSyllable={data.startingSyllable}
                            name={data.name}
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

                <NakshatraCheck name={data.name} nakshatra={data.nakshatra} rashi={data.rashi} />

                <NameFacts data={data} />

                <FamilyMonogram name={data.name} />

                <DomainLink name={data.name} slug={data.slug} />

                <RelatedNames data={data} />
            </div>
        </main>
    );
}

/** Link to the Domain & Social Check with this name filled in. */
export function DomainLink({ name, slug }: { name: string; slug: string }) {
    return (
        <Link href={'/tools/domain?name=' + slug} className="flex items-center justify-between gap-4 rounded-2xl border border-mist bg-white p-5 hover:border-marigold-400">
            <span>
                <span className="block font-bold text-ink">Is {name} free online?</span>
                <span className="block text-sm text-ink-soft">See if {slug}.com and {slug}.in are free, and check social handles.</span>
            </span>
            <span className="shrink-0 rounded-full bg-marigold-400 px-4 py-1.5 font-bold text-night-950">Check</span>
        </Link>
    );
}

/** Heading size by name length: a 15-letter name at the usual size is wider than a phone screen. */
function headingSize(name: string): string {
    if (name.length > 12) return 'text-4xl sm:text-7xl';
    if (name.length > 9) return 'text-5xl sm:text-8xl';
    return 'text-6xl sm:text-8xl';
}
